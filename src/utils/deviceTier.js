// Adaptive graphics & hardware capability detector for smooth FPS across mobile, low-end laptops, and desktops

export const QUALITY_PRESETS = {
  low: {
    key: 'low',
    label: 'Fast',
    lowEndMode: true,
    dpr: [1.25, 1.55],
    antialias: true,
    shadows: false,
    shadowMapSize: 256,
    enableEnv: false,
    enableExtraLights: false,
    enableClearcoat: false,
    cloudCount: 3,
    birdCount: 0,
    particleCount: 16,
    enableWindSway: false,
    enableChimneySmoke: false,
    memoryTexSize: 1536,
    anisotropy: 8,
    tvWidth: 1280,
    tvHeight: 720,
    tvFpsInterval: 0.11,
    fireworkSparks: 16,
    fireworkTrail: 5
  },
  medium: {
    key: 'medium',
    label: 'Balanced',
    lowEndMode: false,
    dpr: [1, 1.35],
    antialias: true,
    shadows: false,
    shadowMapSize: 1024,
    enableEnv: false,
    enableExtraLights: false,
    enableClearcoat: false,
    cloudCount: 4,
    birdCount: 2,
    particleCount: 28,
    enableWindSway: true,
    enableChimneySmoke: false,
    memoryTexSize: 1536,
    anisotropy: 8,
    tvWidth: 1024,
    tvHeight: 576,
    tvFpsInterval: 0.085,
    fireworkSparks: 22,
    fireworkTrail: 7
  },
  high: {
    key: 'high',
    label: '4K Ultra',
    lowEndMode: false,
    dpr: [1.25, 1.75],
    antialias: true,
    shadows: true,
    shadowMapSize: 1536,
    enableEnv: true,
    enableExtraLights: true,
    enableClearcoat: true,
    cloudCount: 6,
    birdCount: 3,
    particleCount: 56,
    enableWindSway: true,
    enableChimneySmoke: true,
    memoryTexSize: 2048,
    anisotropy: 12,
    tvWidth: 1600,
    tvHeight: 900,
    tvFpsInterval: 0.066,
    fireworkSparks: 32,
    fireworkTrail: 9
  }
};

export function isTouchMobileDevice() {
  if (typeof window === 'undefined') return false;
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const ua = nav.userAgent || '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
  const isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const hasAnyFinePointer = Boolean(window.matchMedia?.('(any-pointer: fine)')?.matches);
  const hasTouch = 'ontouchstart' in window || (nav.maxTouchPoints || 0) > 0;
  const compactViewport = Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 640;

  return Boolean(isMobileUA || isCoarsePointer || (hasTouch && !hasAnyFinePointer) || compactViewport);
}

function classifyGpuRenderer() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'low';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    let tier = 'medium';
    if (dbg) {
      const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      if (/swiftshader|llvmpipe|softpipe|software|mali|adreno|powervr|videocore|angle.*direct3d9/.test(renderer)) {
        tier = 'low';
      } else if (/nvidia|geforce|rtx|gtx|radeon\s*(rx|pro)|apple\s*gpu|apple\s*m\d/.test(renderer)) {
        tier = 'high';
      } else if (/intel|uhd|hd graphics|iris|radeon\(tm\)\s*graphics|vega/.test(renderer)) {
        tier = 'medium';
      }
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return tier;
  } catch {
    return 'low';
  }
}

export function detectDeviceQualityTier() {
  if (typeof window === 'undefined') return 'medium';

  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 4;
  const smallViewport = Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 680;
  const gpuTier = classifyGpuRenderer();

  // Phones, tablets, weak GPUs, or low-RAM / low-core systems default straight to smooth 'low'
  if (isTouchMobileDevice() || smallViewport || gpuTier === 'low' || mem <= 4 || cores <= 4) {
    return 'low';
  }
  // Discrete / Apple-silicon class hardware gets 'high'
  if (gpuTier === 'high' && mem >= 8 && cores >= 6) {
    return 'high';
  }
  // Standard integrated-GPU laptops run comfortably smooth in 'medium'
  return 'medium';
}

export function resolveQualityPreset(qualityMode = 'auto') {
  const effective = qualityMode === 'auto' ? detectDeviceQualityTier() : qualityMode;
  return QUALITY_PRESETS[effective] || QUALITY_PRESETS.low;
}
