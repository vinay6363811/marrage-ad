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

/**
 * Generates a realistic UV-mapped facial skin + hairline + eyebrow + connected beard texture
 * for a SphereGeometry oriented with rotation.y = -PI/2 (u=0.5 center face, u=0/1 nape back).
 */
export function getMaleFaceTexture(skinTone = '#ab7654', hairColor = '#141418', hasBeard = true) {
  const key = `m_face_${skinTone}_${hairColor}_${hasBeard}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  const shadowSkin = shadeHex(skinTone, -0.22);
  const warmCheek = shadeHex(skinTone, -0.08);
  const highlightSkin = shadeHex(skinTone, 0.14);

  // Base warm South Asian skin tone
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ambient neck/jaw underside shading
  const jawGrad = ctx.createLinearGradient(0, 290, 0, 512);
  jawGrad.addColorStop(0, 'rgba(0,0,0,0)');
  jawGrad.addColorStop(0.55, 'rgba(35,18,10,0.16)');
  jawGrad.addColorStop(1, 'rgba(20,10,6,0.34)');
  ctx.fillStyle = jawGrad;
  ctx.fillRect(0, 290, 512, 222);

  // Forehead & cheek warmth + nose bridge light highlight (centered at x = 256)
  const cheekHaloL = ctx.createRadialGradient(212, 260, 4, 212, 260, 36);
  cheekHaloL.addColorStop(0, highlightSkin);
  cheekHaloL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cheekHaloL;
  ctx.fillRect(170, 220, 84, 80);

  const cheekHaloR = ctx.createRadialGradient(300, 260, 4, 300, 260, 36);
  cheekHaloR.addColorStop(0, highlightSkin);
  cheekHaloR.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cheekHaloR;
  ctx.fillRect(260, 220, 84, 80);

  // Soft eye-socket shading & temple contours
  [-1, 1].forEach((side) => {
    const ex = 256 + side * 30;
    const ey = 233;
    const sock = ctx.createRadialGradient(ex, ey, 2, ex, ey, 22);
    sock.addColorStop(0, shadowSkin);
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = sock;
    ctx.fillRect(ex - 24, ey - 24, 48, 48);
    ctx.globalAlpha = 1;
  });

  // Natural nasolabial softness
  ctx.strokeStyle = warmCheek;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(256 + side * 14, 268);
    ctx.quadraticCurveTo(256 + side * 24, 292, 256 + side * 26, 326);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Dense back/side head hair wrapping seamlessly from nape (edges) around to temple hairline
  ctx.fillStyle = hairColor;
  // Crown cap above forehead
  ctx.fillRect(0, 0, 512, 148);
  // Swept front hairline contour (slightly deeper temple corners matching ref View #1 & #2)
  ctx.beginPath();
  ctx.moveTo(0, 145);
  ctx.lineTo(148, 145);
  ctx.quadraticCurveTo(186, 152, 206, 166);
  ctx.quadraticCurveTo(256, 148, 306, 166);
  ctx.quadraticCurveTo(326, 152, 364, 145);
  ctx.lineTo(512, 145);
  ctx.lineTo(512, 345);
  // Nape taper at rear back edges (u near 0 and 1)
  ctx.quadraticCurveTo(465, 365, 425, 315);
  ctx.lineTo(392, 240);
  // Sideburn transition
  ctx.lineTo(372, 285);
  ctx.lineTo(362, 205);
  ctx.lineTo(150, 205);
  ctx.lineTo(140, 285);
  ctx.lineTo(120, 240);
  ctx.lineTo(87, 315);
  ctx.quadraticCurveTo(47, 365, 0, 345);
  ctx.closePath();
  ctx.fill();

  // Rear head hair back coverage down nape
  ctx.fillRect(0, 145, 92, 230);
  ctx.fillRect(420, 145, 92, 230);

  // Subtle hair texture grain over scalp & nape
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 420; i += 1) {
    const hx = (i * 47) % 512;
    const hy = (i * 23) % 160;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 2, hy + 12);
    ctx.stroke();
  }

  // Sculpted Dark Connected Beard & Mustache Stubble Texture (follows exact jaw/cheek/mouth contour)
  if (hasBeard) {
    // Cheek-to-jaw beard base shadow (clean contoured line matching Views #1, #2, #3, #4)
    ctx.fillStyle = hairColor;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    // Start right sideburn -> sweep down cheek -> dip gently to corners of mouth -> jawline -> chin -> left
    ctx.moveTo(132, 245);
    ctx.lineTo(158, 250);
    ctx.quadraticCurveTo(192, 274, 212, 304);
    // Curve into right mustache corner & dip beneath mouth
    ctx.quadraticCurveTo(228, 294, 256, 296);
    ctx.quadraticCurveTo(284, 294, 300, 304);
    ctx.quadraticCurveTo(320, 274, 354, 250);
    ctx.lineTo(380, 245);
    ctx.lineTo(395, 340);
    ctx.quadraticCurveTo(340, 425, 256, 430);
    ctx.quadraticCurveTo(172, 425, 117, 340);
    ctx.closePath();
    ctx.fill();

    // Carve clean warm skin window cleanly around the mouth & lips inside the beard!
    ctx.globalAlpha = 1;
    ctx.fillStyle = skinTone;
    ctx.beginPath();
    ctx.ellipse(256, 326, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fine soul-patch tuft under lower lip center
    ctx.fillStyle = hairColor;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(256, 344, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle beard hair follicle stippling for organic realism (no flat black plastic look)
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 650; i += 1) {
      const bx = 135 + ((i * 73) % 242);
      const by = 258 + ((i * 37) % 162);
      // Skip lip skin cutout
      if (Math.abs(bx - 256) < 23 && Math.abs(by - 326) < 13) continue;
      ctx.fillStyle = i % 3 === 0 ? shadeHex(skinTone, -0.35) : '#0b0b0e';
      ctx.fillRect(bx, by, 1.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  const tex = finalizeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates a realistic UV-mapped female facial skin & center-parted hairline texture.
 */
export function getFemaleFaceTexture(skinTone = '#b6805c', hairColor = '#141418') {
  const key = `f_face_${skinTone}_${hairColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  const shadowSkin = shadeHex(skinTone, -0.18);
  const blushSkin = shadeHex('#b86858', 0.12);
  const highlightSkin = shadeHex(skinTone, 0.16);

  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 512, 512);

  // Delicate cheekbone blush & highlight (matching ref View #1 & #2)
  [-1, 1].forEach((side) => {
    const cx = 256 + side * 42;
    const cheek = ctx.createRadialGradient(cx, 268, 3, cx, 268, 32);
    cheek.addColorStop(0, blushSkin);
    cheek.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = cheek;
    ctx.fillRect(cx - 35, 234, 70, 70);

    // Subtle upper eyelid warmth
    const ex = 256 + side * 30;
    const lid = ctx.createRadialGradient(ex, 232, 2, ex, 232, 18);
    lid.addColorStop(0, shadowSkin);
    lid.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = lid;
    ctx.fillRect(ex - 20, 212, 40, 40);
  });
  ctx.globalAlpha = 1;

  // Forehead soft illumination
  const fhGrad = ctx.createRadialGradient(256, 198, 5, 256, 198, 42);
  fhGrad.addColorStop(0, highlightSkin);
  fhGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = fhGrad;
  ctx.fillRect(210, 155, 92, 86);
  ctx.globalAlpha = 1;

  // Under-chin gentle shadow
  const chinGrad = ctx.createLinearGradient(0, 320, 0, 512);
  chinGrad.addColorStop(0, 'rgba(0,0,0,0)');
  chinGrad.addColorStop(0.6, 'rgba(30,14,8,0.16)');
  chinGrad.addColorStop(1, 'rgba(18,8,4,0.32)');
  ctx.fillStyle = chinGrad;
  ctx.fillRect(0, 320, 512, 192);

  // Center-parted sleek black hair sweeping cleanly down past temples to full back head
  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 512, 145);
  // Center V-part framing forehead cleanly (View #1 & #4)
  ctx.beginPath();
  ctx.moveTo(0, 144);
  ctx.lineTo(155, 144);
  ctx.quadraticCurveTo(212, 152, 254, 150);
  ctx.lineTo(256, 142);
  ctx.lineTo(258, 150);
  ctx.quadraticCurveTo(300, 152, 357, 144);
  ctx.lineTo(512, 144);
  ctx.lineTo(512, 390);
  ctx.quadraticCurveTo(445, 385, 385, 320);
  ctx.lineTo(368, 225);
  ctx.lineTo(354, 168);
  ctx.quadraticCurveTo(305, 156, 256, 155);
  ctx.quadraticCurveTo(207, 156, 158, 168);
  ctx.lineTo(144, 225);
  ctx.lineTo(127, 320);
  ctx.quadraticCurveTo(67, 385, 0, 390);
  ctx.closePath();
  ctx.fill();

  // Crisp delicate hairline part line
  ctx.strokeStyle = skinTone;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(256, 156);
  ctx.lineTo(256, 74);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Glossy hair highlight strands
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 360; i += 1) {
    const hx = (i * 53) % 512;
    const hy = (i * 19) % 150;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + (hx < 256 ? -4 : 4), hy + 16);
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
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, i % 2 === 0 ? foldDark : foldLight);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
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

  const pair = {
    map: finalizeTexture(colorCanvas),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false })
  };
  textureCache.set(key, pair);
  return pair;
}

