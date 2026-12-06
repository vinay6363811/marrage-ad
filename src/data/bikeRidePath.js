import * as THREE from 'three';
import { getXPulseHandleGripLocalPos } from '../utils/cinematicIK.js';

export const BIKE_RIDE_DURATION = 68.5;

// Exact parked bike coordinates matching ParkingBay ([18.6, -0.09, 21.8] + [1.92, 0.025, -0.8])
export const BIKE_PARKED_WORLD_POS = [20.52, -0.065, 21.0];

// Key Local Timestamps inside [0, BIKE_RIDE_DURATION]
export const BIKE_WALK_END = 11.0;          // Walk together Porch -> Bike Slot
export const BIKE_MOUNT_MALE_END = 14.0;     // Male mounts & balances bike
export const BIKE_MOUNT_FEMALE_END = 17.5;   // Female mounts pillion behind Male
export const BIKE_LOOP_END = 53.8;           // Full 13-angle road loop + return to parking slot
export const BIKE_DISMOUNT_FEMALE_END = 57.8;// Step 1 after stop: Female steps off first
export const BIKE_DISMOUNT_MALE_END = 62.0;  // Step 2 after Female clears: Male steps off second
// Final 6.5s (62.0 -> 68.5s): Wide-angle closing shot framing Couple + XPulse + House

export const BIKE_ANGLE_CUTS = [
  17.5, 20.3, 23.0, 25.8, 28.6, 31.3, 34.1, 36.8, 39.5, 42.2, 44.9, 47.6, 50.6, 53.8
];

const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _tan0 = new THREE.Vector3();
const _tan1 = new THREE.Vector3();

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * THREE.MathUtils.clamp(t, 0, 1);
}

function lerp3(a, b, t) {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  return [
    THREE.MathUtils.lerp(a[0], b[0], u),
    THREE.MathUtils.lerp(a[1], b[1], u),
    THREE.MathUtils.lerp(a[2], b[2], u)
  ];
}

function localBikeToWorld(bikePos, yaw, lx, ly, lz) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  return [
    bikePos[0] + lx * cy + lz * sy,
    bikePos[1] + ly,
    bikePos[2] - lx * sy + lz * cy
  ];
}

function pelvisSideOffset(pelvis, ox, oy, oz, yaw) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  return [
    pelvis[0] + ox * cy + oz * sy,
    pelvis[1] + oy,
    pelvis[2] - ox * sy + oz * cy
  ];
}

/**
 * Exact continuous world road/bridge/apron elevation at (x, z).
 * Smoothly climbs over both East (X=+33) & West (X=-33) wooden stream bridges (deck top Y = +0.54)
 * across Z = -35.7..-29.3 and steps gently across the driveway-to-avenue curb apron.
 */
export function getBikeGroundHeightAt(x, z) {
  // Garden parking pad height (-0.065) blending to village asphalt (-0.075) across Z=27.2..29.2
  let baseY = -0.075;
  if (z <= 29.2 && x > 14.5 && x < 24.0) {
    baseY = z <= 27.2 ? -0.065 : THREE.MathUtils.lerp(-0.065, -0.075, smoothstep(27.2, 29.2, z));
  }

  // Wooden Stream Bridges at X = -33.0 and X = +33.0 over stream Z = -32.5 (deck top = +0.54)
  if (Math.abs(Math.abs(x) - 33.0) < 2.6 && z > -38.4 && z < -26.6) {
    if (z >= -35.7 && z <= -29.3) return 0.54;
    if (z > -29.3) return THREE.MathUtils.lerp(-0.075, 0.54, smoothstep(-26.6, -29.3, z));
    return THREE.MathUtils.lerp(-0.075, 0.54, smoothstep(-38.4, -35.7, z));
  }

  return baseY;
}

// Smooth Catmull-Rom Perimeter Loop (Driveway -> South Ave -> East Lane & Bridge -> North Lane ->
// West Lane & Bridge -> South Ave past House -> Parking Bay Return facing North yaw=PI)
const BIKE_LOOP_WAYPOINTS = [
  new THREE.Vector3(20.52, 0, 21.0),   // Start in bike slot facing South (+Z)
  new THREE.Vector3(20.52, 0, 24.4),
  new THREE.Vector3(20.7, 0, 28.2),
  new THREE.Vector3(23.6, 0, 31.1),    // Sweep East onto Main South Avenue
  new THREE.Vector3(29.8, 0, 31.1),
  new THREE.Vector3(33.0, 0, 28.0),    // Turn North onto East Village Lane
  new THREE.Vector3(33.0, 0, 14.0),
  new THREE.Vector3(33.0, 0, -4.0),
  new THREE.Vector3(33.0, 0, -24.0),
  new THREE.Vector3(33.0, 0, -32.5),   // Cross East Wooden Bridge (+0.54 deck)
  new THREE.Vector3(33.0, 0, -39.2),
  new THREE.Vector3(29.8, 0, -41.5),   // Turn West onto North Village Lane behind House
  new THREE.Vector3(14.0, 0, -41.5),
  new THREE.Vector3(0.0, 0, -41.5),
  new THREE.Vector3(-14.0, 0, -41.5),
  new THREE.Vector3(-29.8, 0, -41.5),
  new THREE.Vector3(-33.0, 0, -39.2),  // Turn South onto West Village Lane
  new THREE.Vector3(-33.0, 0, -32.5),  // Cross West Wooden Bridge (+0.54 deck)
  new THREE.Vector3(-33.0, 0, -18.0),
  new THREE.Vector3(-33.0, 0, 4.0),
  new THREE.Vector3(-33.0, 0, 27.6),
  new THREE.Vector3(-29.8, 0, 31.1),   // Turn East onto Main South Ave past Illuminated Home
  new THREE.Vector3(-14.0, 0, 31.1),
  new THREE.Vector3(0.0, 0, 31.1),
  new THREE.Vector3(14.5, 0, 31.1),
  new THREE.Vector3(19.2, 0, 30.2),    // Turn cleanly North up Driveway Apron into Parking Slot
  new THREE.Vector3(20.6, 0, 27.2),
  new THREE.Vector3(20.54, 0, 23.6),
  new THREE.Vector3(20.52, 0, 21.0)    // Stop cleanly in bike slot facing North (yaw = PI)
];

const BIKE_RIDE_CURVE = new THREE.CatmullRomCurve3(BIKE_LOOP_WAYPOINTS, false, 'centripetal', 0.45);
export const BIKE_LOOP_LEN = BIKE_RIDE_CURVE.getLength();

