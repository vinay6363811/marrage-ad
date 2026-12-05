import * as THREE from 'three';

export const CAR_ARRIVAL_FRONT_END = 5.2;
export const CAR_ARRIVAL_SIDE_END = 10.6;
export const CAR_ARRIVAL_DRIVE_END = 17.8;
export const CAR_ARRIVAL_TOTAL_SEC = 19.0;

export const PARKED_CAR_WORLD_POS = [17.52, -0.065, 21.0];
export const PARKED_CAR_WORLD_YAW = Math.PI;

const ARRIVAL_WAYPOINTS = [
  new THREE.Vector3(-22.0, 0, 30.8),
  new THREE.Vector3(-12.0, 0, 30.8),
  new THREE.Vector3(0.0, 0, 30.8),
  new THREE.Vector3(9.5, 0, 30.8),
  new THREE.Vector3(14.8, 0, 30.2),
  new THREE.Vector3(17.1, 0, 28.2),
  new THREE.Vector3(17.52, 0, 25.8),
  new THREE.Vector3(17.52, 0, 23.4),
  new THREE.Vector3(17.52, 0, 21.8),
  new THREE.Vector3(17.52, 0, 21.0)
];

const ARRIVAL_CURVE = new THREE.CatmullRomCurve3(ARRIVAL_WAYPOINTS, false, 'centripetal', 0.5);
const TOTAL_PATH_LEN = ARRIVAL_CURVE.getLength();

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes arc-length fraction s in [0, 1] at drive progress u in [0, 1]
 * with gentle acceleration at start, steady cruising along road, and smooth braking into the slot.
 */
function evalArcFraction(u) {
  const clamped = THREE.MathUtils.clamp(u, 0, 1);
  // Smooth ease-in first 6%, constant cruise 6% -> 62%, smooth cosine braking 62% -> 100%
  if (clamped <= 0) return 0;
  if (clamped >= 1) return 1;

  // Integrated piecewise C1 speed profile normalized so S(1) === 1
  const a = 0.06;
  const b = 0.62;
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
  const a = 0.06;
  const b = 0.62;
  if (u <= 0 || u >= 1) return 0;
  if (u < a) return Math.sin((Math.PI / 2) * (u / a));
  if (u < b) return 1;
  return Math.cos((Math.PI / 2) * ((u - b) / (1 - b)));
}

const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _tanPrev = new THREE.Vector3();
const _tanNext = new THREE.Vector3();

/**
 * Deterministic pose & 3-angle camera evaluator for Scene 1 Couple Car Arrival.
 */
