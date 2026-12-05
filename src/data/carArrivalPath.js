import * as THREE from 'three';
import { getCarDoorHandleWorldPos } from '../utils/cinematicIK.js';

// =========================================================================
// TIMELINE CONSTANTS (Deterministic Master Clock for Car Arrival & Exit)
// =========================================================================
export const ANGLE_1_END = 3.8;   // Angle 1: Front Wide Shot
export const ANGLE_2_END = 7.6;   // Angle 2: Front Three-Quarter Shot (Front-Left)
export const ANGLE_3_END = 11.4;  // Angle 3: Side Tracking Shot
export const ANGLE_4_END = 15.2;  // Angle 4: Interior Dashboard View
export const ANGLE_5_END = 18.8;  // Angle 5: Passenger-Side Interior View
export const ANGLE_6_END = 22.4;  // Angle 6: Top-Down Aerial View
export const CAR_ARRIVAL_DRIVE_END = 27.0; // Angle 7: Rear Follow -> Complete Stop in Slot

export const EXIT_MALE_END = 33.0;          // Step 1: Male exits driver door & closes it
export const WALK_MALE_TO_DOOR_END = 37.5;  // Step 2: Male walks around front of car to passenger door
export const OPEN_FEMALE_DOOR_END = 40.5;   // Step 3: Male reaches handle & opens passenger door
export const EXIT_FEMALE_END = 45.2;        // Step 4: Female turns & steps out onto ground beside male
export const WALK_TO_HOUSE_MID = 49.4;      // Step 5a: Both take 4 steps leaving car toward house
export const WALK_TO_HOUSE_END = 54.0;      // Step 5b: Both take 4 steps up promenade & steps to porch
export const CAR_ARRIVAL_TOTAL_SEC = 58.2;  // Final Scene: Couple stands side-by-side at entrance (4.2s hold)

// Keep legacy alias constants exported for clean drop-in references
export const CAR_ARRIVAL_FRONT_END = ANGLE_1_END;
export const CAR_ARRIVAL_SIDE_END = ANGLE_3_END;

export const PARKED_CAR_WORLD_POS = [17.52, -0.065, 21.0];
export const PARKED_CAR_WORLD_YAW = Math.PI;

const ARRIVAL_WAYPOINTS = [
  new THREE.Vector3(-26.0, 0, 30.8),
  new THREE.Vector3(-15.0, 0, 30.8),
  new THREE.Vector3(-3.0, 0, 30.8),
  new THREE.Vector3(7.5, 0, 30.8),
  new THREE.Vector3(12.2, 0, 30.6),
  new THREE.Vector3(15.6, 0, 29.5),
  new THREE.Vector3(17.25, 0, 27.6),
  new THREE.Vector3(17.52, 0, 25.4),
  new THREE.Vector3(17.52, 0, 23.2),
  new THREE.Vector3(17.52, 0, 21.0)
];

const ARRIVAL_CURVE = new THREE.CatmullRomCurve3(ARRIVAL_WAYPOINTS, false, 'centripetal', 0.5);
const TOTAL_PATH_LEN = ARRIVAL_CURVE.getLength();

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp3(a, b, t) {
  return [
    THREE.MathUtils.lerp(a[0], b[0], t),
    THREE.MathUtils.lerp(a[1], b[1], t),
    THREE.MathUtils.lerp(a[2], b[2], t)
  ];
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

/**
 * Computes normalized arc-length progress s in [0, 1] with smooth acceleration,
 * steady cruise across Main Village Avenue, and natural braking into the parking bay.
 */
function evalArcFraction(u) {
  const clamped = THREE.MathUtils.clamp(u, 0, 1);
  if (clamped <= 0) return 0;
  if (clamped >= 1) return 1;

  const a = 0.05;
  const b = 0.68;
  const c = 1.0 - b;
  const norm = (2 / Math.PI) * a + (b - a) + (2 / Math.PI) * c;

  let integral = 0;
  if (clamped < a) {
    integral = ((2 * a) / Math.PI) * (1 - Math.cos((Math.PI / 2) * (clamped / a)));
  } else if (clamped < b) {
    integral = (2 * a) / Math.PI + (clamped - a);
  } else {
    const bt = (clamped - b) / c;
    integral = (2 * a) / Math.PI + (b - a) + ((2 * c) / Math.PI) * Math.sin((Math.PI / 2) * bt);
  }
  return THREE.MathUtils.clamp(integral / norm, 0, 1);
}

function evalVelocityFactor(u) {
  const a = 0.05;
  const b = 0.68;
  if (u <= 0 || u >= 1) return 0;
  if (u < a) return Math.sin((Math.PI / 2) * (u / a));
  if (u < b) return 1;
  return Math.cos((Math.PI / 2) * ((u - b) / (1 - b)));
}

/**
 * Evaluates a multi-segment polyline walk cleanly with arc-length parameterization,
 * integrated stride phase (preventing foot slide), and smooth heading.
 */
function evalPolylineWalk(waypoints, uRaw, strideLen = 0.66) {
  const u = THREE.MathUtils.clamp(uRaw, 0, 1);
  const segLens = [];
  let total = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const d = Math.hypot(
      waypoints[i + 1][0] - waypoints[i][0],
      waypoints[i + 1][2] - waypoints[i][2]
    );
    segLens.push(d);
    total += d;
  }
  // Smooth start/stop ease on distance
  const sEase = u * u * (3 - 2 * u);
  const targetDist = sEase * total;
  let acc = 0;
  let px = waypoints[waypoints.length - 1][0];
  let py = waypoints[waypoints.length - 1][1];
  let pz = waypoints[waypoints.length - 1][2];
  let yaw = 0;

  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (acc + len >= targetDist || i === segLens.length - 1) {
      const segU = len > 1e-4 ? THREE.MathUtils.clamp((targetDist - acc) / len, 0, 1) : 1;
      px = THREE.MathUtils.lerp(waypoints[i][0], waypoints[i + 1][0], segU);
      py = THREE.MathUtils.lerp(waypoints[i][1], waypoints[i + 1][1], segU);
      pz = THREE.MathUtils.lerp(waypoints[i][2], waypoints[i + 1][2], segU);
      const dx = waypoints[i + 1][0] - waypoints[i][0];
      const dz = waypoints[i + 1][2] - waypoints[i][2];
      yaw = Math.atan2(dx, dz);
      break;
    }
    acc += len;
  }

  // Natural instantaneous speed envelope zero at u=0 and u=1
  const speedWeight = Math.sin(Math.PI * u);
  const stridePhase = (targetDist / strideLen) * Math.PI;
  const strideAmp = speedWeight > 0.08 ? Math.min(1, speedWeight * 1.45) : 0;

  return { x: px, y: py, z: pz, yaw, stridePhase, strideAmp, distCovered: targetDist };
}