// Smooth distance easing profile along the 36.3s ride (gradual launch, brisk steady cruise, smooth braking)
function evalRideArcFraction(u) {
  const s = THREE.MathUtils.clamp(u, 0, 1);
  // Integrate smooth speed envelope: ease-in first 8%, constant cruise, ease-out last 10%
  if (s < 0.08) {
    const a = s / 0.08;
    return 0.044 * (a * a * (2 - a * 0.5));
  }
  if (s > 0.9) {
    const b = (1 - s) / 0.1;
    return 1 - 0.055 * (b * b);
  }
  return 0.066 + ((s - 0.08) / 0.82) * (0.945 - 0.066);
}

function evalRideSpeedFactor(u) {
  const s = THREE.MathUtils.clamp(u, 0, 1);
  if (s <= 0 || s >= 1) return 0;
  return smoothstep(0, 0.08, s) * (1 - smoothstep(0.9, 1.0, s));
}

// Continuous Couple Walk Path from Front Porch ([±0.3, 0.1, 7.7]) down promenade to Bike Slot
function evalWalkPath(waypoints, progress) {
  let total = 0;
  const lens = [];
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const dx = waypoints[i + 1][0] - waypoints[i][0];
    const dz = waypoints[i + 1][1] - waypoints[i][1];
    const len = Math.hypot(dx, dz);
    lens.push(len);
    total += len;
  }
  const targetDist = THREE.MathUtils.clamp(progress, 0, 1) * total;
  let accum = 0;
  for (let i = 0; i < lens.length; i += 1) {
    if (accum + lens[i] >= targetDist || i === lens.length - 1) {
      const segU = THREE.MathUtils.clamp((targetDist - accum) / Math.max(1e-5, lens[i]), 0, 1);
      const x = THREE.MathUtils.lerp(waypoints[i][0], waypoints[i + 1][0], segU);
      const z = THREE.MathUtils.lerp(waypoints[i][1], waypoints[i + 1][1], segU);
      const yaw = Math.atan2(
        waypoints[i + 1][0] - waypoints[i][0],
        waypoints[i + 1][1] - waypoints[i][1]
      );
      return { x, z, yaw, totalDist: total };
    }
    accum += lens[i];
  }
  return { x: waypoints[0][0], z: waypoints[0][1], yaw: 0, totalDist: total };
}

function getPorchPromenadeY(x, z) {
  if (z <= 9.2 && Math.abs(x) < 2.2) return 0.1;
  if (z > 9.2 && z < 10.8 && Math.abs(x) < 2.2) {
    return THREE.MathUtils.lerp(0.1, -0.065, smoothstep(9.2, 10.8, z));
  }
  return -0.065;
}

/**
 * Evaluates full Hero XPulse 200 motorcycle state, both articulated riders,
 * leg/arm IK targets & camera pose for any `localSec` in [0, BIKE_RIDE_DURATION].
 */
