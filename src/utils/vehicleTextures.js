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

/**
 * Draw centered classic Mahindra twin-peak oval chrome emblem at (cx, cy).
 */
function drawMahindraOvalEmblem(ctx, cx, cy, rx, ry) {
  ctx.save();
  // Outer chrome bezel gradient
  const rimGrad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  rimGrad.addColorStop(0, '#f8fafc');
  rimGrad.addColorStop(0.5, '#94a3b8');
  rimGrad.addColorStop(1, '#e2e8f0');

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.lineWidth = Math.max(2, ry * 0.16);
  ctx.strokeStyle = rimGrad;
  ctx.stroke();

  // Inner converging "M" / road twin-peak chrome strokes
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = Math.max(2.2, ry * 0.17);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left converging road rib
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.56, cy + ry * 0.42);
  ctx.lineTo(cx - rx * 0.16, cy - ry * 0.52);
  ctx.lineTo(cx, cy + ry * 0.08);
  ctx.lineTo(cx + rx * 0.46, cy - ry * 0.46);
  ctx.stroke();

  // Lower right accent swoosh
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.08, cy + ry * 0.52);
  ctx.lineTo(cx + rx * 0.56, cy - ry * 0.22);
  ctx.lineTo(cx + rx * 0.34, cy + ry * 0.48);
  ctx.stroke();

  ctx.restore();
}

/**
 * Mahindra XUV300 Upper Grille Texture (Pages 6 & 10):
 * Black honeycomb mesh, subtle horizontal mid-bar, upper chrome ticks & central Mahindra oval emblem.
 */
