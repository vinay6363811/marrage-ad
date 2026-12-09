// Robust IndexedDB + LocalStorage persistent storage engine for high-res photos and memories

const DB_NAME = 'RomanticMuseumDB';
const DB_VERSION = 1;
const STORE_MEMORIES = 'memories';
const STORE_PROFILE = 'profile';
const STORE_MEDIA = 'media';

let dbInstance = null;

function openDB() {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_MEMORIES)) {
        db.createObjectStore(STORE_MEMORIES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PROFILE)) {
        db.createObjectStore(STORE_PROFILE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
      }
    };

    request.onsuccess = (e) => {
      dbInstance = e.target.result;
      resolve(dbInstance);
    };

    request.onerror = (e) => {
      console.warn('IndexedDB failed to open, falling back to localStorage:', e);
      resolve(null);
    };
  });
}

const SYNC_CHANNEL_NAME = 'romantic_museum_project_sync_v1';
let syncChannel = null;

function getSyncChannel() {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!syncChannel) syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  return syncChannel;
}

export function broadcastProjectSync(payload = { type: 'updated' }) {
  try {
    getSyncChannel()?.postMessage({ ...payload, ts: Date.now() });
    localStorage.setItem('romantic_museum_sync_ping', String(Date.now()));
  } catch {
    // Ignore broadcast restrictions
  }
}

export function subscribeProjectSync(handler) {
  if (typeof handler !== 'function') return () => {};
  const ch = getSyncChannel();
  const onChannel = (e) => handler(e?.data || { type: 'updated' });
  const onStorage = (e) => {
    if (e.key === 'romantic_museum_sync_ping') handler({ type: 'updated' });
  };
  ch?.addEventListener('message', onChannel);
  window.addEventListener('storage', onStorage);
  return () => {
    ch?.removeEventListener('message', onChannel);
    window.removeEventListener('storage', onStorage);
  };
}

