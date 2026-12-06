import * as THREE from 'three';

const textureCache = new Map();

function makeCanvas(w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function shadeHex(hex, factor) {
  const c = new THREE.Color(hex);
  if (factor < 0) {
    c.lerp(new THREE.Color('#000000'), Math.min(1, -factor));
  } else {
    c.lerp(new THREE.Color('#ffffff'), Math.min(1, factor));
  }
  return `#${c.getHexString()}`;
}

function rgbaFromHex(hex, alpha) {
  const c = new THREE.Color(hex);
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Generates a realistic UV-mapped facial skin + hairline + connected beard texture
 * for a SphereGeometry oriented with rotation.y = -PI/2 (u=0.5 center face, u=0/1 nape back).
 */
export function getMaleFaceTexture(skinTone = '#ab7654', hairColor = '#141418', hasBeard = true) {
  const key = `m_face_v2_${skinTone}_${hairColor}_${hasBeard}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  const highlightSkin = shadeHex(skinTone, 0.12);

  // Clean uniform warm South Asian skin tone
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle underside neck shadow strictly below chin (y >= 385, keeping cheeks & face bright)
  const jawGrad = ctx.createLinearGradient(0, 385, 0, 512);
  jawGrad.addColorStop(0, rgbaFromHex(skinTone, 0));
  jawGrad.addColorStop(0.6, 'rgba(30,15,8,0.12)');
  jawGrad.addColorStop(1, 'rgba(20,10,6,0.24)');
  ctx.fillStyle = jawGrad;
  ctx.fillRect(0, 385, 512, 127);

  // Soft cheek & forehead warmth (fades cleanly to own translucent RGB so zero dark halo rings)
  const cheekHaloL = ctx.createRadialGradient(208, 268, 4, 208, 268, 38);
  cheekHaloL.addColorStop(0, rgbaFromHex(highlightSkin, 0.35));
  cheekHaloL.addColorStop(1, rgbaFromHex(highlightSkin, 0));
  ctx.fillStyle = cheekHaloL;
  ctx.fillRect(166, 226, 84, 84);

  const cheekHaloR = ctx.createRadialGradient(304, 268, 4, 304, 268, 38);
  cheekHaloR.addColorStop(0, rgbaFromHex(highlightSkin, 0.35));
  cheekHaloR.addColorStop(1, rgbaFromHex(highlightSkin, 0));
  ctx.fillStyle = cheekHaloR;
  ctx.fillRect(262, 226, 84, 84);

  // Clean scalp crown + sideburns + nape hair (strictly above forehead y <= 145 across face front)
  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 512, 134);
  // Left sideburn & rear nape hair (u = 0..148)
  ctx.beginPath();
  ctx.moveTo(0, 134);
  ctx.lineTo(152, 134);
  ctx.lineTo(146, 215);
  ctx.lineTo(136, 275);
  ctx.lineTo(116, 240);
  ctx.lineTo(86, 315);
  ctx.quadraticCurveTo(46, 365, 0, 345);
  ctx.closePath();
  ctx.fill();

  // Right sideburn & rear nape hair (u = 364..512)
  ctx.beginPath();
  ctx.moveTo(360, 134);
  ctx.lineTo(512, 134);
  ctx.lineTo(512, 345);
  ctx.quadraticCurveTo(466, 365, 426, 315);
  ctx.lineTo(396, 240);
  ctx.lineTo(376, 275);
  ctx.lineTo(366, 215);
  ctx.closePath();
  ctx.fill();

  // Gentle temple hairline curve (high on forehead, zero drop onto face front)
  ctx.beginPath();
  ctx.moveTo(150, 132);
  ctx.quadraticCurveTo(186, 144, 206, 142);
  ctx.quadraticCurveTo(256, 134, 306, 142);
  ctx.quadraticCurveTo(326, 144, 362, 132);
  ctx.lineTo(362, 128);
  ctx.lineTo(150, 128);
  ctx.closePath();
  ctx.fill();

  // Subtle hair texture grain strictly over upper scalp crown
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 360; i += 1) {
    const hx = (i * 47) % 512;
    const hy = (i * 23) % 128;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 2, hy + 10);
    ctx.stroke();
  }

  // Smooth groomed short beard along lower jaw & chin (keeps upper cheeks & eye zones clear skin)
  if (hasBeard) {
    ctx.fillStyle = hairColor;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(132, 266);
    ctx.lineTo(148, 272);
    ctx.quadraticCurveTo(176, 306, 206, 322);
    ctx.quadraticCurveTo(232, 314, 256, 314);
    ctx.quadraticCurveTo(280, 314, 306, 322);
    ctx.quadraticCurveTo(336, 306, 364, 272);
    ctx.lineTo(380, 266);
    ctx.lineTo(392, 348);
    ctx.quadraticCurveTo(340, 426, 256, 430);
    ctx.quadraticCurveTo(172, 426, 120, 348);
    ctx.closePath();
    ctx.fill();

    // Clean warm skin window around mouth & lips
    ctx.globalAlpha = 1;
    ctx.fillStyle = skinTone;
    ctx.beginPath();
    ctx.ellipse(256, 326, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates a realistic UV-mapped female facial skin & center-parted hairline texture.
 */
export function getFemaleFaceTexture(skinTone = '#b6805c', hairColor = '#141418') {
  const key = `f_face_v2_${skinTone}_${hairColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  const blushSkin = '#c97665';
  const highlightSkin = shadeHex(skinTone, 0.14);

  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle translucent cheek glow (same-RGB alpha fade prevents dark halo rings)
  [-1, 1].forEach((side) => {
    const cx = 256 + side * 44;
    const cheek = ctx.createRadialGradient(cx, 276, 3, cx, 276, 30);
    cheek.addColorStop(0, rgbaFromHex(blushSkin, 0.2));
    cheek.addColorStop(1, rgbaFromHex(blushSkin, 0));
    ctx.fillStyle = cheek;
    ctx.fillRect(cx - 32, 244, 64, 64);
  });

  // Soft forehead center warmth
  const fhGrad = ctx.createRadialGradient(256, 196, 5, 256, 196, 42);
  fhGrad.addColorStop(0, rgbaFromHex(highlightSkin, 0.28));
  fhGrad.addColorStop(1, rgbaFromHex(highlightSkin, 0));
  ctx.fillStyle = fhGrad;
  ctx.fillRect(210, 154, 92, 84);

  // Under-chin shadow kept strictly below chin (y >= 375)
  const chinGrad = ctx.createLinearGradient(0, 375, 0, 512);
  chinGrad.addColorStop(0, rgbaFromHex(skinTone, 0));
  chinGrad.addColorStop(0.65, 'rgba(28,14,8,0.12)');
  chinGrad.addColorStop(1, 'rgba(18,8,4,0.22)');
  ctx.fillStyle = chinGrad;
  ctx.fillRect(0, 375, 512, 137);

  // Center-parted sleek black hair framing high temples & full back skull without touching forehead
  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 512, 132);
  // Left temple/back sweep
  ctx.beginPath();
  ctx.moveTo(0, 132);
  ctx.lineTo(156, 132);
  ctx.quadraticCurveTo(148, 175, 140, 230);
  ctx.lineTo(124, 320);
  ctx.quadraticCurveTo(64, 385, 0, 390);
  ctx.closePath();
  ctx.fill();

  // Right temple/back sweep
  ctx.beginPath();
  ctx.moveTo(356, 132);
  ctx.lineTo(512, 132);
  ctx.lineTo(512, 390);
  ctx.quadraticCurveTo(448, 385, 388, 320);
  ctx.lineTo(372, 230);
  ctx.quadraticCurveTo(364, 175, 356, 132);
  ctx.closePath();
  ctx.fill();

  // High center-part hairline crest strictly above forehead (y <= 144)
  ctx.beginPath();
  ctx.moveTo(154, 130);
  ctx.quadraticCurveTo(205, 144, 254, 138);
  ctx.lineTo(256, 130);
  ctx.lineTo(258, 138);
  ctx.quadraticCurveTo(307, 144, 358, 130);
  ctx.closePath();
  ctx.fill();

  // Glossy hair highlight strands strictly over crown
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 320; i += 1) {
    const hx = (i * 53) % 512;
    const hy = (i * 19) % 126;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + (hx < 256 ? -4 : 4), hy + 12);
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates woven cotton shirt albedo + subtle fabric crease bump map.
 */
export function getCottonShirtTextures(shirtColor = '#eff0f2') {
  const key = `shirt_${shirtColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const colorCanvas = makeCanvas(512, 512);
  const cctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(512, 512);
  const bctx = bumpCanvas.getContext('2d');

  cctx.fillStyle = shirtColor;
  cctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const foldDark = shadeHex(shirtColor, -0.1);
  const foldLight = shadeHex(shirtColor, 0.05);

  // Subtle vertical cotton tailoring folds & crease shading
  for (let i = 0; i < 18; i += 1) {
    const x = 18 + i * 28;
    const grad = cctx.createLinearGradient(x - 10, 0, x + 10, 0);
    grad.addColorStop(0, rgbaFromHex(shirtColor, 0));
    grad.addColorStop(0.5, i % 2 === 0 ? foldDark : foldLight);
    grad.addColorStop(1, rgbaFromHex(shirtColor, 0));
    cctx.globalAlpha = 0.25;
    cctx.fillStyle = grad;
    cctx.fillRect(x - 10, 40, 20, 460);

    const bgrad = bctx.createLinearGradient(x - 10, 0, x + 10, 0);
    bgrad.addColorStop(0, '#808080');
    bgrad.addColorStop(0.5, i % 2 === 0 ? '#5e5e5e' : '#a2a2a2');
    bgrad.addColorStop(1, '#808080');
    bctx.globalAlpha = 0.35;
    bctx.fillStyle = bgrad;
    bctx.fillRect(x - 10, 40, 20, 460);
  }
  cctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  // Fine horizontal/vertical cotton linen weave
  bctx.strokeStyle = 'rgba(255,255,255,0.08)';
  bctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 6) {
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(512, y);
    bctx.stroke();
  }

  // Back shoulder tailoring yoke seam across upper back (Views #4)
  cctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  cctx.lineWidth = 2;
  cctx.beginPath();
  cctx.moveTo(150, 74);
  cctx.lineTo(362, 74);
  cctx.stroke();

  const pair = {
    map: finalizeTexture(colorCanvas),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false })
  };
  textureCache.set(key, pair);
  return pair;
}

/**
 * Generates South Indian Veshti / Dhoti cotton texture matching Male ref Views #1-#4:
 * - Double burnt copper-gold Kasavu hem border along bottom edge
 * - Single vertical double copper-gold Kasavu stripe along wearer's front-LEFT leg fold (u ~ 0.175)
 * - Soft horizontal mid-thigh wrap fold + natural vertical cotton pleats
 */
export function getVeshtiDhotiTextures(dhotiColor = '#ecebe7', goldColor = '#c47e2f') {
  const key = `veshti_v2_${dhotiColor}_${goldColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const colorCanvas = makeCanvas(512, 512);
  const cctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(512, 512);
  const bctx = bumpCanvas.getContext('2d');

  cctx.fillStyle = dhotiColor;
  cctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const foldDark = shadeHex(dhotiColor, -0.14);
  const foldLight = shadeHex(dhotiColor, 0.06);
  const goldDark = shadeHex(goldColor, -0.26);

  // Soft vertical & slightly angled cotton veshti drape folds
  for (let i = 0; i < 24; i += 1) {
    const fx = (i * 512) / 24;
    const fGrad = cctx.createLinearGradient(fx, 0, fx + 18, 0);
    fGrad.addColorStop(0, foldLight);
    fGrad.addColorStop(0.45, foldDark);
    fGrad.addColorStop(1, rgbaFromHex(dhotiColor, 0));
    cctx.globalAlpha = 0.42;
    cctx.fillStyle = fGrad;
    cctx.fillRect(fx, 0, 18, 512);

    const bGrad = bctx.createLinearGradient(fx, 0, fx + 18, 0);
    bGrad.addColorStop(0, '#9e9e9e');
    bGrad.addColorStop(0.5, '#545454');
    bGrad.addColorStop(1, '#808080');
    bctx.globalAlpha = 0.5;
    bctx.fillStyle = bGrad;
    bctx.fillRect(fx, 0, 18, 512);
  }
  cctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  // Signature subtle horizontal front drape crease matching Views #1, #2 & #3
  cctx.strokeStyle = shadeHex(dhotiColor, -0.16);
  cctx.globalAlpha = 0.45;
  cctx.lineWidth = 4;
  cctx.beginPath();
  cctx.moveTo(0, 224);
  cctx.quadraticCurveTo(60, 232, 118, 220);
  cctx.stroke();
  cctx.globalAlpha = 1;

  // Wearer's front-LEFT outer vertical double copper-gold Kasavu stripe (u ~ 0.175 -> x = 90)
  // Clearly visible on front view right edge (#1), 3/4 view (#2), and side profile (#3)
  const vx = 88;
  cctx.fillStyle = 'rgba(0,0,0,0.08)';
  cctx.fillRect(vx - 3, 0, 22, 512);
  cctx.fillStyle = goldColor;
  cctx.fillRect(vx, 0, 7, 512);
  cctx.fillStyle = goldDark;
  cctx.fillRect(vx + 7, 0, 2.5, 512);
  cctx.fillStyle = dhotiColor;
  cctx.fillRect(vx + 9.5, 0, 3.5, 512);
  cctx.fillStyle = goldColor;
  cctx.fillRect(vx + 13, 0, 5, 512);

  // Bottom Horizontal Double Copper-Gold Kasavu Hem Border (Views #1-#4)
  cctx.fillStyle = goldDark;
  cctx.fillRect(0, 466, 512, 3);
  cctx.fillStyle = goldColor;
  cctx.fillRect(0, 469, 512, 16);
  cctx.fillStyle = shadeHex(dhotiColor, -0.06);
  cctx.fillRect(0, 485, 512, 4);
  cctx.fillStyle = goldColor;
  cctx.fillRect(0, 489, 512, 18);
  cctx.fillStyle = goldDark;
  cctx.fillRect(0, 507, 512, 5);

  const pair = {
    map: finalizeTexture(colorCanvas),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false })
  };
  textureCache.set(key, pair);
  return pair;
}

/**
 * Generates deep crimson-maroon silk saree skirt texture matching Female ref Views #1-#4:
 * - Centered front vertical pleats
 * - Sweeping front diagonal gold zari wrap border from left hip across front pleats
 * - Sweeping back diagonal gold zari wrap border across lower back
 * - Ornate double-band antique gold zari waist & bottom skirt borders
 */
export function getMaroonSareeTextures(sareeColor = '#68131d', zariColor = '#c89a48') {
  const key = `saree_skirt_v2_${sareeColor}_${zariColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const colorCanvas = makeCanvas(512, 512);
  const cctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(512, 512);
  const bctx = bumpCanvas.getContext('2d');

  const darkFold = shadeHex(sareeColor, -0.34);
  const silkHighlight = shadeHex(sareeColor, 0.16);
  const zariHighlight = shadeHex(zariColor, 0.22);
  const zariDark = shadeHex(zariColor, -0.25);

  cctx.fillStyle = sareeColor;
  cctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Flowing diagonal & vertical silk drape folds
  for (let i = 0; i < 20; i += 1) {
    const px = i * 26;
    cctx.strokeStyle = i % 2 === 0 ? darkFold : silkHighlight;
    cctx.globalAlpha = 0.45;
    cctx.lineWidth = 8;
    cctx.beginPath();
    cctx.moveTo(px, 0);
    cctx.bezierCurveTo(px + 12, 170, px - 10, 340, px + 6, 465);
    cctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? '#4e4e4e' : '#a8a8a8';
    bctx.globalAlpha = 0.55;
    bctx.lineWidth = 8;
    bctx.beginPath();
    bctx.moveTo(px, 0);
    bctx.bezierCurveTo(px + 12, 170, px - 10, 340, px + 6, 465);
    bctx.stroke();
  }
  cctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  // Front crisp center tucked pleats (u near 0 & 1 -> front center!)
  [-28, -14, 0, 14, 28].forEach((offset, idx) => {
    const fx = (offset + 512) % 512;
    cctx.fillStyle = idx % 2 === 0 ? darkFold : silkHighlight;
    cctx.globalAlpha = 0.65;
    cctx.fillRect(fx, 8, 9, 456);
    bctx.fillStyle = idx % 2 === 0 ? '#3e3e3e' : '#bababa';
    bctx.globalAlpha = 0.7;
    bctx.fillRect(fx, 8, 9, 456);
  });
  cctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  // Helper to paint a rich woven gold zari drape ribbon
  const drawZariRibbon = (x1, y1, cx, cy, x2, y2, width = 16) => {
    cctx.save();
    cctx.lineCap = 'round';
    cctx.strokeStyle = zariDark;
    cctx.lineWidth = width + 4;
    cctx.beginPath();
    cctx.moveTo(x1, y1);
    cctx.quadraticCurveTo(cx, cy, x2, y2);
    cctx.stroke();

    cctx.strokeStyle = zariColor;
    cctx.lineWidth = width;
    cctx.beginPath();
    cctx.moveTo(x1, y1);
    cctx.quadraticCurveTo(cx, cy, x2, y2);
    cctx.stroke();

    cctx.strokeStyle = zariHighlight;
    cctx.lineWidth = Math.max(3, width * 0.28);
    cctx.beginPath();
    cctx.moveTo(x1, y1);
    cctx.quadraticCurveTo(cx, cy, x2, y2);
    cctx.stroke();
    cctx.restore();
  };

  // Top saree waist gold zari trim (visible cleanly below bare waist on left/side)
  drawZariRibbon(60, 10, 165, 22, 340, 14, 14);
  // Front-to-Side sweeping diagonal saree border (Views #1, #2, #3: wearer's left hip -> right calf)
  drawZariRibbon(512, 18, 435, 195, 365, 458, 16);
  drawZariRibbon(128, 18, 65, 145, 0, 275, 14);
  // Back sweeping diagonal gold zari wrap (View #4: right hip -> bottom-left ankle)
  drawZariRibbon(355, 85, 265, 275, 148, 458, 17);

  // Ornate Double-Band Antique Gold Zari Skirt Hem Border
  cctx.fillStyle = zariDark;
  cctx.fillRect(0, 458, 512, 4);
  cctx.fillStyle = zariColor;
  cctx.fillRect(0, 462, 512, 12);
  cctx.fillStyle = sareeColor;
  cctx.fillRect(0, 474, 512, 4);
  cctx.fillStyle = zariColor;
  cctx.fillRect(0, 478, 512, 26);
  // Subtle diamond temple zari motif
  cctx.fillStyle = zariHighlight;
  for (let x = 0; x < 512; x += 14) {
    cctx.fillRect(x, 484, 5, 10);
  }
  cctx.fillStyle = zariDark;
  cctx.fillRect(0, 504, 512, 8);

  const pair = {
    map: finalizeTexture(colorCanvas),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false })
  };
  textureCache.set(key, pair);
  return pair;
}

/**
 * Generates back-left hanging pleated saree Pallu texture matching Views #4 & #5
 * (maroon pleats, dual vertical gold borders, woven gold checkered grid end-piece).
 */
export function getPalluPanelTexture(sareeColor = '#5d111a', zariColor = '#c2974d') {
  const key = `saree_pallu_${sareeColor}_${zariColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(256, 512);
  const ctx = canvas.getContext('2d');
  const darkFold = shadeHex(sareeColor, -0.35);

  ctx.fillStyle = sareeColor;
  ctx.fillRect(0, 0, 256, 512);

  // Vertical pleated columns
  for (let x = 24; x < 232; x += 18) {
    const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, darkFold);
    grad.addColorStop(0.5, shadeHex(sareeColor, 0.14));
    grad.addColorStop(1, darkFold);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 16, 512);
  }

  // Dual vertical antique-gold zari border trim along BOTH edges of the hanging pallu
  [0, 224].forEach((bx) => {
    ctx.fillStyle = zariColor;
    ctx.fillRect(bx, 0, 32, 512);
    ctx.fillStyle = darkFold;
    ctx.fillRect(bx + 12, 0, 4, 512);
    ctx.fillStyle = shadeHex(zariColor, 0.18);
    ctx.fillRect(bx + 4, 0, 4, 512);
  });

  // Lower Woven Gold Checkered Temple Pallu Pattern (visible clearly in Back View #5!)
  ctx.fillStyle = zariColor;
  for (let row = 310; row < 480; row += 18) {
    ctx.fillRect(24, row, 208, 4);
    for (let col = 30; col < 224; col += 20) {
      if ((Math.floor(row / 18) + Math.floor(col / 20)) % 2 === 0) {
        ctx.globalAlpha = 0.72;
        ctx.fillRect(col, row + 4, 12, 12);
      }
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = zariColor;
  ctx.fillRect(0, 482, 256, 26);

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates dark braided hair bump + strand sheen texture for the female braid & crown.
 */
export function getHairBraidTexture(hairColor = '#141418') {
  const key = `braid_${hairColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(256, 512);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 256, 512);

  // Diagonal criss-cross 3-strand plait weave highlights
  for (let y = 0; y < 512; y += 22) {
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + 14);
    ctx.lineTo(256, y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y + 10);
    ctx.lineTo(128, y + 24);
    ctx.lineTo(256, y + 10);
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}
