import * as THREE from 'three';

// Cache generated textures and decoded images so frames render instantaneously
const textureCache = new Map();
const loadedImageCache = new Map();

function cloneWithRepeat(baseKey, createBase, repeatX, repeatY, wrapT = THREE.RepeatWrapping) {
  const cloneKey = `${baseKey}_${repeatX}_${repeatY}`;
  if (textureCache.has(cloneKey)) return textureCache.get(cloneKey);

  let base = textureCache.get(baseKey);
  if (!base) {
    base = createBase();
    textureCache.set(baseKey, base);
  }
  const cloned = base.clone();
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = wrapT;
  cloned.repeat.set(repeatX, repeatY);
  cloned.needsUpdate = true;
  textureCache.set(cloneKey, cloned);
  return cloned;
}

/**
 * Creates a rich hardwood parquet/plank floor texture (512x512 low-VRAM tile)
 */
export function getWoodFloorTexture() {
  if (textureCache.has('wood_floor')) return textureCache.get('wood_floor');

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base warm oak background
  ctx.fillStyle = '#4a2f1b';
  ctx.fillRect(0, 0, size, size);

  const plankHeight = 64;
  const numPlanks = size / plankHeight;

  for (let i = 0; i < numPlanks; i++) {
    const y = i * plankHeight;
    const toneVariation = Math.sin(i * 1.5) * 15;
    const r = Math.min(255, Math.max(0, 85 + toneVariation));
    const g = Math.min(255, Math.max(0, 52 + toneVariation * 0.7));
    const b = Math.min(255, Math.max(0, 30 + toneVariation * 0.5));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, plankHeight);

    ctx.fillStyle = 'rgba(30, 15, 5, 0.15)';
    for (let gr = 0; gr < 8; gr++) {
      ctx.fillRect(0, y + (gr * plankHeight) / 8 + 2, size, 1.5);
    }

    ctx.fillStyle = 'rgba(15, 8, 3, 0.6)';
    ctx.fillRect(0, y + plankHeight - 2, size, 2);

    const jointOffset = (i % 3) * 340;
    for (let j = 0; j < 3; j++) {
      const x = (jointOffset + j * 400) % size;
      ctx.fillRect(x, y, 2, plankHeight);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.anisotropy = 8;

  textureCache.set('wood_floor', texture);
  return texture;
}

function createScaledWallCanvas(size = 512, scale = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  return { canvas, ctx, drawSize: size / scale };
}

function finalizeRoomTexture(canvas, cacheKey, repeatX = 3, repeatY = 1, clampY = false, srgb = true) {
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = clampY ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (repeatX !== 1 || repeatY !== 1) texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 8;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Creates warm, attractive Champagne-Rose Silk wallpaper for the Lovely Room (Living Hall)
 */
export function getLivingRoomWallTexture() {
  if (textureCache.has('living_wall_lovely')) return textureCache.get('living_wall_lovely');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#fcf1ed');
  grad.addColorStop(0.55, '#f5dfd8');
  grad.addColorStop(1, '#eccdc3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 24) {
    ctx.fillStyle = x % 48 === 0 ? 'rgba(255, 250, 246, 0.24)' : 'rgba(218, 174, 152, 0.14)';
    ctx.fillRect(x, 0, 12, size);
    ctx.fillStyle = 'rgba(212, 168, 106, 0.2)';
    ctx.fillRect(x, 0, 1, size);
  }

  return finalizeRoomTexture(canvas, 'living_wall_lovely', 3, 1, false, true);
}

/**
 * Creates Deep Velvet-Aubergine & Dark Walnut Accent Wall texture behind the TV
 */
export function getTvFeatureWallTexture() {
  if (textureCache.has('tv_feature_wall')) return textureCache.get('tv_feature_wall');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createRadialGradient(128, 128, 15, 128, 128, 210);
  grad.addColorStop(0, '#270d1c');
  grad.addColorStop(0.65, '#190812');
  grad.addColorStop(1, '#10040b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 14) {
    ctx.fillStyle = 'rgba(255, 215, 224, 0.04)';
    ctx.fillRect(x, 0, 6, size);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(x + 6, 0, 2, size);
    if (x % 56 === 0) {
      ctx.fillStyle = 'rgba(223, 183, 108, 0.16)';
      ctx.fillRect(x + 8, 0, 1, size);
    }
  }

  return finalizeRoomTexture(canvas, 'tv_feature_wall', 2, 1, false, true);
}

/**
 * Creates serene Mint-Sage Pearl wallpaper for Master Bedroom (distinct from Living Hall)
 */
export function getBedroomWallTexture() {
  if (textureCache.has('bedroom_wall_sage')) return textureCache.get('bedroom_wall_sage');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#e3f1ea');
  grad.addColorStop(0.55, '#d1e7dc');
  grad.addColorStop(1, '#bed9cb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < size; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  return finalizeRoomTexture(canvas, 'bedroom_wall_sage', 3, 1, false, true);
}

/**
 * Creates Museum Sky-Slate Teal wallpaper for Memory Gallery
 */
export function getGalleryWallTexture() {
  if (textureCache.has('gallery_wall_teal')) return textureCache.get('gallery_wall_teal');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#dae7ee');
  grad.addColorStop(0.65, '#c2d8e4');
  grad.addColorStop(1, '#315463');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#254350';
  ctx.fillRect(0, 195, size, 61);
  ctx.fillStyle = 'rgba(223, 183, 108, 0.72)';
  ctx.fillRect(0, 193, size, 3);

  return finalizeRoomTexture(canvas, 'gallery_wall_teal', 3, 1, true, true);
}

/**
 * Creates Golden Apricot-Peach Celebration wallpaper for Celebration Room
 */
export function getCelebrationWallTexture() {
  if (textureCache.has('celebration_wall_peach')) return textureCache.get('celebration_wall_peach');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#fde9d4');
  grad.addColorStop(0.55, '#fad5b1');
  grad.addColorStop(1, '#f4be8c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 32) {
    ctx.fillStyle = 'rgba(255, 251, 235, 0.28)';
    ctx.fillRect(x, 0, 9, size);
    ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
    ctx.fillRect(x + 9, 0, 1, size);
  }

  return finalizeRoomTexture(canvas, 'celebration_wall_peach', 3, 1, false, true);
}

/**
 * Creates Acoustic Lavender-Indigo wallpaper for the Musical Room
 */
export function getMusicalWallTexture() {
  if (textureCache.has('musical_wall_indigo')) return textureCache.get('musical_wall_indigo');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#e5e2fa');
  grad.addColorStop(0.6, '#cfcaf2');
  grad.addColorStop(1, '#4c4178');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#362e59';
  ctx.fillRect(0, 198, size, 58);
  ctx.fillStyle = 'rgba(223, 183, 108, 0.78)';
  ctx.fillRect(0, 196, size, 3);

  return finalizeRoomTexture(canvas, 'musical_wall_indigo', 3, 1, true, true);
}

/**
 * Creates intricate Persian / Boho romantic rug texture (1024x768 crisp tile)
 */
export function getRugTexture() {
  if (textureCache.has('rug_texture')) return textureCache.get('rug_texture');

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  ctx.fillStyle = '#6b1724';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#dfb76c';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 364);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(25, 25, 462, 334);

  const corners = [
    [35, 35],
    [477, 35],
    [35, 349],
    [477, 349]
  ];
  ctx.fillStyle = '#dfb76c';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#dfb76c';
  ctx.beginPath();
  ctx.ellipse(256, 192, 95, 65, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.ellipse(256, 192, 70, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff1f2';
  ctx.beginPath();
  ctx.arc(256, 192, 20, 0, Math.PI * 2);
  ctx.fill();

  return finalizeRoomTexture(canvas, 'rug_texture', 1, 1, false, false);
}

/**
 * Creates marble texture for coffee table (512x512 crisp tile)
 */
export function getMarbleTexture() {
  if (textureCache.has('marble')) return textureCache.get('marble');

  const { canvas, ctx, drawSize: size } = createScaledWallCanvas(512, 2);

  ctx.fillStyle = '#fafaf9';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(180, 180, 180, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    let x = ((i * 47 + 19) % size);
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += 16 + ((i * 7 + y) % 14);
      x += Math.sin(y * 0.08 + i) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return finalizeRoomTexture(canvas, 'marble', 1, 1, false, false);
}

/**
 * Creates an elegant memory canvas texture for photo frames
 */
const READY_CACHE_NAME = 'romantic-museum-media-v1';
const failedFastFrameUrls = new Set();
const warmedMediaUrls = new Set();

export function resolveFastFrameUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('/custom/frames/') && !failedFastFrameUrls.has(url)) {
    return `/custom/frames-web/${url.slice('/custom/frames/'.length)}`;
  }
  return url;
}

function persistUrlToCacheStorage(fastUrl) {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  if (!fastUrl || fastUrl.startsWith('data:') || fastUrl.startsWith('blob:')) return;
  if (warmedMediaUrls.has(fastUrl)) return;
  warmedMediaUrls.add(fastUrl);
  window.caches
    .open(READY_CACHE_NAME)
    .then(async (cache) => {
      const existing = await cache.match(fastUrl);
      if (existing) return;
      const resp = await fetch(fastUrl, { cache: 'force-cache' });
      if (resp && resp.ok) {
        await cache.put(fastUrl, resp.clone());
      }
    })
    .catch(() => {});
}

function getOrStartMemoryImage(url) {
  if (!url || typeof window === 'undefined') return null;
  const existing = loadedImageCache.get(url);
  if (existing) return existing;

  const img = new Image();
  img.decoding = 'async';
  const fastUrl = resolveFastFrameUrl(url);
  const targetUrl = fastUrl || url;
  if (/^https?:\/\//i.test(targetUrl) && !targetUrl.startsWith(window.location.origin)) {
    img.crossOrigin = 'anonymous';
  }
  img.addEventListener('error', () => {
    if (fastUrl !== url && !img.dataset.fallbackTried) {
      img.dataset.fallbackTried = '1';
      failedFastFrameUrls.add(url);
      img.src = url;
    }
  });
  img.addEventListener(
    'load',
    () => {
      const resolvedSrc = img.currentSrc || img.src || targetUrl;
      try {
        const pathname = new URL(resolvedSrc, window.location.origin).pathname;
        persistUrlToCacheStorage(pathname);
      } catch {
        persistUrlToCacheStorage(targetUrl);
      }
    },
    { once: true }
  );
  img.src = targetUrl;
  loadedImageCache.set(url, img);
  if (typeof img.decode === 'function') {
    img.decode().catch(() => {});
  }
  return img;
}

export function invalidateMemoryTexture(memoryId) {
  for (const key of Array.from(textureCache.keys())) {
    if (key.startsWith(`memory_${memoryId}_`)) {
      textureCache.delete(key);
    }
  }
}

function drawImageCoverToCanvas(ctx, canvas, img) {
  const hRatio = canvas.width / img.width;
  const vRatio = canvas.height / img.height;
  const ratio = Math.max(hRatio, vRatio);
  const centerShiftX = (canvas.width - img.width * ratio) / 2;
  const centerShiftY = (canvas.height - img.height * ratio) / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    img,
    0,
    0,
    img.width,
    img.height,
    centerShiftX,
    centerShiftY,
    img.width * ratio,
    img.height * ratio
  );
}

// Pre-warm and off-thread decode synced frame photos across all rooms in visibility order
export function preloadMemoryImages(memories = []) {
  if (typeof window === 'undefined' || !Array.isArray(memories)) return;
  const roomPriority = {
    'living-room': 0,
    bedroom: 1,
    celebration: 2,
    'future-dreams': 3,
    dreams: 3,
    gallery: 4
  };
  const sorted = [...memories].sort(
    (a, b) => (roomPriority[a?.roomId] ?? 5) - (roomPriority[b?.roomId] ?? 5)
  );
  // Pre-warm welcome avatar + every room's frame image
  getOrStartMemoryImage('/couple_photo.jpg');
  for (const mem of sorted) {
    const url = mem?.imageUrl;
    if (!url) continue;
    getOrStartMemoryImage(url);
  }
}

export function createMemoryCanvasTexture(memory, maxSize = 1024, anisotropy = 8, aspect = 1) {
  const url = memory.imageUrl || '';
  const safeAspect = Number.isFinite(aspect) && aspect > 0.2 ? aspect : 1;
  const aspectTag = Math.round(safeAspect * 100);
  const imgHash = url ? `${url.length}_${url.slice(0, 32)}_${url.slice(-40)}` : '';
  const cacheKey = `memory_${memory.id}_${maxSize}_${aspectTag}_${imgHash}`;
  if (textureCache.has(cacheKey)) {
    const cachedTex = textureCache.get(cacheKey);
    const safeAniso = Math.min(16, Math.max(2, anisotropy));
    if (cachedTex.anisotropy !== safeAniso) {
      cachedTex.anisotropy = safeAniso;
    }
    return cachedTex;
  }

  const canvas = document.createElement('canvas');
  if (safeAspect >= 1) {
    canvas.width = maxSize;
    canvas.height = Math.max(256, Math.round(maxSize / safeAspect));
  } else {
    canvas.height = maxSize;
    canvas.width = Math.max(256, Math.round(maxSize * safeAspect));
  }
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, Math.max(2, anisotropy));
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  let photoPainted = false;
  const paintDecodedImage = (loadedImg) => {
    if (!loadedImg || !loadedImg.naturalWidth) return;
    drawImageCoverToCanvas(ctx, canvas, loadedImg);
    photoPainted = true;
    texture.needsUpdate = true;
  };

  const cachedImg = url ? loadedImageCache.get(url) : null;
  if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
    paintDecodedImage(cachedImg);
    textureCache.set(cacheKey, texture);
    return texture;
  }

  // Paint a clean dark velvet archival surface (never a jarring loading ring) while decoding completes
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#18141a');
  grad.addColorStop(1, '#0e0c10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawFallback(ctx, Math.min(canvas.width, canvas.height));
  texture.needsUpdate = true;

  if (url) {
    const img = getOrStartMemoryImage(url);
    const handleReady = () => {
      if (photoPainted) return;
      if (typeof img.decode === 'function') {
        img.decode().then(() => paintDecodedImage(img)).catch(() => paintDecodedImage(img));
      } else {
        paintDecodedImage(img);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      handleReady();
    } else {
      img.addEventListener('load', handleReady, { once: true });
    }
  }

  textureCache.set(cacheKey, texture);
  return texture;
}

function drawFallback(ctx, size = 1024) {
  const half = size / 2;
  const radGrad = ctx.createRadialGradient(half, half, size * 0.08, half, half, size * 0.6);
  radGrad.addColorStop(0, 'rgba(223, 183, 108, 0.06)');
  radGrad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(223, 183, 108, 0.18)';
  ctx.lineWidth = Math.max(2, Math.round(size * 0.004));
  const inset = Math.round(size * 0.035);
  ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2);
}

/**
 * Creates a natural sunlit meadow grass texture with clover and wildflowers
 */
export function getGardenGrassTexture(repeat = 14) {
  return cloneWithRepeat('base_garden_grass_v2', () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#3d782b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(84, 146, 56, 0.25)' : 'rgba(54, 98, 34, 0.25)';
      ctx.beginPath();
      ctx.arc((i * 53) % size, (i * 89) % size, 12 + (i % 14), 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 850; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const shade = i % 4;
      ctx.fillStyle =
        shade === 0 ? '#4e8f38' : shade === 1 ? '#2f6121' : shade === 2 ? '#5da043' : '#739e48';
      ctx.fillRect(x, y, 1.5, 3 + (i % 3));
    }

    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.6)' : 'rgba(253,224,71,0.5)';
      ctx.fillRect((i * 41) % size, (i * 73) % size, 2, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeat, repeat);
}

/**
 * Creates weathered asphalt road texture with optional dashed center lane markings
 */
export function getAsphaltRoadTexture(repeatX = 18, repeatY = 1, withCenterLine = true) {
  const baseKey = withCenterLine ? 'base_asphalt_line' : 'base_asphalt_plain';
  return cloneWithRepeat(baseKey, () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#383b40';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1100; i++) {
      const v = 42 + (i % 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
    }

    ctx.fillStyle = 'rgba(24, 24, 28, 0.22)';
    ctx.fillRect(0, 62, size, 36);
    ctx.fillRect(0, 158, size, 36);

    if (withCenterLine) {
      ctx.fillStyle = 'rgba(244, 244, 245, 0.72)';
      ctx.fillRect(0, 11, size, 5);
      ctx.fillRect(0, 240, size, 5);

      ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.fillRect(20, 124, 88, 7);
      ctx.fillRect(148, 124, 88, 7);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates natural interlocking sandstone / flagstone walkway and patio paver texture
 */
export function getStonePavingTexture(repeatX = 3, repeatY = 6) {
  return cloneWithRepeat('base_stone_pave', () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#5c554e';
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 4;
    const cellH = size / rows;
    const cellW = size / cols;

    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cellW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cellW + shift + 2;
        const y = r * cellH + 2;
        const tone = Math.floor(Math.sin(r * 3.1 + c * 5.7) * 14);
        ctx.fillStyle = `rgb(${162 + tone},${152 + tone},${138 + tone})`;
        ctx.fillRect(x, y, cellW - 4, cellH - 4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(x, y, cellW - 4, 2);
      }
    }

    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(60, 52, 44, 0.14)' : 'rgba(235, 228, 216, 0.14)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates layered terracotta clay shingle tile texture for exterior roofs
 */
export function getTerracottaRoofTexture(repeatX = 5, repeatY = 3, baseHue = 'terracotta') {
  return cloneWithRepeat(`base_roof_${baseHue}`, () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseHue === 'slate' ? '#3f4652' : '#7c3425';
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 6;
    const rowH = size / rows;
    const colW = size / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = Math.floor(Math.cos(r * 2.3 + c * 4.1) * 14);
        ctx.fillStyle =
          baseHue === 'slate'
            ? `rgb(${68 + v},${74 + v},${86 + v})`
            : `rgb(${132 + v},${58 + Math.floor(v * 0.6)},${40 + Math.floor(v * 0.4)})`;
        ctx.fillRect(c * colW + offset + 1, r * rowH + 1, colW - 2, rowH - 3);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(c * colW + offset, (r + 1) * rowH - 2, colW, 2);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates natural ribbed wood bark texture for tree trunks & bridges
 */
export function getWoodBarkTexture(repeatX = 1, repeatY = 2) {
  return cloneWithRepeat('base_wood_bark', () => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#5a3d28';
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 4) {
      const d = Math.floor(Math.sin(x * 0.35) * 18);
      ctx.fillStyle = `rgb(${84 + d},${56 + Math.floor(d * 0.7)},${38 + Math.floor(d * 0.5)})`;
      ctx.fillRect(x, 0, 3, size);
      ctx.fillStyle = 'rgba(28, 16, 8, 0.35)';
      ctx.fillRect(x + 3, 0, 1, size);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates sunlit rippling water shimmer texture for stream, pond, and fountain
 */
export function getWaterRippleTexture(repeatX = 12, repeatY = 2) {
  return cloneWithRepeat('base_water_ripple', () => {
    const w = 256;
    const h = 128;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0c7fa6');
    grad.addColorStop(0.5, '#1fa5cc');
    grad.addColorStop(1, '#0e87b2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1.5;
    for (let y = 6; y < h - 4; y += 12) {
      ctx.strokeStyle = y % 24 === 6 ? 'rgba(224, 247, 255, 0.38)' : 'rgba(186, 230, 253, 0.24)';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const wy = y + Math.sin(x * 0.08 + y) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates warm exterior mineral sand-stucco plaster texture for house walls
 */
export function getStuccoWallTexture(repeatX = 3, repeatY = 2) {
  return cloneWithRepeat('base_stucco', () => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f5efe6';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(205, 192, 174, 0.22)' : 'rgba(255, 252, 247, 0.25)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, repeatX, repeatY);
}

/**
 * Creates a soft circular radial-glow sprite texture so Three.js points
 * never render as flat square quads.
 */
export function getSoftParticleTexture() {
  if (textureCache.has('soft_particle')) return textureCache.get('soft_particle');

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const center = size / 2;
  const grad = ctx.createRadialGradient(center, center, 0, center, center, center);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  textureCache.set('soft_particle', texture);
  return texture;
}

/**
 * Renders 4K-sharp Kannada romantic dedication directly onto empty Musical Room North Wall
 */
export function getMusicalKannadaWallTexture(anisotropy = 16) {
  const cacheKey = `musical_kannada_wall_${anisotropy}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);

  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Elegant subtle translucent royal plum-indigo mural backdrop blending onto wall
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, 'rgba(38, 28, 72, 0.92)');
  bg.addColorStop(0.5, 'rgba(48, 34, 88, 0.94)');
  bg.addColorStop(1, 'rgba(30, 22, 60, 0.92)');
  ctx.fillStyle = bg;
  const r = 44;
  ctx.beginPath();
  ctx.roundRect(36, 32, w - 72, h - 64, r);
  ctx.fill();

  // Double antique gold filigree border
  ctx.strokeStyle = 'rgba(223, 183, 108, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(54, 50, w - 108, h - 100, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(70, 66, w - 140, h - 132, 26);
  ctx.stroke();

  // Heading in Kannada
  const fontFamily = '"Nirmala UI", "Noto Sans Kannada", "Tunga", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#fde68a';
  ctx.font = `bold 64px ${fontFamily}`;
  ctx.fillText('ನನ್ನ ಪ್ರೀತಿಯ ಹೆಂಡತಿಗೆ ❤️', w / 2, 165);

  // Hairline gold divider
  const divGrad = ctx.createLinearGradient(w * 0.22, 0, w * 0.78, 0);
  divGrad.addColorStop(0, 'rgba(223, 183, 108, 0)');
  divGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.85)');
  divGrad.addColorStop(1, 'rgba(223, 183, 108, 0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(w * 0.22, 230, w * 0.56, 3);

  // Body quote wrapped cleanly at high 4K sharpness
  const quote =
    '"ನೀನು ನನ್ನ ಜೀವನಕ್ಕೆ ಬಂದ ಮೇಲೆ ಪ್ರೀತಿಯ ನಿಜವಾದ ಅರ್ಥ ತಿಳಿಯಿತು. ನಿನ್ನ ಜೊತೆ ಇರುವ ಪ್ರತಿಯೊಂದು ಕ್ಷಣವೂ ನನಗೆ ಒಂದು ಸುಂದರವಾದ ನೆನಪು. ಈ ಜನ್ಮ ಮಾತ್ರವಲ್ಲ, ಮುಂದಿನ ಪ್ರತಿಯೊಂದು ಜನ್ಮದಲ್ಲೂ ನನ್ನ ಜೀವನ ಸಂಗಾತಿಯಾಗಿ ನೀನೇ ಬೇಕು."';

  ctx.fillStyle = '#fff8f3';
  ctx.font = `600 46px ${fontFamily}`;
  const maxWidth = w - 260;
  const words = quote.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = 76;
  const totalBlockH = lines.length * lineHeight;
  let y = 515 - totalBlockH / 2 + 24;
  lines.forEach((ln) => {
    ctx.fillText(ln, w / 2, y);
    y += lineHeight;
  });

  // Closing signature ending with ✍️
  ctx.fillStyle = '#fda4af';
  ctx.font = `bold 52px ${fontFamily}`;
  ctx.fillText('ಎಂದೆಂದಿಗೂ ನಿನ್ನ ಪ್ರೀತಿಯ ಗಂಡ ❤️ ....✍️', w / 2, h - 148);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, anisotropy);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  textureCache.set(cacheKey, texture);
  return texture;
}