export function evaluateCarArrivalAtTime(rawSec = 0) {
  const t = Math.max(0, rawSec);
  const driving = t < CAR_ARRIVAL_DRIVE_END;
  const u = THREE.MathUtils.clamp(t / CAR_ARRIVAL_DRIVE_END, 0, 1);
  const s = evalArcFraction(u);
  const speedNorm = evalVelocityFactor(u);

  ARRIVAL_CURVE.getPointAt(s, _pt);
  const sDelta = 0.008;
  const s0 = Math.max(0, s - sDelta);
  const s1 = Math.min(1, s + sDelta);
  ARRIVAL_CURVE.getTangentAt(s, _tan).normalize();
  ARRIVAL_CURVE.getTangentAt(s0, _tanPrev).normalize();
  ARRIVAL_CURVE.getTangentAt(s1, _tanNext).normalize();

  const x = s >= 0.9999 ? PARKED_CAR_WORLD_POS[0] : _pt.x;
  const z = s >= 0.9999 ? PARKED_CAR_WORLD_POS[2] : _pt.z;
  // Road elevation (-0.075) smoothly meets driveway apron (-0.065) cleanly across Z=28
  const apronBlend = smoothstep(29.0, 26.5, z);
  const y = THREE.MathUtils.lerp(-0.075, -0.065, apronBlend);

  const yaw = s >= 0.999 ? PARKED_CAR_WORLD_YAW : Math.atan2(_tan.x, _tan.z);

  // Curvature -> front wheel steering angle & subtle suspension body roll
  const yawPrev = Math.atan2(_tanPrev.x, _tanPrev.z);
  const yawNext = Math.atan2(_tanNext.x, _tanNext.z);
  let dYaw = yawNext - yawPrev;
  while (dYaw > Math.PI) dYaw -= Math.PI * 2;
  while (dYaw < -Math.PI) dYaw += Math.PI * 2;
  const dsDist = Math.max(0.1, (s1 - s0) * TOTAL_PATH_LEN);
  const curvature = dYaw / dsDist;
  const steerTarget = THREE.MathUtils.clamp(curvature * 2.55, -0.5, 0.5);
  const steerAngle = speedNorm > 0.01 ? steerTarget : 0;

  // Forward wheel roll angle around local +X (0.34m wheel radius)
  const wheelSpin = (s * TOTAL_PATH_LEN) / 0.34;
  // Subtle realistic suspension pitch (slight squat under initial accel, brake dive near stop) & turn body roll
  const brakeWindow = smoothstep(0.62, 0.85, u) * (1 - smoothstep(0.95, 1.0, u));
  const roadMicroBounce = speedNorm * Math.sin(s * TOTAL_PATH_LEN * 1.4) * 0.004;
  const pitchBounce = brakeWindow * 0.018 + roadMicroBounce;
  const rollLean = -steerAngle * speedNorm * 0.035;

  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const driverSideX = -Math.cos(yaw);
  const driverSideZ = Math.sin(yaw);

  // Compute local offset (lx along driverSide + / passengerSide -, ly up, lz forward) + look target
  let camPos;
  let camLook;
  let fov = 52;
  let phase = 'parked';

  if (t <= CAR_ARRIVAL_FRONT_END) {
    // Angle 1: Elevated Front Cinematic View (camera retreats ahead while SUV approaches, both faces + headlights clear)
    phase = 'front';
    const fU = smoothstep(0, CAR_ARRIVAL_FRONT_END, t);
    const aheadDist = THREE.MathUtils.lerp(5.35, 3.65, fU);
    const lat = THREE.MathUtils.lerp(-0.14, -0.08, fU);
    const camY = THREE.MathUtils.lerp(1.68, 1.46, fU);
    camPos = [
      x + fwdX * aheadDist + driverSideX * lat,
      y + camY,
      z + fwdZ * aheadDist + driverSideZ * lat
    ];
    camLook = [
      x + fwdX * 0.24,
      y + 1.06,
      z + fwdZ * 0.24
    ];
    fov = THREE.MathUtils.lerp(52, 49, fU);
  } else if (t <= CAR_ARRIVAL_SIDE_END) {
    // Angle 2: Smooth Orbit Transition into Wide Side-3/4 Tracking View showing full wheels + road + BOTH characters
    phase = 'side';
    const orbU = smoothstep(CAR_ARRIVAL_FRONT_END, CAR_ARRIVAL_FRONT_END + 1.35, t);
    const trackU = smoothstep(CAR_ARRIVAL_FRONT_END + 1.35, CAR_ARRIVAL_SIDE_END, t);
    const theta = THREE.MathUtils.lerp(0.03, Math.PI * 0.36, orbU) + trackU * (Math.PI * 0.07);
    const rad = THREE.MathUtils.lerp(3.65, 3.28, orbU) + trackU * 0.08;
    const lx = Math.sin(theta) * rad;
    const lz = Math.cos(theta) * rad;
    const camY = THREE.MathUtils.lerp(1.46, 1.34, orbU);
    camPos = [
      x + fwdX * lz + driverSideX * lx,
      y + camY,
      z + fwdZ * lz + driverSideZ * lx
    ];
    camLook = [
      x + fwdX * 0.05,
      y + THREE.MathUtils.lerp(1.06, 0.84, orbU),
      z + fwdZ * 0.05
    ];
    fov = THREE.MathUtils.lerp(49, 56, orbU);
  } else if (t <= CAR_ARRIVAL_DRIVE_END) {
    // Angle 3: Sweep smoothly behind car -> Rear Follow View showing road turning through gate into parking slot ahead
    phase = 'rear-park';
    const orbU = smoothstep(CAR_ARRIVAL_SIDE_END, CAR_ARRIVAL_SIDE_END + 1.15, t);
    const radU = smoothstep(CAR_ARRIVAL_SIDE_END + 1.0, CAR_ARRIVAL_SIDE_END + 3.0, t);
    const theta = THREE.MathUtils.lerp(Math.PI * 0.43, Math.PI * 0.94, orbU);
    const rad = THREE.MathUtils.lerp(3.36, 5.75, radU);
    const lx = Math.sin(theta) * rad;
    const lz = Math.cos(theta) * rad;
    const camY = THREE.MathUtils.lerp(1.34, 2.45, radU);
    camPos = [
      x + fwdX * lz + driverSideX * lx,
      y + camY,
      z + fwdZ * lz + driverSideZ * lx
    ];
    const lookAheadDist = THREE.MathUtils.lerp(0.05, 4.6, orbU);
    const parkBlend = smoothstep(15.2, CAR_ARRIVAL_DRIVE_END, t);
    camLook = [
      THREE.MathUtils.lerp(x + fwdX * lookAheadDist, 18.0, parkBlend),
      THREE.MathUtils.lerp(y + 0.84, 0.95, orbU),
      THREE.MathUtils.lerp(z + fwdZ * lookAheadDist, 21.0, parkBlend)
    ];
    fov = THREE.MathUtils.lerp(56, 58, radU);
  } else {
    // Final gentle settle framing the cleanly parked SUV inside the slot before Shot 2
    phase = 'parked';
    const settleU = smoothstep(CAR_ARRIVAL_DRIVE_END, CAR_ARRIVAL_TOTAL_SEC, t);
    const startCamX = x + fwdX * (-5.75 * Math.cos(0.06 * Math.PI)) + driverSideX * (5.75 * Math.sin(0.06 * Math.PI));
    const startCamZ = z + fwdZ * (-5.75 * Math.cos(0.06 * Math.PI)) + driverSideZ * (5.75 * Math.sin(0.06 * Math.PI));
    camPos = [
      THREE.MathUtils.lerp(startCamX, 22.2, settleU),
      THREE.MathUtils.lerp(y + 2.45, 2.15, settleU),
      THREE.MathUtils.lerp(startCamZ, 27.4, settleU)
    ];
    camLook = [
      THREE.MathUtils.lerp(18.0, 18.8, settleU),
      0.92,
      21.0
    ];
    fov = 58;
  }

  return {
    driving,
    parked: t >= CAR_ARRIVAL_DRIVE_END,
    showInsideCouple: t < CAR_ARRIVAL_TOTAL_SEC,
    x,
    y,
    z,
    yaw,
    speedNorm,
    wheelSpin,
    steerAngle,
    pitchBounce,
    rollLean,
    camPos,
    camLook,
    fov,
    phase
  };
}
