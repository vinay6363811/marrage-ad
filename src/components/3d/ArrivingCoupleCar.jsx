import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AlloyWheel, MahindraXUV300 } from './Vehicles';
import { CoupleEyesAndFeatures } from './Couple3D';
import { CINEMATIC_TIMELINE_STATE } from '../../data/cinematicShots';
import { evaluateCarArrivalAtTime } from '../../data/carArrivalPath';
import { alignLimbSegment, solveTwoBoneIK } from '../../utils/cinematicIK';

const _tmpTarget = new THREE.Vector3();
const _tmpWheelL = new THREE.Vector3();
const _tmpWheelR = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _tmpReach = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, -1, 0);
const _tmpQuat = new THREE.Quaternion();
const _tmpRollQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler();

/**
 * Builds a thin automotive window glass geometry in the (Z, Y) side-profile plane,
 * extruded subtly along thickness so it sits cleanly inside tumblehome-angled sashes.
 */
function createSideWindowGeometry(pointsZY, thickness = 0.012) {
  const shape = new THREE.Shape();
  shape.moveTo(pointsZY[0][0], pointsZY[0][1]);
  for (let i = 1; i < pointsZY.length; i += 1) {
    shape.lineTo(pointsZY[i][0], pointsZY[i][1]);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 1
  });
  geom.translate(0, 0, -thickness * 0.5);
  // Map 2D shape (x -> +Z, y -> +Y, depth z -> -X)
  geom.rotateY(-Math.PI / 2);
  return geom;
}

const FRONT_DOOR_GLASS_GEOM = createSideWindowGeometry([
  [-0.04, 0.02],
  [-1.0, 0.02],
  [-1.0, 0.555],
  [-0.22, 0.555]
]);

const REAR_DOOR_GLASS_GEOM = createSideWindowGeometry([
  [-0.36, 0.02],
  [-1.03, 0.02],
  [-1.03, 0.555],
  [-0.36, 0.555]
]);

const REAR_QUARTER_GLASS_GEOM = createSideWindowGeometry([
  [-1.17, 0.02],
  [-1.6, 0.02],
  [-1.4, 0.555],
  [-1.17, 0.555]
]);

