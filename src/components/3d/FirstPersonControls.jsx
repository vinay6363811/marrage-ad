import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../utils/audio';
import { ROAD_VEHICLE_POSITIONS } from './Vehicles';
import { TV_PLAYBACK_TELEMETRY } from './InteractiveTV';
import {
  CINEMATIC_COUPLE_WALK,
  CINEMATIC_TRANSITION_FX,
  CINEMATIC_TIMELINE_STATE,
  findCinematicShotAtTime,
  getCinematicTotalDuration
} from '../../data/cinematicShots';
import {
  ANGLE_3_END,
  ANGLE_5_END,
  evaluateCarArrivalAtTime
} from '../../data/carArrivalPath';

const _centerNdc = new THREE.Vector2(0, 0);
export const ENTER_WALK_STATE = { progress: 0, angleType: 0 };
export const ENTER_APPROACH_DURATION_SEC = 6.8;
export const ENTER_WALK_DURATION_SEC = 7.8;
export const ENTER_DURATION_SEC = ENTER_APPROACH_DURATION_SEC + ENTER_WALK_DURATION_SEC;

export const ENTER_WALK_CAMERA_ANGLES = [
  { id: 'angle-1-porch-doorway-follow', label: 'Porch & Doorway Follow', startP: 0, endP: 0.34 },
  { id: 'angle-2-hall-side-profile', label: 'Interior Hall Side Profile', startP: 0.34, endP: 0.66 },
  { id: 'angle-3-front-sofa-sit', label: 'Front Reverse & Sofa Sit', startP: 0.66, endP: 1.0 }
];

const _enterApproachCamCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(22.93, 35.4, 45.54),
    new THREE.Vector3(16.1, 32.1, 44.8),
    new THREE.Vector3(7.8, 24.4, 38.6),
    new THREE.Vector3(2.35, 15.2, 29.4),
    new THREE.Vector3(1.35, 5.2, 16.2),
    new THREE.Vector3(0.95, 1.88, 10.65)
  ],
  false,
  'centripetal'
);
const _enterApproachLookCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 9.5, 1.5),
    new THREE.Vector3(0, 7.2, 2.5),
    new THREE.Vector3(0, 4.4, 4.2),
    new THREE.Vector3(0, 2.6, 5.8),
    new THREE.Vector3(0, 1.6, 7.2),
    new THREE.Vector3(0, 1.24, 7.25)
  ],
  false,
  'centripetal'
);