function localCarToWorld(carPos, carYaw, lx, ly, lz) {
  const cy = Math.cos(carYaw);
  const sy = Math.sin(carYaw);
  return [
    carPos[0] + lx * cy + lz * sy,
    carPos[1] + ly,
    carPos[2] - lx * sy + lz * cy
  ];
}

const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _tanPrev = new THREE.Vector3();
const _tanNext = new THREE.Vector3();

/**
 * Deterministic complete evaluator for the 7-angle car arrival + exit + entrance sequence.
 */
export function evaluateCarArrivalAtTime(rawSec = 0) {
  const t = Math.max(0, rawSec);
  const driveWindow = CAR_ARRIVAL_DRIVE_END - 0.35; // Car completes braking cleanly by 26.65s
  const driving = t < driveWindow;
  const uDrive = THREE.MathUtils.clamp(t / driveWindow, 0, 1);
  const sDrive = evalArcFraction(uDrive);
  const speedNorm = evalVelocityFactor(uDrive);

  ARRIVAL_CURVE.getPointAt(sDrive, _pt);
  const sDelta = 0.008;
  const s0 = Math.max(0, sDrive - sDelta);
  const s1 = Math.min(1, sDrive + sDelta);
  ARRIVAL_CURVE.getTangentAt(sDrive, _tan).normalize();
  ARRIVAL_CURVE.getTangentAt(s0, _tanPrev).normalize();
  ARRIVAL_CURVE.getTangentAt(s1, _tanNext).normalize();

  const x = sDrive >= 0.9999 ? PARKED_CAR_WORLD_POS[0] : _pt.x;
  const z = sDrive >= 0.9999 ? PARKED_CAR_WORLD_POS[2] : _pt.z;
  const apronBlend = smoothstep(29.0, 26.5, z);
  const y = THREE.MathUtils.lerp(-0.075, -0.065, apronBlend);
  const yaw = sDrive >= 0.999 ? PARKED_CAR_WORLD_YAW : Math.atan2(_tan.x, _tan.z);

  const yawPrev = Math.atan2(_tanPrev.x, _tanPrev.z);
  const yawNext = Math.atan2(_tanNext.x, _tanNext.z);
  let dYaw = yawNext - yawPrev;
  while (dYaw > Math.PI) dYaw -= Math.PI * 2;
  while (dYaw < -Math.PI) dYaw += Math.PI * 2;
  const dsDist = Math.max(0.1, (s1 - s0) * TOTAL_PATH_LEN);
  const curvature = dYaw / dsDist;
  const steerTarget = THREE.MathUtils.clamp(curvature * 2.55, -0.5, 0.5);
  const steerAngle = speedNorm > 0.01 ? steerTarget : 0;

  const wheelSpin = (sDrive * TOTAL_PATH_LEN) / 0.34;
  const brakeWindow = smoothstep(0.68, 0.88, uDrive) * (1 - smoothstep(0.95, 1.0, uDrive));
  const roadMicroBounce = speedNorm * Math.sin(sDrive * TOTAL_PATH_LEN * 1.4) * 0.0035;
  const pitchBounce = brakeWindow * 0.016 + roadMicroBounce;
  const rollLean = -steerAngle * speedNorm * 0.032;

  const carPos = [x, y, z];

  // =========================================================================
  // 1. DOOR HINGE ANGLES (Car is parked from CAR_ARRIVAL_DRIVE_END onward)
  // =========================================================================
  let driverDoorAngle = 0; // [0, 1.08] opens outward around A-pillar
  let passengerDoorAngle = 0;

  if (t >= CAR_ARRIVAL_DRIVE_END && t < EXIT_MALE_END) {
    const dt = t - CAR_ARRIVAL_DRIVE_END;
    if (dt >= 0.9 && dt < 2.1) {
      driverDoorAngle = smoothstep(0.9, 2.05, dt) * 1.08;
    } else if (dt >= 2.1 && dt < 3.9) {
      driverDoorAngle = 1.08;
    } else if (dt >= 3.9 && dt < 5.1) {
      driverDoorAngle = (1 - smoothstep(3.95, 5.05, dt)) * 1.08;
    }
  }

  if (t >= WALK_MALE_TO_DOOR_END && t < EXIT_FEMALE_END) {
    if (t < OPEN_FEMALE_DOOR_END) {
      const ot = t - WALK_MALE_TO_DOOR_END;
      passengerDoorAngle = smoothstep(0.45, 2.25, ot) * 1.12;
    } else {
      const et = t - OPEN_FEMALE_DOOR_END;
      if (et < 3.1) {
        passengerDoorAngle = 1.12;
      } else {
        passengerDoorAngle = (1 - smoothstep(3.15, 4.35, et)) * 1.12;
      }
    }
  }

  // =========================================================================
  // 2. MALE CHARACTER POSE & ARTICULATION
  // =========================================================================
  const driverSeatLocal = [-0.36, 0.0, 0.04];
  const driverSeatWorld = localCarToWorld(carPos, yaw, ...driverSeatLocal);
  const driverExitDoorwayWorld = [18.78, -0.065, 20.92];
  const driverPostCloseWorld = [18.76, -0.065, 21.02];
  const passOpenWaitWorld = [16.22, -0.065, 21.14];
  const passSteppedBackWorld = [15.72, -0.065, 21.48];
  const pairStartMaleWorld = [15.72, -0.065, 21.16];
  const pairStep5aEndMale = [13.92, -0.085, 19.08];
  const porchStartMale = [-0.46, -0.07, 10.65];
  const porchEndMale = [-0.46, 0.10, 7.72];

  const male = {
    worldPos: [...driverSeatWorld],
    yaw,
    sitFactor: 1.0,
    stridePhase: 0,
    strideAmp: 0,
    leftHandTarget: null,
    rightHandTarget: null,
    handMode: 'wheel', // 'wheel' | 'ik-door' | 'relaxed'
    headYaw: THREE.MathUtils.clamp(steerAngle * 0.45, -0.18, 0.18),
    headPitch: 0.04,
    torsoPitch: -0.06
  };

  if (t < CAR_ARRIVAL_DRIVE_END) {
    // Seated driving with both hands gripped to steering wheel
    male.handMode = 'wheel';
  } else if (t < EXIT_MALE_END) {
    const dt = t - CAR_ARRIVAL_DRIVE_END;
    const handleWorld = getCarDoorHandleWorldPos(carPos, yaw, -1, driverDoorAngle);
    if (dt < 0.9) {
      // Release steering wheel cleanly, turn hand toward inside door pull
      const rU = smoothstep(0.0, 0.75, dt);
      male.handMode = rU < 0.25 ? 'wheel' : 'ik-door';
      const insideLatch = localCarToWorld(carPos, yaw, -0.74, 0.86, 0.08);
      const wheelRight = localCarToWorld(carPos, yaw, -0.50, 1.03, 0.31);
      male.rightHandTarget = lerp3(wheelRight, insideLatch, smoothstep(0.15, 0.85, dt));
      male.headYaw = THREE.MathUtils.lerp(0, -0.35, rU);
    } else if (dt < 2.2) {
      // Door opens while torso swivels 90 deg outward onto sill edge
      const swU = smoothstep(1.15, 2.2, dt);
      male.worldPos = lerp3(driverSeatWorld, [18.18, -0.065, 20.96], swU * 0.55);
      male.yaw = lerpAngle(Math.PI, Math.PI * 0.5, swU);
      male.sitFactor = 1.0 - swU * 0.15;
      male.torsoPitch = 0.04;
      male.handMode = 'ik-door';
      male.rightHandTarget = localCarToWorld(carPos, yaw, -0.78 - swU * 0.35, 0.86, 0.05);
      male.headYaw = -0.1;
    } else if (dt < 3.7) {
      // Place black formal shoes firmly onto brick ground and stand smoothly up
      const outU = smoothstep(2.2, 3.05, dt);
      const standU = smoothstep(2.75, 3.65, dt);
      male.worldPos = lerp3(
        lerp3(driverSeatWorld, [18.18, -0.065, 20.96], 0.55),
        driverExitDoorwayWorld,
        outU
      );
      male.yaw = Math.PI * 0.5;
      male.sitFactor = 0.85 * (1 - standU);
      male.torsoPitch = (1 - standU) * 0.06;
      male.strideAmp = outU * (1 - standU) * 0.25;
      male.stridePhase = outU * 1.4;
      male.handMode = 'relaxed';
    } else if (dt < 5.2) {
      // Turn toward open driver door, gently lean, grip handle & guide door closed cleanly
      const closeU = smoothstep(4.0, 4.95, dt);
      const turnCloseU = smoothstep(3.7, 4.0, dt);
      const startClosePos = [19.34, -0.065, 20.84];
      const endClosePos = [18.78, -0.065, 21.14];
      male.worldPos = dt < 4.0
        ? lerp3(driverExitDoorwayWorld, startClosePos, turnCloseU)
        : lerp3(startClosePos, endClosePos, closeU);
      male.yaw = lerpAngle(Math.PI * 0.5, -Math.PI * 0.5, turnCloseU);
      const bendU = smoothstep(3.85, 4.05, dt) * (1 - smoothstep(4.92, 5.18, dt));
      male.sitFactor = bendU * 0.16;
      male.torsoPitch = bendU * 0.24;
      if (dt >= 4.0 && dt < 4.9) {
        male.handMode = 'ik-door';
        male.rightHandTarget = handleWorld;
      } else {
        male.handMode = 'relaxed';
      }
      male.headYaw = 0;
    } else {
      // Turn forward ready to walk around front of car
      const readyU = smoothstep(5.2, 5.95, dt);
      male.worldPos = lerp3([18.78, -0.065, 21.14], [18.86, -0.065, 20.68], readyU);
      male.yaw = lerpAngle(-Math.PI * 0.5, Math.PI, readyU);
      male.sitFactor = 0;
      male.torsoPitch = 0;
      male.strideAmp = Math.sin(Math.PI * readyU) * 0.35;
      male.stridePhase = readyU * 1.2;
      male.handMode = 'relaxed';
    }
  } else if (t < WALK_MALE_TO_DOOR_END) {
    // Walk smoothly around the front grille of the car (clearance > 0.65m) to passenger side
    const walkU = (t - EXIT_MALE_END) / (WALK_MALE_TO_DOOR_END - EXIT_MALE_END);
    const w = evalPolylineWalk(
      [
        [18.86, -0.065, 20.68],
        [18.88, -0.065, 19.25],
        [18.35, -0.065, 18.25],
        [16.38, -0.065, 18.25],
        [15.86, -0.065, 19.65],
        passOpenWaitWorld
      ],
      walkU,
      0.66
    );
    const finalTurn = smoothstep(0.88, 1.0, walkU);
    male.worldPos = [w.x, w.y, w.z];
    male.yaw = lerpAngle(w.yaw, Math.PI * 0.5, finalTurn);
    male.sitFactor = 0;
    male.torsoPitch = 0;
    male.stridePhase = w.stridePhase;
    male.strideAmp = w.strideAmp * (1 - finalTurn);
    male.handMode = 'relaxed';
    male.headYaw = lerpAngle(0, -0.2, finalTurn);
  } else if (t < OPEN_FEMALE_DOOR_END) {
    // Step 3: Reach cleanly to chrome door handle via 2-bone IK & pull door open along hinge arc
    const ot = t - WALK_MALE_TO_DOOR_END;
    const handleWorld = getCarDoorHandleWorldPos(carPos, yaw, +1, passengerDoorAngle);
    const openU = smoothstep(0.45, 2.25, ot);
    const grabArcPos = [
      handleWorld[0] - 0.34,
      -0.065,
      handleWorld[2] - 0.14
    ];
    male.worldPos = ot < 0.45 ? passOpenWaitWorld : lerp3(grabArcPos, passSteppedBackWorld, smoothstep(2.25, 2.95, ot));
    male.yaw = ot < 0.45 ? Math.PI * 0.5 : lerpAngle(Math.PI * 0.5, Math.PI * 0.62, openU);
    const leanBlend = smoothstep(0.08, 0.45, ot) * (1 - smoothstep(2.3, 2.85, ot));
    male.sitFactor = leanBlend * 0.16;
    male.torsoPitch = leanBlend * 0.24;
    male.stridePhase = openU * 1.8;
    male.strideAmp = smoothstep(0.45, 1.1, ot) * (1 - smoothstep(2.0, 2.55, ot)) * 0.4;
    if (ot >= 0.05 && ot < 2.35) {
      male.handMode = 'ik-door';
      const closedHandle = getCarDoorHandleWorldPos(carPos, yaw, +1, 0);
      if (ot < 0.45) {
        const reachBlend = smoothstep(0.05, 0.45, ot);
        const relaxRight = [male.worldPos[0] + 0.06, male.worldPos[1] + 0.88, male.worldPos[2] + 0.18];
        male.rightHandTarget = lerp3(relaxRight, closedHandle, reachBlend);
      } else {
        male.rightHandTarget = handleWorld;
      }
    } else {
      male.handMode = 'relaxed';
    }
    male.headYaw = -0.15;
  } else if (t < EXIT_FEMALE_END) {
    // Step 4: Male waits warmly beside open door, then guides door shut before turning toward walk
    const et = t - OPEN_FEMALE_DOOR_END;
    const handleWorld = getCarDoorHandleWorldPos(carPos, yaw, +1, passengerDoorAngle);
    male.sitFactor = 0;
    male.torsoPitch = 0;
    if (et < 3.0) {
      male.worldPos = [...passSteppedBackWorld];
      male.yaw = lerpAngle(Math.PI * 0.62, Math.PI * 0.35, smoothstep(0.4, 2.0, et));
      male.handMode = 'relaxed';
      male.headYaw = -0.22;
      male.headPitch = 0.02;
    } else if (et < 4.25) {
      const grabClose = [handleWorld[0] - 0.34, -0.065, handleWorld[2] - 0.12];
      const closeLean = smoothstep(3.0, 3.25, et) * (1 - smoothstep(4.05, 4.35, et));
      male.worldPos = lerp3(passSteppedBackWorld, grabClose, smoothstep(3.0, 3.28, et));
      male.yaw = Math.PI * 0.5;
      male.sitFactor = closeLean * 0.16;
      male.torsoPitch = closeLean * 0.24;
      male.handMode = et >= 3.25 && et < 4.05 ? 'ik-door' : 'relaxed';
      male.rightHandTarget = handleWorld;
      male.headYaw = -0.12;
    } else {
      const pairTurnU = smoothstep(4.25, 4.7, et);
      male.worldPos = lerp3([handleWorld[0] - 0.36, -0.065, 21.15], pairStartMaleWorld, pairTurnU);
      male.yaw = lerpAngle(Math.PI * 0.5, -Math.PI * 0.78, pairTurnU);
      male.handMode = 'relaxed';
    }
  } else if (t < WALK_TO_HOUSE_MID) {
    // Step 5a: Both take 4 synchronized natural steps away from car toward house walkway
    const wu = smoothstep(0.4, WALK_TO_HOUSE_MID - EXIT_FEMALE_END, t - EXIT_FEMALE_END);
    const w = evalPolylineWalk([pairStartMaleWorld, pairStep5aEndMale], wu, 0.68);
    // Gentle 10cm step-over as crossing driveway stone kerb around X=15.05
    const kerbClear = Math.sin(smoothstep(0.22, 0.48, wu) * Math.PI) * 0.085;
    male.worldPos = [w.x, w.y + kerbClear, w.z];
    male.yaw = w.yaw;
    male.sitFactor = 0;
    male.stridePhase = w.stridePhase;
    male.strideAmp = w.strideAmp;
    male.handMode = 'relaxed';
    male.headYaw = -0.12;
  } else if (t < WALK_TO_HOUSE_END) {
    // Step 5b: Both walk 4 synchronized steps up flagstone walkway & steps onto entrance porch
    const wu = (t - WALK_TO_HOUSE_MID) / (WALK_TO_HOUSE_END - WALK_TO_HOUSE_MID);
    const w = evalPolylineWalk([porchStartMale, porchEndMale], wu, 0.72);
    // Step smoothly onto stone porch step (Z = 10.2 -> Y = 0.0 -> landing Z < 10.0 -> Y = 0.10)
    const stepUp = smoothstep(10.55, 9.55, w.z);
    const groundY = THREE.MathUtils.lerp(-0.07, 0.10, stepUp);
    male.worldPos = [w.x, groundY, w.z];
    male.yaw = Math.PI;
    male.sitFactor = 0;
    male.stridePhase = w.stridePhase;
    male.strideAmp = w.strideAmp;
    male.handMode = 'relaxed';
    male.headYaw = THREE.MathUtils.lerp(-0.08, -0.18, smoothstep(0.75, 1.0, wu));
  } else {
    // Final Scene: Standing side-by-side facing main entrance doors (yaw = Math.PI -> -Z)
    const finT = t - WALK_TO_HOUSE_END;
    male.worldPos = [...porchEndMale];
    male.yaw = Math.PI;
    male.sitFactor = 0;
    male.strideAmp = 0;
    male.handMode = 'relaxed';
    male.headYaw = -0.18 + Math.sin(finT * 0.9) * 0.06;
    male.headPitch = -0.04;
  }

  // =========================================================================
  // 3. FEMALE CHARACTER POSE & ARTICULATION
  // =========================================================================
  const passSeatLocal = [+0.36, 0.0, 0.01];
  const passSeatWorld = localCarToWorld(carPos, yaw, ...passSeatLocal);
  const passExitDoorwayWorld = [16.22, -0.065, 20.84];
  const pairStartFemaleWorld = [16.28, -0.065, 20.68];
  const pairStep5aEndFemale = [14.48, -0.085, 18.64];
  const porchStartFemale = [0.46, -0.07, 10.65];
  const porchEndFemale = [0.46, 0.10, 7.72];

  const female = {
    worldPos: [...passSeatWorld],
    yaw,
    sitFactor: 1.0,
    stridePhase: 0,
    strideAmp: 0,
    handMode: 'lap', // 'lap' | 'relaxed'
    headYaw: -0.22,
    headPitch: 0.04,
    torsoPitch: -0.08
  };

  if (t < OPEN_FEMALE_DOOR_END) {
    // Seated comfortably in passenger seat; looks warmly toward Man as he opens her door
    female.worldPos = [...passSeatWorld];
    female.yaw = yaw;
    female.sitFactor = 1.0;
    female.handMode = 'lap';
    if (t >= WALK_MALE_TO_DOOR_END) {
      const lookOutU = smoothstep(WALK_MALE_TO_DOOR_END + 1.0, OPEN_FEMALE_DOOR_END, t);
      female.headYaw = THREE.MathUtils.lerp(-0.22, 0.35, lookOutU);
    }
  } else if (t < EXIT_FEMALE_END) {
    // Step 4: Turn toward open door, lower legs over sill to pavement, stand smoothly beside Man
    const et = t - OPEN_FEMALE_DOOR_END;
    if (et < 1.35) {
      const swU = smoothstep(0.0, 1.35, et);
      female.worldPos = lerp3(passSeatWorld, [16.72, -0.065, 20.86], swU * 0.55);
      female.yaw = lerpAngle(Math.PI, -Math.PI * 0.5, swU);
      female.sitFactor = 1.0 - swU * 0.15;
      female.torsoPitch = 0.04;
      female.handMode = 'lap';
      female.headYaw = THREE.MathUtils.lerp(0.35, 0.05, swU);
    } else if (et < 3.0) {
      const outU = smoothstep(1.35, 2.25, et);
      const standU = smoothstep(2.05, 2.95, et);
      female.worldPos = lerp3(
        lerp3(passSeatWorld, [16.72, -0.065, 20.86], 0.55),
        passExitDoorwayWorld,
        outU
      );
      female.yaw = -Math.PI * 0.5;
      female.sitFactor = 0.85 * (1 - standU);
      female.torsoPitch = (1 - standU) * 0.05;
      female.stridePhase = outU * 1.4;
      female.strideAmp = outU * (1 - standU) * 0.25;
      female.handMode = standU > 0.5 ? 'relaxed' : 'lap';
    } else {
      const turnPairU = smoothstep(3.15, 4.5, et);
      female.worldPos = lerp3(passExitDoorwayWorld, pairStartFemaleWorld, smoothstep(3.2, 4.4, et));
      female.yaw = lerpAngle(-Math.PI * 0.5, -Math.PI * 0.78, turnPairU);
      female.sitFactor = 0;
      female.torsoPitch = 0;
      female.handMode = 'relaxed';
      female.headYaw = 0.14;
    }
  } else if (t < WALK_TO_HOUSE_MID) {
    // Step 5a: Synchronized 4 steps alongside male toward house (identical stridePhase!)
    const wu = smoothstep(0.4, WALK_TO_HOUSE_MID - EXIT_FEMALE_END, t - EXIT_FEMALE_END);
    const w = evalPolylineWalk([pairStartFemaleWorld, pairStep5aEndFemale], wu, 0.68);
    const kerbClear = Math.sin(smoothstep(0.18, 0.44, wu) * Math.PI) * 0.085;
    female.worldPos = [w.x, w.y + kerbClear, w.z];
    female.yaw = w.yaw;
    female.sitFactor = 0;
    female.stridePhase = male.stridePhase; // Strictly synchronized stride!
    female.strideAmp = male.strideAmp;
    female.handMode = 'relaxed';
    female.headYaw = 0.12;
  } else if (t < WALK_TO_HOUSE_END) {
    // Step 5b: Synchronized 4 steps up porch walkway & step onto entrance porch landing
    const wu = (t - WALK_TO_HOUSE_MID) / (WALK_TO_HOUSE_END - WALK_TO_HOUSE_MID);
    const w = evalPolylineWalk([porchStartFemale, porchEndFemale], wu, 0.72);
    const stepUp = smoothstep(10.55, 9.55, w.z);
    const groundY = THREE.MathUtils.lerp(-0.07, 0.10, stepUp);
    female.worldPos = [w.x, groundY, w.z];
    female.yaw = Math.PI;
    female.sitFactor = 0;
    female.stridePhase = male.stridePhase; // Strictly synchronized stride!
    female.strideAmp = male.strideAmp;
    female.handMode = 'relaxed';
    female.headYaw = THREE.MathUtils.lerp(0.08, 0.18, smoothstep(0.75, 1.0, wu));
  } else {
    // Final Scene: Standing side-by-side facing main entrance doors (yaw = Math.PI -> -Z)
    const finT = t - WALK_TO_HOUSE_END;
    female.worldPos = [...porchEndFemale];
    female.yaw = Math.PI;
    female.sitFactor = 0;
    female.strideAmp = 0;
    female.handMode = 'relaxed';
    female.headYaw = 0.18 - Math.sin(finT * 0.9) * 0.06;
    female.headPitch = -0.05;
  }

  // =========================================================================
  // 4. CAMERA CHOREOGRAPHY (7 DRIVING ANGLES + EXIT + WALK + ENTRANCE FINALE)
  // =========================================================================
  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);

  // local offset inside/around car -> world helper
  const carCam = (lx, ly, lz) => [
    x + lx * cy + lz * sy,
    y + ly,
    z - lx * sy + lz * cy
  ];

  let camPos;
  let camLook;
  let fov = 54;
  let camNear = 0.25;
  let phase = 'entrance-finale';

  if (t <= ANGLE_1_END) {
    // Angle 1: Front Wide Shot (facing approaching car + couple through windshield + surroundings)
    phase = 'angle-1-front-wide';
    const u = smoothstep(0, ANGLE_1_END, t);
    camPos = carCam(
      THREE.MathUtils.lerp(-0.22, -0.35, u),
      THREE.MathUtils.lerp(2.08, 1.72, u),
      THREE.MathUtils.lerp(7.5, 5.1, u)
    );
    camLook = carCam(0, THREE.MathUtils.lerp(1.08, 1.15, u), 0.35);
    fov = THREE.MathUtils.lerp(56, 52, u);
  } else if (t <= ANGLE_2_END) {
    // Angle 2: Front Three-Quarter Shot (moves diagonally toward front-left [+X] side of car)
    phase = 'angle-2-front-three-quarter';
    const u = smoothstep(ANGLE_1_END, ANGLE_2_END, t);
    const theta = THREE.MathUtils.lerp(0.06, 0.28 * Math.PI, u); // +X front-left passenger side
    const rad = THREE.MathUtils.lerp(5.1, 4.15, u);
    camPos = carCam(Math.sin(theta) * rad, THREE.MathUtils.lerp(1.72, 1.48, u), Math.cos(theta) * rad);
    camLook = carCam(0, THREE.MathUtils.lerp(1.15, 1.05, u), 0.25);
    fov = THREE.MathUtils.lerp(52, 54, u);
  } else if (t <= ANGLE_3_END) {
    // Angle 3: Side Tracking Shot (wide smooth left-side follow showing both seats + spinning wheels)
    phase = 'angle-3-side-tracking';
    const orbU = smoothstep(ANGLE_2_END, ANGLE_2_END + 1.1, t);
    const driftU = smoothstep(ANGLE_2_END + 1.1, ANGLE_3_END, t);
    const theta = THREE.MathUtils.lerp(0.28 * Math.PI, 0.43 * Math.PI, orbU) + driftU * 0.08;
    const rad = THREE.MathUtils.lerp(4.15, 3.35, orbU) + driftU * 0.1;
    camPos = carCam(Math.sin(theta) * rad, THREE.MathUtils.lerp(1.48, 1.32, orbU), Math.cos(theta) * rad);
    camLook = carCam(0, THREE.MathUtils.lerp(1.05, 0.92, orbU), 0.1);
    fov = THREE.MathUtils.lerp(54, 56, orbU);
  } else if (t <= ANGLE_4_END) {
    // Angle 4: Interior Dashboard View (wide dashboard perspective framing BOTH seats, faces & steering hands)
    phase = 'angle-4-interior-dash';
    camNear = 0.06;
    const u = smoothstep(ANGLE_3_END, ANGLE_4_END, t);
    camPos = carCam(THREE.MathUtils.lerp(-0.04, 0.06, u), 1.15, THREE.MathUtils.lerp(0.63, 0.60, u));
    camLook = carCam(THREE.MathUtils.lerp(-0.02, 0.02, u), 1.11, 0.02);
    fov = 74;
  } else if (t <= ANGLE_5_END) {
    // Angle 5: Passenger-Side Interior View (inside passenger front corner looking across both characters & wheel)
    phase = 'angle-5-interior-passenger';
    camNear = 0.06;
    const u = smoothstep(ANGLE_4_END, ANGLE_5_END, t);
    camPos = carCam(THREE.MathUtils.lerp(0.06, 0.56, smoothstep(0, 0.45, u)), THREE.MathUtils.lerp(1.15, 1.24, u), THREE.MathUtils.lerp(0.60, 0.36, u));
    camLook = carCam(THREE.MathUtils.lerp(0.02, -0.22, u), THREE.MathUtils.lerp(1.11, 1.20, u), THREE.MathUtils.lerp(0.02, 0.12, u));
    fov = 66;
  } else if (t <= ANGLE_6_END) {
    // Angle 6: Top-Down Aerial View (directly above the road-to-gate turn)
    phase = 'angle-6-top-aerial';
    const u = smoothstep(ANGLE_5_END, ANGLE_6_END, t);
    // Directly overhead + slight trailing tilt so whole road -> gate -> parking bay reads cleanly
    camPos = [
      x - fwdX * THREE.MathUtils.lerp(0.8, 2.2, u),
      y + THREE.MathUtils.lerp(14.5, 11.5, u),
      z - fwdZ * THREE.MathUtils.lerp(0.8, 2.2, u) + 0.6
    ];
    camLook = [x + fwdX * 1.6, y + 0.3, z + fwdZ * 1.6];
    fov = THREE.MathUtils.lerp(56, 58, u);
  } else if (t <= CAR_ARRIVAL_DRIVE_END) {
    // Angle 7: Rear Cinematic Follow View (descends behind car through open gate into parking slot)
    phase = 'angle-7-rear-park';
    const descendU = smoothstep(CAR_ARRIVAL_DRIVE_END - 4.6, CAR_ARRIVAL_DRIVE_END - 2.6, t);
    const parkBlend = smoothstep(CAR_ARRIVAL_DRIVE_END - 2.0, CAR_ARRIVAL_DRIVE_END, t);
    const behind = THREE.MathUtils.lerp(2.6, 5.4, descendU);
    const liftY = THREE.MathUtils.lerp(11.5, 2.35, descendU);
    camPos = [
      THREE.MathUtils.lerp(x - fwdX * behind + sy * 0.4, 18.6, parkBlend * 0.35),
      y + liftY,
      z - fwdZ * behind
    ];
    camLook = [
      THREE.MathUtils.lerp(x + fwdX * 3.5, 17.6, parkBlend),
      THREE.MathUtils.lerp(0.6, 0.95, descendU),
      THREE.MathUtils.lerp(z + fwdZ * 3.5, 20.6, parkBlend)
    ];
    fov = 58;
  } else if (t < EXIT_MALE_END) {
    // Step 1 Cam: Sweep smoothly wide East of motorcycle [20.52, 21.0] to front-right 3/4 view showing Driver exiting
    phase = 'exit-male-driver-door';
    const dt = t - CAR_ARRIVAL_DRIVE_END;
    const u = smoothstep(0, EXIT_MALE_END - CAR_ARRIVAL_DRIVE_END, dt);
    const prevEnd = [17.9, 2.285, 26.4];
    const midWay = [22.4, 1.92, 22.8]; // 1.9m East clear of XPulse bike
    const targetStart = [20.8, 1.62, 17.8];
    if (dt < 0.75) {
      camPos = lerp3(prevEnd, midWay, smoothstep(0, 0.75, dt));
    } else if (dt < 1.55) {
      camPos = lerp3(midWay, targetStart, smoothstep(0.75, 1.55, dt));
    } else {
      camPos = lerp3(targetStart, [20.3, 1.52, 17.4], smoothstep(1.55, 6.0, dt));
    }
    camLook = lerp3([17.6, 0.95, 20.6], [18.5, 0.92, 20.7], u);
    fov = 52;
  } else if (t < WALK_MALE_TO_DOOR_END) {
    // Step 2 Cam: Elevated front-left arc showing full walking body around glowing front grille toward her door
    phase = 'walk-male-front-car';
    const u = smoothstep(EXIT_MALE_END, WALK_MALE_TO_DOOR_END, t);
    camPos = lerp3([20.3, 1.52, 17.4], [14.3, 1.72, 16.4], u);
    camLook = [
      THREE.MathUtils.lerp(18.5, 16.35, u),
      THREE.MathUtils.lerp(0.92, 0.96, u),
      THREE.MathUtils.lerp(19.6, 20.85, u)
    ];
    fov = 54;
  } else if (t < OPEN_FEMALE_DOOR_END) {
    // Step 3 Cam: Front-left 3/4 view clearly showing Male's reaching IK arm & opening Passenger door + Kavya inside
    phase = 'open-female-door';
    const u = smoothstep(WALK_MALE_TO_DOOR_END, OPEN_FEMALE_DOOR_END, t);
    camPos = lerp3([14.3, 1.72, 16.4], [13.95, 1.52, 18.2], u);
    camLook = lerp3([16.35, 0.96, 20.85], [16.35, 0.98, 20.9], u);
    fov = 52;
  } else if (t < EXIT_FEMALE_END) {
    // Step 4 Cam: Smooth sweep to beside open door as Female steps out onto brick ground beside Male
    phase = 'exit-female-passenger';
    const u = smoothstep(OPEN_FEMALE_DOOR_END, EXIT_FEMALE_END, t);
    camPos = lerp3([13.95, 1.52, 18.2], [13.2, 1.52, 22.15], u);
    camLook = lerp3([16.35, 0.98, 20.9], [16.05, 1.02, 20.95], u);
    fov = 52;
  } else if (t < WALK_TO_HOUSE_MID) {
    // Step 5a Cam: Couple walking 4 synchronized steps together from car toward the house
    phase = 'walk-together-from-car';
    const u = smoothstep(EXIT_FEMALE_END, WALK_TO_HOUSE_MID, t);
    camPos = lerp3([13.2, 1.52, 22.15], [11.6, 1.62, 20.8], u);
    camLook = [
      THREE.MathUtils.lerp(15.9, 14.1, u),
      1.05,
      THREE.MathUtils.lerp(20.9, 18.8, u)
    ];
    fov = 54;
  } else if (t < WALK_TO_HOUSE_END) {
    // Step 5b Cam: Couple taking 4 synchronized steps up front promenade & steps to house entrance
    phase = 'walk-up-house-entrance';
    const u = smoothstep(WALK_TO_HOUSE_MID, WALK_TO_HOUSE_END, t);
    camPos = lerp3([2.25, 1.72, 13.8], [0.0, 2.02, 12.6], u);
    camLook = [0.0, THREE.MathUtils.lerp(1.05, 1.48, u), THREE.MathUtils.lerp(9.8, 6.2, u)];
    fov = 56;
  } else {
    // Final Scene Cam: Hold serene romantic composition showing Couple side-by-side & House Entrance
    phase = 'couple-at-entrance-hold';
    const u = smoothstep(WALK_TO_HOUSE_END, CAR_ARRIVAL_TOTAL_SEC, t);
    camPos = lerp3([0.0, 2.02, 12.6], [0.0, 2.08, 12.25], u);
    camLook = [0.0, 1.48, 6.2];
    fov = 56;
  }

  return {
    driving,
    parked: !driving,
    showSequenceCharacters: t < CAR_ARRIVAL_TOTAL_SEC,
    showInsideCouple: t < CAR_ARRIVAL_DRIVE_END,
    x,
    y,
    z,
    yaw,
    speedNorm,
    wheelSpin,
    steerAngle,
    pitchBounce,
    rollLean,
    driverDoorAngle,
    passengerDoorAngle,
    male,
    female,
    camPos,
    camLook,
    fov,
    camNear,
    phase
  };
}