export function getXUV300GrilleTexture() {
  const key = 'xuv300_upper_grille';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 128);
  const ctx = canvas.getContext('2d');

  // Deep black mesh backing
  ctx.fillStyle = '#0b0d12';
  ctx.fillRect(0, 0, 512, 128);

  // Subtle geometric grille cell grid
  ctx.strokeStyle = '#1f2530';
  ctx.lineWidth = 3;
  for (let x = 10; x < 512; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.lineTo(x, 122);
    ctx.stroke();
  }
  for (let y = 14; y < 128; y += 20) {
    ctx.beginPath();
    ctx.moveTo(4, y);
    ctx.lineTo(508, y);
    ctx.stroke();
  }

  // Gloss black central horizontal carrier bar
  ctx.fillStyle = '#141820';
  ctx.fillRect(0, 52, 512, 22);

  // Signature subtle chrome vertical tick accents (5 per side flanking emblem, per Page 6 & 10)
  const chromeGrad = ctx.createLinearGradient(0, 12, 0, 100);
  chromeGrad.addColorStop(0, '#f8fafc');
  chromeGrad.addColorStop(0.5, '#cbd5e1');
  chromeGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = chromeGrad;
  const tickXs = [26, 68, 110, 152, 194, 318, 360, 402, 444, 486];
  for (const tx of tickXs) {
    ctx.fillRect(tx - 2, 16, 4, 24);
    ctx.fillRect(tx - 2, 56, 4, 14);
  }

  // Central dark oval backing behind emblem + chrome Mahindra logo
  ctx.fillStyle = '#090b10';
  ctx.beginPath();
  ctx.ellipse(256, 64, 52, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  drawMahindraOvalEmblem(ctx, 256, 64, 42, 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Mahindra XUV300 Lower Bumper Air-Dam Grille Texture (Pages 6 & 10):
 * Dark charcoal mesh with 3 swept metallic-silver horizontal aero slats on each side.
 */
export function getXUV300LowerGrilleTexture() {
  const key = 'xuv300_lower_grille';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 192);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f1217';
  ctx.fillRect(0, 0, 512, 192);

  // Dark honeycomb mesh bars
  ctx.strokeStyle = '#1f242e';
  ctx.lineWidth = 3;
  for (let x = 8; x < 512; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  for (let y = 12; y < 192; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Three crisp metallic-silver horizontal louver ribs across upper/mid air-dam (Page 6 & 10)
  const silverGrad = ctx.createLinearGradient(0, 30, 0, 125);
  silverGrad.addColorStop(0, '#e2e8f0');
  silverGrad.addColorStop(0.5, '#cbd5e1');
  silverGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = silverGrad;
  for (const sy of [36, 70, 104]) {
    ctx.fillRect(10, sy, 492, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * European / Showroom "HUM3D" License Plate Texture (matches PDF Pages 1, 2, 6, 7, 10).
 */
export function getXUV300PlateTexture(plateText = 'HUM3D') {
  const key = `xuv300_plate_${plateText}`;
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 112);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 112);

  // Slim charcoal border frame
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 106);

  // Left blue Euro/UA strip
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(6, 6, 52, 100);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(20, 22, 24, 10);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(20, 32, 24, 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UA', 32, 82);

  // Crisp condensed registration text
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, 282, 60);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Wrap-Around C-Shaped LED Taillight Lens Texture (PDF Pages 2 & 7).
 */
export function getXUV300TaillightTexture(side = 1) {
  const key = `xuv300_tail_${side}`;
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(256, 128);
  const ctx = canvas.getContext('2d');

  // Mirror horizontally for left vs right side so C-signature always wraps outward!
  if (side < 0) {
    ctx.translate(256, 0);
    ctx.scale(-1, 1);
  }

  // Deep ruby polycarbonate housing
  ctx.fillStyle = '#6b0f18';
  ctx.fillRect(0, 0, 256, 128);

  // Dark upper smoked brow
  ctx.fillStyle = '#3d080d';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 0);
  ctx.lineTo(235, 34);
  ctx.lineTo(20, 26);
  ctx.closePath();
  ctx.fill();

  // Outer C-shaped illuminated crimson LED guide tube
  ctx.strokeStyle = '#ff2a38';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(30, 34);
  ctx.lineTo(212, 32);
  ctx.quadraticCurveTo(240, 64, 188, 102);
  ctx.lineTo(36, 98);
  ctx.stroke();

  // Bright inner LED dot highlights along outer edge
  ctx.fillStyle = '#ff7b82';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(204 + i * 3, 46 + i * 7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // White/silver faceted central reverse & indicator boomerang wedge (Page 2 & 7)
  const revGrad = ctx.createLinearGradient(44, 52, 165, 86);
  revGrad.addColorStop(0, '#f8fafc');
  revGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = revGrad;
  ctx.beginPath();
  ctx.moveTo(42, 52);
  ctx.lineTo(175, 58);
  ctx.lineTo(154, 84);
  ctx.lineTo(54, 80);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  for (let y = 58; y < 80; y += 6) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(162, y + 3);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Tailgate Chrome Mahindra Oval Emblem Texture (transparent background for floating badge decal).
 */
export function getXUV300EmblemTexture() {
  const key = 'xuv300_emblem_badge';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(128, 84);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 84);
  drawMahindraOvalEmblem(ctx, 64, 42, 56, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Tailgate Trim Badge Texture ('W8' or 'XUV 300', chrome metallic lettering on transparent bg).
 */
export function getXUV300BadgeTexture(label = 'XUV300') {
  const key = `xuv300_badge_${label}`;
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(256, 64);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const grad = ctx.createLinearGradient(0, 8, 0, 56);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.5, '#e2e8f0');
  grad.addColorStop(1, '#94a3b8');

  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 3;

  if (label === 'W8') {
    ctx.font = 'bold 34px sans-serif';
    ctx.strokeText('W8', 16, 44);
    ctx.fillText('W8', 16, 44);
  } else {
    ctx.font = 'italic 900 38px sans-serif';
    ctx.strokeText('XUV', 18, 44);
    ctx.fillText('XUV', 18, 44);
    ctx.font = 'bold 26px sans-serif';
    ctx.strokeText('300', 112, 46);
    ctx.fillText('300', 112, 46);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}

/**
 * Asymmetric Highway-SUV 4-Rib Tread Bump Texture for XUV300 17-inch Tires (PDF Page 8).
 */
export function getXUV300TireBumpTexture() {
  const key = 'xuv300_tire_bump';
  if (vehicleTexCache.has(key)) return vehicleTexCache.get(key);

  const canvas = createCanvas(512, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d4d4d4';
  ctx.fillRect(0, 0, 512, 128);

  // 4 longitudinal circumferential water channels
  ctx.fillStyle = '#383838';
  for (const ry of [28, 52, 74, 98]) {
    ctx.fillRect(0, ry, 512, 6);
  }

  // Angled shoulder blocks & interior sipes
  ctx.strokeStyle = '#404040';
  ctx.lineWidth = 4;
  for (let x = 0; x < 512; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.lineTo(x + 8, 28);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 6, 34);
    ctx.lineTo(x + 12, 52);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 14, 74);
    ctx.lineTo(x + 8, 98);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 8, 104);
    ctx.lineTo(x, 124);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  tex.needsUpdate = true;
  vehicleTexCache.set(key, tex);
  return tex;
}