function smooth01(x) {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

function evalEnterWalkCoupleLookPoint(p, outVec) {
  let wx = 0;
  let wz = 7.7;
  if (p < 0.38) {
    const u = smooth01(p / 0.38);
    const turnEastU = smooth01((p - 0.24) / 0.14);
    wx = THREE.MathUtils.lerp(0, 0.78, turnEastU);
    wz = THREE.MathUtils.lerp(7.7, 2.55, u);
  } else if (p < 0.54) {
    const u = smooth01((p - 0.38) / 0.16);
    wx = 0.78;
    wz = THREE.MathUtils.lerp(2.55, 0.08, u);
  } else if (p < 0.76) {
    const u = smooth01((p - 0.54) / 0.22);
    wx = THREE.MathUtils.lerp(0.78, -1.75, u);
    wz = THREE.MathUtils.lerp(0.08, 0.46, u);
  } else {
    wx = -1.75;
    wz = THREE.MathUtils.lerp(0.46, 1.1, smooth01((p - 0.76) / 0.18));
  }
  const wy = THREE.MathUtils.lerp(1.22, 1.04, smooth01((p - 0.8) / 0.16));
  return outVec.set(wx, wy, wz);
}
const _camTargetVec = new THREE.Vector3();
const _fwdVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _fxPullVec = new THREE.Vector3();
const _fxTravelVec = new THREE.Vector3();
const _fxCrossVec = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

// House Structural Walls & Closed Door Colliders (interior objects never block free camera travel)
export const HOUSE_COLLIDERS = [
  // Large Living Room / Hall walls (X: [-5.2, 5.2], Z: [-5.0, 5.0]):
  { minX: -5.3, maxX: 2.45, minZ: -5.2, maxZ: -4.85, id: 'living_north_1' },
  { minX: 4.15, maxX: 5.3, minZ: -5.2, maxZ: -4.85, id: 'living_north_2' },
  { minX: -5.3, maxX: -1.0, minZ: 4.85, maxZ: 5.2, id: 'living_south_1' },
  { minX: 1.0, maxX: 5.3, minZ: 4.85, maxZ: 5.2, id: 'living_south_2' },
  { minX: -5.35, maxX: -5.0, minZ: -5.0, maxZ: -0.7, id: 'living_west_1' },
  { minX: -5.35, maxX: -5.0, minZ: 0.7, maxZ: 5.0, id: 'living_west_2' },
  { minX: 5.0, maxX: 5.35, minZ: -5.0, maxZ: -2.4, id: 'living_east_1' },
  { minX: 5.0, maxX: 5.35, minZ: -1.0, maxZ: 1.5, id: 'living_east_2' },
  { minX: 5.0, maxX: 5.35, minZ: 2.9, maxZ: 5.0, id: 'living_east_3' },

  // Dynamic Door Colliders (automatically open when approached)
  { minX: -1.0, maxX: 1.0, minZ: 4.85, maxZ: 5.15, id: 'door_main' },
  { minX: -5.35, maxX: -5.0, minZ: -0.7, maxZ: 0.7, id: 'door_bedroom' },
  { minX: 2.45, maxX: 4.15, minZ: -5.2, maxZ: -4.85, id: 'door_gallery' },
  { minX: 5.0, maxX: 5.35, minZ: -2.4, maxZ: -1.0, id: 'door_celebration' },
  { minX: 5.0, maxX: 5.35, minZ: 1.5, maxZ: 2.9, id: 'door_dreams' },

  // Bedroom outer walls: X: [-12.2, -5.2], Z: [-3.5, 3.5]
  { minX: -12.4, maxX: -12.0, minZ: -3.6, maxZ: 3.6, id: 'bedroom_west' },
  { minX: -12.4, maxX: -5.2, minZ: -3.7, maxZ: -3.3, id: 'bedroom_north' },
  { minX: -12.4, maxX: -5.2, minZ: 3.3, maxZ: 3.7, id: 'bedroom_south' },

  // Spacious Memory Gallery outer walls: X: [-5.2, 5.2], Z: [-20.6, -5.0]
  { minX: -5.35, maxX: -5.05, minZ: -20.7, maxZ: -5.0, id: 'gallery_west' },
  { minX: 5.05, maxX: 5.4, minZ: -20.7, maxZ: -5.0, id: 'gallery_east' },
  { minX: -5.35, maxX: 5.4, minZ: -20.8, maxZ: -20.45, id: 'gallery_north' },

  // Enlarged Celebration Room outer walls: X: [5.2, 13.6], Z: [-5.7, 1.5]
  { minX: 13.4, maxX: 13.8, minZ: -5.8, maxZ: 1.6, id: 'celebration_east' },
  { minX: 5.05, maxX: 13.8, minZ: -5.9, maxZ: -5.5, id: 'celebration_north' },
  { minX: 5.2, maxX: 13.8, minZ: 1.3, maxZ: 1.7, id: 'celebration_south' },
  { minX: 5.0, maxX: 5.35, minZ: -5.8, maxZ: -4.95, id: 'celebration_west_stub' },

  // Musical Room outer walls: X: [5.2, 11.2], Z: [1.5, 8.0]
  { minX: 11.0, maxX: 11.4, minZ: 1.5, maxZ: 8.2, id: 'dreams_east' },
  { minX: 5.2, maxX: 11.4, minZ: 7.8, maxZ: 8.2, id: 'dreams_south' },
  { minX: 5.0, maxX: 5.35, minZ: 5.0, maxZ: 8.2, id: 'dreams_west_ext' },

  // Garden Estate Outer Fence Perimeter
  { minX: -27.2, maxX: -26.5, minZ: -26.2, maxZ: 26.2, id: 'garden_west' },
  { minX: 26.5, maxX: 27.2, minZ: -26.2, maxZ: 26.2, id: 'garden_east' },
  { minX: -27.2, maxX: 27.2, minZ: -26.2, maxZ: -25.5, id: 'garden_north' },
  { minX: -27.2, maxX: -1.8, minZ: 25.5, maxZ: 26.2, id: 'garden_south_w' },
  { minX: 1.8, maxX: 15.0, minZ: 25.5, maxZ: 26.2, id: 'garden_south_e_mid' },
  { minX: 22.2, maxX: 27.2, minZ: 25.5, maxZ: 26.2, id: 'garden_south_e_end' },
  { minX: -2.0, maxX: 2.0, minZ: 26.2, maxZ: 26.8, id: 'garden_gate_stop' },
  { minX: 14.8, maxX: 22.4, minZ: 27.4, maxZ: 28.0, id: 'driveway_gate_stop' }
];

const ORBIT_PRESETS = {
  'exterior-orbit': { target: [0, 1.5, -0.5], radius: 28, theta: 0.45, phi: 1.12, minR: 10, maxR: 75, autoSpin: true },
  'village-aerial': { target: [0, 9.5, 1.5], radius: 56, theta: 0.48, phi: 1.09, minR: 14, maxR: 98, autoSpin: true },
  'village-top': { target: [0, 0.5, 0], radius: 86, theta: 0.0, phi: 0.14, minR: 25, maxR: 120, autoSpin: false },
  'dollhouse': { target: [0, 0.8, -4.5], radius: 26, theta: 0.55, phi: 0.78, minR: 8, maxR: 54, autoSpin: false },
  'aerial': { target: [0, 0.5, -4.5], radius: 40, theta: 0.0, phi: 0.16, minR: 12, maxR: 88, autoSpin: false },
  'tv-watch': { target: [-1.8, 1.88, -2.6], radius: 6.15, theta: 0.0, phi: 1.49, minR: 2.2, maxR: 7.0, autoSpin: false },
  'room-corner': { target: [0, 1.5, -0.5], radius: 6.4, theta: 0.78, phi: 1.02, minR: 2.5, maxR: 7.4, autoSpin: false },
  'room-living': { target: [-1.1, 1.7, -1.1], radius: 4.15, theta: 0.35, phi: 1.3, minR: 1.6, maxR: 5.0, autoSpin: false },
  'room-bedroom': { target: [-8.7, 1.35, 0], radius: 2.75, theta: 0.78, phi: 1.15, minR: 1.4, maxR: 3.1, autoSpin: false },
  'room-gallery': { target: [0, 1.55, -12.8], radius: 4.35, theta: 0.28, phi: 1.12, minR: 1.6, maxR: 5.5, autoSpin: false },
  'room-celebration': { target: [9.4, 1.35, -2.1], radius: 2.95, theta: -0.65, phi: 1.15, minR: 1.4, maxR: 3.6, autoSpin: false },
  'room-dreams': { target: [8.2, 1.35, 4.75], radius: 2.4, theta: -0.55, phi: 1.15, minR: 1.3, maxR: 2.9, autoSpin: false },
  'vehicle-car': { target: [17.45, 0.88, 21.0], radius: 5.2, theta: -0.58, phi: 1.18, minR: 2.5, maxR: 13, autoSpin: false },
  'vehicle-bike': { target: [20.55, 0.8, 21.0], radius: 3.3, theta: -0.62, phi: 1.18, minR: 1.8, maxR: 10, autoSpin: false },
  'vehicle-road': { target: [-16, 0.8, 32.55], radius: 7.2, theta: 0.48, phi: 1.22, minR: 3.0, maxR: 18, autoSpin: false }
};

// Strict interior room bounds (kept 0.55m inside inner walls/ceilings so orbiting near corners never shows adjacent rooms)
const ROOM_CAMERA_BOUNDS = {
  'tv-watch': { minX: -4.56, maxX: 4.56, minY: 0.48, maxY: 4.24, minZ: -4.36, maxZ: 4.36 },
  'room-living': { minX: -4.56, maxX: 4.56, minY: 0.48, maxY: 4.24, minZ: -4.36, maxZ: 4.36 },
  'room-corner': { minX: -4.56, maxX: 4.56, minY: 0.48, maxY: 4.24, minZ: -4.36, maxZ: 4.36 },
  'room-bedroom': { minX: -11.56, maxX: -5.84, minY: 0.48, maxY: 4.06, minZ: -2.86, maxZ: 2.86 },
  'room-gallery': { minX: -4.56, maxX: 4.56, minY: 0.48, maxY: 4.06, minZ: -19.96, maxZ: -5.64 },
  'room-celebration': { minX: 5.84, maxX: 12.96, minY: 0.48, maxY: 4.06, minZ: -5.06, maxZ: 0.86 },
  'room-dreams': { minX: 5.84, maxX: 10.56, minY: 0.48, maxY: 4.06, minZ: 2.14, maxZ: 7.36 }
};

function clampOrbitToRoomBounds(target, desiredPos, bounds) {
  if (!bounds) return desiredPos;
  const dx = desiredPos.x - target.x;
  const dy = desiredPos.y - target.y;
  const dz = desiredPos.z - target.z;
  let tMax = 1;

  if (dx > 1e-5) tMax = Math.min(tMax, (bounds.maxX - target.x) / dx);
  else if (dx < -1e-5) tMax = Math.min(tMax, (bounds.minX - target.x) / dx);

  if (dy > 1e-5) tMax = Math.min(tMax, (bounds.maxY - target.y) / dy);
  else if (dy < -1e-5) tMax = Math.min(tMax, (bounds.minY - target.y) / dy);

  if (dz > 1e-5) tMax = Math.min(tMax, (bounds.maxZ - target.z) / dz);
  else if (dz < -1e-5) tMax = Math.min(tMax, (bounds.minZ - target.z) / dz);

  if (tMax < 1) {
    const safeT = Math.max(0.12, tMax);
    desiredPos.set(
      target.x + dx * safeT,
      target.y + dy * safeT,
      target.z + dz * safeT
    );
  }
  return desiredPos;
}

function clampPositionToBox(pos, bounds) {
  if (!bounds) return pos;
  pos.x = THREE.MathUtils.clamp(pos.x, bounds.minX, bounds.maxX);
  pos.y = THREE.MathUtils.clamp(pos.y, bounds.minY, bounds.maxY);
  pos.z = THREE.MathUtils.clamp(pos.z, bounds.minZ, bounds.maxZ);
  return pos;
}

// Keep mobile/portrait screens matched to computer horizontal framing so frames, walls, TV & couple remain large and un-cropped
export function getResponsiveFov(desktopFov, aspect, maxFov = 108) {
  if (!Number.isFinite(aspect) || aspect <= 0 || aspect >= 1.38) {
    return desktopFov;
  }
  const refAspect = 1.25;
  const halfV = THREE.MathUtils.degToRad(desktopFov * 0.5);
  const targetTanV = (Math.tan(halfV) * refAspect) / Math.max(0.42, aspect);
  const widenedV = THREE.MathUtils.radToDeg(2 * Math.atan(targetTanV));
  return Math.min(maxFov, Math.max(desktopFov, widenedV));
}

function findInteractiveParent(obj, root) {
  let curr = obj;
  while (curr && curr !== root) {
    if (curr.userData && curr.userData.interactive) {
      return curr;
    }
    curr = curr.parent;
  }
  return null;
}

// Collect only interactive roots once so raycasting never traverses thousands of village/garden meshes
function collectInteractives(root) {
  const list = [];
  const visit = (obj) => {
    if (!obj || obj.visible === false) return;
    if (obj.userData && obj.userData.interactive) {
      list.push(obj);
      return;
    }
    const children = obj.children;
    for (let i = 0; i < children.length; i++) {
      visit(children[i]);
    }
  };
  visit(root);
  return list;
}

function isColliderBlocked(testX, testZ, doorsState = {}, radius = 0.46) {
  for (const box of HOUSE_COLLIDERS) {
    if (box.id === 'door_main' && doorsState.mainDoor) continue;
    if (box.id === 'door_bedroom' && doorsState.bedroomDoor) continue;
    if (box.id === 'door_gallery' && doorsState.galleryDoor) continue;
    if (box.id === 'door_celebration' && doorsState.celebrationDoor) continue;
    if (box.id === 'door_dreams' && doorsState.dreamsDoor) continue;

    if (
      testX + radius > box.minX &&
      testX - radius < box.maxX &&
      testZ + radius > box.minZ &&
      testZ - radius < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

const DOOR_SPECS = {
  mainDoor: { axis: 'z', coord: 5.0, crossAxis: 'x', crossCoord: 0.0, openDist: 1.55, closeDist: 2.05, openLateral: 1.3, closeLateral: 1.8, clearAhead: 1.7, clearLateral: 1.05 },
  bedroomDoor: { axis: 'x', coord: -5.2, crossAxis: 'z', crossCoord: 0.0, openDist: 1.55, closeDist: 2.05, openLateral: 1.05, closeLateral: 1.55, clearAhead: 1.75, clearLateral: 0.95 },
  galleryDoor: { axis: 'z', coord: -5.0, crossAxis: 'x', crossCoord: 3.3, openDist: 1.55, closeDist: 2.05, openLateral: 1.15, closeLateral: 1.65, clearAhead: 1.75, clearLateral: 1.05 },
  celebrationDoor: { axis: 'x', coord: 5.2, crossAxis: 'z', crossCoord: -1.7, openDist: 1.55, closeDist: 2.05, openLateral: 1.05, closeLateral: 1.55, clearAhead: 1.75, clearLateral: 0.95 },
  dreamsDoor: { axis: 'x', coord: 5.2, crossAxis: 'z', crossCoord: 2.2, openDist: 1.55, closeDist: 2.05, openLateral: 1.05, closeLateral: 1.55, clearAhead: 1.75, clearLateral: 0.95 }
};

function computeFrameFocusPose(frameFocusTarget, frameZoom, doorsState, aspect = 1.6) {
  const { worldPos, normal, width = 1.5, height = 1.6 } = frameFocusTarget;
  const isPortraitAspect = Number.isFinite(aspect) && aspect > 0 && aspect < 1.0;
  const portraitSpanDist = isPortraitAspect
    ? (width * 0.52) / (Math.tan(THREE.MathUtils.degToRad(46)) * Math.max(0.42, aspect))
    : 0;
  const baseDist = Math.max(1.42, height * 0.9, width * 0.82, portraitSpanDist);
  const closeDist = 0.56;
  const tryOffsets = [0, 0.35, 0.7, 1.1, 1.5, 2.0, -0.25];

  let startDist = baseDist;
  for (const offset of tryOffsets) {
    const dist = baseDist + offset;
    if (dist < 1.0) continue;
    const cx = worldPos.x + normal.x * dist;
    const cz = worldPos.z + normal.z * dist;
    if (!isColliderBlocked(cx, cz, doorsState, 0.32)) {
      startDist = dist;
      break;
    }
  }

  const desiredDist = THREE.MathUtils.lerp(startDist, closeDist, frameZoom);
  let chosenDist = startDist;
  if (desiredDist < startDist) {
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      const testDist = THREE.MathUtils.lerp(startDist, desiredDist, s / steps);
      const tx = worldPos.x + normal.x * testDist;
      const tz = worldPos.z + normal.z * testDist;
      if (!isColliderBlocked(tx, tz, doorsState, 0.24)) {
        chosenDist = testDist;
      } else {
        break;
      }
    }
  }

  const safeX = worldPos.x + normal.x * chosenDist;
  const safeZ = worldPos.z + normal.z * chosenDist;
  const remainingDistRatio =
    chosenDist > desiredDist + 0.05
      ? Math.min(1, (chosenDist - desiredDist) / Math.max(0.25, chosenDist - closeDist))
      : 0;
  const targetFov = THREE.MathUtils.lerp(54, 30, Math.max(frameZoom * 0.45, remainingDistRatio));
  const targetEyeY = THREE.MathUtils.lerp(1.7, worldPos.y, Math.max(0.45, frameZoom * 0.85));

  const dx = worldPos.x - safeX;
  const dy = worldPos.y - targetEyeY;
  const dz = worldPos.z - safeZ;
  const targetYaw = Math.atan2(-dx, -dz);
  const targetPitch = Math.atan2(dy, Math.max(0.1, Math.hypot(dx, dz)));

  return {
    pos: new THREE.Vector3(safeX, targetEyeY, safeZ),
    eyeY: targetEyeY,
    fov: targetFov,
    yaw: targetYaw,
    pitch: Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, targetPitch))
  };
}

export default function FirstPersonControls({
  viewMode = 'couple-entrance',
  isInHouse = false,
  isTransitioning = false,
  onEnterComplete,
  isModalOpen = false,
  doorsState = {},
  onAutoOpenDoor,
  onAutoCloseDoor,
  onHoverInteract,
  onInteract,
  mobileInputRef = null,
  mobileInput = { moveX: 0, moveY: 0, lookX: 0, lookY: 0 },
  activeRoom = "Living Room",
  onRoomChange,
  teleportTarget = null,
  onTeleportComplete,
  frameFocusTarget = null,
  frameZoom = 0,
  onChangeFrameZoom,
  onClearFrameFocus,
  trackedVehicleId = null,
  cinematicShots = [],
  isCinematicPlaying = true,
  cinematicSeekReq = null,
  onCinematicShotChange,
  onCinematicComplete,
  tvVideo = null,
  isCinematicTvEnded = false,
  onCinematicTvFinished = null
}) {
  const { camera, scene, gl, size } = useThree();

  useEffect(() => {
    if (!size?.width || !size?.height || viewMode === 'cinematic-film') return;
    const aspect = size.width / size.height;
    const baseFov = frameFocusTarget ? targetFovRef.current : 68;
    const target = getResponsiveFov(baseFov, aspect, frameFocusTarget ? 96 : 108);
    if (Math.abs(camera.fov - target) > 0.05) {
      camera.fov = target;
      camera.updateProjectionMatrix();
    }
  }, [size?.width, size?.height, viewMode, frameFocusTarget, camera]);

  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false
  });

  // First-person Euler angles
  const yaw = useRef(0);
  const pitch = useRef(0);
  const isPointerLocked = useRef(false);
  const isMouseDown = useRef(false);
  const dragDistance = useRef(0);
  const scrollMoveRef = useRef(0);
  const focusGlideRef = useRef(null);
  const lastHoverRef = useRef(null);
  const targetEyeYRef = useRef(1.7);
  const targetFovRef = useRef(68);
  const doorOriginSideRef = useRef({});
  const doorNearRef = useRef({});
  const doorPendingActionRef = useRef({});
  const hasInitializedOrbitRef = useRef(false);
  const prevViewModeRef = useRef(viewMode);
  const prevTransitioningEffectRef = useRef(false);
  const wasTransitioningRef = useRef(false);
  const transitionElapsedRef = useRef(0);
  const enterCompletedCalledRef = useRef(false);
  const lastEnterAngleTypeRef = useRef(0);
  const transitionStartPosRef = useRef(new THREE.Vector3(0.65, 1.85, 11.6));
  const transitionStartLookRef = useRef(new THREE.Vector3(0, 1.38, 6.6));
  const cinematicElapsedRef = useRef(0);
  const lastCinematicShotIdxRef = useRef(-1);
  const hasCompletedCinemaRef = useRef(false);
  const tvWaitStartMsRef = useRef(0);
  const tvWaitLastProgressMsRef = useRef(0);
  const tvWaitUnblockedRef = useRef(false);
  const lastAppliedSeekTsRef = useRef(null);
  const wasInCinematicRef = useRef(false);
  const interactivesRef = useRef([]);
  const lastInteractiveScanMsRef = useRef(0);

  useEffect(() => {
    if (prevTransitioningEffectRef.current && !isTransitioning) {
      playerPos.current.set(0.15, 1.7, 3.2);
      yaw.current = 0.205;
      pitch.current = 0.04;
      if (viewMode === 'tv-watch') {
        camera.position.set(-1.8, 2.38, 3.53);
        lookTargetRef.current.set(-1.8, 1.88, -2.6);
        camera.lookAt(lookTargetRef.current);
      } else if (viewMode === 'first-person') {
        camera.position.set(0.15, 1.7, 3.2);
      }
      if (doorsState.mainDoor && onAutoCloseDoor) {
        doorOriginSideRef.current.mainDoor = null;
        onAutoCloseDoor('mainDoor');
      }
      wasTransitioningRef.current = false;
    }
    prevTransitioningEffectRef.current = isTransitioning;
  }, [isTransitioning, viewMode, camera, doorsState.mainDoor, onAutoCloseDoor]);

  // Orbit spherical state for overview/dollhouse/room views
  const orbitState = useRef({
    target: new THREE.Vector3(0, 1.5, -0.5),
    radius: 19,
    theta: 0.45,
    phi: 1.12,
    minR: 8,
    maxR: 30,
    autoSpin: false
  });

  const velocity = useRef(new THREE.Vector3());
  const raycaster = useRef(new THREE.Raycaster());
  raycaster.current.far = 11.5;
  const raycastTimerRef = useRef(0);
  const playerPos = useRef(new THREE.Vector3(0, 1.7, 3.0));
  const lookTargetRef = useRef(new THREE.Vector3(0, 1.38, 6.6));

  // Track player side when any door opens so we close it automatically after exiting the doorway
  useEffect(() => {
    for (const [key, spec] of Object.entries(DOOR_SPECS)) {
      doorPendingActionRef.current[key] = null;
      if (doorsState[key]) {
        if (!doorOriginSideRef.current[key]) {
          doorOriginSideRef.current[key] =
            isTransitioning && key === 'mainDoor'
              ? 1
              : playerPos.current[spec.axis] >= spec.coord
              ? 1
              : -1;
        }
      } else {
        doorOriginSideRef.current[key] = null;
      }
    }
  }, [doorsState, isTransitioning]);

  // Automatically compute exact centered angle & zoom distance in front of clicked PhotoFrame
  useEffect(() => {
    if (!frameFocusTarget?.worldPos || !frameFocusTarget?.normal) {
      targetEyeYRef.current = 1.7;
      targetFovRef.current = 68;
      return;
    }
    if (document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.();
    }
    const aspect = size?.width && size?.height ? size.width / size.height : camera.aspect;
    const pose = computeFrameFocusPose(frameFocusTarget, frameZoom, doorsState, aspect);
    targetEyeYRef.current = pose.eyeY;
    targetFovRef.current = pose.fov;
    focusGlideRef.current = {
      pos: pose.pos,
      yaw: pose.yaw,
      pitch: pose.pitch
    };
  }, [frameFocusTarget?.ts, frameZoom]);

  // Handle explicit Cinematic timeline seeks (Initial Entry / Restart / Resume / Scene Jump)
  useEffect(() => {
    if (viewMode !== 'cinematic-film') {
      wasInCinematicRef.current = false;
      return;
    }

    const seekTs = cinematicSeekReq?.ts ?? null;
    const enteringCinematic = !wasInCinematicRef.current;
    const hasExplicitSeek = Boolean(seekTs && seekTs !== lastAppliedSeekTsRef.current);
    wasInCinematicRef.current = true;

    if (!enteringCinematic && !hasExplicitSeek) {
      return;
    }
    if (seekTs) {
      lastAppliedSeekTsRef.current = seekTs;
    }

    const total = getCinematicTotalDuration(cinematicShots);
    const targetTime = Math.min(total, Math.max(0, cinematicSeekReq?.time ?? 0));
    cinematicElapsedRef.current = targetTime;
    lastCinematicShotIdxRef.current = -1;
    hasCompletedCinemaRef.current = targetTime >= total - 0.02;
    tvWaitStartMsRef.current = 0;
    tvWaitLastProgressMsRef.current = 0;
    tvWaitUnblockedRef.current = false;
    CINEMATIC_TRANSITION_FX.intensity = 0;

    const shot = findCinematicShotAtTime(cinematicShots, targetTime);
    if (shot) {
      const hStart = shot.holdStart || 0;
      const hEnd = shot.holdEnd || 0;
      const moveDur = Math.max(0.1, shot.duration - hStart - hEnd);
      const rawU = THREE.MathUtils.clamp((targetTime - shot.startSec - hStart) / moveDur, 0, 1);
      const u = shot.cameraPaused ? 1 : rawU * rawU * (3 - 2 * rawU);

      CINEMATIC_TIMELINE_STATE.elapsedSec = targetTime;
      CINEMATIC_TIMELINE_STATE.shotLocalSec = Math.max(0, targetTime - shot.startSec);
      CINEMATIC_TIMELINE_STATE.shotId = shot.id;
      if (shot.useCarArrivalCamera) {
        const st = evaluateCarArrivalAtTime(targetTime);
        camera.position.set(st.camPos[0], st.camPos[1], st.camPos[2]);
        lookTargetRef.current.set(st.camLook[0], st.camLook[1], st.camLook[2]);
        camera.lookAt(lookTargetRef.current);
        camera.fov = getResponsiveFov(st.fov, camera.aspect);
        camera.near = st.camNear || 0.25;
        camera.updateProjectionMatrix();
      } else {
        if (Math.abs(camera.near - 0.25) > 0.01) {
          camera.near = 0.25;
          camera.updateProjectionMatrix();
        }
        camera.position.set(
          THREE.MathUtils.lerp(shot.camStart[0], shot.camEnd[0], u),
          THREE.MathUtils.lerp(shot.camStart[1], shot.camEnd[1], u),
          THREE.MathUtils.lerp(shot.camStart[2], shot.camEnd[2], u)
        );
        lookTargetRef.current.set(
          THREE.MathUtils.lerp(shot.lookStart[0], shot.lookEnd[0], u),
          THREE.MathUtils.lerp(shot.lookStart[1], shot.lookEnd[1], u),
          THREE.MathUtils.lerp(shot.lookStart[2], shot.lookEnd[2], u)
        );
        camera.lookAt(lookTargetRef.current);
        if (shot.fov) {
          camera.fov = getResponsiveFov(shot.fov, camera.aspect);
          camera.updateProjectionMatrix();
        }
      }
    }
  }, [viewMode, cinematicSeekReq?.ts, cinematicSeekReq?.time, cinematicShots, camera]);

  // Sync orbit preset whenever viewMode changes
  useEffect(() => {
    scrollMoveRef.current = 0;
    const preset = ORBIT_PRESETS[viewMode];
    if (preset) {
      if (viewMode === 'vehicle-road') {
        const livePos =
          (trackedVehicleId && ROAD_VEHICLE_POSITIONS[trackedVehicleId]) ||
          Object.values(ROAD_VEHICLE_POSITIONS)[0];
        if (livePos) {
          orbitState.current.target.set(livePos[0], livePos[1] + 0.72, livePos[2]);
        } else {
          orbitState.current.target.set(...preset.target);
        }
      } else {
        orbitState.current.target.set(...preset.target);
      }
      orbitState.current.radius = preset.radius;
      orbitState.current.theta = preset.theta;
      orbitState.current.phi = preset.phi;
      orbitState.current.minR = preset.minR;
      orbitState.current.maxR = preset.maxR;
      orbitState.current.autoSpin = preset.autoSpin;

      if (!hasInitializedOrbitRef.current || (ROOM_CAMERA_BOUNDS[viewMode] && !isTransitioning && prevViewModeRef.current !== viewMode)) {
        const sinPhi = Math.sin(preset.phi);
        _camTargetVec.set(
          preset.target[0] + preset.radius * sinPhi * Math.sin(preset.theta),
          preset.target[1] + preset.radius * Math.cos(preset.phi),
          preset.target[2] + preset.radius * sinPhi * Math.cos(preset.theta)
        );
        clampOrbitToRoomBounds(orbitState.current.target, _camTargetVec, ROOM_CAMERA_BOUNDS[viewMode]);
        camera.position.copy(_camTargetVec);
        lookTargetRef.current.set(...preset.target);
        camera.lookAt(lookTargetRef.current);
      }
    }
    hasInitializedOrbitRef.current = true;

    // Reset comfortably behind sofa facing room & TV when exiting Sofa & TV View into First-Person walk
    if (prevViewModeRef.current === 'tv-watch' && viewMode === 'first-person' && !frameFocusTarget) {
      playerPos.current.set(0.15, 1.7, 3.2);
      camera.position.set(0.15, 1.7, 3.2);
      yaw.current = 0.205;
      pitch.current = 0.04;
      camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
    }
    prevViewModeRef.current = viewMode;

    // Release pointer lock & reset lens FOV when leaving first-person mode
    if (viewMode !== 'first-person') {
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      const targetOverviewFov = getResponsiveFov(68, camera.aspect);
      if (Math.abs(camera.fov - targetOverviewFov) > 0.05) {
        camera.fov = targetOverviewFov;
        camera.updateProjectionMatrix();
      }
    }
  }, [viewMode, trackedVehicleId, gl.domElement, camera]);

  // Handle Teleportation from Minimap or Esc-to-Hall shortcut
  useEffect(() => {
    if (teleportTarget && Array.isArray(teleportTarget)) {
      focusGlideRef.current = null;
      scrollMoveRef.current = 0;
      playerPos.current.set(teleportTarget[0], teleportTarget[1], teleportTarget[2]);
      if (typeof teleportTarget[3] === 'number') {
        yaw.current = teleportTarget[3];
      }
      if (typeof teleportTarget[4] === 'number') {
        pitch.current = teleportTarget[4];
      }
      camera.position.copy(playerPos.current);
      camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
      if (onTeleportComplete) onTeleportComplete();
    }
  }, [teleportTarget, camera, onTeleportComplete]);

  // Release pointer lock & keys when modal opens
  useEffect(() => {
    if (isModalOpen) {
      keys.current = { forward: false, backward: false, left: false, right: false };
      scrollMoveRef.current = 0;
      isMouseDown.current = false;
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
    }
  }, [isModalOpen, gl.domElement]);

  // Handle Keyboard Events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isModalOpen) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.current.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = true;
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keys.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [viewMode, isInHouse, isModalOpen, onInteract]);

  // Handle Mouse Look (First-Person FPS + Drag) AND Orbit Drag/Zoom (Overview modes)
  useEffect(() => {
    const domElement = gl.domElement;
    const isOrbitMode = Boolean(ORBIT_PRESETS[viewMode]);

    const handleMouseDown = () => {
      if (isModalOpen) return;
      isMouseDown.current = true;
      dragDistance.current = 0;
    };

    const handleMouseUp = () => {
      isMouseDown.current = false;
    };

    const handleMouseMove = (e) => {
      if (isModalOpen) return;
      const movementX = e.movementX || 0;
      const movementY = e.movementY || 0;

      // Orbit drag around house / dollhouse / room
      if (isOrbitMode && isMouseDown.current) {
        dragDistance.current += Math.abs(movementX) + Math.abs(movementY);
        orbitState.current.autoSpin = false;
        orbitState.current.theta -= movementX * 0.007;
        orbitState.current.phi = Math.max(
          0.12,
          Math.min(Math.PI / 2 - 0.05, orbitState.current.phi - movementY * 0.006)
        );
        return;
      }

      // First-person look
      if (viewMode !== 'first-person' || !isInHouse) return;
      if (!isPointerLocked.current && !isMouseDown.current) return;

      if (isMouseDown.current) {
        dragDistance.current += Math.abs(movementX) + Math.abs(movementY);
      }

      const sensitivity = isPointerLocked.current ? 0.0022 : 0.0035;
      yaw.current -= movementX * sensitivity;
      pitch.current -= movementY * sensitivity;
      pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current));
    };

    const handleWheel = (e) => {
      if (isModalOpen) return;
      if (isOrbitMode) {
        orbitState.current.radius = Math.max(
          orbitState.current.minR,
          Math.min(orbitState.current.maxR, orbitState.current.radius + e.deltaY * 0.012)
        );
        return;
      }
      if (viewMode === 'first-person' && isInHouse) {
        if (frameFocusTarget && onChangeFrameZoom) {
          onChangeFrameZoom((prev) => prev - e.deltaY * 0.0012);
        } else {
          if (focusGlideRef.current) focusGlideRef.current = null;
          scrollMoveRef.current = THREE.MathUtils.clamp(
            scrollMoveRef.current - e.deltaY * 0.014,
            -4.5,
            4.5
          );
        }
      }
    };

    const handlePointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === domElement;
    };

    const handleClick = (e) => {
      if (viewMode !== 'first-person' || !isInHouse || isModalOpen) return;
      if (dragDistance.current > 6) return;

      if (isPointerLocked.current) {
        if (onInteract) onInteract();
        return;
      }

      const rect = domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.current.setFromCamera(ndc, camera);
      interactivesRef.current = collectInteractives(scene);
      lastInteractiveScanMsRef.current = performance.now();
      const hits = raycaster.current.intersectObjects(interactivesRef.current, true);
      let hitInteractive = false;
      for (const hit of hits) {
        if (hit.distance > 11.5) break;
        const found = findInteractiveParent(hit.object, scene);
        if (found) {
          if (hit.distance <= (found.userData.longRange ? 11.5 : 6.0)) {
            hitInteractive = true;
          }
          break;
        }
      }

      if (!hitInteractive && !window.matchMedia?.('(pointer: coarse)')?.matches) {
        try {
          const lockPromise = domElement.requestPointerLock?.();
          if (lockPromise && typeof lockPromise.catch === 'function') {
            lockPromise.catch(() => {});
          }
        } catch {
          // Ignore pointer-lock restriction inside embedded iframes
        }
      }
    };

    let canvasTouchState = { id: null, x: 0, y: 0, pinchDist: 0, totalDist: 0 };
    const isTouchEnabledMode = isOrbitMode || (viewMode === 'first-person' && isInHouse);
    const handleCanvasTouchStart = (e) => {
      if (isModalOpen || !isTouchEnabledMode) return;
      if (e.touches.length === 1) {
        const t = e.touches[0];
        canvasTouchState = { id: t.identifier, x: t.clientX, y: t.clientY, pinchDist: 0, totalDist: 0 };
        dragDistance.current = 0;
      } else if (e.touches.length === 2 && isOrbitMode) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        canvasTouchState = { id: null, x: 0, y: 0, pinchDist: Math.hypot(dx, dy), totalDist: 0 };
      }
    };
    const handleCanvasTouchMove = (e) => {
      if (isModalOpen || !isTouchEnabledMode) return;
      if (isOrbitMode) {
        if (e.touches.length === 1 && canvasTouchState.id === e.touches[0].identifier) {
          e.preventDefault?.();
          const t = e.touches[0];
          const dx = THREE.MathUtils.clamp(t.clientX - canvasTouchState.x, -40, 40);
          const dy = THREE.MathUtils.clamp(t.clientY - canvasTouchState.y, -40, 40);
          canvasTouchState.x = t.clientX;
          canvasTouchState.y = t.clientY;
          orbitState.current.autoSpin = false;
          orbitState.current.theta -= dx * 0.0042;
          orbitState.current.phi = Math.max(
            0.12,
            Math.min(Math.PI / 2 - 0.05, orbitState.current.phi - dy * 0.0038)
          );
        } else if (e.touches.length === 2) {
          e.preventDefault?.();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (canvasTouchState.pinchDist > 0) {
            const delta = canvasTouchState.pinchDist - dist;
            orbitState.current.radius = Math.max(
              orbitState.current.minR,
              Math.min(orbitState.current.maxR, orbitState.current.radius + delta * 0.06)
            );
          }
          canvasTouchState.pinchDist = dist;
        }
        return;
      }

      // First-person touch drag-to-look (only activates once drag > 4px so taps on frames/doors click natively)
      if (viewMode === 'first-person' && isInHouse) {
        const activeTouch = Array.from(e.touches || []).find((t) => t.identifier === canvasTouchState.id) || e.touches?.[0];
        if (!activeTouch) return;
        const dx = THREE.MathUtils.clamp(activeTouch.clientX - canvasTouchState.x, -36, 36);
        const dy = THREE.MathUtils.clamp(activeTouch.clientY - canvasTouchState.y, -36, 36);
        canvasTouchState.x = activeTouch.clientX;
        canvasTouchState.y = activeTouch.clientY;
        canvasTouchState.totalDist += Math.abs(dx) + Math.abs(dy);
        dragDistance.current = canvasTouchState.totalDist;

        if (canvasTouchState.totalDist > 4) {
          e.preventDefault?.();
          if (focusGlideRef.current) focusGlideRef.current = null;
          const mobSens = 0.0036;
          yaw.current -= THREE.MathUtils.clamp(dx * mobSens, -0.12, 0.12);
          pitch.current = Math.max(
            -Math.PI / 2.2,
            Math.min(Math.PI / 2.2, pitch.current - THREE.MathUtils.clamp(dy * mobSens, -0.1, 0.1))
          );
        }
      }
    };
    const handleCanvasTouchEnd = (e) => {
      if (canvasTouchState.id === null && canvasTouchState.pinchDist === 0) return;
      const ended = Array.from(e.changedTouches || []).some((t) => t.identifier === canvasTouchState.id);
      if (ended || (e.touches && e.touches.length === 0)) {
        canvasTouchState.id = null;
        canvasTouchState.pinchDist = 0;
      }
    };

    domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousemove', handleMouseMove);
    domElement.addEventListener('wheel', handleWheel, { passive: true });
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    domElement.addEventListener('click', handleClick);
    if (isTouchEnabledMode) {
      domElement.addEventListener('touchstart', handleCanvasTouchStart, { passive: true });
      domElement.addEventListener('touchmove', handleCanvasTouchMove, { passive: false });
      domElement.addEventListener('touchend', handleCanvasTouchEnd, { passive: true });
      domElement.addEventListener('touchcancel', handleCanvasTouchEnd, { passive: true });
    }

    return () => {
      domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousemove', handleMouseMove);
      domElement.removeEventListener('wheel', handleWheel);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      domElement.removeEventListener('click', handleClick);
      if (isTouchEnabledMode) {
        domElement.removeEventListener('touchstart', handleCanvasTouchStart);
        domElement.removeEventListener('touchmove', handleCanvasTouchMove);
        domElement.removeEventListener('touchend', handleCanvasTouchEnd);
        domElement.removeEventListener('touchcancel', handleCanvasTouchEnd);
      }
    };
  }, [viewMode, isInHouse, isModalOpen, gl.domElement, camera, scene, onInteract, frameFocusTarget, onChangeFrameZoom]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // 0. Automated Continuous Night-Show Cinema Camera (doorway-to-doorway C0 path)
    if (viewMode === 'cinematic-film' && cinematicShots.length > 0) {
      const total = getCinematicTotalDuration(cinematicShots);
      const currentShot = findCinematicShotAtTime(cinematicShots, cinematicElapsedRef.current);
      const isAtFullTvGate =
        Boolean(currentShot?.waitForFullTvVideo) &&
        Boolean(tvVideo?.url) &&
        !isCinematicTvEnded &&
        !tvWaitUnblockedRef.current &&
        cinematicElapsedRef.current >= currentShot.endSec - 0.15;

      let waitingOnFullTv = isAtFullTvGate;
      if (waitingOnFullTv && isCinematicPlaying) {
        const nowMs = Date.now();
        if (!tvWaitStartMsRef.current) {
          tvWaitStartMsRef.current = nowMs;
          tvWaitLastProgressMsRef.current = TV_PLAYBACK_TELEMETRY.lastProgressMs || nowMs;
        }
        if (TV_PLAYBACK_TELEMETRY.lastProgressMs > tvWaitLastProgressMsRef.current) {
          tvWaitLastProgressMsRef.current = TV_PLAYBACK_TELEMETRY.lastProgressMs;
        }
        const totalWaitMs = nowMs - tvWaitStartMsRef.current;
        const stalledMs = nowMs - (TV_PLAYBACK_TELEMETRY.lastProgressMs || tvWaitLastProgressMsRef.current);
        const maxWaitMs = Math.max(((TV_PLAYBACK_TELEMETRY.duration || 60) + 6) * 1000, 68000);
        const videoFinishedOrBroken =
          TV_PLAYBACK_TELEMETRY.ended ||
          TV_PLAYBACK_TELEMETRY.error ||
          stalledMs > 10000 ||
          totalWaitMs > maxWaitMs;
        if (videoFinishedOrBroken) {
          tvWaitUnblockedRef.current = true;
          waitingOnFullTv = false;
          onCinematicTvFinished?.();
        }
      } else if (waitingOnFullTv && !isCinematicPlaying) {
        // Do not count paused duration toward stall detection
        tvWaitStartMsRef.current = 0;
        tvWaitLastProgressMsRef.current = 0;
      } else if (!isAtFullTvGate) {
        tvWaitStartMsRef.current = 0;
        tvWaitLastProgressMsRef.current = 0;
        if (isCinematicTvEnded) {
          tvWaitUnblockedRef.current = false;
        }
      }

      if (isCinematicPlaying && !waitingOnFullTv && !hasCompletedCinemaRef.current) {
        cinematicElapsedRef.current += dt;
        if (cinematicElapsedRef.current >= total) {
          cinematicElapsedRef.current = total;
          hasCompletedCinemaRef.current = true;
          CINEMATIC_TRANSITION_FX.intensity = 0;
          CINEMATIC_COUPLE_WALK.active = false;
          onCinematicComplete?.();
        }
      }

      const shot = findCinematicShotAtTime(cinematicShots, cinematicElapsedRef.current);
      if (shot) {
        if (lastCinematicShotIdxRef.current !== shot.index) {
          lastCinematicShotIdxRef.current = shot.index;
          onCinematicShotChange?.(shot);
        }

        const clampedElapsed = Math.min(total, Math.max(0, cinematicElapsedRef.current));
        const shotLocalSec = Math.max(0, clampedElapsed - shot.startSec);
        CINEMATIC_TIMELINE_STATE.elapsedSec = clampedElapsed;
        CINEMATIC_TIMELINE_STATE.shotLocalSec = shotLocalSec;
        CINEMATIC_TIMELINE_STATE.shotId = shot.id;

        if (shot.useCarArrivalCamera) {
          CINEMATIC_COUPLE_WALK.active = false;
          const st = evaluateCarArrivalAtTime(clampedElapsed);
          let cutFlare = 0;
          if (isCinematicPlaying && !hasCompletedCinemaRef.current) {
            const cutTimes = [ANGLE_3_END, ANGLE_5_END];
            for (let i = 0; i < cutTimes.length; i++) {
              const dtCut = Math.abs(clampedElapsed - cutTimes[i]);
              if (dtCut < 0.22) cutFlare = Math.max(cutFlare, (1 - dtCut / 0.22) * 0.72);
            }
          }
          CINEMATIC_TRANSITION_FX.intensity = cutFlare;
          camera.position.set(st.camPos[0], st.camPos[1], st.camPos[2]);
          lookTargetRef.current.set(st.camLook[0], st.camLook[1], st.camLook[2]);
          camera.lookAt(lookTargetRef.current);
          const carResponsiveFov = getResponsiveFov(st.fov, camera.aspect);
          const targetNear = st.camNear || 0.25;
          const needFov = Math.abs(camera.fov - carResponsiveFov) > 0.05;
          const needNear = Math.abs(camera.near - targetNear) > 0.01;
          if (needFov || needNear) {
            if (needFov) camera.fov = THREE.MathUtils.lerp(camera.fov, carResponsiveFov, 1 - Math.exp(-delta * 7.5));
            if (needNear) camera.near = targetNear;
            camera.updateProjectionMatrix();
          }
          return;
        }
        if (Math.abs(camera.near - 0.25) > 0.01) {
          camera.near = 0.25;
          camera.updateProjectionMatrix();
        }

        if (shot.cameraPaused) {
          // Stop all camera motion completely (e.g., exact 5-second Special Quotation pause)
          CINEMATIC_COUPLE_WALK.active = false;
          CINEMATIC_TRANSITION_FX.intensity = 0;
          camera.position.set(...shot.camEnd);
          lookTargetRef.current.set(...shot.lookEnd);
          camera.lookAt(lookTargetRef.current);
          const pausedFov = getResponsiveFov(shot.fov || 56, camera.aspect);
          if (Math.abs(camera.fov - pausedFov) > 0.05) {
            camera.fov = pausedFov;
            camera.updateProjectionMatrix();
          }
          return;
        }

        const hStart = shot.holdStart || 0;
        const hEnd = shot.holdEnd || 0;
        const moveDur = Math.max(0.1, shot.duration - hStart - hEnd);
        const moveElapsed = clampedElapsed - shot.startSec - hStart;
        const rawU = THREE.MathUtils.clamp(moveElapsed / moveDur, 0, 1);
        const u = rawU * rawU * (3 - 2 * rawU);
        const isFrameFx = Boolean(shot.frameTransitionFx) && !hasCompletedCinemaRef.current;
        const moveArc = isFrameFx ? Math.sin(Math.PI * rawU) : 0;
        const holdU =
          isFrameFx && hEnd > 0 && rawU >= 1
            ? THREE.MathUtils.clamp((clampedElapsed - shot.startSec - hStart - moveDur) / hEnd, 0, 1)
            : 0;

        if (Array.isArray(shot.coupleWalkRange)) {
          CINEMATIC_COUPLE_WALK.active = true;
          CINEMATIC_COUPLE_WALK.progress = THREE.MathUtils.lerp(
            shot.coupleWalkRange[0],
            shot.coupleWalkRange[1],
            rawU
          );
        } else {
          CINEMATIC_COUPLE_WALK.active = false;
        }

        _camTargetVec.set(
          THREE.MathUtils.lerp(shot.camStart[0], shot.camEnd[0], u),
          THREE.MathUtils.lerp(shot.camStart[1], shot.camEnd[1], u),
          THREE.MathUtils.lerp(shot.camStart[2], shot.camEnd[2], u)
        );
        _moveVec.set(
          THREE.MathUtils.lerp(shot.lookStart[0], shot.lookEnd[0], u),
          THREE.MathUtils.lerp(shot.lookStart[1], shot.lookEnd[1], u),
          THREE.MathUtils.lerp(shot.lookStart[2], shot.lookEnd[2], u)
        );

        if (isFrameFx && moveArc > 0.001) {
          // Subtle lateral clearance only (no pulling away or wide FOV zoom-out from frame)
          _fxPullVec.subVectors(_camTargetVec, _moveVec);
          _fxPullVec.y = 0;
          if (_fxPullVec.lengthSq() > 0.001) {
            _fxPullVec.normalize();
            _camTargetVec.addScaledVector(_fxPullVec, moveArc * 0.08);
          }
          _fxTravelVec.set(
            shot.camEnd[0] - shot.camStart[0],
            0,
            shot.camEnd[2] - shot.camStart[2]
          );
          _fxCrossVec.crossVectors(_fxTravelVec, _fxPullVec);
          CINEMATIC_TRANSITION_FX.intensity = moveArc;
          CINEMATIC_TRANSITION_FX.bankDir = _fxCrossVec.y >= 0 ? 1 : -1;
        } else {
          CINEMATIC_TRANSITION_FX.intensity = 0;
        }

        if (!isCinematicPlaying || hasCompletedCinemaRef.current) {
          CINEMATIC_TRANSITION_FX.intensity = 0;
        }

        const damping = hasCompletedCinemaRef.current
          ? 1
          : 1 - Math.exp(-(isFrameFx ? 22 : 12) * dt);
        camera.position.lerp(_camTargetVec, damping);
        lookTargetRef.current.lerp(_moveVec, damping);
        camera.lookAt(lookTargetRef.current);

        const baseFov = shot.fov || 58;
        const kenBurnsFov = holdU > 0 ? -2.8 * Math.sin(Math.PI * 0.5 * holdU) : 0;
        const targetFov = getResponsiveFov(baseFov + moveArc * 1.4 + kenBurnsFov, camera.aspect);
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-14 * dt));
          camera.updateProjectionMatrix();
        }
      }
      return;
    }
    CINEMATIC_TRANSITION_FX.intensity = 0;

    // 1. Entrance Walk-In Transition (Slow cinematic Village Overview -> Approach -> Medium 3-Angle Couple Entry to Sofa)
    if (isTransitioning) {
      if (!wasTransitioningRef.current) {
        wasTransitioningRef.current = true;
        transitionElapsedRef.current = 0;
        enterCompletedCalledRef.current = false;
        lastEnterAngleTypeRef.current = 0;
        ENTER_WALK_STATE.progress = 0;
        ENTER_WALK_STATE.angleType = 0;
        transitionStartPosRef.current.copy(camera.position);
        transitionStartLookRef.current.copy(lookTargetRef.current);

        const sp = transitionStartPosRef.current;
        const sl = transitionStartLookRef.current;
        _enterApproachCamCurve.points[0].copy(sp);
        _enterApproachLookCurve.points[0].copy(sl);
        _enterApproachCamCurve.points[5].set(0.95, 1.88, 10.65);
        _enterApproachLookCurve.points[5].set(0, 1.22, 7.25);

        if (sp.y >= 10) {
          const dx = sp.x;
          const dz = sp.z - 1.5;
          const r0 = Math.max(16, Math.hypot(dx, dz));
          const theta0 = Math.atan2(dx, dz);
          let angDiff = 0.14 - theta0;
          while (angDiff > Math.PI) angDiff -= Math.PI * 2;
          while (angDiff < -Math.PI) angDiff += Math.PI * 2;
          const targetDiff = Math.abs(angDiff) < 0.42 ? -0.44 : angDiff;
          const setPolar = (idx, tFrac, rVal, yVal) => {
            const th = theta0 + targetDiff * tFrac;
            _enterApproachCamCurve.points[idx].set(
              rVal * Math.sin(th),
              yVal,
              1.5 + rVal * Math.cos(th)
            );
          };
          setPolar(1, 0.28, THREE.MathUtils.lerp(r0, 42, 0.45), THREE.MathUtils.lerp(sp.y, 28, 0.45));
          setPolar(2, 0.62, THREE.MathUtils.lerp(r0, 35, 0.8), THREE.MathUtils.lerp(sp.y, 22, 0.82));
          setPolar(3, 0.9, 28.0, 15.2);
          _enterApproachCamCurve.points[4].set(1.35, 5.2, 16.2);

          _enterApproachLookCurve.points[1].set(
            0,
            THREE.MathUtils.lerp(sl.y, 6.2, 0.5),
            THREE.MathUtils.lerp(sl.z, 2.8, 0.5)
          );
          _enterApproachLookCurve.points[2].set(0, 4.4, 4.2);
          _enterApproachLookCurve.points[3].set(0, 2.6, 5.8);
          _enterApproachLookCurve.points[4].set(0, 1.6, 7.2);
        } else {
          for (let i = 1; i <= 4; i++) {
            const f = i / 5;
            _enterApproachCamCurve.points[i].lerpVectors(sp, _enterApproachCamCurve.points[5], f);
            _enterApproachLookCurve.points[i].lerpVectors(sl, _enterApproachLookCurve.points[5], f);
          }
          transitionElapsedRef.current = ENTER_APPROACH_DURATION_SEC - 1.2;
        }
      }

      transitionElapsedRef.current += Math.min(delta, 0.35);
      const elapsed = Math.min(ENTER_DURATION_SEC, transitionElapsedRef.current);
      let phaseFov = 66;
      let nextAngleType = 0;

      if (elapsed < ENTER_APPROACH_DURATION_SEC) {
        // Phase 1 & 2: Slow cinematic Village Overview sweep & gradual descent onto Front Porch
        const approachU = THREE.MathUtils.clamp(elapsed / ENTER_APPROACH_DURATION_SEC, 0, 1);
        const wx = Math.pow(approachU, 1.32);
        const appEase = wx * wx * (3 - 2 * wx);
        ENTER_WALK_STATE.progress = 0;
        _enterApproachCamCurve.getPoint(appEase, _camTargetVec);
        _enterApproachLookCurve.getPoint(appEase, _moveVec);
      } else {
        // Phase 3: Medium-paced Couple Entry through 3 Distinct Camera Angle Types
        const walkT = THREE.MathUtils.clamp(
          (elapsed - ENTER_APPROACH_DURATION_SEC) / ENTER_WALK_DURATION_SEC,
          0,
          1
        );
        ENTER_WALK_STATE.progress = walkT;
        evalEnterWalkCoupleLookPoint(walkT, _moveVec);

        if (walkT < 0.34) {
          // Angle 1: Porch & Open Doorway Follow Shot (stepping inside together)
          nextAngleType = 1;
          const segU = smooth01(walkT / 0.34);
          _camTargetVec.set(
            THREE.MathUtils.lerp(0.95, 0.22, segU),
            THREE.MathUtils.lerp(1.88, 1.76, segU),
            THREE.MathUtils.lerp(10.65, 5.45, segU)
          );
          _moveVec.z -= 0.45;
          phaseFov = 64;
        } else if (walkT < 0.66) {
          // Angle 2: Interior South-East Diagonal Profile Shot (clear of Floor Lamp)
          nextAngleType = 2;
          const segU = smooth01((walkT - 0.34) / 0.32);
          _camTargetVec.set(
            THREE.MathUtils.lerp(3.25, 2.55, segU),
            THREE.MathUtils.lerp(1.98, 1.88, segU),
            THREE.MathUtils.lerp(3.35, 2.15, segU)
          );
          phaseFov = 60;
        } else {
          // Angle 3: Front Three-Quarter Reverse Shot (walking toward sofa, sitting & cuddling)
          nextAngleType = 3;
          const segU = smooth01((walkT - 0.66) / 0.34);
          _camTargetVec.set(
            THREE.MathUtils.lerp(0.45, -0.45, segU),
            THREE.MathUtils.lerp(1.78, 1.62, segU),
            THREE.MathUtils.lerp(-2.35, -2.15, segU)
          );
          phaseFov = 58;
        }
      }

      const angleChanged = nextAngleType !== lastEnterAngleTypeRef.current;
      ENTER_WALK_STATE.angleType = nextAngleType;
      lastEnterAngleTypeRef.current = nextAngleType;

      camera.position.copy(_camTargetVec);
      playerPos.current.set(0.15, 1.7, 3.2);
      lookTargetRef.current.copy(_moveVec);
      camera.lookAt(lookTargetRef.current);

      yaw.current = 0.205;
      pitch.current = 0.04;
      const transFov = getResponsiveFov(phaseFov, camera.aspect);
      if (angleChanged) {
        camera.fov = transFov;
        camera.updateProjectionMatrix();
      } else if (Math.abs(camera.fov - transFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, transFov, Math.min(1, dt * 10));
        camera.updateProjectionMatrix();
      }
      if (elapsed >= ENTER_DURATION_SEC && !enterCompletedCalledRef.current) {
        enterCompletedCalledRef.current = true;
        onEnterComplete?.();
      }
      return;
    }
    if (wasTransitioningRef.current) {
      wasTransitioningRef.current = false;
      ENTER_WALK_STATE.progress = 0;
      ENTER_WALK_STATE.angleType = 0;
      playerPos.current.set(0.15, 1.7, 3.2);
      if (viewMode === 'first-person') {
        camera.position.copy(playerPos.current);
      }
      yaw.current = 0.205;
      pitch.current = 0.04;
    }

    // 2. Orbit / Dollhouse / Aerial / Room / Vehicle Showcase View Modes
    if (ORBIT_PRESETS[viewMode]) {
      const orb = orbitState.current;
      const roomBounds = ROOM_CAMERA_BOUNDS[viewMode];
      if (viewMode === 'vehicle-road') {
        const livePos =
          (trackedVehicleId && ROAD_VEHICLE_POSITIONS[trackedVehicleId]) ||
          Object.values(ROAD_VEHICLE_POSITIONS)[0];
        if (livePos) {
          orb.target.set(livePos[0], livePos[1] + 0.72, livePos[2]);
        }
      }
      if (orb.autoSpin && !isMouseDown.current) {
        orb.theta += dt * 0.14;
      }

      const sinPhi = Math.sin(orb.phi);
      _camTargetVec.set(
        orb.target.x + orb.radius * sinPhi * Math.sin(orb.theta),
        orb.target.y + orb.radius * Math.cos(orb.phi),
        orb.target.z + orb.radius * sinPhi * Math.cos(orb.theta)
      );
      clampOrbitToRoomBounds(orb.target, _camTargetVec, roomBounds);

      camera.position.lerp(_camTargetVec, Math.min(1, dt * 6));
      clampPositionToBox(camera.position, roomBounds);
      lookTargetRef.current.lerp(orb.target, Math.min(1, dt * 6));
      camera.lookAt(lookTargetRef.current);
      const orbitFov = getResponsiveFov(68, camera.aspect);
      if (Math.abs(camera.fov - orbitFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, orbitFov, Math.min(1, dt * 9));
        camera.updateProjectionMatrix();
      }
      return;
    }

    // 3. Outside Couple Entrance View
    if (viewMode === 'couple-entrance' || !isInHouse) {
      const t = state.clock.getElapsedTime();
      const camX = 0.65 + Math.sin(t * 0.25) * 1.15;
      _camTargetVec.set(camX, 1.85, 11.6);
      camera.position.lerp(_camTargetVec, Math.min(1, dt * 5));
      _camTargetVec.set(0, 1.35, 6.6);
      lookTargetRef.current.lerp(_camTargetVec, Math.min(1, dt * 5));
      camera.lookAt(lookTargetRef.current);
      const entranceFov = getResponsiveFov(68, camera.aspect);
      if (Math.abs(camera.fov - entranceFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, entranceFov, Math.min(1, dt * 9));
        camera.updateProjectionMatrix();
      }
      return;
    }

    if (isModalOpen) return;

    // 4. First-Person POV Mode inside house
    const mob = mobileInputRef?.current ?? mobileInput;
    const mobMoveX = mob?.moveX || 0;
    const mobMoveY = mob?.moveY || 0;
    const mobLookX = mob?.lookX || 0;
    const mobLookY = mob?.lookY || 0;
    if (mobileInputRef?.current) {
      mobileInputRef.current.lookX = 0;
      mobileInputRef.current.lookY = 0;
    }

    const hasKeyboardMove =
      keys.current.forward ||
      keys.current.backward ||
      keys.current.left ||
      keys.current.right;
    const hasTouchMove = mobMoveX !== 0 || mobMoveY !== 0;
    const hasMoveKey = hasKeyboardMove || hasTouchMove;

    if (hasMoveKey || (isMouseDown.current && dragDistance.current > 4)) {
      if (focusGlideRef.current) focusGlideRef.current = null;
      if (hasMoveKey && frameFocusTarget && onClearFrameFocus) {
        onClearFrameFocus();
      }
    }

    if (focusGlideRef.current) {
      const glide = focusGlideRef.current;
      const step = Math.min(1, dt * 9);
      playerPos.current.lerp(glide.pos, step);

      let yawDiff = glide.yaw - yaw.current;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      yaw.current += yawDiff * step;
      pitch.current = THREE.MathUtils.lerp(pitch.current, glide.pitch, step);

      if (
        playerPos.current.distanceTo(glide.pos) < 0.02 &&
        Math.abs(yawDiff) < 0.015 &&
        Math.abs(pitch.current - glide.pitch) < 0.015
      ) {
        playerPos.current.copy(glide.pos);
        yaw.current = glide.yaw;
        pitch.current = glide.pitch;
        focusGlideRef.current = null;
      }
    } else {
      if (mobLookX !== 0 || mobLookY !== 0) {
        const mobSens = 0.0036;
        const dYaw = THREE.MathUtils.clamp(mobLookX * mobSens, -0.12, 0.12);
        const dPitch = THREE.MathUtils.clamp(mobLookY * mobSens, -0.1, 0.1);
        yaw.current -= dYaw;
        pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current - dPitch));
      }

      _moveVec.set(0, 0, 0);
      _fwdVec.set(0, 0, -1).applyAxisAngle(_upAxis, yaw.current);
      _rightVec.set(1, 0, 0).applyAxisAngle(_upAxis, yaw.current);

      if (keys.current.forward) _moveVec.add(_fwdVec);
      if (keys.current.backward) _moveVec.sub(_fwdVec);
      if (keys.current.left) _moveVec.sub(_rightVec);
      if (keys.current.right) _moveVec.add(_rightVec);

      if (mobMoveY !== 0) _moveVec.addScaledVector(_fwdVec, -mobMoveY);
      if (mobMoveX !== 0) _moveVec.addScaledVector(_rightVec, mobMoveX);

      // Keep desktop WASD crisp (3.9 m/s), while mobile joystick uses smooth low-sensitivity analog speed
      const analogJoyScale = !hasKeyboardMove ? Math.min(1, Math.hypot(mobMoveX, mobMoveY)) : 1;
      const walkSpeed = hasKeyboardMove ? 3.9 : 2.15 * analogJoyScale;
      if (_moveVec.lengthSq() > 0 && walkSpeed > 0) {
        _moveVec.normalize();
        velocity.current.copy(_moveVec).multiplyScalar(walkSpeed * dt);
      } else {
        velocity.current.set(0, 0, 0);
      }

      if (Math.abs(scrollMoveRef.current) > 0.002) {
        const scrollStep = scrollMoveRef.current * Math.min(1, dt * 10);
        scrollMoveRef.current -= scrollStep;
        velocity.current.addScaledVector(_fwdVec, scrollStep);
      } else {
        scrollMoveRef.current = 0;
      }

      const nextX = playerPos.current.x + velocity.current.x;
      const nextZ = playerPos.current.z + velocity.current.z;

      if (!isColliderBlocked(nextX, playerPos.current.z, doorsState)) playerPos.current.x = nextX;
      if (!isColliderBlocked(playerPos.current.x, nextZ, doorsState)) playerPos.current.z = nextZ;
    }

    // Pure first-person camera eye height & position (no walking character blocking view)
    camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
    const desiredEyeY = frameFocusTarget ? targetEyeYRef.current : 1.7;
    playerPos.current.y = THREE.MathUtils.lerp(playerPos.current.y, desiredEyeY, Math.min(1, dt * 10));
    camera.position.copy(playerPos.current);

    const baseDesiredFov = frameFocusTarget ? targetFovRef.current : 68;
    const desiredFov = getResponsiveFov(baseDesiredFov, camera.aspect, frameFocusTarget ? 96 : 108);
    if (Math.abs(camera.fov - desiredFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, Math.min(1, dt * 9));
      camera.updateProjectionMatrix();
    }

    // Auto-open doors when approaching near & auto-close after leaving the doorway / going outside
    if (!frameFocusTarget) {
      for (const [key, spec] of Object.entries(DOOR_SPECS)) {
        const perpDist = Math.abs(playerPos.current[spec.axis] - spec.coord);
        const lateralDist = Math.abs(playerPos.current[spec.crossAxis] - spec.crossCoord);
        const isNear = perpDist < spec.openDist && lateralDist < spec.openLateral;
        const isOutsideZone = perpDist > spec.closeDist || lateralDist > spec.closeLateral;
        const wasNear = Boolean(doorNearRef.current[key]);
        const pending = doorPendingActionRef.current[key];

        if (!doorsState[key]) {
          if (
            onAutoOpenDoor &&
            pending !== 'open' &&
            ((isNear && !wasNear) || (perpDist < spec.openDist - 0.15 && lateralDist < spec.openLateral && hasMoveKey))
          ) {
            doorPendingActionRef.current[key] = 'open';
            soundManager.playDoorSound();
            onAutoOpenDoor(key);
          }
        } else {
          const originSide = doorOriginSideRef.current[key];
          const offset = playerPos.current[spec.axis] - spec.coord;
          const signedCrossedDist = originSide ? (originSide === 1 ? -offset : offset) : -1;
          const crossedOut =
            Boolean(originSide) &&
            (signedCrossedDist > spec.clearAhead || (signedCrossedDist > 0.85 && lateralDist > spec.clearLateral));

          if (onAutoCloseDoor && pending !== 'close' && (isOutsideZone || crossedOut)) {
            doorPendingActionRef.current[key] = 'close';
            doorOriginSideRef.current[key] = null;
            onAutoCloseDoor(key);
          }
        }
        doorNearRef.current[key] = isNear;
      }
    }

    let currentRoom = "Lovely Living Room";
    const px = playerPos.current.x;
    const pz = playerPos.current.z;

    if (pz > 10.2 || pz < -20.7) {
      currentRoom = "Garden";
    } else if (px < -5.3) {
      currentRoom = "Master Bedroom";
    } else if (pz < -5.1 && px >= -5.3 && px <= 5.3) {
      currentRoom = "Memory Gallery";
    } else if (px > 5.3 && pz < 1.6) {
      currentRoom = "Celebration Room";
    } else if (px > 5.3 && pz >= 1.6) {
      currentRoom = "Musical Room";
    } else if (pz > 5.0) {
      currentRoom = "Front Porch";
    } else {
      currentRoom = "Lovely Living Room";
    }

    if (onRoomChange && currentRoom !== activeRoom) {
      onRoomChange(currentRoom);
    }

    // Throttled Crosshair Raycast (~10Hz) on cached interactive roots ONLY + state change guard
    raycastTimerRef.current += dt;
    if (raycastTimerRef.current < 0.1) return;
    raycastTimerRef.current = 0;

    const nowMs = performance.now();
    if (interactivesRef.current.length === 0 || nowMs - lastInteractiveScanMsRef.current > 2200) {
      interactivesRef.current = collectInteractives(scene);
      lastInteractiveScanMsRef.current = nowMs;
    }

    raycaster.current.setFromCamera(_centerNdc, camera);
    const intersects = raycaster.current.intersectObjects(interactivesRef.current, true);

    let foundInteractable = null;
    for (const hit of intersects) {
      if (hit.distance > 11.5) break;
      const interactiveObj = findInteractiveParent(hit.object, scene);
      if (interactiveObj) {
        if (hit.distance <= (interactiveObj.userData.longRange ? 11.5 : 5.4)) {
          foundInteractable = {
            object: interactiveObj,
            prompt: interactiveObj.userData.hidePrompt ? '' : (interactiveObj.userData.prompt || "Click to Interact"),
            hidePrompt: Boolean(interactiveObj.userData.hidePrompt),
            disableEKey: Boolean(interactiveObj.userData.disableEKey),
            distance: hit.distance
          };
        }
        break;
      }
    }

    const prevHover = lastHoverRef.current;
    const isSameHover =
      prevHover?.object === foundInteractable?.object &&
      prevHover?.prompt === foundInteractable?.prompt &&
      prevHover?.hidePrompt === foundInteractable?.hidePrompt;

    lastHoverRef.current = foundInteractable;
    if (!isSameHover && onHoverInteract) {
      onHoverInteract(foundInteractable);
    }
  });

  return null;
}