export function evaluateBikeRideAtTime(rawLocalSec) {
  const t = THREE.MathUtils.clamp(rawLocalSec, 0, BIKE_RIDE_DURATION);

  // =========================================================================
  // 1. MOTORCYCLE TRANSFORM, SUSPENSION, WHEEL SPIN & KICKSTAND
  // =========================================================================
  let bikeX = BIKE_PARKED_WORLD_POS[0];
  let bikeY = BIKE_PARKED_WORLD_POS[1];
  let bikeZ = BIKE_PARKED_WORLD_POS[2];
  let bikeYaw = 0;
  let bikePitch = 0;
  let bikeRoll = -0.045; // Parked leaning gently left (+X) onto side kickstand
  let steerAngle = -0.22; // Parked slight left front wheel rake
  let wheelSpin = 0;
  let speedNorm = 0;
  let kickstandUp = 0;
  let isRiding = false;

  if (t < BIKE_MOUNT_MALE_END) {
    // Parked on kickstand until Male sits on bike & lifts it upright (12.8..14.0s)
    const liftU = t < BIKE_WALK_END ? 0 : smoothstep(12.6, 13.8, t);
    bikeRoll = THREE.MathUtils.lerp(-0.045, 0, liftU);
    steerAngle = THREE.MathUtils.lerp(-0.22, 0, liftU);
    kickstandUp = 0;
  } else if (t < BIKE_MOUNT_FEMALE_END) {
    // Upright held steady by Male while Female mounts pillion; kickstand retracts at 16.8..17.4s
    bikeRoll = 0;
    steerAngle = 0;
    kickstandUp = smoothstep(16.7, 17.4, t);
  } else if (t < BIKE_LOOP_END) {
    isRiding = true;
    const rideDur = BIKE_LOOP_END - BIKE_MOUNT_FEMALE_END - 0.3;
    const uRide = THREE.MathUtils.clamp((t - BIKE_MOUNT_FEMALE_END) / rideDur, 0, 1);
    const sRide = evalRideArcFraction(uRide);
    speedNorm = evalRideSpeedFactor(uRide);

    BIKE_RIDE_CURVE.getPointAt(sRide, _pt);
    const sDelta = 0.008;
    const s0 = Math.max(0, sRide - sDelta);
    const s1 = Math.min(1, sRide + sDelta);
    BIKE_RIDE_CURVE.getTangentAt(sRide, _tan).normalize();
    BIKE_RIDE_CURVE.getTangentAt(s0, _tan0).normalize();
    BIKE_RIDE_CURVE.getTangentAt(s1, _tan1).normalize();

    bikeX = uRide >= 0.999 ? BIKE_PARKED_WORLD_POS[0] : _pt.x;
    bikeZ = uRide >= 0.999 ? BIKE_PARKED_WORLD_POS[2] : _pt.z;
    bikeY = getBikeGroundHeightAt(bikeX, bikeZ);
    bikeYaw = uRide >= 0.998 ? Math.PI : Math.atan2(_tan.x, _tan.z);

    // Bridge & road surface pitch derivative along direction of travel
    const stepM = 0.6;
    const yAhead = getBikeGroundHeightAt(bikeX + _tan.x * stepM, bikeZ + _tan.z * stepM);
    const yBehind = getBikeGroundHeightAt(bikeX - _tan.x * stepM, bikeZ - _tan.z * stepM);
    const roadSlopePitch = -Math.atan2(yAhead - yBehind, stepM * 2);

    // Corner curvature -> authentic motorcycle lean angle & counter/steer angle
    const dYaw = Math.atan2(_tan1.x, _tan1.z) - Math.atan2(_tan0.x, _tan0.z);
    let wrappedDYaw = ((dYaw + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (wrappedDYaw < -Math.PI) wrappedDYaw += Math.PI * 2;
    steerAngle = THREE.MathUtils.clamp(wrappedDYaw * 2.2, -0.34, 0.34) * (1 - smoothstep(0.95, 1.0, uRide));

    const leanAngle = THREE.MathUtils.clamp(-wrappedDYaw * 2.1 * speedNorm, -0.24, 0.24);
    const roadRipple = speedNorm * Math.sin(sRide * BIKE_LOOP_LEN * 1.6) * 0.004;
    const accelSquat =
      -smoothstep(0.0, 0.07, uRide) * (1 - smoothstep(0.08, 0.18, uRide)) * 0.025 +
      smoothstep(0.84, 0.94, uRide) * (1 - smoothstep(0.96, 1.0, uRide)) * 0.032;

    bikePitch = roadSlopePitch + roadRipple + accelSquat;
    bikeRoll = leanAngle;
    wheelSpin = (sRide * BIKE_LOOP_LEN) / 0.33; // Positive +X rolls tires cleanly forward

    // Kickstand deploys smoothly once completely stopped in slot (53.4..53.8s)
    const parkStopU = smoothstep(BIKE_LOOP_END - 0.5, BIKE_LOOP_END, t);
    kickstandUp = 1 - parkStopU;
    bikeRoll = THREE.MathUtils.lerp(leanAngle, -0.045, parkStopU);
  } else {
    // Parked facing North (yaw = PI) in slot cleanly on kickstand
    bikeYaw = Math.PI;
    wheelSpin = BIKE_LOOP_LEN / 0.33;
    if (t < BIKE_DISMOUNT_MALE_END) {
      kickstandUp = 0;
      bikeRoll = THREE.MathUtils.lerp(-0.045, -0.02, smoothstep(BIKE_DISMOUNT_FEMALE_END, BIKE_DISMOUNT_MALE_END - 1.5, t));
      steerAngle = -0.18;
    } else {
      kickstandUp = 0;
      bikeRoll = -0.045;
      steerAngle = -0.22;
    }
  }

  const bikePos = [bikeX, bikeY, bikeZ];

  // =========================================================================
  // 2. ARTICULATED MALE RIDER KINEMATICS
  // =========================================================================
  const male = {
    worldPos: [0, 0.1, 7.7],
    yaw: 0,
    sitFactor: 0,
    attachedToBike: false,
    bikePelvisLocal: [0, 0.895, -0.155],
    bodyYawLocal: 0,
    bikeTorsoPitch: 0.18,
    headPitch: -0.02,
    headYaw: 0,
    stridePhase: 0,
    strideAmp: 0,
    handMode: 'relaxed', // 'relaxed' | 'grip'
    leftHandLocalTarget: null,
    rightHandLocalTarget: null,
    useLegIK: false,
    leftFootLocalTarget: [0.185, 0.375, -0.03],
    rightFootLocalTarget: [-0.185, 0.375, -0.03],
    rightKneePole: [-0.24, 0.68, 0.35],
    leftKneePole: [0.24, 0.68, 0.35]
  };

  if (t < BIKE_WALK_END) {
    // Beat 1: Walk from Entrance Porch (-0.30, 7.7) along main stone promenade -> driveway -> left side of XPulse
    const walkU = smoothstep(0.4, BIKE_WALK_END - 0.6, t);
    const mWaypoints = [
      [-0.3, 7.7],
      [-0.3, 12.2],
      [-0.3, 24.1],
      [17.8, 24.1],
      [20.92, 22.0],
      [20.94, 20.86]
    ];
    const wp = evalWalkPath(mWaypoints, walkU);
    const amp = smoothstep(0.0, 0.08, walkU) * (1 - smoothstep(0.9, 1.0, walkU));
    male.worldPos = [wp.x, getPorchPromenadeY(wp.x, wp.z), wp.z];
    male.yaw = lerpAngle(wp.yaw, -Math.PI / 2, smoothstep(0.92, 1.0, walkU));
    male.stridePhase = walkU * wp.totalDist * 2.55;
    male.strideAmp = amp;
    male.headYaw = THREE.MathUtils.lerp(0, 0.1, smoothstep(0.85, 1.0, walkU));
  } else if (t < BIKE_MOUNT_MALE_END) {
    // Beat 2a: Mount Hero XPulse from left (+X) side: grip left bar -> swing right leg HIGH over saddle -> sit
    const dt = t - BIKE_WALK_END; // 0..3.0s
    male.attachedToBike = true;
    const mountSlideU = smoothstep(0.45, 1.95, dt);
    const turnFwdU = smoothstep(0.15, 1.45, dt);
    const settleU = smoothstep(1.9, 2.7, dt);

    male.useLegIK = true;
    male.sitFactor = THREE.MathUtils.lerp(0.0, 1.0, smoothstep(1.1, 2.4, dt));
    male.bikePelvisLocal = lerp3([0.42, 0.855, -0.14], [0.035, 0.845, -0.125], mountSlideU);
    male.bodyYawLocal = lerpAngle(-Math.PI / 2, 0, turnFwdU);
    male.bikeTorsoPitch = THREE.MathUtils.lerp(0.02, 0.18, mountSlideU);
    male.headPitch = THREE.MathUtils.lerp(0.06, -0.02, settleU);

    const lGrip = getXPulseHandleGripLocalPos(1, steerAngle);
    const rGrip = getXPulseHandleGripLocalPos(-1, steerAngle);
    const lSideHand = pelvisSideOffset(male.bikePelvisLocal, 0.21, 0.05, 0.06, male.bodyYawLocal);
    const rSideHand = pelvisSideOffset(male.bikePelvisLocal, -0.21, 0.05, 0.06, male.bodyYawLocal);
    male.handMode = dt > 1.5 ? 'grip' : 'relaxed';
    male.leftHandLocalTarget = lerp3(lSideHand, lGrip, smoothstep(0.45, 1.65, dt));
    male.rightHandLocalTarget = lerp3(rSideHand, rGrip, smoothstep(1.05, 2.0, dt));

    // Left stabilizing foot tracks smoothly under left hip onto left pavement
    male.leftFootLocalTarget = lerp3([0.42, 0.056, -0.04], [0.25, 0.056, -0.08], mountSlideU);

    // Right leg starts under rotated right hip (-Z), swings high (Y=1.06) over saddle onto right peg
    const swingU = smoothstep(0.4, 2.15, dt);
    if (swingU <= 0) {
      male.rightFootLocalTarget = [0.42, 0.056, -0.24];
    } else if (swingU < 0.48) {
      const a = swingU / 0.48;
      male.rightFootLocalTarget = lerp3([0.42, 0.056, -0.24], [0.02, 1.06, -0.44], a);
      male.rightKneePole = [0.28, 1.08, -0.15];
    } else {
      const b = (swingU - 0.48) / 0.52;
      male.rightFootLocalTarget = lerp3([0.02, 1.06, -0.44], [-0.185, 0.375, -0.03], b);
      male.rightKneePole = [-0.26, 0.78, 0.25];
    }
  } else if (t < BIKE_MOUNT_FEMALE_END) {
    // Hold bike upright steadily with left foot planted on pavement while Kavya climbs onto pillion
    const footUpU = smoothstep(16.7, 17.4, t);
    male.attachedToBike = true;
    male.sitFactor = 1.0;
    male.useLegIK = true;
    male.bikePelvisLocal = lerp3([0.035, 0.845, -0.125], [0, 0.895, -0.125], footUpU);
    male.bikeTorsoPitch = 0.18;
    male.handMode = 'grip';
    male.leftHandLocalTarget = getXPulseHandleGripLocalPos(1, steerAngle);
    male.rightHandLocalTarget = getXPulseHandleGripLocalPos(-1, steerAngle);
    // Warmly glance back slightly checking Kavya is settled
    const glanceBackU = smoothstep(14.6, 15.6, t) * (1 - smoothstep(16.5, 17.3, t));
    male.headYaw = 0.45 * glanceBackU;
    male.leftFootLocalTarget = lerp3([0.25, 0.056, -0.08], [0.185, 0.375, -0.03], footUpU);
    male.rightFootLocalTarget = [-0.185, 0.375, -0.03];
  } else if (t < BIKE_LOOP_END) {
    // Beat 3: Riding the Hero XPulse 200 around village loop!
    const parkFootU = smoothstep(BIKE_LOOP_END - 1.1, BIKE_LOOP_END - 0.1, t);
    male.attachedToBike = true;
    male.sitFactor = 1.0;
    male.useLegIK = true;
    male.bikePelvisLocal = lerp3([0, 0.895, -0.125], [0.035, 0.845, -0.125], parkFootU);
    male.bikeTorsoPitch = 0.21 + speedNorm * 0.04;
    male.headYaw = THREE.MathUtils.clamp(steerAngle * 0.65, -0.24, 0.24);
    male.headPitch = -0.12 - bikePitch * 0.4; // Compensates slight forward lean so eyes look cleanly down road!
    male.handMode = 'grip';
    male.leftHandLocalTarget = getXPulseHandleGripLocalPos(1, steerAngle);
    male.rightHandLocalTarget = getXPulseHandleGripLocalPos(-1, steerAngle);
    const pegL = [0.185, 0.375, -0.03];
    const groundL = [0.25, 0.056, -0.08];
    male.leftFootLocalTarget = lerp3(pegL, groundL, parkFootU);
    male.rightFootLocalTarget = [-0.185, 0.375, -0.03];
  } else if (t < BIKE_DISMOUNT_FEMALE_END) {
    // Beat 5 Step 1: Holds bike steady on left foot while Kavya dismounts first
    male.attachedToBike = true;
    male.sitFactor = 1.0;
    male.useLegIK = true;
    male.bikePelvisLocal = [0.035, 0.845, -0.125];
    male.bikeTorsoPitch = 0.18;
    male.headYaw = 0.35 * smoothstep(54.2, 55.4, t);
    male.handMode = 'grip';
    male.leftHandLocalTarget = getXPulseHandleGripLocalPos(1, steerAngle);
    male.rightHandLocalTarget = getXPulseHandleGripLocalPos(-1, steerAngle);
    male.leftFootLocalTarget = [0.25, 0.056, -0.08];
    male.rightFootLocalTarget = [-0.185, 0.375, -0.03];
  } else if (t < BIKE_DISMOUNT_MALE_END) {
    // Beat 5 Step 2: AFTER Kavya is standing clear on pad, Male dismounts cleanly & walks beside her
    const dt = t - BIKE_DISMOUNT_FEMALE_END; // 0..4.2s
    if (dt < 2.2) {
      male.attachedToBike = true;
      male.useLegIK = true;
      const dSwing = smoothstep(0.25, 1.85, dt);
      const stepSide = smoothstep(1.05, 2.1, dt);
      male.sitFactor = 1 - smoothstep(1.0, 2.05, dt);
      male.bikePelvisLocal = lerp3([0.035, 0.845, -0.125], [0.42, 0.855, -0.14], stepSide);
      male.bodyYawLocal = lerpAngle(0, Math.PI / 2, stepSide);
      male.bikeTorsoPitch = THREE.MathUtils.lerp(0.18, 0.02, stepSide);

      const lGrip = getXPulseHandleGripLocalPos(1, steerAngle);
      const rGrip = getXPulseHandleGripLocalPos(-1, steerAngle);
      const lSideHand = pelvisSideOffset(male.bikePelvisLocal, 0.21, 0.05, 0.06, male.bodyYawLocal);
      const rSideHand = pelvisSideOffset(male.bikePelvisLocal, -0.21, 0.05, 0.06, male.bodyYawLocal);
      male.handMode = dt < 0.85 ? 'grip' : 'relaxed';
      male.leftHandLocalTarget = lerp3(lGrip, lSideHand, smoothstep(0.25, 1.15, dt));
      male.rightHandLocalTarget = lerp3(rGrip, rSideHand, smoothstep(0.15, 1.05, dt));

      // Ground feet track smoothly below rotated hips so zero leg overreach
      male.leftFootLocalTarget = lerp3([0.25, 0.056, -0.08], [0.42, 0.056, -0.24], stepSide);
      const rightGroundTarget = pelvisSideOffset(
        male.bikePelvisLocal,
        -0.1,
        -male.bikePelvisLocal[1] + 0.056,
        0.02,
        male.bodyYawLocal
      );
      if (dSwing < 0.5) {
        const a = dSwing / 0.5;
        male.rightFootLocalTarget = lerp3([-0.185, 0.375, -0.03], [0.02, 1.06, -0.44], a);
        male.rightKneePole = [-0.26, 0.78, 0.25];
      } else {
        const b = (dSwing - 0.5) / 0.5;
        male.rightFootLocalTarget = lerp3([0.02, 1.06, -0.44], rightGroundTarget, b);
        male.rightKneePole = [0.28, 1.02, -0.15];
      }
    } else {
      // Smoothly step forward beside parked XPulse & Kavya facing South (+Z)
      const walkU = smoothstep(2.2, 4.1, dt);
      const startW = localBikeToWorld(bikePos, bikeYaw, 0.42, 0, -0.14); // ~[20.10, -0.065, 21.14]
      const midW = [19.65, -0.065, 21.75];
      const endW = [19.48, -0.065, 22.35];
      male.worldPos = walkU < 0.5 ? lerp3(startW, midW, walkU / 0.5) : lerp3(midW, endW, (walkU - 0.5) / 0.5);
      male.yaw = lerpAngle(bikeYaw + Math.PI / 2, 0.14, walkU);
      male.stridePhase = walkU * 5.2;
      male.strideAmp = Math.sin(Math.PI * walkU) * 0.75;
    }
  } else {
    // Beat 6: Standing beside parked XPulse with Kavya facing camera (+Z)
    male.worldPos = [19.48, -0.065, 22.35];
    male.yaw = 0.14; // Slight warm turn toward Kavya & camera
  }

  // =========================================================================
  // 3. ARTICULATED FEMALE PILLION & DISMOUNT KINEMATICS
  // =========================================================================
  const female = {
    worldPos: [0.3, 0.1, 7.7],
    yaw: 0,
    sitFactor: 0,
    attachedToBike: false,
    bikePelvisLocal: [0, 0.935, -0.455],
    bodyYawLocal: 0,
    bikeTorsoPitch: 0.16,
    headPitch: -0.02,
    headYaw: 0,
    stridePhase: 0,
    strideAmp: 0,
    handMode: 'relaxed', // 'relaxed' | 'waist-hold'
    leftHandLocalTarget: null,
    rightHandLocalTarget: null,
    useLegIK: false,
    leftFootLocalTarget: [0.215, 0.545, -0.35],
    rightFootLocalTarget: [-0.215, 0.545, -0.35],
    rightKneePole: [-0.27, 0.76, -0.1],
    leftKneePole: [0.27, 0.76, -0.1]
  };

  if (t < BIKE_WALK_END) {
    const walkU = smoothstep(0.6, BIKE_WALK_END - 0.4, t);
    const fWaypoints = [
      [0.3, 7.7],
      [0.3, 12.2],
      [0.3, 24.7],
      [18.4, 24.7],
      [21.25, 22.0],
      [21.14, 20.42]
    ];
    const wp = evalWalkPath(fWaypoints, walkU);
    const amp = smoothstep(0.0, 0.08, walkU) * (1 - smoothstep(0.9, 1.0, walkU));
    female.worldPos = [wp.x, getPorchPromenadeY(wp.x, wp.z), wp.z];
    female.yaw = lerpAngle(wp.yaw, -Math.PI / 2, smoothstep(0.92, 1.0, walkU));
    female.stridePhase = walkU * wp.totalDist * 2.65 + 0.4;
    female.strideAmp = amp;
  } else if (t < BIKE_MOUNT_MALE_END) {
    // Waits gracefully right beside bike while Male mounts first
    female.worldPos = [21.14, -0.065, 20.42];
    female.yaw = -Math.PI * 0.45;
    female.headYaw = -0.12;
  } else if (t < BIKE_MOUNT_FEMALE_END) {
    // Beat 2b: Mounts rear pillion cleanly AFTER Male stabilizes bike
    const dt = t - BIKE_MOUNT_MALE_END; // 0..3.5s
    female.attachedToBike = true;
    const preStepU = smoothstep(0.25, 1.1, dt);
    const legOverU = smoothstep(0.2, 1.95, dt);
    const hipSettleU = smoothstep(1.9, 2.95, dt);
    const turnFwdU = smoothstep(0.25, 1.65, dt);

    female.useLegIK = true;
    female.sitFactor = THREE.MathUtils.lerp(0.0, 1.0, smoothstep(0.6, 2.6, dt));
    female.bikePelvisLocal =
      dt < 1.9
        ? lerp3([0.62, 0.815, -0.58], [0.22, 0.815, -0.46], preStepU)
        : lerp3([0.22, 0.815, -0.46], [0, 0.935, -0.455], hipSettleU);
    female.bodyYawLocal = lerpAngle(-Math.PI * 0.45, 0, turnFwdU);
    female.bikeTorsoPitch = THREE.MathUtils.lerp(0.02, 0.16, hipSettleU);

    // Hands rest right beside pelvis until turned onto pillion, then smoothly clasp waist
    const fSideL = pelvisSideOffset(female.bikePelvisLocal, 0.175, -0.01, 0.05, female.bodyYawLocal);
    const fSideR = pelvisSideOffset(female.bikePelvisLocal, -0.175, -0.01, 0.05, female.bodyYawLocal);
    const handHoldBlend = smoothstep(1.45, 2.55, dt);
    female.handMode = dt > 1.75 ? 'waist-hold' : 'relaxed';
    female.leftHandLocalTarget = lerp3(fSideL, [0.165, 1.01, -0.135], handHoldBlend);
    female.rightHandLocalTarget = lerp3(fSideR, [-0.165, 1.01, -0.135], handHoldBlend);

    // Left ground foot tracks under rotated left hip until hipSettleU raises onto pillion + peg
    const leftUnderHip = pelvisSideOffset(
      female.bikePelvisLocal,
      0.088,
      -female.bikePelvisLocal[1] + 0.052,
      0.02,
      female.bodyYawLocal
    );
    female.leftFootLocalTarget =
      dt < 1.9
        ? leftUnderHip
        : lerp3(leftUnderHip, [0.215, 0.545, -0.35], hipSettleU);

    if (legOverU <= 0) {
      female.rightFootLocalTarget = [0.6, 0.052, -0.66];
    } else if (legOverU < 0.48) {
      const a = legOverU / 0.48;
      female.rightFootLocalTarget = lerp3([0.6, 0.052, -0.66], [0.02, 1.1, -0.66], a);
      female.rightKneePole = [0.3, 1.08, -0.36];
    } else {
      const b = (legOverU - 0.48) / 0.52;
      female.rightFootLocalTarget = lerp3([0.02, 1.1, -0.66], [-0.215, 0.545, -0.35], b);
      female.rightKneePole = [-0.28, 0.78, -0.1];
    }
  } else if (t < BIKE_LOOP_END) {
    // Pillion Seated Securely Behind Male holding Manjunath's waist
    female.attachedToBike = true;
    female.sitFactor = 1.0;
    female.useLegIK = true;
    female.bikePelvisLocal = [0, 0.935, -0.455];
    female.bikeTorsoPitch = 0.16 + speedNorm * 0.03;
    female.headPitch = -0.1 - bikePitch * 0.35;
    female.headYaw = Math.sin((t - BIKE_MOUNT_FEMALE_END) * 0.35) * 0.14;
    female.handMode = 'waist-hold';
    female.leftHandLocalTarget = [0.165, 1.01, -0.135];
    female.rightHandLocalTarget = [-0.165, 1.01, -0.135];
    female.leftFootLocalTarget = [0.215, 0.545, -0.35];
    female.rightFootLocalTarget = [-0.215, 0.545, -0.35];
  } else if (t < BIKE_DISMOUNT_FEMALE_END) {
    // Beat 5 Step 1: Female Gets Off FIRST (t = 53.8 .. 57.8s)
    const dt = t - BIKE_LOOP_END; // 0..4.0s
    if (dt < 2.6) {
      female.attachedToBike = true;
      female.useLegIK = true;
      const lowerEdgeU = smoothstep(0.0, 1.05, dt);
      const dSwing = smoothstep(0.75, 2.25, dt);
      const stepAwayU = smoothstep(1.35, 2.5, dt);

      female.sitFactor = 1 - smoothstep(1.3, 2.45, dt);
      female.bikePelvisLocal =
        dt < 1.35
          ? lerp3([0, 0.935, -0.455], [0.22, 0.815, -0.46], lowerEdgeU)
          : lerp3([0.22, 0.815, -0.46], [0.48, 0.815, -0.48], stepAwayU);
      female.bodyYawLocal = lerpAngle(0, Math.PI / 2, stepAwayU);
      female.bikeTorsoPitch = THREE.MathUtils.lerp(0.16, 0.02, lowerEdgeU);

      // Release waist hold calmly back to relaxed hip-side BEFORE stepping away
      const fSideL = pelvisSideOffset(female.bikePelvisLocal, 0.175, -0.01, 0.05, female.bodyYawLocal);
      const fSideR = pelvisSideOffset(female.bikePelvisLocal, -0.175, -0.01, 0.05, female.bodyYawLocal);
      const relHandU = smoothstep(0.1, 1.05, dt);
      female.handMode = dt < 0.8 ? 'waist-hold' : 'relaxed';
      female.leftHandLocalTarget = lerp3([0.165, 1.01, -0.135], fSideL, relHandU);
      female.rightHandLocalTarget = lerp3([-0.165, 1.01, -0.135], fSideR, relHandU);

      const leftUnderHip = pelvisSideOffset(
        female.bikePelvisLocal,
        0.088,
        -female.bikePelvisLocal[1] + 0.052,
        0.02,
        female.bodyYawLocal
      );
      female.leftFootLocalTarget =
        dt < 1.35
          ? lerp3([0.215, 0.545, -0.35], leftUnderHip, lowerEdgeU)
          : leftUnderHip;

      const rightUnderHip = pelvisSideOffset(
        female.bikePelvisLocal,
        -0.088,
        -female.bikePelvisLocal[1] + 0.052,
        0.0,
        female.bodyYawLocal
      );
      if (dSwing < 0.5) {
        const a = dSwing / 0.5;
        female.rightFootLocalTarget = lerp3([-0.215, 0.545, -0.35], [0.02, 1.1, -0.66], a);
        female.rightKneePole = [-0.28, 0.78, -0.1];
      } else {
        const b = (dSwing - 0.5) / 0.5;
        female.rightFootLocalTarget = lerp3([0.02, 1.1, -0.66], rightUnderHip, b);
        female.rightKneePole = [0.3, 1.06, -0.36];
      }
    } else {
      // Steps forward onto pavement in clear space beside bike so Male can dismount next cleanly
      const walkU = smoothstep(2.6, 3.9, dt);
      const startW = localBikeToWorld(bikePos, bikeYaw, 0.48, 0, -0.48); // ~[20.04, -0.065, 21.48]
      const endW = [20.12, -0.065, 22.35];
      female.worldPos = lerp3(startW, endW, walkU);
      female.yaw = lerpAngle(bikeYaw + Math.PI / 2, -0.16, walkU);
      female.stridePhase = walkU * 3.8;
      female.strideAmp = Math.sin(Math.PI * walkU) * 0.65;
    }
  } else {
    // Stands safely beside parked motorcycle awaiting Male & closing shot
    female.worldPos = [20.12, -0.065, 22.35];
    female.yaw = -0.16;
  }

  // =========================================================================
  // 4. CINEMATIC CAMERA DIRECTOR (ALL 13+ REQUIRED RIDING ANGLES + FINALE)
  // =========================================================================
  let camPos = [0, 74, 14];
  let camLook = [0, 6, 2];
  let fov = 56;
  let camNear = 0.25;

  if (t < BIKE_WALK_END) {
    // Seamless C0 dive down from Night Village Fireworks Finale ([0, 74, 14]) to Walking Couple
    const u1 = smoothstep(0, 4.2, t);
    const u2 = smoothstep(3.8, BIKE_WALK_END, t);
    const midCam = [3.6, 2.2, 16.5];
    const endCam = [23.8, 1.75, 26.2];
    const startLook = [0, 6.0, 2.0];
    const coupleTarget = [male.worldPos[0] + 0.3, male.worldPos[1] + 1.1, male.worldPos[2]];
    camPos = t < 4.0 ? lerp3([0, 74, 14], midCam, u1) : lerp3(midCam, endCam, u2);
    camLook = t < 3.8 ? lerp3(startLook, coupleTarget, u1) : coupleTarget;
    fov = THREE.MathUtils.lerp(64, 54, u1);
  } else if (t < BIKE_MOUNT_FEMALE_END) {
    // Mounting Shot (orbit gently from east side [24.0, 1.65, 23.4] -> [23.2, 1.55, 19.4])
    const u = smoothstep(BIKE_WALK_END, BIKE_MOUNT_FEMALE_END, t);
    camPos = lerp3([23.8, 1.75, 25.2], [23.2, 1.58, 19.2], u);
    camLook = [bikeX, bikeY + 0.92, bikeZ - 0.1];
    fov = 48;
  } else if (t < 20.3) {
    // Angle 1: Front Wide-Angle Shot showing motorcycle approaching camera!
    const u = smoothstep(17.5, 20.3, t);
    camPos = lerp3([20.6, 1.35, 32.8], [26.8, 1.4, 33.4], u);
    camLook = [bikeX, bikeY + 0.85, bikeZ + 0.35];
    fov = 52;
  } else if (t < 23.0) {
    // Angle 2: Rear Tracking Shot moving away from house
    const u = smoothstep(20.3, 23.0, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(0.5, 0.2, u), 1.55, -3.9);
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 1.0, 4.0);
    fov = 54;
  } else if (t < 25.8) {
    // Angle 3: Left-Side Tracking Shot showing both riders & spinning spoke wheels
    const u = smoothstep(23.0, 25.8, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, 4.1, 1.28, THREE.MathUtils.lerp(0.8, -0.4, u));
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 0.92, -0.15);
    fov = 48;
  } else if (t < 28.6) {
    // Angle 4: Right-Side Tracking Shot crossing East Wooden Stream Bridge
    const u = smoothstep(25.8, 28.6, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, -4.1, 1.35, THREE.MathUtils.lerp(-0.4, 0.8, u));
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 0.95, -0.15);
    fov = 48;
  } else if (t < 31.3) {
    // Angle 5: Low-Angle Cinematic Shot near the road (dynamic clear roadside sweep)
    const u = smoothstep(28.6, 31.3, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, 1.9, 0.44, THREE.MathUtils.lerp(3.5, -2.5, u));
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 0.88, 0.2);
    fov = 52;
  } else if (t < 34.1) {
    // Angle 6: High-Angle Aerial View tracking motorcycle along North Lane
    const u = smoothstep(31.3, 34.1, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(5.5, 8.0, u), 10.5, -7.5);
    camLook = [bikeX, bikeY + 0.8, bikeZ];
    fov = 54;
  } else if (t < 36.8) {
    // Angle 7: Top-Down Bird's-Eye View above North-West bend
    const u = smoothstep(34.1, 36.8, t);
    camPos = [bikeX + 0.6, bikeY + THREE.MathUtils.lerp(18.5, 22.0, u), bikeZ + 1.2];
    camLook = [bikeX, bikeY + 0.5, bikeZ];
    fov = 54;
  } else if (t < 39.5) {
    // Angle 8: Close-Up Shot of Male Character Driving (over windscreen showing hands & calm happy face)
    const u = smoothstep(36.8, 39.5, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(-0.72, -0.58, u), 1.48, 1.48);
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 1.38, -0.12);
    fov = 44;
    camNear = 0.14;
  } else if (t < 42.2) {
    // Angle 9: Close-Up Shot of Female Character Riding Behind Him crossing West Wooden Bridge
    const u = smoothstep(39.5, 42.2, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(1.05, 0.85, u), 1.42, -1.25);
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 1.36, -0.4);
    fov = 44;
    camNear = 0.14;
  } else if (t < 44.9) {
    // Angle 10: Over-the-Shoulder Shot from behind couple looking ahead at handlebars, LCD & road
    const u = smoothstep(42.2, 44.9, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(0.42, 0.34, u), 1.62, -1.18);
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 1.08, 4.5);
    fov = 54;
    camNear = 0.14;
  } else if (t < 47.6) {
    // Angle 11: Front Three-Quarter Cinematic Tracking Shot along South Avenue
    const u = smoothstep(44.9, 47.6, t);
    camPos = localBikeToWorld(bikePos, bikeYaw, THREE.MathUtils.lerp(2.6, 3.0, u), 1.55, 3.8);
    camLook = localBikeToWorld(bikePos, bikeYaw, 0, 0.95, -0.15);
    fov = 50;
  } else if (t < 50.6) {
    // Angle 12: Wide Environmental Shot framing House, Illuminated Garden, Fireworks & Moving Bike
    const u = smoothstep(47.6, 50.6, t);
    camPos = lerp3([-5.0, 9.0, 46.5], [7.5, 8.2, 45.0], u);
    camLook = lerp3([0.0, 2.2, 16.0], [bikeX * 0.45 + 3.0, 2.0, 18.0], u);
    fov = 58;
  } else if (t < BIKE_LOOP_END) {
    // Angle 13: Rear Three-Quarter Shot slowing down & entering Parking Bay cleanly
    const u = smoothstep(50.6, BIKE_LOOP_END, t);
    camPos = lerp3([16.8, 2.15, 29.8], [23.6, 1.75, 23.2], u);
    camLook = [bikeX, bikeY + 0.85, bikeZ];
    fov = 50;
  } else if (t < BIKE_DISMOUNT_MALE_END) {
    // Dismount Sequence Shot: Female steps off first -> Male steps off second (clear medium 3/4 view)
    const u = smoothstep(BIKE_LOOP_END, BIKE_DISMOUNT_MALE_END, t);
    camPos = lerp3([23.6, 1.75, 23.2], [20.6, 1.65, 25.8], u);
    camLook = lerp3([20.3, 0.95, 21.1], [19.85, 0.95, 21.8], u);
    fov = 48;
  } else {
    // Beat 6: Beautiful Final Wide-Angle Cinematic Closing Pullback
    const pullU = smoothstep(BIKE_DISMOUNT_MALE_END, BIKE_RIDE_DURATION - 1.5, t);
    camPos = lerp3([20.6, 1.65, 25.8], [11.8, 4.6, 36.2], pullU);
    camLook = lerp3([19.85, 1.05, 21.8], [10.8, 2.4, 13.5], pullU);
    fov = THREE.MathUtils.lerp(48, 56, pullU);
  }

  return {
    localSec: t,
    bikePos,
    bikeYaw,
    bikePitch,
    bikeRoll,
    steerAngle,
    wheelSpin,
    speedNorm,
    kickstandUp,
    isRiding,
    male,
    female,
    camPos,
    camLook,
    fov,
    camNear
  };
}

