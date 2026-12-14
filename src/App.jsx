import React, { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import Scene from './components/3d/Scene';
import { TV_PLAYBACK_STATES, primeTvVideoPlayback } from './components/3d/InteractiveTV';
import EntranceOverlay from './components/ui/EntranceOverlay';
import HUD from './components/ui/HUD';
import WelcomeInvitationFrame from './components/ui/WelcomeInvitationFrame';
import MobileControls from './components/ui/MobileControls';

const MemoryModal = lazy(() => import('./components/ui/MemoryModal'));
const LoveLetterModal = lazy(() => import('./components/ui/LoveLetterModal'));
const AdminCustomizationPanel = lazy(() => import('./components/ui/AdminCustomizationPanel'));
const Minimap = lazy(() => import('./components/ui/Minimap'));
const TVVideoModal = lazy(() => import('./components/ui/TVVideoModal'));
const CinematicPlayerOverlay = lazy(() => import('./components/ui/CinematicPlayerOverlay'));
import {
  saveMemoriesToDB,
  saveTVVideoToDB,
  clearTVVideoFromDB,
  getSyncInitialProjectData,
  loadUnifiedProjectData,
  fetchServerProjectState,
  subscribeProjectSync
} from './utils/dbStorage';
import { invalidateMemoryTexture, preloadMemoryImages } from './utils/textures';
import { defaultMemories, initialCoupleProfile } from './data/defaultMemories';
import {
  getAdjacentGalleryFrameId,
  getGalleryFrameFocusData,
  getGalleryTourPosition,
  isGalleryFrameId
} from './data/galleryFrames';
import { soundManager } from './utils/audio';
import { detectDeviceQualityTier, isTouchMobileDevice } from './utils/deviceTier';
import {
  buildCinematicShots,
  findCinematicShotAtTime,
  getCinematicTotalDuration,
  CINEMATIC_TIMELINE_STATE
} from './data/cinematicShots';

export default function App() {
  // Navigation / Phase States (opens straight into Village Overview + Night Sky Fireworks Show)
  const [isInHouse, setIsInHouse] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [viewMode, setViewMode] = useState("village-aerial");
  const [atmosphereMode, setAtmosphereMode] = useState("night");
  const [isFireworksActive, setIsFireworksActive] = useState(true);
  const [welcomePhase, setWelcomePhase] = useState('invitation'); // 'invitation' -> 'done'
  const preFireworksAtmosphereRef = useRef("day");
  const enterTimerRef = useRef(null);
  const isTransitioningRef = useRef(false);
  const [qualityTier, setQualityTier] = useState(() => detectDeviceQualityTier());
  const [isTouchOrMobile, setIsTouchOrMobile] = useState(() => isTouchMobileDevice());
  const [viewportSize, setViewportSize] = useState(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );
  const [activeRoom, setActiveRoom] = useState("Village Overview");

  useEffect(() => {
    const syncTouchState = () => {
      setIsTouchOrMobile(isTouchMobileDevice());
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    };
    const onFirstTouch = () => setIsTouchOrMobile(true);
    window.addEventListener('resize', syncTouchState, { passive: true });
    window.addEventListener('orientationchange', syncTouchState, { passive: true });
    window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });
    return () => {
      window.removeEventListener('resize', syncTouchState);
      window.removeEventListener('orientationchange', syncTouchState);
      window.removeEventListener('touchstart', onFirstTouch);
    };
  }, []);

  // Unlock browser Web Audio cleanly on first pointer/keyboard interaction
  useEffect(() => {
    const unlockAudio = () => {
      soundManager.ensureContext();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const handleCycleAtmosphere = useCallback(() => {
    const order = ['day', 'sunset', 'night'];
    setAtmosphereMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const manualQualityOverrideRef = useRef(false);

  const handleCycleQuality = useCallback(() => {
    manualQualityOverrideRef.current = true;
    const order = ['low', 'medium', 'high'];
    setQualityTier((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const handleAutoDowngradeQuality = useCallback(() => {
    if (manualQualityOverrideRef.current) return;
    setQualityTier((prev) => (prev === 'high' ? 'medium' : 'low'));
  }, []);

  // Doors State
  const [doorsState, setDoorsState] = useState({
    mainDoor: false,
    bedroomDoor: false,
    galleryDoor: false,
    celebrationDoor: false,
    dreamsDoor: false
  });

  // Persistent Data initialized synchronously from synced project-state / localStorage so frames & TV render with 0ms delay
  const initialProjectData = useMemo(() => {
    const data = getSyncInitialProjectData(defaultMemories, initialCoupleProfile);
    preloadMemoryImages(data.memories);
    return data;
  }, []);
  const [profile, setProfile] = useState(initialProjectData.profile);
  const [memories, setMemories] = useState(initialProjectData.memories);
  const [tvVideo, setTvVideo] = useState(() =>
    initialProjectData.tvVideo?.url ? { ...initialProjectData.tvVideo, paused: true } : null
  );
  const [isTvOn, setIsTvOn] = useState(false);
  const [isTvModalOpen, setIsTvModalOpen] = useState(false);
  const [cinemaTvResetNonce, setCinemaTvResetNonce] = useState(0);
  const preCinematicTvMutedRef = useRef(Boolean(initialProjectData.tvVideo?.muted ?? false));
  const prevTvPlaybackStateRef = useRef(TV_PLAYBACK_STATES.HOUSE_EXPLORATION);

  // Immediately pre-warm and decode all synced frame images in background room-priority order
  useEffect(() => {
    preloadMemoryImages(memories);
  }, [memories]);

  const syncedSnapshotRef = useRef({
    memories: initialProjectData.memories,
    tvUrl: initialProjectData.tvVideo?.url || null,
    profileJson: JSON.stringify(initialProjectData.profile || {})
  });

  useEffect(() => {
    let active = true;
    async function loadData() {
      const unified = await loadUnifiedProjectData(defaultMemories, initialCoupleProfile);
      if (!active) return;

      if (unified.profile) {
        const nextProfJson = JSON.stringify(unified.profile);
        if (nextProfJson !== syncedSnapshotRef.current.profileJson) {
          syncedSnapshotRef.current.profileJson = nextProfJson;
          setProfile(unified.profile);
        }
      }

      if (Array.isArray(unified.memories)) {
        const prevById = new Map((syncedSnapshotRef.current.memories || []).map((m) => [m.id, m]));
        let changed = unified.memories.length !== (syncedSnapshotRef.current.memories || []).length;
        for (const m of unified.memories) {
          const prev = prevById.get(m.id);
          if (
            !prev ||
            prev.imageUrl !== m.imageUrl ||
            prev.title !== m.title ||
            prev.subtitle !== m.subtitle ||
            prev.date !== m.date ||
            prev.description !== m.description
          ) {
            changed = true;
            if (m?.id && prev?.imageUrl !== m.imageUrl) {
              invalidateMemoryTexture(m.id);
            }
          }
        }
        if (changed) {
          syncedSnapshotRef.current.memories = unified.memories;
          setMemories(unified.memories);
        }
      }

      if (unified.tvVideo?.url && unified.tvVideo.url !== syncedSnapshotRef.current.tvUrl) {
        syncedSnapshotRef.current.tvUrl = unified.tvVideo.url;
        setTvVideo({ ...unified.tvVideo, paused: true });
      }
    }
    loadData();

    // Real-time synchronization across every open tab on localhost
    const unsubscribe = subscribeProjectSync(async () => {
      const serverState = await fetchServerProjectState();
      if (!active || !serverState) return;
      if (serverState.profile) {
        setProfile({ ...initialCoupleProfile, ...serverState.profile });
      }
      if (Array.isArray(serverState.memories)) {
        serverState.memories.forEach((m) => m?.id && invalidateMemoryTexture(m.id));
        setMemories(serverState.memories);
      }
      if (serverState.tvVideo?.url) {
        setTvVideo({ ...serverState.tvVideo, isBlob: false, muted: false, paused: !isInHallRef.current });
      } else if (serverState.tvVideo === null) {
        setTvVideo(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleSelectTvVideoFile = async (file) => {
    if (!file) return;
    if (tvVideo?.isBlob && tvVideo?.url) {
      URL.revokeObjectURL(tvVideo.url);
    }
    const objectUrl = URL.createObjectURL(file);
    const shouldPlayNow = isInHallRef.current;
    const next = {
      url: objectUrl,
      name: file.name || 'Uploaded Video',
      blob: file,
      isBlob: true,
      muted: false,
      paused: !shouldPlayNow
    };
    setTvVideo(next);
    setIsTvOn(shouldPlayNow);
    const saved = await saveTVVideoToDB({ blob: file, name: next.name, muted: false });
    if (saved?.url && !saved.isBlob) {
      URL.revokeObjectURL(objectUrl);
      setTvVideo((curr) => ({ ...curr, url: saved.url, name: saved.name || next.name, isBlob: false, blob: null, muted: false }));
    }
  };

  const handleSelectTvVideoUrl = async (url) => {
    if (!url) return;
    if (tvVideo?.isBlob && tvVideo?.url) {
      URL.revokeObjectURL(tvVideo.url);
    }
    const shouldPlayNow = isInHallRef.current;
    const next = {
      url,
      name: url.split('/').pop() || 'Streaming Video',
      isBlob: false,
      muted: false,
      paused: !shouldPlayNow
    };
    setTvVideo(next);
    setIsTvOn(shouldPlayNow);
    await saveTVVideoToDB({ url, name: next.name, muted: false });
  };

  const handleRemoveTvVideo = async () => {
    if (tvVideo?.isBlob && tvVideo?.url) {
      URL.revokeObjectURL(tvVideo.url);
    }
    setTvVideo(null);
    await clearTVVideoFromDB();
  };

  const handleToggleTvPlay = () => {
    primeTvVideoPlayback(false);
    setTvVideo((prev) => (prev ? { ...prev, paused: !prev.paused } : prev));
  };

  const handleToggleTvMute = () => {
    primeTvVideoPlayback(false);
    setTvVideo((prev) => {
      if (!prev) return prev;
      const nextMuted = !prev.muted;
      preCinematicTvMutedRef.current = nextMuted;
      return { ...prev, muted: nextMuted };
    });
  };

  const stopTvPlayback = useCallback(() => {
    setIsTvOn(false);
    setTvVideo((prev) => (prev ? { ...prev, paused: true } : prev));
  }, []);

  const startTvAutoplay = useCallback(() => {
    setIsTvOn(true);
    setTvVideo((prev) => (prev ? { ...prev, paused: false } : prev));
  }, []);

  const isInHallInteractive =
    viewMode !== 'cinematic-film' &&
    !isTransitioning &&
    (viewMode === 'tv-watch' ||
      viewMode === 'room-living' ||
      viewMode === 'room-corner' ||
      (viewMode === 'first-person' && isInHouse && activeRoom === 'Lovely Living Room'));

  const isInHallRef = useRef(false);
  const prevInHallInteractiveRef = useRef(false);

  // Keep a live ref of memories so rapid multi-frame uploads never lose earlier changes
  const memoriesRef = useRef(memories);
  memoriesRef.current = memories;

  // Update a single memory directly (e.g. from the Photo Frame inspect modal)
  const handleUpdateSingleMemory = useCallback(async (updatedMem) => {
    invalidateMemoryTexture(updatedMem.id);
    const baseList = memoriesRef.current || [];
    const exists = baseList.some((m) => m.id === updatedMem.id);
    const updatedList = exists
      ? baseList.map((m) => (m.id === updatedMem.id ? updatedMem : m))
      : [...baseList, updatedMem];
    memoriesRef.current = updatedList;
    setMemories(updatedList);
    setSelectedMemory((curr) => (curr?.id === updatedMem.id ? updatedMem : curr));
    const syncedList = await saveMemoriesToDB(updatedList);
    if (Array.isArray(syncedList)) {
      invalidateMemoryTexture(updatedMem.id);
      memoriesRef.current = syncedList;
      setMemories(syncedList);
      const matched = syncedList.find((m) => m.id === updatedMem.id);
      if (matched) setSelectedMemory((curr) => (curr?.id === updatedMem.id ? matched : curr));
    }
  }, []);

  // Direct file -> optimized 1600px JPEG frame setter shared across HUD, PhotoFrame modal, and Admin panel
  const handleSetFramePhoto = useCallback(
    ({ frameId = null, memoryId = null, room = 'Living Room', defaultTitle = 'Our Memory' }, file) => {
      if (!file) return Promise.resolve(null);
      const readRawFallback = () =>
        new Promise((resolveRaw) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolveRaw(ev.target?.result || null);
          reader.onerror = () => resolveRaw(null);
          reader.readAsDataURL(file);
        });

      const optimizeUpload = async () => {
        const isStaticRaster = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type || '');
        if (!isStaticRaster || file.size < 350 * 1024) {
          return readRawFallback();
        }
        try {
          let bitmap = null;
          if (typeof createImageBitmap === 'function') {
            try {
              bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
            } catch {
              bitmap = await createImageBitmap(file);
            }
          }
          if (bitmap) {
            const maxDim = 1600;
            const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
            const outW = Math.max(1, Math.round(bitmap.width * scale));
            const outH = Math.max(1, Math.round(bitmap.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = outW;
            canvas.height = outH;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(bitmap, 0, 0, outW, outH);
            bitmap.close?.();
            return canvas.toDataURL('image/jpeg', 0.88);
          }
        } catch {
          // Fall back to raw FileReader when bitmap decoding fails
        }
        return readRawFallback();
      };

      return optimizeUpload().then(async (base64Url) => {
        if (!base64Url) return null;
        const currentList = memoriesRef.current || [];
        const existing =
          (memoryId && currentList.find((m) => m.id === memoryId)) ||
          (frameId && currentList.find((m) => m.frameId === frameId));
        const updatedMem = existing
          ? { ...existing, imageUrl: base64Url }
          : {
              id: 'mem_' + Date.now(),
              roomId: room.toLowerCase().replace(/\s+/g, '-'),
              frameId: frameId || 'LR_FRAME_1',
              personType: 'together',
              title: defaultTitle,
              subtitle: 'A beautiful moment',
              date: 'Special Moment',
              category: 'Love Story',
              description: `Custom uploaded memory in the ${room}`,
              imageUrl: base64Url,
              color: '#f43f5e'
            };
        await handleUpdateSingleMemory(updatedMem);
        soundManager.playChimeSound();
        return updatedMem;
      });
    },
    [handleUpdateSingleMemory]
  );

  // Modals & Overlays
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [isLoveLetterOpen, setIsLoveLetterOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showMinimap, setShowMinimap] = useState(false);

  // Interaction Raycast Target & Frame Auto-Stand Focus
  const [hoveredInteract, setHoveredInteract] = useState(null);
  const [teleportTarget, setTeleportTarget] = useState(null);
  const [frameFocusTarget, setFrameFocusTarget] = useState(null);
  const [focusedFrameId, setFocusedFrameId] = useState(null);
  const [frameZoom, setFrameZoom] = useState(0);
  const [trackedVehicleId, setTrackedVehicleId] = useState(null);
  const [cinematicShotIndex, setCinematicShotIndex] = useState(0);
  const [isCinematicPlaying, setIsCinematicPlaying] = useState(true);
  const [isCinematicCompleted, setIsCinematicCompleted] = useState(false);
  const [cinematicSeekReq, setCinematicSeekReq] = useState(null);
  const [isCinematicTvEnded, setIsCinematicTvEnded] = useState(false);
  const pausedCinemaTimeRef = useRef(0);

  const cinematicShots = useMemo(() => buildCinematicShots(profile), [profile]);
  const cinematicTotalDuration = useMemo(
    () => getCinematicTotalDuration(cinematicShots),
    [cinematicShots]
  );
  const activeCinematicShot = cinematicShots[cinematicShotIndex] || cinematicShots[0] || null;

  const tvPlaybackState =
    viewMode === 'cinematic-film'
      ? isCinematicCompleted
        ? TV_PLAYBACK_STATES.CINEMATIC_FINISHED
        : isCinematicPlaying
        ? TV_PLAYBACK_STATES.CINEMATIC_PLAYING
        : TV_PLAYBACK_STATES.CINEMATIC_PAUSED
      : TV_PLAYBACK_STATES.HOUSE_EXPLORATION;

  // Background music telemetry + auto-start on visit (muted ONLY during cinematic video unless manually muted in HUD)
  const [bgMusicStatus, setBgMusicStatus] = useState(() => soundManager.getStatus());

  useEffect(() => {
    soundManager.initAutoStart();
    setBgMusicStatus(soundManager.getStatus());
    return soundManager.subscribe((status) => {
      setBgMusicStatus(status);
    });
  }, []);

  useEffect(() => {
    const suppressBgMusic = viewMode === 'cinematic-film' && !isCinematicCompleted;
    soundManager.setCinematicSuppressed(suppressBgMusic);
  }, [viewMode, isCinematicCompleted]);

  // Explicit state-driven TV audio mute rule: mute TV audio ONLY while CINEMATIC_PLAYING; restore previous intended state on PAUSED, FINISHED & HOUSE_EXPLORATION
  useEffect(() => {
    const prevState = prevTvPlaybackStateRef.current;
    prevTvPlaybackStateRef.current = tvPlaybackState;

    if (tvPlaybackState === TV_PLAYBACK_STATES.CINEMATIC_PLAYING) {
      if (
        prevState === TV_PLAYBACK_STATES.HOUSE_EXPLORATION ||
        prevState === TV_PLAYBACK_STATES.CINEMATIC_FINISHED
      ) {
        preCinematicTvMutedRef.current = Boolean(tvVideo?.muted ?? false);
      }
    } else if (prevState === TV_PLAYBACK_STATES.CINEMATIC_PLAYING) {
      const intendedMuted = Boolean(preCinematicTvMutedRef.current);
      setTvVideo((curr) =>
        curr && curr.muted !== intendedMuted ? { ...curr, muted: intendedMuted } : curr
      );
    }
  }, [tvPlaybackState, tvVideo?.muted]);

  isInHallRef.current =
    viewMode === 'cinematic-film' ? Boolean(activeCinematicShot?.tvOn) : isInHallInteractive;

  // Hall-only TV rule: play automatically whenever inside the Hall; stop immediately otherwise
  useEffect(() => {
    if (viewMode === 'cinematic-film') {
      prevInHallInteractiveRef.current = false;
      return;
    }
    const wasInHall = prevInHallInteractiveRef.current;
    prevInHallInteractiveRef.current = isInHallInteractive;

    if (isInHallInteractive) {
      if (!wasInHall) {
        startTvAutoplay();
      }
    } else if (wasInHall || isTvOn || (tvVideo?.url && !tvVideo.paused)) {
      stopTvPlayback();
    }
  }, [viewMode, isInHallInteractive, isTvOn, tvVideo?.url, tvVideo?.paused, startTvAutoplay, stopTvPlayback]);

  const handleChangeFrameZoom = useCallback((updater) => {
    setFrameZoom((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return Math.max(0, Math.min(1, Number(next.toFixed(3))));
    });
  }, []);

  // Mobile Input (mutable ref updated at 60fps with zero React re-renders)
  const mobileInputRef = useRef({ moveX: 0, moveY: 0, lookX: 0, lookY: 0 });

  const isModalOpen = Boolean(
    selectedMemory || isLoveLetterOpen || isAdminOpen || showMinimap || isTvModalOpen
  );

  useEffect(() => {
    if (!isInHouse || viewMode !== 'first-person' || isModalOpen) {
      mobileInputRef.current.moveX = 0;
      mobileInputRef.current.moveY = 0;
      mobileInputRef.current.lookX = 0;
      mobileInputRef.current.lookY = 0;
    }
  }, [isInHouse, viewMode, isModalOpen]);

  const clearEnterTransition = useCallback(() => {
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    isTransitioningRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    };
  }, []);

  const handleEnterComplete = useCallback(() => {
    enterTimerRef.current = null;
    isTransitioningRef.current = false;
    setIsTransitioning(false);
    setIsInHouse(true);
    setViewMode("tv-watch");
    setActiveRoom("Couple Sofa & TV View");
    if (isFireworksActive) {
      setIsFireworksActive(false);
      if (preFireworksAtmosphereRef.current && preFireworksAtmosphereRef.current !== 'night') {
        setAtmosphereMode(preFireworksAtmosphereRef.current);
      }
    }
    startTvAutoplay();
  }, [isFireworksActive, startTvAutoplay]);

  // Handle Enter World Transition: slow cinematic village overview, then medium 3-angle couple walk into hall & onto sofa
  const handleEnterWorld = () => {
    if (isTransitioningRef.current || isTransitioning || isInHouse) return;
    primeTvVideoPlayback(false);
    clearEnterTransition();
    setWelcomePhase('done');
    setFocusedFrameId(null);
    setFrameFocusTarget(null);
    isTransitioningRef.current = true;
    setIsTransitioning(true);
    setViewMode("tv-watch");
    setDoorsState((prev) => ({ ...prev, mainDoor: true }));
  };

  // Click any 3D Photo Frame:
  // - 1st click stands automatically at exact center position straight in front of that frame.
  // - 2nd click while already standing in front opens the clean photo viewer / replace modal.
  const handleSelectMemory = useCallback(
    (mem, focusData = null) => {
      if (!mem) return;
      if (!focusData) {
        setSelectedMemory(mem);
        return;
      }
      if (focusedFrameId === mem.id && viewMode === 'first-person') {
        setSelectedMemory(mem);
        return;
      }
      setIsTransitioning(false);
      setIsInHouse(true);
      setViewMode('first-person');
      setFrameZoom(0);
      setFocusedFrameId(mem.id);
      setFrameFocusTarget({ ...focusData, frameId: mem.id, ts: Date.now() });
    },
    [focusedFrameId, viewMode]
  );

  const focusedMemory = memories.find((m) => m.id === focusedFrameId) || null;
  const currentGalleryFrameId = isGalleryFrameId(focusedMemory?.frameId)
    ? focusedMemory.frameId
    : null;
  const focusedGalleryPosition = getGalleryTourPosition(currentGalleryFrameId);

  // Move smoothly from the current Memory Hall frame to the previous (-1) or next (+1) frame
  const handleStepGalleryFrame = useCallback(
    (direction = 1) => {
      const targetFrameId = getAdjacentGalleryFrameId(currentGalleryFrameId, direction);
      const targetMem = memories.find((m) => m.frameId === targetFrameId);
      const focusData = getGalleryFrameFocusData(targetFrameId);
      if (!targetMem || !focusData) return;

      soundManager.playChimeSound();
      setIsTransitioning(false);
      setIsInHouse(true);
      setViewMode('first-person');
      setActiveRoom('Memory Gallery');
      setFrameZoom(0);
      setFocusedFrameId(targetMem.id);
      setFrameFocusTarget({ ...focusData, frameId: targetMem.id, ts: Date.now() });
    },
    [currentGalleryFrameId, memories]
  );

  // Switch between Couple Entrance, First-Person Walk, Exterior 360°, Dollhouse Cutaway, Aerial, or Room Showcases
  const handleChangeView = (nextView) => {
    if (nextView === 'cinematic-film') {
      handleStartCinematic();
      return;
    }
    clearEnterTransition();
    if (nextView !== 'village-aerial') {
      setWelcomePhase('done');
    }
    soundManager.playSwitchSound();
    if (nextView !== 'village-aerial' && isFireworksActive) {
      setIsFireworksActive(false);
      if (preFireworksAtmosphereRef.current && preFireworksAtmosphereRef.current !== 'night') {
        setAtmosphereMode(preFireworksAtmosphereRef.current);
      }
    } else if (nextView === 'village-aerial' && !isFireworksActive) {
      setIsFireworksActive(true);
      setAtmosphereMode((curr) => {
        preFireworksAtmosphereRef.current = curr;
        return curr === 'day' ? 'night' : curr;
      });
    }
    setFocusedFrameId(null);
    setFrameFocusTarget(null);
    setFrameZoom(0);

    if (nextView === 'couple-entrance') {
      setIsTransitioning(false);
      setIsInHouse(false);
      setViewMode('couple-entrance');
      setActiveRoom("Front Porch");
      return;
    }

    if (nextView === 'first-person') {
      if (!isInHouse) {
        handleEnterWorld();
        return;
      }
      setIsTransitioning(false);
      setIsInHouse(true);
      setViewMode('first-person');
      setActiveRoom("Lovely Living Room");
      return;
    }

    if (nextView === 'tv-watch') {
      startTvAutoplay();
      setIsTransitioning(false);
      setIsInHouse(true);
      setDoorsState({
        mainDoor: false,
        bedroomDoor: false,
        galleryDoor: false,
        celebrationDoor: false,
        dreamsDoor: false
      });
      setViewMode('tv-watch');
      setActiveRoom("Couple Sofa & TV View");
      return;
    }

    if (nextView.startsWith('room-')) {
      setDoorsState({
        mainDoor: false,
        bedroomDoor: false,
        galleryDoor: false,
        celebrationDoor: false,
        dreamsDoor: false
      });
    }

    setViewMode(nextView);
    if (nextView === 'vehicle-car') {
      setIsTransitioning(false);
      setIsInHouse(false);
      setTrackedVehicleId(null);
      setActiveRoom("Mahindra XUV300 (Driveway)");
    } else if (nextView === 'vehicle-bike') {
      setIsTransitioning(false);
      setIsInHouse(false);
      setTrackedVehicleId(null);
      setActiveRoom("Hero XPulse 200 (Driveway)");
    } else if (nextView === 'vehicle-road') {
      setIsTransitioning(false);
      setIsInHouse(false);
      setTrackedVehicleId((prev) => prev || 'road-car-east-1');
      setActiveRoom("Village Road Traffic");
    } else {
      setTrackedVehicleId(null);
      if (nextView === 'dollhouse') setActiveRoom("3D Dollhouse Cutaway");
      else if (nextView === 'aerial') setActiveRoom("Top-Down Aerial View");
      else if (nextView === 'exterior-orbit') setActiveRoom("Full House Exterior");
      else if (nextView === 'village-aerial') setActiveRoom("Village Overview");
      else if (nextView === 'village-top') setActiveRoom("Top View of Village");
      else if (nextView === 'room-living') setActiveRoom("Lovely Living Room");
      else if (nextView === 'room-corner') setActiveRoom("Hall Corner View");
      else if (nextView === 'room-bedroom') setActiveRoom("Master Bedroom");
      else if (nextView === 'room-gallery') setActiveRoom("Memory Gallery");
      else if (nextView === 'room-celebration') setActiveRoom("Celebration Room");
      else if (nextView === 'room-dreams') setActiveRoom("Musical Room");
    }
  };

  const handleSelectVehicle = useCallback((vehicleView, roadId = null) => {
    setTrackedVehicleId(roadId);
    actionsRef.current.handleChangeView?.(vehicleView);
  }, []);

  const handleStartCinematic = useCallback(
    (forceRestart = false) => {
      primeTvVideoPlayback(true);
      clearEnterTransition();
      setWelcomePhase('done');
      setFocusedFrameId(null);
      setFrameFocusTarget(null);
      setFrameZoom(0);
      setSelectedMemory(null);
      setIsLoveLetterOpen(false);
      setIsAdminOpen(false);
      setShowMinimap(false);
      setIsTvModalOpen(false);
      setTrackedVehicleId(null);
      setIsTransitioning(false);
      setIsInHouse(false);

      const isExplicitRestart = forceRestart === true;
      const resumeTime =
        !isExplicitRestart && !isCinematicCompleted && pausedCinemaTimeRef.current > 0.5
          ? pausedCinemaTimeRef.current
          : 0;
      pausedCinemaTimeRef.current = 0;
      if (resumeTime === 0) {
        CINEMATIC_TIMELINE_STATE.songSec = 0;
        setCinemaTvResetNonce((n) => n + 1);
      }

      const targetShot =
        findCinematicShotAtTime(cinematicShots, resumeTime) || cinematicShots[0] || null;
      setCinematicShotIndex(targetShot ? targetShot.index : 0);
      setIsCinematicPlaying(true);
      setIsCinematicCompleted(false);
      setIsCinematicTvEnded(false);
      setCinematicSeekReq({ time: resumeTime, ts: Date.now() });

      if (targetShot) {
        setAtmosphereMode(targetShot.atmosphere);
        setIsFireworksActive(Boolean(targetShot.fireworks));
        setDoorsState(targetShot.doors);
        setActiveRoom(targetShot.title);
      }
      setViewMode('cinematic-film');
      soundManager.setCinematicSuppressed(true);
      // Try locking hardware mobile orientation to landscape when starting Cinema playback
      if (isTouchMobileDevice() && typeof document !== 'undefined') {
        try {
          const el = document.documentElement;
          const reqFs = el.requestFullscreen?.() || el.webkitRequestFullscreen?.();
          Promise.resolve(reqFs)
            .then(() => window.screen?.orientation?.lock?.('landscape')?.catch?.(() => {}))
            .catch(() => {
              window.screen?.orientation?.lock?.('landscape')?.catch?.(() => {});
            });
        } catch {
          // Fallback CSS horizontal cinema rotation handles iOS / non-fullscreen browsers
        }
      }
      if (targetShot?.tvOn) {
        startTvAutoplay();
      } else {
        stopTvPlayback();
      }
    },
    [clearEnterTransition, cinematicShots, isCinematicCompleted, startTvAutoplay, stopTvPlayback]
  );

  const handleExitCinematic = useCallback(() => {
    primeTvVideoPlayback(false);
    if (!isCinematicPlaying && !isCinematicCompleted && CINEMATIC_TIMELINE_STATE.elapsedSec > 0.5) {
      pausedCinemaTimeRef.current = CINEMATIC_TIMELINE_STATE.elapsedSec;
    } else if (isCinematicCompleted) {
      pausedCinemaTimeRef.current = 0;
    }
    try {
      window.screen?.orientation?.unlock?.();
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch?.(() => {});
      }
    } catch {
      // Ignore fullscreen/orientation cleanup failures
    }
    soundManager.playSwitchSound();
    stopTvPlayback();
    setIsCinematicPlaying(false);
    setIsCinematicCompleted(false);
    setIsTransitioning(false);
    setIsInHouse(false);
    setDoorsState({
      mainDoor: false,
      bedroomDoor: false,
      galleryDoor: false,
      celebrationDoor: false,
      dreamsDoor: false
    });
    setViewMode('village-aerial');
    setAtmosphereMode('night');
    setIsFireworksActive(true);
    setActiveRoom('Village Overview');
    if (isTouchMobileDevice()) {
      setWelcomePhase('invitation');
    }
  }, [isCinematicPlaying, isCinematicCompleted, stopTvPlayback]);

  const handleCinematicShotChange = useCallback(
    (shot) => {
      if (!shot) return;
      setCinematicShotIndex(shot.index);
      setAtmosphereMode(shot.atmosphere);
      setIsFireworksActive(Boolean(shot.fireworks));
      if (shot.doors) {
        setDoorsState(shot.doors);
      }
      setActiveRoom(shot.title);
      if (shot.tvOn) {
        if (shot.id === 'couple-sofa-tv-starts') {
          setIsCinematicTvEnded(false);
        }
        startTvAutoplay();
      } else {
        stopTvPlayback();
      }
    },
    [startTvAutoplay, stopTvPlayback]
  );

  const handleToggleDoor = useCallback((doorKey, val) => {
    setDoorsState((prev) => ({
      ...prev,
      [doorKey]: typeof val === 'boolean' ? val : !prev[doorKey]
    }));
  }, []);

  const handleAutoOpenDoor = useCallback((doorKey) => {
    setDoorsState((prev) => (prev[doorKey] ? prev : { ...prev, [doorKey]: true }));
  }, []);

  const handleAutoCloseDoor = useCallback((doorKey) => {
    setDoorsState((prev) => (prev[doorKey] ? { ...prev, [doorKey]: false } : prev));
  }, []);

  const actionsRef = useRef({});
  actionsRef.current = { handleEnterWorld, handleChangeView, handleExitCinematic };

  // Keyboard shortcuts: Walk Inside (I), Minimap (M), Customize (C), Exit modals / cinema / frame view / room -> Hall (Escape)
  useEffect(() => {
    const handleKey = (e) => {
      if (e.repeat) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (
        (e.code === 'KeyI' || (e.code === 'Enter' && welcomePhase === 'invitation')) &&
        !isModalOpen &&
        !isTransitioning &&
        !isTransitioningRef.current &&
        viewMode !== 'first-person' &&
        viewMode !== 'tv-watch' &&
        viewMode !== 'cinematic-film'
      ) {
        soundManager.startMusic();
        soundManager.playDoorSound();
        if (!isInHouse) {
          actionsRef.current.handleEnterWorld();
        } else {
          actionsRef.current.handleChangeView('first-person');
        }
        return;
      }
      if (e.code === 'Escape') {
        if (isModalOpen) {
          e.preventDefault();
          setSelectedMemory(null);
          setIsLoveLetterOpen(false);
          setIsAdminOpen(false);
          setShowMinimap(false);
          setIsTvModalOpen(false);
          return;
        }
        if (viewMode === 'cinematic-film') {
          e.preventDefault();
          actionsRef.current.handleExitCinematic?.();
          return;
        }
        if (focusedFrameId || frameFocusTarget) {
          e.preventDefault();
          soundManager.playSwitchSound();
          setFocusedFrameId(null);
          setFrameFocusTarget(null);
          setFrameZoom(0);
          return;
        }
        if (viewMode === 'tv-watch') {
          e.preventDefault();
          soundManager.playSwitchSound();
          setViewMode('first-person');
          setActiveRoom('Lovely Living Room');
          return;
        }
        const isSideRoomView =
          viewMode === 'room-bedroom' ||
          viewMode === 'room-gallery' ||
          viewMode === 'room-celebration' ||
          viewMode === 'room-dreams';
        const isSideRoomWalk =
          isInHouse && viewMode === 'first-person' && activeRoom !== 'Lovely Living Room';

        if (isSideRoomView || isSideRoomWalk) {
          e.preventDefault();
          soundManager.playSwitchSound();
          setIsTransitioning(false);
          setIsInHouse(true);
          setViewMode('first-person');
          setActiveRoom('Lovely Living Room');
          setDoorsState({
            mainDoor: false,
            bedroomDoor: false,
            galleryDoor: false,
            celebrationDoor: false,
            dreamsDoor: false
          });
          setTeleportTarget([0.15, 1.7, 3.2, 0.205, 0.04]);
          return;
        }
      }
      if (e.code === 'KeyM' && isInHouse) {
        setShowMinimap((prev) => !prev);
      }
      if (e.code === 'KeyC') {
        setIsAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    isInHouse,
    isTransitioning,
    viewMode,
    isModalOpen,
    welcomePhase,
    stopTvPlayback,
    focusedFrameId,
    frameFocusTarget,
    activeRoom
  ]);

  // Raycast Object Click Trigger (supports both crosshair E-key/click and R3F click)
  const handleInteract = useCallback(() => {
    if (hoveredInteract && hoveredInteract.object) {
      const obj = hoveredInteract.object;
      if (typeof obj.userData?.onInteract === 'function') {
        obj.userData.onInteract();
      } else if (typeof obj.onClick === 'function') {
        obj.onClick();
      } else if (obj.__r3f?.handlers?.onClick) {
        obj.__r3f.handlers.onClick({ stopPropagation: () => {} });
      }
    }
  }, [hoveredInteract]);

  const handleOpenLoveLetter = useCallback(() => setIsLoveLetterOpen(true), []);
  const handleTeleportComplete = useCallback(() => setTeleportTarget(null), []);
  const handleClearFrameFocus = useCallback(() => {
    setFocusedFrameId(null);
    setFrameFocusTarget(null);
    setFrameZoom(0);
  }, []);
  const handleToggleTvPower = useCallback(() => setIsTvOn((prev) => !prev), []);
  const handleOpenTvModal = useCallback(() => setIsTvModalOpen(true), []);
  const handleCinematicTvFinished = useCallback(() => setIsCinematicTvEnded(true), []);
  const handleCinematicComplete = useCallback(() => {
    pausedCinemaTimeRef.current = 0;
    setIsCinematicPlaying(false);
    setIsCinematicCompleted(true);
    stopTvPlayback();
  }, [stopTvPlayback]);

  const isPortraitHorizontalCinema =
    isTouchOrMobile &&
    viewMode === 'cinematic-film' &&
    viewportSize.height > viewportSize.width;

  const cinemaStageStyle = isPortraitHorizontalCinema
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewportSize.height}px`,
        height: `${viewportSize.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
        zIndex: 45
      }
    : undefined;

  return (
    <div
      data-tv-playback-state={tvPlaybackState}
      data-bg-music-state={
        bgMusicStatus.isCinematicSuppressed
          ? 'suppressed-cinema'
          : bgMusicStatus.isUserMuted
          ? 'muted'
          : bgMusicStatus.isPlayingMusic
          ? 'playing'
          : 'awaiting-gesture'
      }
      data-bg-music-volume={String(bgMusicStatus.volume)}
      className="relative w-screen h-screen overflow-hidden bg-stone-950 font-sans select-none"
    >
      <div
        data-mobile-horizontal-cinema={isPortraitHorizontalCinema ? 'true' : 'false'}
        style={cinemaStageStyle}
        className={isPortraitHorizontalCinema ? 'overflow-hidden bg-stone-950 select-none' : 'relative w-full h-full'}
      >
        {/* 3D WebGL Canvas Scene */}
        <Scene
        viewMode={viewMode}
        atmosphereMode={atmosphereMode}
        isFireworksActive={isFireworksActive}
        canRevealWish={true}
        qualityTier={qualityTier}
        onAutoDowngradeQuality={handleAutoDowngradeQuality}
        isInHouse={isInHouse}
        isTransitioning={isTransitioning}
        onEnterComplete={handleEnterComplete}
        isModalOpen={isModalOpen}
        doorsState={doorsState}
        onToggleDoor={handleToggleDoor}
        onAutoOpenDoor={handleAutoOpenDoor}
        onAutoCloseDoor={handleAutoCloseDoor}
        memories={memories}
        onSelectMemory={handleSelectMemory}
        onOpenLoveLetter={handleOpenLoveLetter}
        profile={profile}
        onHoverInteract={setHoveredInteract}
        onInteract={handleInteract}
        mobileInputRef={mobileInputRef}
        activeRoom={activeRoom}
        onRoomChange={setActiveRoom}
        teleportTarget={teleportTarget}
        onTeleportComplete={handleTeleportComplete}
        frameFocusTarget={frameFocusTarget}
        frameZoom={frameZoom}
        onChangeFrameZoom={handleChangeFrameZoom}
        onClearFrameFocus={handleClearFrameFocus}
        focusedFrameId={focusedFrameId}
        onStepGalleryFrame={handleStepGalleryFrame}
        tvVideo={tvVideo}
        isTvOn={isTvOn}
        onToggleTvPower={handleToggleTvPower}
        onToggleTvPlay={handleToggleTvPlay}
        onToggleTvMute={handleToggleTvMute}
        onOpenTvModal={handleOpenTvModal}
        trackedVehicleId={trackedVehicleId}
        onSelectVehicle={handleSelectVehicle}
        cinematicShots={cinematicShots}
        cinematicShot={activeCinematicShot}
        isCinematicPlaying={isCinematicPlaying}
        cinematicSeekReq={cinematicSeekReq}
        onCinematicShotChange={handleCinematicShotChange}
        onCinematicComplete={handleCinematicComplete}
        tvPlaybackState={tvPlaybackState}
        cinemaTvResetNonce={cinemaTvResetNonce}
        isCinematicTvEnded={isCinematicTvEnded}
        onCinematicTvFinished={handleCinematicTvFinished}
      />

      {/* Automated Multi-Scene Cinematic Video Mode + WebM Recorder */}
      {viewMode === 'cinematic-film' && (
        <Suspense fallback={null}>
          <CinematicPlayerOverlay
            active={true}
            isMobile={isTouchOrMobile}
            profile={profile}
            shots={cinematicShots}
            activeShotIndex={cinematicShotIndex}
            totalDuration={cinematicTotalDuration}
            isPlaying={isCinematicPlaying}
            isCompleted={isCinematicCompleted}
            restartTs={cinematicSeekReq?.time === 0 ? cinematicSeekReq?.ts : 0}
            onTogglePlay={() => {
              if (isCinematicCompleted) {
                primeTvVideoPlayback(true);
                pausedCinemaTimeRef.current = 0;
                setIsCinematicCompleted(false);
                setIsCinematicPlaying(true);
                setIsCinematicTvEnded(false);
                setCinemaTvResetNonce((n) => n + 1);
                stopTvPlayback();
                setCinematicSeekReq({ time: 0, ts: Date.now() });
                return;
              }
              setIsCinematicPlaying((prev) => {
                if (prev) {
                  pausedCinemaTimeRef.current = CINEMATIC_TIMELINE_STATE.elapsedSec;
                } else {
                  primeTvVideoPlayback(true);
                }
                return !prev;
              });
            }}
            onSeekShot={(shot) => {
              primeTvVideoPlayback(true);
              pausedCinemaTimeRef.current = shot.startSec;
              setIsCinematicCompleted(false);
              setIsCinematicPlaying(true);
              setIsCinematicTvEnded(false);
              if (!shot.tvOn || shot.id === 'couple-sofa-tv-starts' || shot.id === 'tv-full-video-playback') {
                setCinemaTvResetNonce((n) => n + 1);
              }
              if (shot.tvOn) startTvAutoplay();
              else stopTvPlayback();
              setCinematicSeekReq({ time: shot.startSec, ts: Date.now() });
            }}
            onRestart={() => {
              primeTvVideoPlayback(true);
              pausedCinemaTimeRef.current = 0;
              setIsCinematicCompleted(false);
              setIsCinematicPlaying(true);
              setIsCinematicTvEnded(false);
              setCinemaTvResetNonce((n) => n + 1);
              stopTvPlayback();
              setCinematicSeekReq({ time: 0, ts: Date.now() });
            }}
            onExit={handleExitCinematic}
          />
        </Suspense>
      )}
      </div>

      {/* Welcome Invitation Displayed Immediately Over Village Overview */}
      <WelcomeInvitationFrame
        active={welcomePhase === 'invitation' && !isInHouse && !isTransitioning && viewMode === 'village-aerial'}
        profile={profile}
        onMoveForward={() => {
          soundManager.initAutoStart();
          soundManager.playDoorSound();
          handleEnterWorld();
        }}
        onExploreVillage={() => {
          soundManager.initAutoStart();
          setWelcomePhase('done');
        }}
        onWatchCinematic={handleStartCinematic}
      />

      {/* Outside Entrance Overlay (Hidden immediately when entering or watching Cinema) */}
      {!isInHouse && !isTransitioning && viewMode !== 'cinematic-film' && (
        <EntranceOverlay
          profile={profile}
          viewMode={viewMode}
          atmosphereMode={atmosphereMode}
          onCycleAtmosphere={handleCycleAtmosphere}
          qualityTier={qualityTier}
          onCycleQuality={handleCycleQuality}
          onChangeView={handleChangeView}
          onEnterWorld={handleEnterWorld}
          onOpenCustomizer={() => setIsAdminOpen(true)}
          isTransitioning={isTransitioning}
          isIntroActive={welcomePhase !== 'done' && viewMode === 'village-aerial'}
        />
      )}

      {/* In-Game HUD (During First-Person exploration & Overview modes) */}
      {isInHouse && viewMode !== 'cinematic-film' && (
        <HUD
          currentRoom={activeRoom}
          viewMode={viewMode}
          atmosphereMode={atmosphereMode}
          onCycleAtmosphere={handleCycleAtmosphere}
          qualityTier={qualityTier}
          onCycleQuality={handleCycleQuality}
          onChangeView={handleChangeView}
          hoveredInteract={hoveredInteract}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onToggleMinimap={() => setShowMinimap((m) => !m)}
          showMinimap={showMinimap}
          profile={profile}
          focusedGalleryPosition={focusedGalleryPosition}
          hasFocusedFrame={Boolean(focusedMemory)}
          frameZoom={frameZoom}
          onChangeFrameZoom={handleChangeFrameZoom}
          onStepGalleryFrame={handleStepGalleryFrame}
          isTouchDevice={isTouchOrMobile}
          onOpenFocusedFrame={() => focusedMemory && setSelectedMemory(focusedMemory)}
          onSetFocusedFramePhoto={(file) =>
            focusedMemory &&
            handleSetFramePhoto(
              { memoryId: focusedMemory.id, frameId: focusedMemory.frameId },
              file
            )
          }
          onClearFrameFocus={() => {
            setFocusedFrameId(null);
            setFrameFocusTarget(null);
            setFrameZoom(0);
          }}
        />
      )}

      {/* Mobile Touch Joystick & Look Surface (Portrait + Landscape Mobile & Touch Devices) */}
      {isTouchOrMobile && isInHouse && viewMode === 'first-person' && !isModalOpen && (
        <MobileControls
          inputRef={mobileInputRef}
          onInteract={handleInteract}
          interactPrompt={hoveredInteract?.prompt}
        />
      )}

      {/* Clean Photo Viewer Modal */}
      {selectedMemory && (
        <Suspense fallback={null}>
          <MemoryModal
            memory={selectedMemory}
            allMemories={memories}
            onClose={() => setSelectedMemory(null)}
            onNavigate={(m) => {
              setSelectedMemory(m);
              const focusData = isGalleryFrameId(m?.frameId)
                ? getGalleryFrameFocusData(m.frameId)
                : null;
              if (focusData) {
                setFrameZoom(0);
                setFocusedFrameId(m.id);
                setFrameFocusTarget({ ...focusData, frameId: m.id, ts: Date.now() });
              }
            }}
            onUpdateMemory={handleUpdateSingleMemory}
            onOpenFullCustomizer={() => setIsAdminOpen(true)}
          />
        </Suspense>
      )}

      {/* Living Room TV Video Upload & Control Modal */}
      {isTvModalOpen && (
        <Suspense fallback={null}>
          <TVVideoModal
            tvVideo={tvVideo}
            isTvOn={isTvOn}
            onTogglePower={() => setIsTvOn((prev) => !prev)}
            onSelectVideoFile={handleSelectTvVideoFile}
            onSelectVideoUrl={handleSelectTvVideoUrl}
            onTogglePlay={handleToggleTvPlay}
            onToggleMute={handleToggleTvMute}
            onRemoveVideo={handleRemoveTvVideo}
            onClose={() => setIsTvModalOpen(false)}
          />
        </Suspense>
      )}

      {/* Bedside Love Letter Modal */}
      {isLoveLetterOpen && (
        <Suspense fallback={null}>
          <LoveLetterModal
            profile={profile}
            onClose={() => setIsLoveLetterOpen(false)}
          />
        </Suspense>
      )}

      {/* Dedicated Post-Development Admin Customization Panel */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminCustomizationPanel
            profile={profile}
            setProfile={setProfile}
            memories={memories}
            setMemories={setMemories}
            onSetFramePhoto={handleSetFramePhoto}
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
            tvVideo={tvVideo}
            onSelectTvVideoFile={handleSelectTvVideoFile}
            onSelectTvVideoUrl={handleSelectTvVideoUrl}
            onRemoveTvVideo={handleRemoveTvVideo}
          />
        </Suspense>
      )}

      {/* Architectural Floor Plan Minimap */}
      {showMinimap && (
        <Suspense fallback={null}>
          <Minimap
            currentRoom={activeRoom}
            onTeleportRoom={(pos) => {
              setViewMode('first-person');
              setTeleportTarget(pos);
            }}
            onClose={() => setShowMinimap(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