function SteeringWheelAssembly({ gripLeftRef, gripRightRef }) {
  return (
    <group>
      {/* Outer Grip Rim */}
      <mesh>
        <torusGeometry args={[0.142, 0.017, 10, 24]} />
        <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.2} />
      </mesh>
      {/* Exact Rim Grip Targets (9 o'clock = +0.142 X, 3 o'clock = -0.142 X) */}
      <group ref={gripLeftRef} position={[0.142, 0, 0]} />
      <group ref={gripRightRef} position={[-0.142, 0, 0]} />
      {/* Brushed Satin 3-Spoke Core */}
      <mesh position={[0, -0.055, 0]}>
        <boxGeometry args={[0.032, 0.11, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[-0.068, 0.01, 0]} rotation={[0, 0, -0.15]}>
        <boxGeometry args={[0.135, 0.028, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0.068, 0.01, 0]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[0.135, 0.028, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      {/* Center Horn Pad */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.048, 0.028, 16]} />
        <meshStandardMaterial color="#27272a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.016]}>
        <boxGeometry args={[0.024, 0.012, 0.005]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
}

/**
 * Hinged Front SUV Door swinging physically around its forward A-pillar hinge [side * 0.85, 0, +0.73].
 * Includes Pearl White exterior skin, charcoal interior armrest trim, mirror, tinted window & chrome handle.
 */
function HingedFrontDoor({ side = -1, doorRef }) {
  // Coordinates relative to hinge [side * 0.85, 0, +0.73]
  const outerSkinX = side * -0.01;
  const trimX = side * -0.065;
  const handleX = side * 0.065;
  const tumbleZ = side * 0.165;

  return (
    <group ref={doorRef} position={[side * 0.85, 0, 0.73]}>
      {/* Pearl White Exterior Door Panel (spans rearward from Z=0 to Z=-1.04) */}
      <mesh position={[outerSkinX, 0.65, -0.52]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.58, 1.04]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
      </mesh>
      {/* Lower Matte Black Door Rocker Trim */}
      <mesh position={[side * 0.02, 0.34, -0.52]}>
        <boxGeometry args={[0.06, 0.11, 1.02]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      {/* Gloss Black + Chrome Horizontal Window Beltline Weatherstrip */}
      <mesh position={[side * -0.012, 0.945, -0.52]}>
        <boxGeometry args={[0.065, 0.032, 1.04]} />
        <meshStandardMaterial color="#111827" roughness={0.32} />
      </mesh>
      <mesh position={[side * 0.022, 0.935, -0.52]}>
        <boxGeometry args={[0.014, 0.012, 1.03]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.88} roughness={0.18} />
      </mesh>
      {/* Interior Charcoal Door Card & Armrest Pull */}
      <mesh position={[trimX, 0.66, -0.52]}>
        <boxGeometry args={[0.04, 0.48, 0.94]} />
        <meshStandardMaterial color="#1f2937" roughness={0.75} />
      </mesh>
      <mesh position={[side * -0.098, 0.71, -0.48]}>
        <boxGeometry args={[0.052, 0.05, 0.42]} />
        <meshStandardMaterial color="#374151" roughness={0.62} />
      </mesh>
      {/* Interior Satin Pull Grab Pocket */}
      <mesh position={[side * -0.105, 0.74, -0.44]}>
        <boxGeometry args={[0.028, 0.03, 0.13]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Sculpted Exterior Door Handle Recess Pocket + Stanchions + Raised Chrome Pull Bar */}
      <mesh position={[side * 0.038, 0.88, -0.91]}>
        <boxGeometry args={[0.014, 0.065, 0.175]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>
      {[-0.96, -0.86].map((hz, hi) => (
        <mesh key={`h_stanchion_${hi}`} position={[side * 0.051, 0.88, hz]}>
          <boxGeometry args={[0.022, 0.026, 0.024]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[handleX, 0.88, -0.91]} castShadow>
        <boxGeometry args={[0.024, 0.032, 0.145]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.9} roughness={0.14} />
      </mesh>
      {/* Tumblehome-Angled Upper Door Window Sash & Contoured Clear Automotive Glass */}
      <group position={[side * -0.02, 0.94, 0]} rotation={[0, 0, tumbleZ]}>
        {/* Wing Mirror Gusset & Exterior Mirror Cap */}
        <mesh position={[side * 0.08, 0.06, -0.02]} castShadow>
          <boxGeometry args={[0.16, 0.105, 0.115]} />
          <meshStandardMaterial color="#111827" roughness={0.28} />
        </mesh>
        {/* Sloped Front A-Sash Frame (follows A-pillar cleanly back to roof front) */}
        <mesh position={[0, 0.295, -0.12]} rotation={[-0.327, 0, 0]}>
          <boxGeometry args={[0.036, 0.625, 0.044]} />
          <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.3} />
        </mesh>
        {/* Vertical Rear B-Sash Frame */}
        <mesh position={[0, 0.295, -1.015]}>
          <boxGeometry args={[0.038, 0.59, 0.052]} />
          <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.3} />
        </mesh>
        {/* Top Roof-Rail Window Sash Frame */}
        <mesh position={[0, 0.575, -0.61]}>
          <boxGeometry args={[0.036, 0.044, 0.84]} />
          <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.3} />
        </mesh>
        {/* Tapered Clear Automotive Front Door Window Glass */}
        <mesh geometry={FRONT_DOOR_GLASS_GEOM} renderOrder={4}>
          <meshPhysicalMaterial
            color="#dbeafe"
            metalness={0.14}
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={0.9}
            transparent
            opacity={0.24}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Articulated Anatomical Hand with Wrist, Palm, Thumb & Curled Fingers.
 * Oriented cleanly down local -Y from wrist origin.
 */
function ArticulatedHand({ skinColor, gripCurl = 0.2, mirrorSide = 1, banglesColor = null, goldColor = null }) {
  const curlAngle = -gripCurl;
  return (
    <group>
      {/* Female Stacked Maroon & Gold Bangles right above wrist if provided */}
      {banglesColor &&
        [0.025, 0.04, 0.055].map((by, i) => (
          <mesh key={i} position={[0, by, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.029, 0.005, 6, 14]} />
            <meshStandardMaterial
              color={i === 1 ? goldColor : banglesColor}
              metalness={i === 1 ? 0.9 : 0.25}
              roughness={i === 1 ? 0.2 : 0.45}
            />
          </mesh>
        ))}
      {/* Wrist Joint Ball */}
      <mesh position={[0, -0.004, 0]}>
        <sphereGeometry args={[0.023, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Palm */}
      <mesh position={[0, -0.032, 0]} castShadow>
        <boxGeometry args={[0.022, 0.048, 0.054]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Thumb (opposing grip) */}
      <mesh
        position={[mirrorSide * -0.012, -0.032, 0.03]}
        rotation={[0.35 + gripCurl * 0.4, mirrorSide * 0.25, mirrorSide * -0.25]}
      >
        <capsuleGeometry args={[0.0085, 0.026, 4, 6]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* 4 Natural Wrapped Fingers (knuckle + tip bend) */}
      {[-0.018, -0.006, 0.006, 0.018].map((fz, fi) => (
        <group key={fi} position={[0, -0.054, fz]} rotation={[0, 0, mirrorSide * curlAngle]}>
          <mesh position={[0, -0.014, 0]}>
            <capsuleGeometry args={[0.007, 0.018, 4, 6]} />
            <meshStandardMaterial color={skinColor} roughness={0.76} />
          </mesh>
          <group position={[0, -0.024, 0]} rotation={[0, 0, mirrorSide * (curlAngle * 0.8)]}>
            <mesh position={[0, -0.01, 0]}>
              <capsuleGeometry args={[0.006, 0.014, 4, 6]} />
              <meshStandardMaterial color={skinColor} roughness={0.76} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Helper to apply 2-bone IK + orientation to an upper-arm / forearm / hand triple.
 */
function applyArmIK({
  upperRef,
  forearmRef,
  handRef,
  shoulderLocal,
  targetLocal,
  poleHintLocal,
  L1,
  L2,
  handSide, // +1 left arm, -1 right arm
  gripMode // 'wheel' | 'ik-door' | 'lap' | 'relaxed'
}) {
  // For 'ik-door', offset the wrist target back ~4.2cm along the reach direction
  // so the palm & curled fingers wrap cleanly around the chrome door handle bar
  let effectiveTarget = targetLocal;
  if (gripMode === 'ik-door') {
    _tmpReach.set(
      targetLocal[0] - shoulderLocal[0],
      targetLocal[1] - shoulderLocal[1],
      targetLocal[2] - shoulderLocal[2]
    );
    const len = _tmpReach.length();
    if (len > 0.06) {
      _tmpReach.divideScalar(len);
      effectiveTarget = [
        targetLocal[0] - _tmpReach.x * 0.042,
        targetLocal[1] - _tmpReach.y * 0.042 + 0.014,
        targetLocal[2] - _tmpReach.z * 0.042
      ];
    }
  }

  const { elbowPos, endPos } = solveTwoBoneIK(shoulderLocal, effectiveTarget, poleHintLocal, L1, L2);
  alignLimbSegment(upperRef, shoulderLocal, elbowPos);
  alignLimbSegment(forearmRef, elbowPos, endPos);

  if (handRef) {
    handRef.position.set(endPos[0], endPos[1], endPos[2]);
    _tmpDir.set(endPos[0] - elbowPos[0], endPos[1] - elbowPos[1], endPos[2] - elbowPos[2]);
    if (_tmpDir.lengthSq() > 1e-5) {
      _tmpDir.normalize();
      _tmpQuat.setFromUnitVectors(_tmpUp, _tmpDir);
      // Roll hand cleanly around forearm bone axis so palm faces grip target naturally
      if (gripMode === 'wheel') {
        _tmpRollQuat.setFromAxisAngle(_tmpUp, handSide * -0.25);
        _tmpQuat.multiply(_tmpRollQuat);
      } else if (gripMode === 'ik-door') {
        // Roll hand around forearm bone so curled fingers wrap downward onto horizontal handle bar
        _tmpRollQuat.setFromAxisAngle(_tmpUp, handSide * Math.PI * 0.45);
        _tmpQuat.multiply(_tmpRollQuat);
      }
      handRef.quaternion.copy(_tmpQuat);
    }
  }
}

export default React.memo(function ArrivingCoupleCar({
  active = false,
  avatars = {},
  atmosphereMode = 'night',
  enableExtraLights = true
}) {
  const carRootRef = useRef();
  const suspendedBodyRef = useRef();
  const frontSteerRightRef = useRef();
  const frontSteerLeftRef = useRef();
  const wheelSpinRefs = useRef([]);
  const steeringWheelRef = useRef();
  const gripLeftRef = useRef();
  const gripRightRef = useRef();
  const driverDoorRef = useRef();
  const passengerDoorRef = useRef();
  const interiorLightRef = useRef();
  const brakeLightLeftMatRef = useRef();
  const brakeLightRightMatRef = useRef();

  // Articulated Male Character Refs (one continuous skeleton: driving -> exit -> walk -> entrance)
  const maleRootRef = useRef();
  const malePelvisRef = useRef();
  const maleLegsRef = useRef();
  const maleTorsoRef = useRef();
  const maleHeadRef = useRef();
  const maleLeftThighRef = useRef();
  const maleLeftShinRef = useRef();
  const maleLeftFootRef = useRef();
  const maleRightThighRef = useRef();
  const maleRightShinRef = useRef();
  const maleRightFootRef = useRef();
  const maleLeftUpperRef = useRef();
  const maleLeftForearmRef = useRef();
  const maleLeftHandRef = useRef();
  const maleLeftHandOpenRef = useRef();
  const maleLeftHandGripRef = useRef();
  const maleRightUpperRef = useRef();
  const maleRightForearmRef = useRef();
  const maleRightHandRef = useRef();
  const maleRightHandOpenRef = useRef();
  const maleRightHandGripRef = useRef();

  // Articulated Female Character Refs (one continuous skeleton: passenger -> exit -> walk -> entrance)
  const femaleRootRef = useRef();
  const femalePelvisRef = useRef();
  const femaleLegsRef = useRef();
  const femaleTorsoRef = useRef();
  const femaleHeadRef = useRef();
  const femaleLeftThighRef = useRef();
  const femaleLeftShinRef = useRef();
  const femaleLeftFootRef = useRef();
  const femaleRightThighRef = useRef();
  const femaleRightShinRef = useRef();
  const femaleRightFootRef = useRef();
  const femaleSkirtPanelRef = useRef();
  const femaleLeftUpperRef = useRef();
  const femaleLeftForearmRef = useRef();
  const femaleLeftHandRef = useRef();
  const femaleRightUpperRef = useRef();
  const femaleRightForearmRef = useRef();
  const femaleRightHandRef = useRef();

  const manAvatar = useMemo(
    () => ({
      skinTone: avatars?.man?.skinTone || '#b0744c',
      hairColor: avatars?.man?.hairColor || '#141418',
      shirtColor: avatars?.man?.shirtColor || avatars?.man?.suitColor || '#f8f9fa',
      dhotiColor: avatars?.man?.trouserColor || '#f3f2ed',
      zariKasavuColor: '#dec89e',
      chainColor: avatars?.man?.tieColor || '#d1d5db',
      hasBeard: avatars?.man?.hasBeard !== false
    }),
    [avatars]
  );

  const womanAvatar = useMemo(
    () => ({
      skinTone: avatars?.woman?.skinTone || '#c28960',
      hairColor: avatars?.woman?.hairColor || '#141418',
      sareeColor: avatars?.woman?.dressColor || '#8e1424',
      blouseColor: '#7b1120',
      zariColor: avatars?.woman?.dressAccent || '#d9a456',
      jewelryColor: avatars?.woman?.jewelryColor || '#eab83d'
    }),
    [avatars]
  );

  const isNight = atmosphereMode === 'night';
  const halfWb = 1.3;
  const trackX = 0.84;
  const initialPose = useMemo(
    () => evaluateCarArrivalAtTime(Math.max(0, CINEMATIC_TIMELINE_STATE.elapsedSec || 0)),
    [active]
  );

  useFrame((state) => {
    if (!active || !carRootRef.current) return;

    const elapsed = Math.max(0, CINEMATIC_TIMELINE_STATE.elapsedSec || 0);
    const st = evaluateCarArrivalAtTime(elapsed);
    const t = state.clock.getElapsedTime();

    // 1. Update Car Transform, Wheels, Suspension & Hinged Front Doors
    carRootRef.current.position.set(st.x, st.y, st.z);
    carRootRef.current.rotation.set(0, st.yaw, 0);

    if (suspendedBodyRef.current) {
      suspendedBodyRef.current.rotation.x = st.pitchBounce;
      suspendedBodyRef.current.rotation.z = st.rollLean;
      suspendedBodyRef.current.position.y = -Math.abs(st.rollLean) * 0.14;
    }
    if (frontSteerRightRef.current) frontSteerRightRef.current.rotation.y = st.steerAngle;
    if (frontSteerLeftRef.current) frontSteerLeftRef.current.rotation.y = st.steerAngle;
    for (let i = 0; i < 4; i++) {
      if (wheelSpinRefs.current[i]) wheelSpinRefs.current[i].rotation.x = st.wheelSpin;
    }

    const wheelRotZ = -st.steerAngle * 2.4;
    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = wheelRotZ;
    }

    // Physical A-pillar door hinges
    if (driverDoorRef.current) driverDoorRef.current.rotation.y = st.driverDoorAngle;
    if (passengerDoorRef.current) passengerDoorRef.current.rotation.y = -st.passengerDoorAngle;

    // Brighten brake tails gently while decelerating / parked with engine on
    const brakingGlow = st.driving && st.speedNorm < 0.7 ? 1.8 : st.showInsideCouple ? 1.2 : 0.7;
    if (brakeLightLeftMatRef.current) brakeLightLeftMatRef.current.emissiveIntensity = brakingGlow;
    if (brakeLightRightMatRef.current) brakeLightRightMatRef.current.emissiveIntensity = brakingGlow;

    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = st.showInsideCouple
        ? isNight
          ? 2.0
          : 0.95
        : st.driverDoorAngle > 0.1 || st.passengerDoorAngle > 0.1
          ? 1.5
          : 0.15;
    }

    // Toggle full sequence characters off cleanly once final house entrance finale completes
    const showChars = st.showSequenceCharacters;
    if (maleRootRef.current) maleRootRef.current.visible = showChars;
    if (femaleRootRef.current) femaleRootRef.current.visible = showChars;
    if (!showChars) return;

    // Force car matrix update so steering wheel worldToLocal IK reads exact current-frame rim positions
    carRootRef.current.updateWorldMatrix(true, true);

    // =======================================================================
    // 2. ARTICULATE MALE CHARACTER (Seats cleanly -> Steering IK -> Door IK -> Walk)
    // =======================================================================
    const m = st.male;
    if (maleRootRef.current) {
      const mStrideBounce =
        m.strideAmp > 0.02 ? Math.abs(Math.sin(m.stridePhase)) * 0.022 * m.strideAmp : 0;
      maleRootRef.current.position.set(m.worldPos[0], m.worldPos[1] + mStrideBounce, m.worldPos[2]);
      maleRootRef.current.rotation.set(0, m.yaw, 0);
      maleRootRef.current.updateMatrixWorld(true);

      const mHipY = THREE.MathUtils.lerp(0.88, 0.69, m.sitFactor);
      if (malePelvisRef.current) {
        malePelvisRef.current.position.set(0, mHipY, 0);
      }
      if (maleLegsRef.current) {
        maleLegsRef.current.position.set(0, mHipY, 0);
      }

      // Seated-to-standing leg angles (thigh slopes subtly down onto seat cushion; feet rest on floor/pedals)
      const strideSin = Math.sin(m.stridePhase);
      const strideCos = Math.cos(m.stridePhase);
      const mWalkThighL = -strideSin * 0.38 * m.strideAmp;
      const mWalkThighR = strideSin * 0.38 * m.strideAmp;
      const mWalkKneeL = Math.max(0, strideCos) * 0.38 * m.strideAmp;
      const mWalkKneeR = Math.max(0, -strideCos) * 0.38 * m.strideAmp;

      const sitThighAngle = -Math.PI * 0.455; // Slight downward slope (-81.9 deg) so knees never lift up
      const sitKneeAngle = Math.PI * 0.175;   // Natural shin bend (-50.4 deg) resting shoes on footwell/pedals
      const sitFootComp = Math.PI * 0.22;

      const lThighRot = THREE.MathUtils.lerp(mWalkThighL, sitThighAngle, m.sitFactor);
      const rThighRot = THREE.MathUtils.lerp(mWalkThighR, sitThighAngle, m.sitFactor);
      const lKneeRot = THREE.MathUtils.lerp(mWalkKneeL, sitKneeAngle, m.sitFactor);
      const rKneeRot = THREE.MathUtils.lerp(mWalkKneeR, sitKneeAngle, m.sitFactor);
      const lFootRot = THREE.MathUtils.lerp(strideSin * 0.14 * m.strideAmp, sitFootComp, m.sitFactor);
      const rFootRot = THREE.MathUtils.lerp(-strideSin * 0.14 * m.strideAmp, sitFootComp, m.sitFactor);

      if (maleLeftThighRef.current) maleLeftThighRef.current.rotation.x = lThighRot;
      if (maleRightThighRef.current) maleRightThighRef.current.rotation.x = rThighRot;
      if (maleLeftShinRef.current) maleLeftShinRef.current.rotation.x = lKneeRot;
      if (maleRightShinRef.current) maleRightShinRef.current.rotation.x = rKneeRot;
      if (maleLeftFootRef.current) maleLeftFootRef.current.rotation.x = lFootRot;
      if (maleRightFootRef.current) maleRightFootRef.current.rotation.x = rFootRot;

      // Torso alignment & natural breathing
      const breath = Math.sin(t * 1.9) * 0.012;
      const torsoPitch = m.torsoPitch + breath;
      if (maleTorsoRef.current) {
        maleTorsoRef.current.position.set(0, mHipY, 0);
        maleTorsoRef.current.rotation.set(torsoPitch, 0, 0);
      }
      if (maleHeadRef.current) {
        maleHeadRef.current.rotation.set(m.headPitch - torsoPitch * 0.45, m.headYaw, 0);
      }

      // Compute exact shoulder anchors in maleRootRef local space (tucked flush into shirt shoulders)
      const shOffsetY = 0.47;
      const shOffsetZ = 0.005;
      const cp = Math.cos(torsoPitch);
      const sp = Math.sin(torsoPitch);
      const shLocalY = mHipY + shOffsetY * cp - shOffsetZ * sp;
      const shLocalZ = shOffsetY * sp + shOffsetZ * cp;
      const shLeftLocal = [0.175, shLocalY, shLocalZ];
      const shRightLocal = [-0.175, shLocalY, shLocalZ];

      const isGripping = m.handMode === 'wheel' || m.handMode === 'ik-door';
      if (maleLeftHandOpenRef.current) maleLeftHandOpenRef.current.visible = m.handMode !== 'wheel';
      if (maleLeftHandGripRef.current) maleLeftHandGripRef.current.visible = m.handMode === 'wheel';
      if (maleRightHandOpenRef.current) maleRightHandOpenRef.current.visible = !isGripping;
      if (maleRightHandGripRef.current) maleRightHandGripRef.current.visible = isGripping;

      let leftTargetLocal;
      let rightTargetLocal;
      let leftPoleLocal;
      let rightPoleLocal;

      if (m.handMode === 'wheel' && gripLeftRef.current && gripRightRef.current) {
        gripLeftRef.current.getWorldPosition(_tmpWheelL);
        maleRootRef.current.worldToLocal(_tmpWheelL);
        leftTargetLocal = [_tmpWheelL.x, _tmpWheelL.y, _tmpWheelL.z];

        gripRightRef.current.getWorldPosition(_tmpWheelR);
        maleRootRef.current.worldToLocal(_tmpWheelR);
        rightTargetLocal = [_tmpWheelR.x, _tmpWheelR.y, _tmpWheelR.z];

        leftPoleLocal = [0.28, mHipY + 0.14, 0.08];
        rightPoleLocal = [-0.28, mHipY + 0.14, 0.08];
      } else {
        // Left arm relaxed natural walking counter-swing or resting side
        const armSwingL = strideSin * 0.24 * m.strideAmp;
        leftTargetLocal = [0.22, mHipY - 0.04 + Math.abs(armSwingL) * 0.04, 0.06 + armSwingL];
        leftPoleLocal = [0.28, mHipY + 0.2, -0.18];

        if (m.handMode === 'ik-door' && m.rightHandTarget) {
          _tmpTarget.set(m.rightHandTarget[0], m.rightHandTarget[1], m.rightHandTarget[2]);
          maleRootRef.current.worldToLocal(_tmpTarget);
          rightTargetLocal = [_tmpTarget.x, _tmpTarget.y, _tmpTarget.z];
          rightPoleLocal = [-0.28, mHipY + 0.18, -0.16];
        } else {
          const armSwingR = -strideSin * 0.24 * m.strideAmp;
          rightTargetLocal = [-0.22, mHipY - 0.04 + Math.abs(armSwingR) * 0.04, 0.06 + armSwingR];
          rightPoleLocal = [-0.28, mHipY + 0.2, -0.18];
        }
      }

      applyArmIK({
        upperRef: maleLeftUpperRef.current,
        forearmRef: maleLeftForearmRef.current,
        handRef: maleLeftHandRef.current,
        shoulderLocal: shLeftLocal,
        targetLocal: leftTargetLocal,
        poleHintLocal: leftPoleLocal,
        L1: 0.295,
        L2: 0.295,
        handSide: 1,
        gripMode: m.handMode === 'wheel' ? 'wheel' : 'relaxed'
      });

      applyArmIK({
        upperRef: maleRightUpperRef.current,
        forearmRef: maleRightForearmRef.current,
        handRef: maleRightHandRef.current,
        shoulderLocal: shRightLocal,
        targetLocal: rightTargetLocal,
        poleHintLocal: rightPoleLocal,
        L1: 0.295,
        L2: 0.295,
        handSide: -1,
        gripMode: m.handMode
      });
    }

    // =======================================================================
    // 3. ARTICULATE FEMALE CHARACTER (Seats gracefully -> Steps out -> Synchronized walk)
    // =======================================================================
    const f = st.female;
    if (femaleRootRef.current) {
      const fStrideBounce =
        f.strideAmp > 0.02 ? Math.abs(Math.sin(f.stridePhase)) * 0.02 * f.strideAmp : 0;
      femaleRootRef.current.position.set(f.worldPos[0], f.worldPos[1] + fStrideBounce, f.worldPos[2]);
      femaleRootRef.current.rotation.set(0, f.yaw, 0);
      femaleRootRef.current.updateMatrixWorld(true);

      const fHipY = THREE.MathUtils.lerp(0.85, 0.665, f.sitFactor);
      if (femalePelvisRef.current) {
        femalePelvisRef.current.position.set(0, fHipY, 0);
      }
      if (femaleLegsRef.current) {
        femaleLegsRef.current.position.set(0, fHipY, 0);
      }

      const fStrideSin = Math.sin(f.stridePhase);
      const fStrideCos = Math.cos(f.stridePhase);
      const fWalkThighL = -fStrideSin * 0.34 * f.strideAmp;
      const fWalkThighR = fStrideSin * 0.34 * f.strideAmp;
      const fWalkKneeL = Math.max(0, fStrideCos) * 0.34 * f.strideAmp;
      const fWalkKneeR = Math.max(0, -fStrideCos) * 0.34 * f.strideAmp;

      const sitThighF = -Math.PI * 0.455;
      const sitKneeF = Math.PI * 0.18;
      const sitFootF = Math.PI * 0.22;

      const flThighRot = THREE.MathUtils.lerp(fWalkThighL, sitThighF, f.sitFactor);
      const frThighRot = THREE.MathUtils.lerp(fWalkThighR, sitThighF, f.sitFactor);
      const flKneeRot = THREE.MathUtils.lerp(fWalkKneeL, sitKneeF, f.sitFactor);
      const frKneeRot = THREE.MathUtils.lerp(fWalkKneeR, sitKneeF, f.sitFactor);
      const flFootRot = THREE.MathUtils.lerp(fStrideSin * 0.12 * f.strideAmp, sitFootF, f.sitFactor);
      const frFootRot = THREE.MathUtils.lerp(-fStrideSin * 0.12 * f.strideAmp, sitFootF, f.sitFactor);

      if (femaleLeftThighRef.current) femaleLeftThighRef.current.rotation.x = flThighRot;
      if (femaleRightThighRef.current) femaleRightThighRef.current.rotation.x = frThighRot;
      if (femaleLeftShinRef.current) femaleLeftShinRef.current.rotation.x = flKneeRot;
      if (femaleRightShinRef.current) femaleRightShinRef.current.rotation.x = frKneeRot;
      if (femaleLeftFootRef.current) femaleLeftFootRef.current.rotation.x = flFootRot;
      if (femaleRightFootRef.current) femaleRightFootRef.current.rotation.x = frFootRot;

      if (femaleSkirtPanelRef.current) {
        femaleSkirtPanelRef.current.visible = f.sitFactor < 0.25;
        femaleSkirtPanelRef.current.rotation.x = fStrideSin * 0.12 * f.strideAmp;
      }

      const breathF = Math.sin(t * 2.0 + 0.7) * 0.01;
      const fTorsoPitch = f.torsoPitch + breathF;
      if (femaleTorsoRef.current) {
        femaleTorsoRef.current.position.set(0, fHipY, 0);
        femaleTorsoRef.current.rotation.set(fTorsoPitch, 0, 0);
      }
      if (femaleHeadRef.current) {
        femaleHeadRef.current.rotation.set(f.headPitch - fTorsoPitch * 0.4, f.headYaw, 0);
      }

      const fcp = Math.cos(fTorsoPitch);
      const fsp = Math.sin(fTorsoPitch);
      const fShY = fHipY + 0.435 * fcp - 0.005 * fsp;
      const fShZ = 0.435 * fsp + 0.005 * fcp;
      const fShL = [0.142, fShY, fShZ];
      const fShR = [-0.142, fShY, fShZ];

      let fTgtL;
      let fTgtR;
      if (f.handMode === 'lap' || f.sitFactor > 0.35) {
        // Hands resting gently & naturally on lap saree folds
        const lapU = THREE.MathUtils.clamp(f.sitFactor, 0, 1);
        fTgtL = [0.095, fHipY + 0.055 * lapU, 0.24 * lapU + 0.04];
        fTgtR = [-0.095, fHipY + 0.055 * lapU, 0.24 * lapU + 0.04];
      } else {
        const fArmSwingL = fStrideSin * 0.2 * f.strideAmp;
        const fArmSwingR = -fStrideSin * 0.2 * f.strideAmp;
        fTgtL = [0.18, fHipY - 0.02 + Math.abs(fArmSwingL) * 0.04, 0.05 + fArmSwingL];
        fTgtR = [-0.18, fHipY - 0.02 + Math.abs(fArmSwingR) * 0.04, 0.05 + fArmSwingR];
      }

      applyArmIK({
        upperRef: femaleLeftUpperRef.current,
        forearmRef: femaleLeftForearmRef.current,
        handRef: femaleLeftHandRef.current,
        shoulderLocal: fShL,
        targetLocal: fTgtL,
        poleHintLocal: [0.22, fHipY + 0.16, -0.14],
        L1: 0.255,
        L2: 0.255,
        handSide: 1,
        gripMode: f.handMode
      });
      applyArmIK({
        upperRef: femaleRightUpperRef.current,
        forearmRef: femaleRightForearmRef.current,
        handRef: femaleRightHandRef.current,
        shoulderLocal: fShR,
        targetLocal: fTgtR,
        poleHintLocal: [-0.22, fHipY + 0.16, -0.14],
        L1: 0.255,
        L2: 0.255,
        handSide: -1,
        gripMode: f.handMode
      });
    }
  });

  if (!active) return null;

  return (
    <group>
      {/* ================================================================= */}
      {/* 1. HINGED ARRIVING SUV WITH OPEN CABIN SHELL & INTERIOR DETAILS */}
      {/* ================================================================= */}
      <group
        ref={carRootRef}
        position={[initialPose.x, initialPose.y, initialPose.z]}
        rotation={[0, initialPose.yaw, 0]}
      >
        {/* Four Independent Unsprung Alloy Wheels */}
        <group ref={frontSteerRightRef} position={[-trackX, 0.34, halfWb]}>
          <group ref={(el) => { wheelSpinRefs.current[0] = el; }}>
            <AlloyWheel position={[0, 0, 0]} />
          </group>
        </group>
        <group ref={frontSteerLeftRef} position={[trackX, 0.34, halfWb]}>
          <group ref={(el) => { wheelSpinRefs.current[1] = el; }}>
            <AlloyWheel position={[0, 0, 0]} />
          </group>
        </group>
        <group position={[-trackX, 0.34, -halfWb]}>
          <group ref={(el) => { wheelSpinRefs.current[2] = el; }}>
            <AlloyWheel position={[0, 0, 0]} />
          </group>
        </group>
        <group position={[trackX, 0.34, -halfWb]}>
          <group ref={(el) => { wheelSpinRefs.current[3] = el; }}>
            <AlloyWheel position={[0, 0, 0]} />
          </group>
        </group>

        {/* Suspended Body, Split Cabin Shell & Hinged Doors */}
        <group ref={suspendedBodyRef}>
          <MahindraXUV300 transparentCabin={true} hideWheels={true} openCabinShell={true} />

          {/* Two True A-Pillar-Hinged Opening Front Doors */}
          <HingedFrontDoor side={-1} doorRef={driverDoorRef} />
          <HingedFrontDoor side={1} doorRef={passengerDoorRef} />

          {/* Subtle Illuminated Brake Glow Overlays at Tail Lamps */}
          {[-0.68, 0.68].map((bx, idx) => (
            <mesh key={idx} position={[bx, 0.8, -1.965]}>
              <boxGeometry args={[0.34, 0.14, 0.015]} />
              <meshStandardMaterial
                ref={idx === 0 ? brakeLightLeftMatRef : brakeLightRightMatRef}
                color="#dc2626"
                emissive="#ef4444"
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}

          {/* Headlight Road Beam & Warm Cabin Dome Fill Light */}
          {isNight && enableExtraLights && (
            <pointLight
              position={[0, 0.72, 3.6]}
              color="#fffbeb"
              intensity={2.2}
              distance={8.5}
              decay={2}
            />
          )}
          {enableExtraLights && (
            <pointLight
              ref={interiorLightRef}
              position={[0, 1.43, 0.2]}
              color="#fde68a"
              intensity={isNight ? 2.0 : 0.95}
              distance={3.2}
              decay={2}
            />
          )}

          {/* Contoured A/B/C/D Pillars, Tumblehome Rear Side Glass & Quarter Glass */}
          {[-1, 1].map((side) => (
            <group key={`greenhouse_${side}`}>
              {/* Front Sloped A-Pillar connecting cowl to roof header */}
              <mesh
                position={[side * 0.748, 1.255, 0.75]}
                rotation={[-0.588, 0, side * 0.055]}
                castShadow
              >
                <boxGeometry args={[0.055, 0.695, 0.058]} />
                <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
              </mesh>
              {/* Tumblehome Rear Greenhouse Frame + Contoured Rear Door Glass & Quarter Glass */}
              <group position={[side * 0.83, 0.94, 0]} rotation={[0, 0, side * 0.165]}>
                {/* B-Pillar Post (Z = -0.32) */}
                <mesh position={[0, 0.295, -0.32]} castShadow>
                  <boxGeometry args={[0.044, 0.59, 0.088]} />
                  <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
                </mesh>
                {/* C-Pillar Post (Z = -1.10) */}
                <mesh position={[0, 0.295, -1.1]} castShadow>
                  <boxGeometry args={[0.044, 0.59, 0.14]} />
                  <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
                </mesh>
                {/* Sloped D-Pillar Post (Z = -1.64 -> -1.41) */}
                <mesh position={[0, 0.295, -1.525]} rotation={[0.372, 0, 0]} castShadow>
                  <boxGeometry args={[0.046, 0.635, 0.088]} />
                  <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
                </mesh>
                {/* Top Roof-Rail Surround & Rear Quarter Beltline Molding */}
                <mesh position={[0, 0.575, -0.87]}>
                  <boxGeometry args={[0.042, 0.046, 1.13]} />
                  <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.3} />
                </mesh>
                <mesh position={[0, 0.012, -1.24]}>
                  <boxGeometry args={[0.046, 0.028, 0.84]} />
                  <meshStandardMaterial color="#111827" roughness={0.35} />
                </mesh>
                {/* Rear Door Clear Automotive Window Pane */}
                <mesh geometry={REAR_DOOR_GLASS_GEOM} renderOrder={4}>
                  <meshPhysicalMaterial
                    color="#dbeafe"
                    metalness={0.14}
                    roughness={0.05}
                    clearcoat={1}
                    clearcoatRoughness={0.04}
                    reflectivity={0.9}
                    transparent
                    opacity={0.24}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Rear Quarter Triangular Window Pane */}
                <mesh geometry={REAR_QUARTER_GLASS_GEOM} renderOrder={4}>
                  <meshPhysicalMaterial
                    color="#cbd5e1"
                    metalness={0.16}
                    roughness={0.05}
                    clearcoat={1}
                    clearcoatRoughness={0.04}
                    reflectivity={0.9}
                    transparent
                    opacity={0.26}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            </group>
          ))}

          {/* Interior Dashboard, Glowing Instrument Cluster, Center Armrest, Gear Shift & Pedals */}
          <mesh position={[0, 0.94, 0.56]}>
            <boxGeometry args={[1.44, 0.14, 0.34]} />
            <meshStandardMaterial color="#1f2937" roughness={0.75} />
          </mesh>
          <mesh position={[-0.36, 1.03, 0.48]}>
            <boxGeometry args={[0.28, 0.09, 0.14]} />
            <meshStandardMaterial color="#111827" roughness={0.5} />
          </mesh>
          <mesh position={[-0.36, 1.03, 0.405]}>
            <planeGeometry args={[0.23, 0.065]} />
            <meshStandardMaterial color="#0c4a6e" emissive="#38bdf8" emissiveIntensity={0.95} />
          </mesh>
          <mesh position={[0, 1.03, 0.42]}>
            <boxGeometry args={[0.21, 0.11, 0.03]} />
            <meshStandardMaterial color="#111827" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.03, 0.402]}>
            <planeGeometry args={[0.18, 0.085]} />
            <meshStandardMaterial color="#1e293b" emissive="#f59e0b" emissiveIntensity={0.45} />
          </mesh>
          {/* Center Console Tunnel + Gear Stick */}
          <mesh position={[0, 0.55, 0.08]}>
            <boxGeometry args={[0.22, 0.42, 0.92]} />
            <meshStandardMaterial color="#18181b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.84, 0.25]} rotation={[0.18, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.016, 0.16, 8]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.92, 0.26]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshStandardMaterial color="#111827" roughness={0.3} />
          </mesh>
          {/* Footwell Driver Pedals */}
          {[-0.43, -0.32].map((px, idx) => (
            <mesh key={`pedal_${idx}`} position={[px, 0.41, 0.72]} rotation={[-0.45, 0, 0]}>
              <boxGeometry args={[0.065, 0.08, 0.018]} />
              <meshStandardMaterial color="#27272a" roughness={0.6} />
            </mesh>
          ))}
          {/* Interior Rear-View Mirror */}
          <mesh position={[0, 1.44, 0.52]}>
            <boxGeometry args={[0.18, 0.048, 0.03]} />
            <meshStandardMaterial color="#18181b" roughness={0.35} />
          </mesh>
          {/* Rear Bench & Parcel Shelf */}
          <mesh position={[0, 0.94, -1.04]}>
            <boxGeometry args={[1.42, 0.06, 0.72]} />
            <meshStandardMaterial color="#1f2937" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.07, -0.78]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[1.38, 0.24, 0.085]} />
            <meshStandardMaterial color="#27272a" roughness={0.78} />
          </mesh>

          {/* Steering Column & Rotating Steering Wheel (Right Side RHD X = -0.36) */}
          <mesh position={[-0.36, 1.0, 0.39]} rotation={[1.15, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.19, 10]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
          <group ref={steeringWheelRef} position={[-0.36, 1.03, 0.31]} rotation={[-0.4, 0, 0]}>
            <SteeringWheelAssembly gripLeftRef={gripLeftRef} gripRightRef={gripRightRef} />
          </group>

          {/* Front Leatherette Seats (ergonomic cushion height so thighs & knees slope comfortably down) */}
          {[-0.36, 0.36].map((sx, idx) => (
            <group key={`seat_${idx}`} position={[sx, 0.56, -0.02]}>
              <mesh position={[0, -0.1, 0.04]}>
                <boxGeometry args={[0.32, 0.14, 0.34]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.04, 0.09]}>
                <boxGeometry args={[0.45, 0.1, 0.44]} />
                <meshStandardMaterial color="#27272a" roughness={0.72} />
              </mesh>
              <mesh position={[0, 0.37, -0.13]} rotation={[-0.14, 0, 0]}>
                <boxGeometry args={[0.42, 0.52, 0.095]} />
                <meshStandardMaterial color="#27272a" roughness={0.72} />
              </mesh>
              <mesh position={[0, 0.67, -0.17]} rotation={[-0.08, 0, 0]}>
                <boxGeometry args={[0.21, 0.15, 0.085]} />
                <meshStandardMaterial color="#1f2937" roughness={0.7} />
              </mesh>
            </group>
          ))}

          {/* Contoured Sloped Front Windshield + Ceramic Frit + Wipers + Roof Header Seal */}
          <group>
            <mesh position={[0, 1.535, 0.57]}>
              <boxGeometry args={[1.48, 0.05, 0.065]} />
              <meshStandardMaterial color="#111827" roughness={0.35} />
            </mesh>
            {[-0.695, 0.695].map((fx, fi) => (
              <mesh key={`ws_frit_${fi}`} position={[fx, 1.255, 0.75]} rotation={[-0.588, 0, 0]}>
                <boxGeometry args={[0.04, 0.68, 0.02]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              </mesh>
            ))}
            {/* Twin Lower Windshield Wipers */}
            {[-0.3, 0.25].map((wx, wi) => (
              <mesh
                key={`wiper_${wi}`}
                position={[wx, 0.995, 0.92]}
                rotation={[-0.588, 0, -0.18]}
              >
                <boxGeometry args={[0.46, 0.018, 0.02]} />
                <meshStandardMaterial color="#09090b" roughness={0.6} />
              </mesh>
            ))}
            <mesh position={[0, 1.255, 0.75]} rotation={[-0.588, 0, 0]} renderOrder={4}>
              <boxGeometry args={[1.42, 0.685, 0.016]} />
              <meshPhysicalMaterial
                color="#dbeafe"
                metalness={0.14}
                roughness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.04}
                reflectivity={0.9}
                transparent
                opacity={0.2}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* Sloped Rear Backglass + Tailgate Frame + High-Mount Stop Lamp + Wiper */}
          <group>
            <mesh position={[0, 1.535, -1.4]}>
              <boxGeometry args={[1.46, 0.05, 0.07]} />
              <meshStandardMaterial color="#111827" roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.505, -1.43]}>
              <boxGeometry args={[0.28, 0.022, 0.025]} />
              <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[0, 0.96, -1.67]}>
              <boxGeometry args={[1.56, 0.045, 0.06]} />
              <meshStandardMaterial color="#111827" roughness={0.45} />
            </mesh>
            <mesh position={[0.04, 1.03, -1.64]} rotation={[0.425, 0, 0.12]}>
              <boxGeometry args={[0.32, 0.018, 0.02]} />
              <meshStandardMaterial color="#09090b" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.248, -1.53]} rotation={[0.425, 0, 0]} renderOrder={4}>
              <boxGeometry args={[1.36, 0.635, 0.016]} />
              <meshPhysicalMaterial
                color="#cbd5e1"
                metalness={0.18}
                roughness={0.06}
                clearcoat={1}
                clearcoatRoughness={0.04}
                reflectivity={0.9}
                transparent
                opacity={0.26}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 2. ARTICULATED MALE CHARACTER (Exact Continuity + 2-Bone Arm IK)   */}
      {/* ================================================================= */}
      <group
        ref={maleRootRef}
        position={initialPose.male.worldPos}
        rotation={[0, initialPose.male.yaw, 0]}
      >
        {/* Pelvis & Traditional Dhoti Waist Fold */}
        <group ref={malePelvisRef} position={[0, 0.67, 0]}>
          <mesh position={[0, -0.02, 0]} scale={[1.12, 1, 0.84]} castShadow>
            <cylinderGeometry args={[0.16, 0.168, 0.24, 18]} />
            <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
          </mesh>
          <mesh position={[0.01, -0.06, 0.135]}>
            <boxGeometry args={[0.05, 0.22, 0.016]} />
            <meshStandardMaterial color="#e6e4dc" roughness={0.75} />
          </mesh>
        </group>

        {/* Left & Right Articulated Legs tracking mHipY dynamically (Hip -> Thigh -> Knee/Shin -> Shoe) */}
        <group ref={maleLegsRef} position={[0, 0.69, 0]}>
          {[
            { side: 1, thighRef: maleLeftThighRef, shinRef: maleLeftShinRef, footRef: maleLeftFootRef },
            { side: -1, thighRef: maleRightThighRef, shinRef: maleRightShinRef, footRef: maleRightFootRef }
          ].map(({ side, thighRef, shinRef, footRef }, li) => (
            <group key={`m_leg_${li}`} position={[side * 0.088, 0, 0]}>
            <group ref={thighRef}>
              {/* Hip Socket & Upper Dhoti Thigh */}
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.075, 10, 10]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.2, 0]} castShadow>
                <cylinderGeometry args={[0.076, 0.068, 0.4, 14]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
              </mesh>
              {/* Knee Joint & Lower Shin + Gold Kasavu Hem + Formal Black Shoe */}
              <group ref={shinRef} position={[0, -0.4, 0]}>
                <mesh position={[0, 0, 0]}>
                  <sphereGeometry args={[0.066, 10, 10]} />
                  <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                </mesh>
                <mesh position={[0, -0.205, 0]} castShadow>
                  <cylinderGeometry args={[0.068, 0.064, 0.41, 14]} />
                  <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                </mesh>
                <mesh position={[0, -0.37, 0]}>
                  <cylinderGeometry args={[0.065, 0.064, 0.032, 14]} />
                  <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
                </mesh>
                {/* Ankle & Black Formal Shoe (sole at -0.48 from knee -> 0.0 ground when standing) */}
                <group ref={footRef} position={[0, -0.415, 0]}>
                  <mesh position={[0, -0.025, 0.02]} castShadow>
                    <boxGeometry args={[0.09, 0.05, 0.185]} />
                    <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
                  </mesh>
                  <mesh position={[0, -0.056, 0.02]} castShadow>
                    <boxGeometry args={[0.094, 0.015, 0.195]} />
                    <meshStandardMaterial color="#050507" roughness={0.55} />
                  </mesh>
                </group>
              </group>
            </group>
            </group>
          ))}
        </group>

        {/* Seated-or-Standing Upper Torso (White Full-Sleeve Shirt, Collar, Silver Chain & Head) */}
        <group ref={maleTorsoRef} position={[0, 0.67, 0]}>
          <mesh position={[0, 0.25, 0]} scale={[1.1, 1, 0.65]} castShadow>
            <cylinderGeometry args={[0.175, 0.155, 0.48, 18]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
          </mesh>
          {/* Chest Pocket & Button Placket */}
          <mesh position={[-0.08, 0.35, 0.11]}>
            <boxGeometry args={[0.068, 0.075, 0.01]} />
            <meshStandardMaterial color="#eceff2" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.24, 0.11]}>
            <boxGeometry args={[0.024, 0.4, 0.01]} />
            <meshStandardMaterial color="#eef0f3" roughness={0.45} />
          </mesh>
          {/* Open Spread Collar & Flush Silver Pendant Chain */}
          <mesh position={[0, 0.492, 0.032]} scale={[0.72, 1.0, 0.68]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.495, -0.002]}>
            <cylinderGeometry args={[0.068, 0.08, 0.042, 14]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.482, 0.032]} rotation={[1.05, 0, 0]}>
            <torusGeometry args={[0.038, 0.0038, 8, 18]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.448, 0.068]}>
            <boxGeometry args={[0.012, 0.016, 0.005]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.95} roughness={0.15} />
          </mesh>

          {/* Shoulder Capsule Caps matching Flush Sleeve Radius */}
          {[0.175, -0.175].map((sx, idx) => (
            <mesh key={`m_sh_${idx}`} position={[sx, 0.47, 0.005]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
          ))}

          {/* Neck */}
          <mesh position={[0, 0.56, 0.006]}>
            <cylinderGeometry args={[0.05, 0.058, 0.11, 12]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
          </mesh>

          {/* Male Head, Flush Facial Features, Beard & Neat Hair */}
          <group ref={maleHeadRef} position={[0, 0.675, 0.01]}>
            <mesh scale={[0.94, 1.04, 0.98]} castShadow>
              <sphereGeometry args={[0.098, 20, 20]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.74} />
            </mesh>
            {[-0.094, 0.094].map((ex, i) => (
              <mesh key={i} position={[ex, -0.006, 0]} scale={[0.45, 0.9, 0.65]}>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
              </mesh>
            ))}
            <group scale={[0.95, 0.95, 0.91]} position={[0, 0, -0.005]}>
              <CoupleEyesAndFeatures
                eyebrowColor={manAvatar.hairColor}
                lipColor="#703d34"
                bindi={false}
                noseRing={false}
              />
            </group>
            {manAvatar.hasBeard && (
              <group>
                {/* Sculpted Mustache above upper lip + Connecting Corner Strands down into Beard */}
                {[-1, 1].map((side) => (
                  <group key={`m_stache_conn_${side}`}>
                    {/* Main Mustache Wing */}
                    <mesh
                      position={[side * 0.014, -0.027, 0.091]}
                      rotation={[0, 0, side * -0.18]}
                      scale={[1.55, 0.44, 0.65]}
                    >
                      <sphereGeometry args={[0.011, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                    {/* Descending Mustache-to-Beard Edge Connector framing Mouth Corners */}
                    <mesh
                      position={[side * 0.031, -0.046, 0.08]}
                      rotation={[0.28, side * 0.35, side * 0.18]}
                      scale={[0.52, 1.85, 0.55]}
                    >
                      <sphereGeometry args={[0.011, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                    {/* Continuous Cheek/Jawline Beard Strip from Sideburn into Chin & Mustache Corner */}
                    <mesh
                      position={[side * 0.062, -0.057, 0.038]}
                      rotation={[0.38, side * 0.62, side * 0.25]}
                      scale={[0.52, 0.9, 2.25]}
                    >
                      <sphereGeometry args={[0.018, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                  </group>
                ))}
                {/* Clean Connected Chin Beard & Under-Jaw Contour (keeps nose, cheeks & lips crisp) */}
                <mesh position={[0, -0.078, 0.016]} scale={[0.96, 0.36, 0.92]}>
                  <sphereGeometry args={[0.088, 16, 16]} />
                  <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                </mesh>
                <mesh position={[0, -0.075, 0.05]} scale={[1.04, 0.44, 0.78]}>
                  <sphereGeometry args={[0.048, 14, 14]} />
                  <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                </mesh>
                {[-0.083, 0.083].map((sx, idx) => (
                  <mesh key={`m_sideburn_${idx}`} position={[sx, -0.032, -0.008]}>
                    <boxGeometry args={[0.015, 0.064, 0.028]} />
                    <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                  </mesh>
                ))}
              </group>
            )}
            <mesh position={[0, 0.056, -0.014]} scale={[1.0, 0.86, 1.02]}>
              <sphereGeometry args={[0.102, 16, 16]} />
              <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.09, 0.02]} scale={[1.12, 0.58, 0.88]}>
              <sphereGeometry args={[0.08, 14, 14]} />
              <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
            </mesh>
          </group>
        </group>

        {/* Exact 2-Bone IK Solved Left & Right Arms + Wrists + Fingers */}
        {[
          {
            side: 1,
            upperRef: maleLeftUpperRef,
            forearmRef: maleLeftForearmRef,
            handRef: maleLeftHandRef,
            openRef: maleLeftHandOpenRef,
            gripRef: maleLeftHandGripRef
          },
          {
            side: -1,
            upperRef: maleRightUpperRef,
            forearmRef: maleRightForearmRef,
            handRef: maleRightHandRef,
            openRef: maleRightHandOpenRef,
            gripRef: maleRightHandGripRef
          }
        ].map(({ side, upperRef, forearmRef, handRef, openRef, gripRef }, ai) => (
          <group key={`m_arm_${ai}`}>
            {/* Upper Arm Sleeve aligned along shoulder -> elbow (length 0.295) */}
            <group ref={upperRef}>
              <mesh position={[0, -0.1475, 0]} castShadow>
                <cylinderGeometry args={[0.042, 0.038, 0.295, 12]} />
                <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.295, 0]}>
                <sphereGeometry args={[0.038, 10, 10]} />
                <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
              </mesh>
            </group>
            {/* Forearm Sleeve + Crisp Button Cuff aligned along elbow -> wrist (length 0.295) */}
            <group ref={forearmRef}>
              <mesh position={[0, -0.135, 0]} castShadow>
                <cylinderGeometry args={[0.039, 0.032, 0.27, 12]} />
                <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.272, 0]}>
                <cylinderGeometry args={[0.034, 0.034, 0.042, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
            </group>
            {/* Wrist + Articulated Palm & Wrapped Fingers at Exact IK End Effector */}
            <group ref={handRef}>
              {side === -1 && (
                <group position={[0, 0.01, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.035, 0.0045, 8, 14]} />
                    <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
                  </mesh>
                </group>
              )}
              <group ref={openRef}>
                <ArticulatedHand skinColor={manAvatar.skinTone} gripCurl={0.22} mirrorSide={side} />
              </group>
              <group ref={gripRef} visible={false}>
                <ArticulatedHand skinColor={manAvatar.skinTone} gripCurl={0.85} mirrorSide={side} />
              </group>
            </group>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 3. ARTICULATED FEMALE CHARACTER (Seat-to-Stand + Saree + 2-Bone IK) */}
      {/* ================================================================= */}
      <group
        ref={femaleRootRef}
        position={initialPose.female.worldPos}
        rotation={[0, initialPose.female.yaw, 0]}
        scale={[0.96, 0.99, 0.96]}
      >
        {/* Draped Maroon Silk Waist / Hip Skirt Panel */}
        <group ref={femalePelvisRef} position={[0, 0.65, 0]}>
          <mesh position={[0, -0.02, 0]} castShadow>
            <cylinderGeometry args={[0.135, 0.165, 0.24, 18]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
          </mesh>
        </group>

        {/* Continuous Flowing Standing Saree Drape (smoothly blends out while seated) */}
        <group ref={femaleSkirtPanelRef} position={[0, 0.46, 0]} visible={false}>
          <mesh castShadow>
            <cylinderGeometry args={[0.138, 0.2, 0.78, 22]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
          </mesh>
          {[-0.024, 0, 0.024].map((px, pi) => (
            <mesh key={pi} position={[px, -0.02, 0.14]} rotation={[0.06, 0, 0]}>
              <boxGeometry args={[0.018, 0.74, 0.026]} />
              <meshStandardMaterial color="#730e1c" roughness={0.58} />
            </mesh>
          ))}
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.188, 0.202, 0.075, 22]} />
            <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.55} roughness={0.32} />
          </mesh>
        </group>

        {/* Left & Right Articulated Legs tracking fHipY dynamically (Saree Thighs -> Shins -> Warm Sandals) */}
        <group ref={femaleLegsRef} position={[0, 0.665, 0]}>
          {[
            { side: 1, thighRef: femaleLeftThighRef, shinRef: femaleLeftShinRef, footRef: femaleLeftFootRef },
            { side: -1, thighRef: femaleRightThighRef, shinRef: femaleRightShinRef, footRef: femaleRightFootRef }
          ].map(({ side, thighRef, shinRef, footRef }, li) => (
            <group key={`f_leg_${li}`} position={[side * 0.072, 0, 0]}>
              <group ref={thighRef}>
                <mesh position={[0, -0.19, 0]} castShadow>
                  <cylinderGeometry args={[0.072, 0.064, 0.38, 14]} />
                  <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
                </mesh>
                <group ref={shinRef} position={[0, -0.38, 0]}>
                  <mesh position={[0, -0.195, 0]} castShadow>
                    <cylinderGeometry args={[0.062, 0.056, 0.39, 14]} />
                    <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
                  </mesh>
                  <mesh position={[0, -0.355, 0]}>
                    <cylinderGeometry args={[0.058, 0.057, 0.036, 14]} />
                    <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.55} roughness={0.32} />
                  </mesh>
                  <group ref={footRef} position={[0, -0.4, 0]}>
                    <mesh position={[0, -0.025, 0.022]} castShadow>
                      <boxGeometry args={[0.068, 0.045, 0.17]} />
                      <meshStandardMaterial color="#5c3a21" roughness={0.55} />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          ))}
        </group>

        {/* Upper Torso: Fitted Maroon Blouse, Zari Pallu, Temple Haram & Center-Parted Hair */}
        <group ref={femaleTorsoRef} position={[0, 0.65, 0]}>
          <mesh position={[0, 0.24, 0]} scale={[1.08, 1, 0.78]} castShadow>
            <cylinderGeometry args={[0.125, 0.112, 0.36, 18]} />
            <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
          </mesh>
          {/* Draped Saree Diagonal Pallu & Zari Border */}
          <mesh position={[0.015, 0.27, 0.018]} rotation={[0.04, 0, -0.56]}>
            <boxGeometry args={[0.125, 0.37, 0.155]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.48} />
          </mesh>
          <mesh position={[-0.03, 0.26, 0.022]} rotation={[0.04, 0, -0.56]}>
            <boxGeometry args={[0.024, 0.38, 0.162]} />
            <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
          </mesh>
          <mesh position={[0.09, 0.18, -0.1]} rotation={[-0.08, 0, -0.1]}>
            <boxGeometry args={[0.12, 0.42, 0.035]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
          </mesh>
          {/* Ornate Gold Temple Haram Necklace */}
          <group position={[0, 0.425, 0.05]} rotation={[0.78, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.066, 0.008, 8, 20]} />
              <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
          {/* Blouse Sleeve Shoulder Caps tucked flush */}
          {[0.142, -0.142].map((sx, idx) => (
            <mesh key={`f_sh_${idx}`} position={[sx, 0.435, 0.005]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
          ))}
          {/* Graceful Neck */}
          <mesh position={[0, 0.51, 0]}>
            <cylinderGeometry args={[0.036, 0.042, 0.11, 10]} />
            <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
          </mesh>
          {/* Female Head, Flush Facial Features, Gold Jhumkas, Bindi, Nose Ring & Hair */}
          <group ref={femaleHeadRef} position={[0, 0.625, 0.005]}>
            <mesh scale={[0.96, 1.03, 0.97]} castShadow>
              <sphereGeometry args={[0.095, 20, 20]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.72} />
            </mesh>
            <group scale={[0.91, 0.92, 0.88]} position={[0, 0, -0.006]}>
              <CoupleEyesAndFeatures
                eyebrowColor={womanAvatar.hairColor}
                lipColor="#8e2430"
                bindi={true}
                noseRing={true}
                goldColor={womanAvatar.jewelryColor}
              />
            </group>
            {[-0.094, 0.094].map((ex, i) => (
              <group key={i} position={[ex, -0.012, 0.004]}>
                <mesh>
                  <sphereGeometry args={[0.0085, 8, 8]} />
                  <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                </mesh>
                <mesh position={[0, -0.016, 0]}>
                  <coneGeometry args={[0.013, 0.022, 10]} />
                  <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                </mesh>
              </group>
            ))}
            <mesh position={[-0.04, 0.054, 0.012]} rotation={[0, 0, 0.34]} scale={[0.92, 0.7, 1.0]}>
              <sphereGeometry args={[0.064, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
            </mesh>
            <mesh position={[0.04, 0.054, 0.012]} rotation={[0, 0, -0.34]} scale={[0.92, 0.7, 1.0]}>
              <sphereGeometry args={[0.064, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.038, -0.026]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.14, -0.072]} rotation={[0.14, 0, 0]} scale={[1.2, 1, 0.62]}>
              <cylinderGeometry args={[0.062, 0.082, 0.28, 12]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
            </mesh>
          </group>
        </group>

        {/* Exact 2-Bone IK Female Arms + Gold Bangles + Articulated Hands */}
        {[
          { side: 1, upperRef: femaleLeftUpperRef, forearmRef: femaleLeftForearmRef, handRef: femaleLeftHandRef },
          { side: -1, upperRef: femaleRightUpperRef, forearmRef: femaleRightForearmRef, handRef: femaleRightHandRef }
        ].map(({ side, upperRef, forearmRef, handRef }, ai) => (
          <group key={`f_arm_${ai}`}>
            <group ref={upperRef}>
              <mesh position={[0, -0.065, 0]} castShadow>
                <cylinderGeometry args={[0.036, 0.034, 0.13, 12]} />
                <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.13, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.022, 12]} />
                <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.195, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.027, 0.12, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.255, 0]}>
                <sphereGeometry args={[0.028, 8, 8]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
              </mesh>
            </group>
            <group ref={forearmRef}>
              <mesh position={[0, -0.1275, 0]} castShadow>
                <cylinderGeometry args={[0.027, 0.022, 0.255, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
              </mesh>
            </group>
            <group ref={handRef}>
              <ArticulatedHand
                skinColor={womanAvatar.skinTone}
                gripCurl={0.2}
                mirrorSide={side}
                banglesColor="#8e1424"
                goldColor={womanAvatar.jewelryColor}
              />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
});