/**
 * Generates South Indian Veshti / Dhoti cotton texture with:
 * - Double antique-gold Kasavu hem border along the bottom
 * - Single vertical double-gold Kasavu stripe along wearer's LEFT front-side fold (u ~ 0.22)
 * - Soft vertical cloth drape pleats matching Views #1-#5
 */
export function getVeshtiDhotiTextures(dhotiColor = '#ecebe7', goldColor = '#b88b48') {
  const key = `veshti_${dhotiColor}_${goldColor}`;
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
  const goldDark = shadeHex(goldColor, -0.2);

  // Soft vertical & slightly angled cotton veshti drape folds
  for (let i = 0; i < 24; i += 1) {
    const fx = (i * 512) / 24;
    const fGrad = cctx.createLinearGradient(fx, 0, fx + 18, 0);
    fGrad.addColorStop(0, foldLight);
    fGrad.addColorStop(0.45, foldDark);
    fGrad.addColorStop(1, 'rgba(0,0,0,0)');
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

  // Wearer's LEFT-side vertical double antique-gold Kasavu stripe (u = 0.21..0.245 -> x = 108..126)
  // Matches Front View (#1 screen right edge) & Left Side Profile (#4 center)!
  const vx = 109;
  cctx.fillStyle = 'rgba(0,0,0,0.1)';
  cctx.fillRect(vx - 3, 0, 22, 512);
  cctx.fillStyle = goldColor;
  cctx.fillRect(vx, 0, 7, 512);
  cctx.fillStyle = goldDark;
  cctx.fillRect(vx + 7, 0, 2, 512);
  cctx.fillStyle = dhotiColor;
  cctx.fillRect(vx + 9, 0, 4, 512);
  cctx.fillStyle = goldColor;
  cctx.fillRect(vx + 13, 0, 5, 512);

  // Bottom Horizontal Antique-Gold Kasavu Hem Border (wraps cleanly around Front, Sides, Back)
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
 * Generates deep wine-maroon silk saree skirt texture with front pleats & ornate gold zari hem.
 */
export function getMaroonSareeTextures(sareeColor = '#5d111a', zariColor = '#c2974d') {
  const key = `saree_skirt_${sareeColor}_${zariColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const colorCanvas = makeCanvas(512, 512);
  const cctx = colorCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(512, 512);
  const bctx = bumpCanvas.getContext('2d');

  const darkFold = shadeHex(sareeColor, -0.34);
  const silkHighlight = shadeHex(sareeColor, 0.16);
  const zariHighlight = shadeHex(zariColor, 0.2);

  cctx.fillStyle = sareeColor;
  cctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Flowing diagonal & vertical saree drape pleats across wrap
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

  // Ornate Double-Band Antique Gold Zari Skirt Hem Border
  cctx.fillStyle = shadeHex(zariColor, -0.22);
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
  cctx.fillStyle = shadeHex(zariColor, -0.25);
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
