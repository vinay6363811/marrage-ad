import * as THREE from 'three';

const vehicleTexCache = new Map();

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

/**
 * Crisp Nexus Blue & White XPulse 200 Tank Shroud Decal Texture (upright on left or right shroud).
 */
export function getXPulseShroudDecalTexture(side = 1) {
  const key = `xpulse_shroud_${side}`;
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 256);
  const ctx = canvas.getContext('2d');

  // Existing project Matte Nexus Blue primary coat
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle metallic bevel gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.14)');
  grad.addColorStop(0.55, 'rgba(29,78,216,0.0)');
  grad.addColorStop(1, 'rgba(15,23,42,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Sleek directional white & dark charcoal speed wing swoosh (mirrored per side so arrow sweeps forward)
  ctx.save();
  if (side > 0) {
    // Flip horizontal swoosh orientation ONLY for drawing geometry, keep text upright
    ctx.translate(512, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(40, 175);
  ctx.lineTo(295, 118);
  ctx.lineTo(445, 78);
  ctx.lineTo(425, 110);
  ctx.lineTo(255, 168);
  ctx.lineTo(80, 210);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(65, 138);
  ctx.lineTo(310, 72);
  ctx.lineTo(470, 56);
  ctx.lineTo(410, 88);
  ctx.lineTo(220, 134);
  ctx.lineTo(85, 165);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Stylized Crisp "X PULSE 200" graphic badge upright & readable from both sides
  ctx.save();
  ctx.font = 'italic 900 54px sans-serif';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('X', 112, 132);
  ctx.font = 'italic 800 32px sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('PULSE', 152, 128);
  ctx.font = 'italic 700 20px sans-serif';
  ctx.fillStyle = '#f87171';
  ctx.fillText('200', 226, 148);
  ctx.font = '700 16px sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('4V  FI', 298, 172);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Dual-Sport LCD Instrument Console Texture (green backlit digital display matching Pages 7-11).
 */
export function getXPulseSpeedoTexture() {
  const key = 'xpulse_speedo';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(256, 128);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 128);
  // Green backlit rally LCD pane
  ctx.fillStyle = '#34d399';
  ctx.fillRect(14, 14, 228, 100);
  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 100);

  // RPM Bar Segments
  ctx.fillStyle = '#064e3b';
  for (let i = 0; i < 12; i += 1) {
    ctx.fillRect(24 + i * 16, 26, 11, 14 - Math.floor(i / 4) * 2);
  }
  // Digital "0 km/h" + "N" Gear Readout
  ctx.font = 'bold 42px monospace';
  ctx.fillText('00', 34, 92);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('km/h', 95, 90);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('N', 196, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Dual-Sport Block Tread Bump Texture for 21"/18" XPulse Tires.
 */
export function getXPulseTireBumpTexture() {
  const key = 'xpulse_tire_bump';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#e5e5e5';

  for (let x = 0; x < 512; x += 24) {
    ctx.fillRect(x + 2, 14, 14, 24);
    ctx.fillRect(x + 12, 50, 14, 28);
    ctx.fillRect(x + 2, 90, 14, 24);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}
