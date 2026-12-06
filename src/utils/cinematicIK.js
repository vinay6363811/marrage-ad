import * as THREE from 'three';

const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _ortho = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

/**
 * Exact 2-bone analytical Inverse Kinematics solver in 3D space.
 * Guarantees upper segment (length L1) connects cleanly from jointA -> midJoint,
 * and lower segment (length L2) connects cleanly from midJoint -> jointB (endEffector),
 * with zero limb stretching or hand detachment.
 */
export function solveTwoBoneIK(rootPos, targetPos, poleHint, L1, L2) {
  const ax = rootPos[0];
  const ay = rootPos[1];
  const az = rootPos[2];

  _dir.set(targetPos[0] - ax, targetPos[1] - ay, targetPos[2] - az);
  const rawDist = _dir.length();
  const minDist = Math.abs(L1 - L2) + 0.01;
  const maxReach = (L1 + L2) - 0.008;
  const d = THREE.MathUtils.clamp(rawDist, minDist, maxReach);

  if (rawDist > 1e-5) {
    _dir.divideScalar(rawDist);
  } else {
    _dir.set(0, -1, 0);
  }

  // Clamp effector inside reachable sphere so wrist always remains physically attached
  const endPos = [
    ax + _dir.x * d,
    ay + _dir.y * d,
    az + _dir.z * d
  ];

  // Law of cosines for shoulder angle alpha
  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  // Orthogonalize pole hint against root->target axis
  _pole.set(poleHint[0] - ax, poleHint[1] - ay, poleHint[2] - az);
  _ortho.copy(_pole).addScaledVector(_dir, -_pole.dot(_dir));
  if (_ortho.lengthSq() < 1e-6) {
    _ortho.set(0, 0, -1).addScaledVector(_dir, -_dir.z);
    if (_ortho.lengthSq() < 1e-6) {
      _ortho.set(1, 0, 0);
    }
  }
  _ortho.normalize();

  const elbowPos = [
    ax + (_dir.x * cosAlpha + _ortho.x * sinAlpha) * L1,
    ay + (_dir.y * cosAlpha + _ortho.y * sinAlpha) * L1,
    az + (_dir.z * cosAlpha + _ortho.z * sinAlpha) * L1
  ];

  return {
    elbowPos,
    endPos
  };
}

/**
 * Sets a Three.js Group/Object3D so its origin sits at `p0` and its local -Y axis
 * aligns accurately along the bone segment `p0 -> p1` (for downward-oriented limb meshes).
 */
export function alignLimbSegment(obj, p0, p1) {
  if (!obj) return;
  obj.position.set(p0[0], p0[1], p0[2]);
  _dir.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const len = _dir.length();
  if (len > 1e-5) {
    _dir.divideScalar(len);
    // Align local (0, -1, 0) along _dir
    _up.set(0, -1, 0);
    _quat.setFromUnitVectors(_up, _dir);
    obj.quaternion.copy(_quat);
  }
}

/**
 * Computes world coordinates & outward tangent of the chrome exterior handle on
 * either hinged front door of the Mahindra XUV300.
 *
 * Car local frame (+Z forward, +Y up):
 * - Driver door (side = -1): front A-pillar hinge at [-0.85, 0, +0.73], latch at [-0.87, 0.84, -0.18].
 * - Passenger door (side = +1): front A-pillar hinge at [+0.85, 0, +0.73], latch at [+0.87, 0.84, -0.18].
 *
 * Right-hand rule around +Y:
 * - side = -1 (driver door opens outward toward -X): openAngle in [0, 1.12] => rotY = +openAngle
 * - side = +1 (passenger door opens outward toward +X): openAngle in [0, 1.12] => rotY = -openAngle
 */
export function getCarDoorHandleWorldPos(carPos, carYaw, side, openAngleRad) {
  const hingeX = side * 0.85;
  const hingeZ = 0.73;
  // Sculpted pull handle grip bar sits cleanly outside outer door skin (side * 0.065)
  const dx = side * 0.065;
  const dz = -0.91;
  const rotY = side < 0 ? openAngleRad : -openAngleRad;
  const cr = Math.cos(rotY);
  const sr = Math.sin(rotY);
  const localX = hingeX + dx * cr + dz * sr;
  const localZ = hingeZ - dx * sr + dz * cr;
  const localY = 0.88;

  const cy = Math.cos(carYaw);
  const sy = Math.sin(carYaw);
  return [
    carPos[0] + localX * cy + localZ * sy,
    carPos[1] + localY,
    carPos[2] - localX * sy + localZ * cy
  ];
}

const _xpHeadEuler = new THREE.Euler();
const _xpGripVec = new THREE.Vector3();

/**
 * Exact local coordinates of Left (+1) or Right (-1) Hero XPulse 200 handlebar grip
 * matching HeroXPulse200.jsx headstock ([0, 1.0, 0.43], rotX=-0.415, rotY=steerAngle)
 * -> handlebar clamp ([0, 0.115, -0.01]) -> grip ([side * 0.295, 0, 0]).
 */
export function getXPulseHandleGripLocalPos(side = 1, steerAngle = 0) {
  _xpHeadEuler.set(-0.415, steerAngle, 0, 'XYZ');
  _xpGripVec.set(side * 0.295, 0.115, -0.01).applyEuler(_xpHeadEuler);
  return [
    _xpGripVec.x,
    1.0 + _xpGripVec.y,
    0.43 + _xpGripVec.z
  ];
}

/**
 * Computes world coordinates of the interior armrest grab handle on either front door.
 */
export function getCarDoorInteriorPullWorldPos(carPos, carYaw, side, openAngleRad) {
  const hingeX = side * 0.85;
  const hingeZ = 0.73;
  const dx = side * -0.105;
  const dz = -0.44;
  const rotY = side < 0 ? openAngleRad : -openAngleRad;
  const cr = Math.cos(rotY);
  const sr = Math.sin(rotY);
  const localX = hingeX + dx * cr + dz * sr;
  const localZ = hingeZ - dx * sr + dz * cr;
  const localY = 0.72;

  const cy = Math.cos(carYaw);
  const sy = Math.sin(carYaw);
  return [
    carPos[0] + localX * cy + localZ * sy,
    carPos[1] + localY,
    carPos[2] - localX * sy + localZ * cy
  ];
}