export async function fetchServerProjectState() {
  try {
    const res = await fetch(`/custom/project-state.json?t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
      return null;
    }
    const parsed = await res.json();
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export async function syncStateToServer(payload) {
  try {
    const res = await fetch('/__project_sync__/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.ok) {
      broadcastProjectSync({ type: 'state', updatedAt: data.updatedAt });
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function syncTvVideoToServer({ blob, url, name, muted = false }) {
  try {
    if (blob) {
      const m = String(name || '').match(/\.([a-z0-9]{2,5})$/i);
      const ext = m ? m[1].toLowerCase() : (blob.type?.split('/')[1] || 'mp4');
      const res = await fetch('/__project_sync__/tv-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Video-Name': encodeURIComponent(name || 'Custom-TV-Video.mp4'),
          'X-Video-Ext': ext
        },
        body: blob
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.ok && data.tvVideo) {
        broadcastProjectSync({ type: 'tv', updatedAt: data.tvVideo.updatedAt });
        return data.tvVideo;
      }
      return null;
    }
    if (url) {
      const data = await syncStateToServer({ tvVideo: { url, name: name || 'Custom Video', muted: Boolean(muted) } });
      return data?.tvVideo || null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function deleteTvVideoOnServer() {
  try {
    const res = await fetch('/__project_sync__/tv-video', { method: 'DELETE' });
    if (res.ok) {
      broadcastProjectSync({ type: 'tv-removed' });
      return true;
    }
  } catch {
    // Ignore dev-only sync failure on static hosts
  }
  return false;
}

function awaitTx(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function safeLocalStorageSet(key, valueObj) {
  try {
    localStorage.setItem(key, JSON.stringify(valueObj));
  } catch {
    // Skip localStorage if base64 payloads exceed 5MB quota; IndexedDB & disk hold full assets
  }
}

let memorySaveChain = Promise.resolve();

// Save memories list to IndexedDB & server project-state (serialized so rapid frame uploads never overwrite each other)
export function saveMemoriesToDB(memories, { skipServerSync = false } = {}) {
  const run = async () => {
    let finalMemories = memories;
    try {
      if (!skipServerSync) {
        const synced = await syncStateToServer({ memories });
        if (Array.isArray(synced?.memories)) {
          finalMemories = synced.memories;
        }
      }
      const db = await openDB();
      if (db) {
        const tx = db.transaction(STORE_MEMORIES, 'readwrite');
        const store = tx.objectStore(STORE_MEMORIES);
        store.clear();
        for (const item of finalMemories) {
          store.put(item);
        }
        await awaitTx(tx);
      }
      safeLocalStorageSet('romantic_museum_memories_v2', finalMemories);
    } catch (err) {
      console.error('Error saving memories:', err);
      safeLocalStorageSet('romantic_museum_memories_v2', finalMemories);
    }
    return finalMemories;
  };
  const next = memorySaveChain.then(run, run);
  memorySaveChain = next.catch(() => {});
  return next;
}

// Merge any newly added default frame slots into persisted memories without overwriting saved user items
function mergeDefaultSlots(savedList, defaultList) {
  if (!Array.isArray(savedList) || savedList.length === 0) return defaultList;
  const existingFrames = new Set(savedList.map((m) => m.frameId).filter(Boolean));
  const missingDefaults = (defaultList || []).filter((d) => d.frameId && !existingFrames.has(d.frameId));
  return missingDefaults.length > 0 ? [...savedList, ...missingDefaults] : savedList;
}

// Load memories list from IndexedDB with LocalStorage fallback
export async function loadMemoriesFromDB(defaultList) {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_MEMORIES, 'readonly');
      const store = tx.objectStore(STORE_MEMORIES);
      const all = await new Promise((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (Array.isArray(all) && all.length > 0) {
        return mergeDefaultSlots(all, defaultList);
      }
    }

    const localRaw = localStorage.getItem('romantic_museum_memories_v2');
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return mergeDefaultSlots(parsed, defaultList);
      }
    }
  } catch (err) {
    console.warn('Error loading memories, using defaults:', err);
  }
  return defaultList;
}

// Save profile & admin PIN to IndexedDB, server project-state & safe LocalStorage
export async function saveProfileToDB(profile, { skipServerSync = false } = {}) {
  let finalProfile = profile;
  try {
    if (!skipServerSync) {
      const synced = await syncStateToServer({ profile });
      if (synced?.profile) {
        finalProfile = synced.profile;
      }
    }
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_PROFILE, 'readwrite');
      const store = tx.objectStore(STORE_PROFILE);
      store.put({ key: 'main_profile', data: finalProfile });
      await awaitTx(tx);
    }
    safeLocalStorageSet('romantic_museum_profile_v2', finalProfile);
  } catch (err) {
    console.error('Error saving profile:', err);
    safeLocalStorageSet('romantic_museum_profile_v2', finalProfile);
  }
  return finalProfile;
}

function migrateLegacyNames(loaded, defaultProfile) {
  if (!loaded) return { migrated: defaultProfile, changed: false };
  const merged = { ...defaultProfile, ...loaded };
  let changed = false;

  if (
    (merged.manName === 'Vinay' && merged.womanName === 'Ananya') ||
    (merged.manName === 'Liam' && merged.womanName === 'Sophia')
  ) {
    merged.manName = defaultProfile.manName;
    merged.womanName = defaultProfile.womanName;
    changed = true;
  }

  // Upgrade untouched legacy December 12 anniversary date default to Feb 08
  if (!merged.anniversaryDate || merged.anniversaryDate === 'December 12') {
    merged.anniversaryDate = defaultProfile.anniversaryDate;
    changed = true;
  }

  // Upgrade untouched legacy or previous photo-wardrobe defaults to the new turnaround reference wardrobe
  const oldManSuit = merged.avatars?.man?.suitColor;
  const oldWomanDress = merged.avatars?.woman?.dressColor;
  if (
    !merged.avatars ||
    (oldManSuit === '#4a1525' && oldWomanDress === '#c5dab8') ||
    (oldManSuit === '#f8f9fa' && oldWomanDress === '#8e1424')
  ) {
    merged.avatars = defaultProfile.avatars;
    changed = true;
  }

  return { migrated: merged, changed };
}

// Load profile from IndexedDB with LocalStorage fallback
export async function loadProfileFromDB(defaultProfile) {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_PROFILE, 'readonly');
      const store = tx.objectStore(STORE_PROFILE);
      const res = await new Promise((resolve) => {
        const req = store.get('main_profile');
        req.onsuccess = () => resolve(req.result?.data);
        req.onerror = () => resolve(null);
      });
      if (res) {
        const { migrated, changed } = migrateLegacyNames(res, defaultProfile);
        if (changed) {
          await saveProfileToDB(migrated);
        }
        return migrated;
      }
    }

    const localRaw = localStorage.getItem('romantic_museum_profile_v2');
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      const { migrated, changed } = migrateLegacyNames(parsed, defaultProfile);
      if (changed) {
        await saveProfileToDB(migrated);
      }
      return migrated;
    }
  } catch (err) {
    console.warn('Error loading profile:', err);
  }
  return defaultProfile;
}

// Admin PIN Security Code (default: '143' or '1212')
export function getAdminPIN() {
  return localStorage.getItem('romantic_museum_admin_pin') || '143';
}

export function setAdminPIN(pin) {
  localStorage.setItem('romantic_museum_admin_pin', pin);
}

// Save Living Room TV Video (supports File/Blob in IndexedDB + syncs cleanly to localhost project files)
export async function saveTVVideoToDB(videoRecord, { skipServerSync = false } = {}) {
  let finalTv = videoRecord;
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      store.put({ id: 'tv_video', ...videoRecord });
      await awaitTx(tx);
    }
    if (videoRecord?.url && !videoRecord.blob) {
      safeLocalStorageSet('romantic_museum_tv_video_v1', {
        url: videoRecord.url,
        name: videoRecord.name || 'Custom Video',
        muted: videoRecord.muted ?? false
      });
    } else if (videoRecord?.blob) {
      localStorage.removeItem('romantic_museum_tv_video_v1');
    }
    if (!skipServerSync) {
      const synced = await syncTvVideoToServer(videoRecord);
      if (synced?.url) {
        finalTv = { ...synced, isBlob: false, muted: false };
        if (db) {
          const tx2 = db.transaction(STORE_MEDIA, 'readwrite');
          tx2.objectStore(STORE_MEDIA).put({
            id: 'tv_video',
            url: synced.url,
            name: synced.name,
            muted: false
          });
          await awaitTx(tx2);
        }
        safeLocalStorageSet('romantic_museum_tv_video_v1', {
          url: synced.url,
          name: synced.name,
          muted: false
        });
      }
    }
  } catch (err) {
    console.warn('Error saving TV video:', err);
  }
  return finalTv;
}

// Load Living Room TV Video from IndexedDB / LocalStorage
export async function loadTVVideoFromDB() {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const store = tx.objectStore(STORE_MEDIA);
      const rec = await new Promise((resolve) => {
        const req = store.get('tv_video');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (rec?.blob) {
        return {
          url: URL.createObjectURL(rec.blob),
          name: rec.name || 'Uploaded Video',
          blob: rec.blob,
          isBlob: true,
          muted: false
        };
      }
      if (rec?.url) {
        return {
          url: rec.url,
          name: rec.name || 'Custom Video',
          isBlob: false,
          muted: false
        };
      }
    }

    const raw = localStorage.getItem('romantic_museum_tv_video_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.url) return { ...parsed, muted: false };
    }
  } catch (err) {
    console.warn('Error loading TV video:', err);
  }
  return null;
}

// Clear Living Room TV Video
export async function clearTVVideoFromDB({ skipServerSync = false } = {}) {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      store.delete('tv_video');
      await awaitTx(tx);
    }
    localStorage.removeItem('romantic_museum_tv_video_v1');
    if (!skipServerSync) {
      await deleteTvVideoOnServer();
    }
  } catch (err) {
    console.warn('Error clearing TV video:', err);
  }
}

function stripUrlQuery(u) {
  return String(u || '').split('?')[0];
}

function isCustomMemoriesList(list, defaultList) {
  if (!Array.isArray(list) || list.length === 0) return false;
  const defById = new Map((defaultList || []).map((d) => [d.id, d]));
  if (list.length !== defaultList.length) return true;
  for (const m of list) {
    if (typeof m?.imageUrl === 'string' && (m.imageUrl.startsWith('data:') || m.imageUrl.startsWith('/custom/'))) {
      return true;
    }
    const d = defById.get(m.id);
    if (!d) return true;
    if (
      stripUrlQuery(m.imageUrl) !== stripUrlQuery(d.imageUrl) ||
      m.title !== d.title ||
      m.subtitle !== d.subtitle ||
      m.description !== d.description
    ) {
      return true;
    }
  }
  return false;
}

function isCustomProfileData(prof, defaultProf) {
  if (!prof) return false;
  if (typeof prof.uploadedPhotoUrl === 'string' && (prof.uploadedPhotoUrl.startsWith('data:') || prof.uploadedPhotoUrl.startsWith('/custom/'))) {
    return true;
  }
  return (
    prof.manName !== defaultProf.manName ||
    prof.womanName !== defaultProf.womanName ||
    prof.anniversaryDate !== defaultProf.anniversaryDate ||
    prof.welcomeQuote !== defaultProf.welcomeQuote ||
    JSON.stringify(prof.loveLetter?.paragraphs || []) !== JSON.stringify(defaultProf.loveLetter?.paragraphs || [])
  );
}

// Synchronous initial state reader (embedded server state + localStorage fallback) so frame 0 renders synced frames/TV with zero lag
export function getSyncInitialProjectData(defaultList, defaultProf) {
  if (typeof window === 'undefined') {
    return { profile: defaultProf, memories: defaultList, tvVideo: null };
  }

  let serverState = null;
  try {
    if (window.__INITIAL_PROJECT_STATE__ && typeof window.__INITIAL_PROJECT_STATE__ === 'object') {
      serverState = window.__INITIAL_PROJECT_STATE__;
    }
  } catch {
    // Ignore global read errors
  }

  let localProf = defaultProf;
  let localMems = defaultList;
  let localTv = null;
  try {
    const rawProf = localStorage.getItem('romantic_museum_profile_v1');
    if (rawProf) localProf = { ...defaultProf, ...JSON.parse(rawProf) };
  } catch {
    // Ignore corrupt localStorage profile
  }
  try {
    const rawMems = localStorage.getItem('romantic_museum_memories_v2');
    if (rawMems) {
      const parsed = JSON.parse(rawMems);
      if (Array.isArray(parsed) && parsed.length > 0) {
        localMems = mergeDefaultSlots(parsed, defaultList);
      }
    }
  } catch {
    // Ignore corrupt localStorage memories
  }
  try {
    const rawTv = localStorage.getItem('romantic_museum_tv_video_v1');
    if (rawTv) {
      const parsedTv = JSON.parse(rawTv);
      if (parsedTv?.url && !String(parsedTv.url).startsWith('blob:')) {
        localTv = parsedTv;
      }
    }
  } catch {
    // Ignore corrupt localStorage tvVideo
  }

  const serverMems = serverState?.memories ? mergeDefaultSlots(serverState.memories, defaultList) : null;
  const serverProf = serverState?.profile ? { ...defaultProf, ...serverState.profile } : null;
  const serverTv = serverState?.tvVideo?.url
    ? { ...serverState.tvVideo, isBlob: false, muted: false }
    : null;

  const hasServerProf = Boolean(serverProf && (isCustomProfileData(serverProf, defaultProf) || (serverState?.updatedAt || 0) > 0));
  const hasServerMems = Boolean(serverMems && (isCustomMemoriesList(serverMems, defaultList) || (serverState?.updatedAt || 0) > 0));

  return {
    profile: hasServerProf ? serverProf : localProf,
    memories: hasServerMems ? serverMems : localMems,
    tvVideo: serverTv || localTv
  };
}

// Unified loader: shares one authoritative customized state (frames, profile & TV video) across every localhost view
export async function loadUnifiedProjectData(defaultList, defaultProf) {
  const [localProf, localMems, localTv, serverState] = await Promise.all([
    loadProfileFromDB(defaultProf),
    loadMemoriesFromDB(defaultList),
    loadTVVideoFromDB(),
    fetchServerProjectState()
  ]);

  const serverMems = serverState?.memories ? mergeDefaultSlots(serverState.memories, defaultList) : null;
  const serverProf = serverState?.profile ? { ...defaultProf, ...serverState.profile } : null;
  const serverTv = serverState?.tvVideo?.url
    ? { ...serverState.tvVideo, isBlob: false, muted: false }
    : null;

  const localHasMems = isCustomMemoriesList(localMems, defaultList);
  const localHasProf = isCustomProfileData(localProf, defaultProf);
  const serverHasMems = Boolean(serverMems && (isCustomMemoriesList(serverMems, defaultList) || (serverState?.updatedAt || 0) > 0));
  const serverHasProf = Boolean(serverProf && (isCustomProfileData(serverProf, defaultProf) || (serverState?.updatedAt || 0) > 0));

  let finalProfile = serverHasProf ? serverProf : localProf;
  let finalMemories = serverHasMems ? serverMems : localMems;
  let finalTv = serverTv || localTv;

  // Auto-bake already-customized browser data onto localhost disk if server lacks it yet
  const needPushMem = localHasMems && !serverHasMems;
  const needPushProf = localHasProf && !serverHasProf;
  if (needPushMem || needPushProf) {
    const synced = await syncStateToServer({
      profile: needPushProf ? localProf : finalProfile,
      memories: needPushMem ? localMems : finalMemories
    });
    if (synced?.memories) finalMemories = mergeDefaultSlots(synced.memories, defaultList);
    if (synced?.profile) finalProfile = { ...defaultProf, ...synced.profile };
  }

  if (localTv && !serverTv) {
    const syncedTv = await syncTvVideoToServer(localTv);
    if (syncedTv?.url) {
      finalTv = { ...syncedTv, isBlob: false, muted: false };
    }
  }

  // Keep local IndexedDB aligned in the background without stalling initial frame rendering
  if (serverHasMems && !localHasMems) {
    void saveMemoriesToDB(finalMemories, { skipServerSync: true });
  }
  if (serverHasProf && !localHasProf) {
    void saveProfileToDB(finalProfile, { skipServerSync: true });
  }
  if (serverTv && !localTv) {
    void saveTVVideoToDB(finalTv, { skipServerSync: true });
  }

  return {
    profile: finalProfile,
    memories: finalMemories,
    tvVideo: finalTv
  };
}