/**
 * 15 Sequential Cinema Shot Descriptors Appended Cleanly After Night Village Fireworks Finale.
 * Includes walk to motorcycle, mounting, ALL 13 named riding angles, ordered dismounting,
 * and final wide-angle couple + motorcycle + house closing shot.
 */
export function getBikeRideShotSpecs(manName = 'Manjunath Gouda', womanName = 'Kavya') {
  return [
    {
      id: 'bike-1-walk-to-motorcycle',
      startOffset: 0.0,
      endOffset: BIKE_WALK_END,
      title: 'Walking Together to Motorcycle',
      subtitleTitle: 'A MOONLIT RIDE AWAITS',
      subtitleLine: `${manName} & ${womanName} walking together from their home toward the Hero XPulse 200`
    },
    {
      id: 'bike-2-mount-motorcycle',
      startOffset: BIKE_WALK_END,
      endOffset: BIKE_MOUNT_FEMALE_END,
      title: 'Mounting Hero XPulse 200',
      subtitleTitle: 'READY FOR THE DRIVE',
      subtitleLine: `${manName} takes the rider saddle while ${womanName} mounts onto the pillion seat behind him`
    },
    {
      id: 'bike-angle-1-front-wide',
      startOffset: 17.5,
      endOffset: 20.3,
      title: 'Ride Angle 1: Front Wide Approaching',
      subtitleTitle: 'VILLAGE NIGHT RIDE • HERO XPULSE 200',
      subtitleLine: 'Front wide-angle view as the motorcycle accelerates onto the village avenue'
    },
    {
      id: 'bike-angle-2-rear-tracking',
      startOffset: 20.3,
      endOffset: 23.0,
      title: 'Ride Angle 2: Rear Tracking',
      subtitleTitle: 'RIDING INTO THE NIGHT',
      subtitleLine: 'Rear tracking view gliding away from the illuminated home along East Lane'
    },
    {
      id: 'bike-angle-3-left-tracking',
      startOffset: 23.0,
      endOffset: 25.8,
      title: 'Ride Angle 3: Left-Side Tracking',
      subtitleTitle: 'SIDE BY SIDE IN MOTION',
      subtitleLine: 'Left-side profile tracking both riders along the lantern-lit East avenue'
    },
    {
      id: 'bike-angle-4-right-tracking',
      startOffset: 25.8,
      endOffset: 28.6,
      title: 'Ride Angle 4: Right-Side Bridge Crossing',
      subtitleTitle: 'CROSSING THE STREAM BRIDGE',
      subtitleLine: 'Right-side tracking crossing the wooden village bridge above the shimmering water'
    },
    {
      id: 'bike-angle-5-low-angle',
      startOffset: 28.6,
      endOffset: 31.3,
      title: 'Ride Angle 5: Low-Angle Road Shot',
      subtitleTitle: 'LOW-ANGLE ROAD SWEEP',
      subtitleLine: 'Dramatic low-angle asphalt perspective as the Hero XPulse sweeps past'
    },
    {
      id: 'bike-angle-6-high-aerial',
      startOffset: 31.3,
      endOffset: 34.1,
      title: 'Ride Angle 6: High-Angle Aerial View',
      subtitleTitle: 'NORTH VILLAGE LANE',
      subtitleLine: 'Elevated aerial tracking along the peaceful north village cottages'
    },
    {
      id: 'bike-angle-7-top-down',
      startOffset: 34.1,
      endOffset: 36.8,
      title: 'Ride Angle 7: Top-Down Bird\'s-Eye',
      subtitleTitle: 'OVERHEAD VILLAGE CORNER',
      subtitleLine: 'Top-down bird\'s-eye view following the sweeping curve onto West Lane'
    },
    {
      id: 'bike-angle-8-closeup-male',
      startOffset: 36.8,
      endOffset: 39.5,
      title: 'Ride Angle 8: Close-Up Male Driving',
      subtitleTitle: `${manName.toUpperCase()} AT THE BARS`,
      subtitleLine: 'Close-up over the windscreen framing confident handlebars & calm focus'
    },
    {
      id: 'bike-angle-9-closeup-female',
      startOffset: 39.5,
      endOffset: 42.2,
      title: 'Ride Angle 9: Close-Up Female Pillion',
      subtitleTitle: `${womanName.toUpperCase()} ON PILLION`,
      subtitleLine: 'Close-up of Kavya smiling warmly behind him crossing the West wooden bridge'
    },
    {
      id: 'bike-angle-10-over-shoulder',
      startOffset: 42.2,
      endOffset: 44.9,
      title: 'Ride Angle 10: Over-the-Shoulder View',
      subtitleTitle: 'TOGETHER ON THE OPEN ROAD',
      subtitleLine: 'Over-the-shoulder perspective past green digital cluster & illuminated road ahead'
    },
    {
      id: 'bike-angle-11-front-three-quarter',
      startOffset: 44.9,
      endOffset: 47.6,
      title: 'Ride Angle 11: Front 3/4 Tracking',
      subtitleTitle: 'HOMEWARD AVENUE CRUISE',
      subtitleLine: 'Front three-quarter tracking along the main village avenue past the square'
    },
    {
      id: 'bike-angle-12-wide-environment',
      startOffset: 47.6,
      endOffset: 50.6,
      title: 'Ride Angle 12: Wide Environmental View',
      subtitleTitle: 'OUR HOME & VILLAGE',
      subtitleLine: 'Sweeping wide frame showcasing the entire house, garden, sky fireworks & moving bike'
    },
    {
      id: 'bike-angle-13-rear-parking-approach',
      startOffset: 50.6,
      endOffset: BIKE_LOOP_END,
      title: 'Ride Angle 13: Returning to Parking Slot',
      subtitleTitle: 'HOME AGAIN',
      subtitleLine: 'Slowing smoothly into the driveway apron and parking safely in the bike slot'
    },
    {
      id: 'bike-3-dismount-ordered',
      startOffset: BIKE_LOOP_END,
      endOffset: BIKE_DISMOUNT_MALE_END,
      title: 'Stepping Off Together',
      subtitleTitle: 'GENTLY HOME',
      subtitleLine: `${womanName} steps safely onto the ground first, followed smoothly by ${manName}`
    },
    {
      id: 'bike-4-final-wide-closing',
      startOffset: BIKE_DISMOUNT_MALE_END,
      endOffset: BIKE_RIDE_DURATION,
      title: 'Forever Side by Side (Finale)',
      subtitleTitle: 'OUR LOVE STORY CONTINUES',
      subtitleLine: `${manName} & ${womanName} standing beside their parked Hero XPulse 200 at home`,
      holdEnd: 1.5
    }
  ];
}
