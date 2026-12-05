// Adaptive graphics & hardware capability detector for smooth FPS across mobile, low-end laptops, and desktops

export const QUALITY_PRESETS = {
  low: {
    key: 'low',
    label: 'Fast',
    lowEndMode: true,
    dpr: [1, 1.1],
    antialias: true,
    shadows: false,
    shadowMapSize: 512,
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
    tvWidth: 1024,
    tvHeight: 576,
    tvFpsInterval: 0.1,
    fireworkSparks: 18,
    fireworkTrail: 6
  },
  medium: {
    key: 'medium',
    label: 'Balanced',
    lowEndMode: false,
    dpr: [1.25, 1.75],
    antialias: true,
    shadows: false,
    shadowMapSize: 1024,
    enableEnv: false,
    enableExtraLights: false,
    enableClearcoat: false,
    cloudCount: 5,
    birdCount: 2,
    particleCount: 36,
    enableWindSway: true,
    enableChimneySmoke: false,
    memoryTexSize: 2048,
    anisotropy: 16,
    tvWidth: 1280,
    tvHeight: 720,
    tvFpsInterval: 0.08,
    fireworkSparks: 28,
    fireworkTrail: 8
  },
  high: {
    key: 'high',
    label: '4K Ultra',
    lowEndMode: false,
    dpr: [1.5, 2],
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    enableEnv: true,
    enableExtraLights: true,
    enableClearcoat: true,
    cloudCount: 8,
    birdCount: 4,
    particleCount: 85,
    enableWindSway: true,
    enableChimneySmoke: true,
    memoryTexSize: 3072,
    anisotropy: 16,
    tvWidth: 1920,
    tvHeight: 1080,
    tvFpsInterval: 0.066,
    fireworkSparks: 44,
    fireworkTrail: 12
  }
};

function classifyGpuRenderer() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'low';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    let tier = 'medium';
    if (dbg) {
      const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      if (/swiftshader|llvmpipe|softpipe|software|mali|adreno|powervr|videocore/.test(renderer)) {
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
  const ua = nav.userAgent || '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
  const smallViewport = Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 680;
  const gpuTier = classifyGpuRenderer();

  // Low-end / Mobile / Software GPU
  if (isMobileUA || isCoarsePointer || smallViewport || gpuTier === 'low') {
    return 'low';
  }
  // 4K Ultra default across all modern desktops & laptops
  if (cores >= 4) {
    return 'high';
  }
  return 'medium';
}

export function resolveQualityPreset(qualityMode = 'auto') {
  const effective = qualityMode === 'auto' ? detectDeviceQualityTier() : qualityMode;
  return QUALITY_PRESETS[effective] || QUALITY_PRESETS.low;
}
