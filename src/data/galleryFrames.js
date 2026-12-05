import * as THREE from 'three';

export const GALLERY_GROUP_OFFSET = [0, 0, -12.8];

// 20 Large Clear Photo Frame Layouts inside Spacious Memory Gallery (10.4m x 15.6m)
export const GALLERY_FRAME_SLOTS = [
  // West Wall (6 large frames facing +X, ~2.3m center spacing)
  { id: 'MG_FRAME_1', pos: [-5.05, 2.15, -5.75], rot: [0, Math.PI / 2, 0], w: 1.42, h: 1.72, style: 'gold', variant: 'arched' },
  { id: 'MG_FRAME_2', pos: [-5.05, 2.12, -3.45], rot: [0, Math.PI / 2, 0], w: 1.62, h: 1.28, style: 'rose', variant: 'double-border' },
  { id: 'MG_FRAME_3', pos: [-5.05, 2.15, -1.15], rot: [0, Math.PI / 2, 0], w: 1.44, h: 1.44, style: 'ivory', variant: 'shadowbox' },
  { id: 'MG_FRAME_4', pos: [-5.05, 2.12, 1.15], rot: [0, Math.PI / 2, 0], w: 1.4, h: 1.72, style: 'obsidian', variant: 'ornate-corner' },
  { id: 'MG_FRAME_5', pos: [-5.05, 2.14, 3.45], rot: [0, Math.PI / 2, 0], w: 1.64, h: 1.28, style: 'antique', variant: 'classic' },
  { id: 'MG_FRAME_6', pos: [-5.05, 2.12, 5.75], rot: [0, Math.PI / 2, 0], w: 1.44, h: 1.72, style: 'emerald', variant: 'double-border' },

  // North Hero Wall (5 large frames facing +Z, ~1.95m center spacing)
  { id: 'MG_FRAME_7', pos: [-3.9, 2.15, -7.65], rot: [0, 0, 0], w: 1.42, h: 1.7, style: 'champagne', variant: 'arched' },
  { id: 'MG_FRAME_8', pos: [-1.95, 2.12, -7.65], rot: [0, 0, 0], w: 1.56, h: 1.3, style: 'wood', variant: 'ornate-corner' },
  { id: 'MG_FRAME_9', pos: [0, 2.18, -7.65], rot: [0, 0, 0], w: 1.54, h: 1.82, style: 'gold', variant: 'arched' },
  { id: 'MG_FRAME_10', pos: [1.95, 2.12, -7.65], rot: [0, 0, 0], w: 1.56, h: 1.3, style: 'rose', variant: 'double-border' },
  { id: 'MG_FRAME_11', pos: [3.9, 2.15, -7.65], rot: [0, 0, 0], w: 1.42, h: 1.7, style: 'emerald', variant: 'ornate-corner' },

  // East Wall (6 large frames facing -X, ~2.3m center spacing)
  { id: 'MG_FRAME_12', pos: [5.05, 2.12, -5.75], rot: [0, -Math.PI / 2, 0], w: 1.62, h: 1.28, style: 'obsidian', variant: 'shadowbox' },
  { id: 'MG_FRAME_13', pos: [5.05, 2.15, -3.45], rot: [0, -Math.PI / 2, 0], w: 1.42, h: 1.72, style: 'ivory', variant: 'arched' },
  { id: 'MG_FRAME_14', pos: [5.05, 2.12, -1.15], rot: [0, -Math.PI / 2, 0], w: 1.46, h: 1.46, style: 'gold', variant: 'ornate-corner' },
  { id: 'MG_FRAME_15', pos: [5.05, 2.15, 1.15], rot: [0, -Math.PI / 2, 0], w: 1.64, h: 1.28, style: 'champagne', variant: 'classic' },
  { id: 'MG_FRAME_16', pos: [5.05, 2.12, 3.45], rot: [0, -Math.PI / 2, 0], w: 1.4, h: 1.72, style: 'wood', variant: 'double-border' },
  { id: 'MG_FRAME_17', pos: [5.05, 2.14, 5.75], rot: [0, -Math.PI / 2, 0], w: 1.62, h: 1.28, style: 'rose', variant: 'shadowbox' },

  // South Gallery Wall Left of Entrance Door (3 large frames facing -Z, ~2.35m center spacing)
  { id: 'MG_FRAME_18', pos: [-3.85, 2.12, 7.65], rot: [0, Math.PI, 0], w: 1.46, h: 1.46, style: 'antique', variant: 'arched' },
  { id: 'MG_FRAME_19', pos: [-1.5, 2.15, 7.65], rot: [0, Math.PI, 0], w: 1.62, h: 1.32, style: 'ivory', variant: 'classic' },
  { id: 'MG_FRAME_20', pos: [0.85, 2.14, 7.65], rot: [0, Math.PI, 0], w: 1.44, h: 1.74, style: 'emerald', variant: 'ornate-corner' }
];

// Clockwise perimeter order around Memory Hall walls:
// Stepping -1 always moves to the adjacent frame on the viewer's LEFT; +1 to the RIGHT.
export const GALLERY_TOUR_ORDER = [
  'MG_FRAME_6',
  'MG_FRAME_5',
  'MG_FRAME_4',
  'MG_FRAME_3',
  'MG_FRAME_2',
  'MG_FRAME_1',
  'MG_FRAME_7',
  'MG_FRAME_8',
  'MG_FRAME_9',
  'MG_FRAME_10',
  'MG_FRAME_11',
  'MG_FRAME_12',
  'MG_FRAME_13',
  'MG_FRAME_14',
  'MG_FRAME_15',
  'MG_FRAME_16',
  'MG_FRAME_17',
  'MG_FRAME_20',
  'MG_FRAME_19',
  'MG_FRAME_18'
];

const SLOTS_BY_ID = Object.fromEntries(GALLERY_FRAME_SLOTS.map((s) => [s.id, s]));

export function isGalleryFrameId(frameId) {
  return Boolean(frameId && SLOTS_BY_ID[frameId]);
}

export function getGalleryTourPosition(frameId) {
  const idx = GALLERY_TOUR_ORDER.indexOf(frameId);
  return idx >= 0 ? { index: idx + 1, total: GALLERY_TOUR_ORDER.length } : null;
}

export function getAdjacentGalleryFrameId(currentFrameId, direction = 1) {
  const len = GALLERY_TOUR_ORDER.length;
  const idx = GALLERY_TOUR_ORDER.indexOf(currentFrameId);
  if (idx === -1) {
    return direction >= 0 ? GALLERY_TOUR_ORDER[0] : GALLERY_TOUR_ORDER[len - 1];
  }
  const nextIdx = ((idx + direction) % len + len) % len;
  return GALLERY_TOUR_ORDER[nextIdx];
}

export function getGalleryFrameFocusData(frameId) {
  const slot = SLOTS_BY_ID[frameId];
  if (!slot) return null;
  const worldPos = new THREE.Vector3(
    slot.pos[0] + GALLERY_GROUP_OFFSET[0],
    slot.pos[1] + GALLERY_GROUP_OFFSET[1],
    slot.pos[2] + GALLERY_GROUP_OFFSET[2]
  );
  const normal = new THREE.Vector3(0, 0, 1)
    .applyEuler(new THREE.Euler(slot.rot[0], slot.rot[1], slot.rot[2]))
    .normalize();
  return { worldPos, normal, width: slot.w, height: slot.h };
}
