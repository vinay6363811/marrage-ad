import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import HeroXPulse200 from './HeroXPulse200';
import {
  SculptedMaleHead,
  SculptedFemaleHead,
  SculptedHand,
  SculptedBareFoot,
  MaleShirtTorso,
  FemaleSareeUpper
} from './CoupleAvatarParts';
import {
  getCottonShirtTextures,
  getVeshtiDhotiTextures,
  getMaroonSareeTextures
} from '../../utils/avatarTextures';
import { CINEMATIC_TIMELINE_STATE } from '../../data/cinematicShots';
import { BIKE_RIDE_DURATION, evaluateBikeRideAtTime } from '../../data/bikeRidePath';
import { alignLimbSegment, solveTwoBoneIK } from '../../utils/cinematicIK';

const _tmpDir = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, -1, 0);
const _tmpQuat = new THREE.Quaternion();
const _tmpRollQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler();
const _tmpVec = new THREE.Vector3();

function computeRotatedOffset(origin, offset, pitchX, yawY) {
  _tmpEuler.set(pitchX, yawY, 0, 'YXZ');
  _tmpVec.set(offset[0], offset[1], offset[2]).applyEuler(_tmpEuler);
  return [origin[0] + _tmpVec.x, origin[1] + _tmpVec.y, origin[2] + _tmpVec.z];
}

function applyArmIK({
  upperRef,
  forearmRef,
  handRef,
  shoulderLocal,
  targetLocal,
  poleHintLocal,
  L1,
  L2,
  handSide,
  gripMode
}) {
  const { elbowPos, endPos } = solveTwoBoneIK(shoulderLocal, targetLocal, poleHintLocal, L1, L2);
  alignLimbSegment(upperRef, shoulderLocal, elbowPos);
  alignLimbSegment(forearmRef, elbowPos, endPos);

  if (handRef) {
    handRef.position.set(endPos[0], endPos[1], endPos[2]);
    _tmpDir.set(endPos[0] - elbowPos[0], endPos[1] - elbowPos[1], endPos[2] - elbowPos[2]);
    if (_tmpDir.lengthSq() > 1e-5) {
      _tmpDir.normalize();
      _tmpQuat.setFromUnitVectors(_tmpUp, _tmpDir);
      if (gripMode === 'grip') {
        _tmpRollQuat.setFromAxisAngle(_tmpUp, handSide * -0.45);
        _tmpQuat.multiply(_tmpRollQuat);
      } else if (gripMode === 'waist-hold') {
        _tmpRollQuat.setFromAxisAngle(_tmpUp, handSide * 0.42);
        _tmpQuat.multiply(_tmpRollQuat);
      }
      handRef.quaternion.copy(_tmpQuat);
    }
  }
}

function applyLegIK({
  thighRef,
  shinRef,
  footRef,
  hipLocal,
  footTargetLocal,
  kneePoleLocal,
  L1,
  L2,
  footPitch = 0.08,
  bodyYawLocal = 0
}) {
  const { elbowPos: kneePos, endPos: anklePos } = solveTwoBoneIK(
    hipLocal,
    footTargetLocal,
    kneePoleLocal,
    L1,
    L2
  );
  alignLimbSegment(thighRef, hipLocal, kneePos);
  alignLimbSegment(shinRef, kneePos, anklePos);
  if (footRef) {
    footRef.position.set(anklePos[0], anklePos[1], anklePos[2]);
    footRef.rotation.order = 'YXZ';
    footRef.rotation.set(footPitch, bodyYawLocal, 0);
  }
}

export default React.memo(function RidingCoupleBike({
  active = false,
  bikeStartSec = 258,
  avatars = {},
  atmosphereMode = 'night',
  enableExtraLights = true
}) {
  const bikeRootRef = useRef();
  const bikeModelWrapRef = useRef();
  const bikeRigPartsRef = useRef({
    steerGroup: null,
    frontWheelSpinGroup: null,
    rearWheelSpinGroup: null,
    kickstandGroup: null
  });
  const headlightMainRef = useRef();
  const headlightFarRef = useRef();

  // Male Character Refs
  const maleRootRef = useRef();
  const malePelvisRef = useRef();
  const maleBodyRotRef = useRef();
  const maleHipWrapRef = useRef();
  const maleDhotiWrapRef = useRef();
  const maleHeadRef = useRef();
  const maleEyeGroupRef = useRef();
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
  const maleLeftThighRef = useRef();
  const maleLeftShinRef = useRef();
  const maleLeftFootRef = useRef();
  const maleRightThighRef = useRef();
  const maleRightShinRef = useRef();
  const maleRightFootRef = useRef();
  const maleLeftLegClothRef = useRef();
  const maleRightLegClothRef = useRef();
  const maleLeftShinClothRef = useRef();
  const maleRightShinClothRef = useRef();

  // Female Character Refs
  const femaleRootRef = useRef();
  const femalePelvisRef = useRef();
  const femaleBodyRotRef = useRef();
  const femaleHipWrapRef = useRef();
  const femaleSingleSkirtRef = useRef();
  const femaleHeadRef = useRef();
  const femaleEyeGroupRef = useRef();
  const femaleLeftUpperRef = useRef();
  const femaleLeftForearmRef = useRef();
  const femaleLeftHandRef = useRef();
  const femaleLeftHandOpenRef = useRef();
  const femaleLeftHandHoldRef = useRef();
  const femaleRightUpperRef = useRef();
  const femaleRightForearmRef = useRef();
  const femaleRightHandRef = useRef();
  const femaleRightHandOpenRef = useRef();
  const femaleRightHandHoldRef = useRef();
  const femaleLeftThighRef = useRef();
  const femaleLeftShinRef = useRef();
  const femaleLeftFootRef = useRef();
  const femaleRightThighRef = useRef();
  const femaleRightShinRef = useRef();
  const femaleRightFootRef = useRef();
  const femaleLeftLegClothRef = useRef();
  const femaleRightLegClothRef = useRef();
  const femaleLeftShinClothRef = useRef();
  const femaleRightShinClothRef = useRef();

  const manAvatar = useMemo(
    () => ({
      skinTone: avatars?.man?.skinTone || '#ab7654',
      hairColor: avatars?.man?.hairColor || '#141418',
      shirtColor: avatars?.man?.shirtColor || avatars?.man?.suitColor || '#eaecee',
      dhotiColor: avatars?.man?.trouserColor || '#ecebe7',
      zariKasavuColor: avatars?.man?.tieColor || '#c47e2f',
      hasBeard: avatars?.man?.hasBeard !== false
    }),
    [avatars]
  );

  const womanAvatar = useMemo(
    () => ({
      skinTone: avatars?.woman?.skinTone || '#b8825d',
      hairColor: avatars?.woman?.hairColor || '#141418',
      sareeColor: avatars?.woman?.dressColor || '#68131d',
      blouseColor: '#5e111a',
      zariColor: avatars?.woman?.dressAccent || '#c89a48',
      jewelryColor: avatars?.woman?.jewelryColor || '#dab054'
    }),
    [avatars]
  );

  const shirtTex = useMemo(() => getCottonShirtTextures(manAvatar.shirtColor), [manAvatar.shirtColor]);
  const veshtiTex = useMemo(
    () => getVeshtiDhotiTextures(manAvatar.dhotiColor, manAvatar.zariKasavuColor),
    [manAvatar.dhotiColor, manAvatar.zariKasavuColor]
  );
  const sareeTex = useMemo(
    () => getMaroonSareeTextures(womanAvatar.sareeColor, womanAvatar.zariColor),
    [womanAvatar.sareeColor, womanAvatar.zariColor]
  );

  const initialPose = useMemo(() => evaluateBikeRideAtTime(0), []);
  const isNight = atmosphereMode !== 'day';

  // Discover dynamic sub-groups inside HeroXPulse200 once (wheels, steering fork, kickstand)
  useEffect(() => {
    const root = bikeModelWrapRef.current;
    if (!root) return undefined;

    let steerGroup = null;
    let kickstandGroup = null;
    const wheelSpinCandidates = [];

    root.traverse((obj) => {
      if (!obj.isGroup) return;

      // Headstock steering pivot ([0, 1.0, 0.43], rotX = -0.415)
      if (
        !steerGroup &&
        Math.abs(obj.position.x) < 0.025 &&
        Math.abs(obj.position.y - 1.0) < 0.035 &&
        Math.abs(obj.position.z - 0.43) < 0.035 &&
        Math.abs(obj.rotation.x + 0.415) < 0.03
      ) {
        steerGroup = obj;
      }

      // Left side kickstand pivot (+X left side, z <= 0, resting rotZ ~ 0.38)
      if (
        !kickstandGroup &&
        obj.position.x > 0.08 &&
        obj.position.y < 0.48 &&
        Math.abs(obj.rotation.z - 0.38) < 0.04
      ) {
        kickstandGroup = obj;
      }

      // XPulseSpokeWheel inner spin group contains torus + 24 lugs + rim + 16 spoke groups + hub + rotors (>= 40 children)
      if (obj.children.length >= 40 && obj.parent?.isGroup) {
        wheelSpinCandidates.push(obj);
      }
    });

    let rearWheelSpinGroup = null;
    let frontWheelSpinGroup = null;
    for (let i = 0; i < wheelSpinCandidates.length; i += 1) {
      const spinObj = wheelSpinCandidates[i];
      const hubPos = spinObj.parent.position;
      if (hubPos.z < -0.4) {
        rearWheelSpinGroup = spinObj;
      } else {
        frontWheelSpinGroup = spinObj;
      }
    }

    bikeRigPartsRef.current = {
      steerGroup,
      frontWheelSpinGroup,
      rearWheelSpinGroup,
      kickstandGroup
    };

    return undefined;
  }, [active]);

  useFrame((state) => {
    if (!active) return;

    const localSec = THREE.MathUtils.clamp(
      CINEMATIC_TIMELINE_STATE.elapsedSec - bikeStartSec,
      0,
      BIKE_RIDE_DURATION
    );
    const st = evaluateBikeRideAtTime(localSec);
    const clockT = state.clock.getElapsedTime();

    // Natural eye blinks
    const blinkWindowM = (clockT * 0.72) % 3.6;
    const blinkM = blinkWindowM > 3.42 ? 0.14 : 1;
    if (maleEyeGroupRef.current) maleEyeGroupRef.current.scale.y = blinkM;

    const blinkWindowF = (clockT * 0.68 + 1.4) % 3.4;
    const blinkF = blinkWindowF > 3.22 ? 0.14 : 1;
    if (femaleEyeGroupRef.current) femaleEyeGroupRef.current.scale.y = blinkF;

    // 1. Update Hero XPulse 200 Pose, Steering, Spinning Spoke Wheels & Kickstand
    if (bikeRootRef.current) {
      bikeRootRef.current.position.set(st.bikePos[0], st.bikePos[1], st.bikePos[2]);
      bikeRootRef.current.rotation.order = 'YXZ';
      bikeRootRef.current.rotation.set(st.bikePitch, st.bikeYaw, st.bikeRoll);
    }

    const parts = bikeRigPartsRef.current;
    if (parts.steerGroup) {
      parts.steerGroup.rotation.y = st.steerAngle;
    }
    if (parts.frontWheelSpinGroup) {
      parts.frontWheelSpinGroup.rotation.x = st.wheelSpin;
    }
    if (parts.rearWheelSpinGroup) {
      parts.rearWheelSpinGroup.rotation.x = st.wheelSpin;
    }
    if (parts.kickstandGroup) {
      parts.kickstandGroup.rotation.set(
        st.kickstandUp * 1.48,
        0,
        (1 - st.kickstandUp) * 0.38
      );
    }
    if (headlightMainRef.current) {
      headlightMainRef.current.intensity = st.isRiding ? 6.8 : 2.8;
    }
    if (headlightFarRef.current) {
      headlightFarRef.current.intensity = st.isRiding ? 4.4 : 1.1;
    }

    // =========================================================================
    // 2. ARTICULATE MALE RIDER (Walk -> Mount First -> Drive -> Hold -> Dismount)
    // =========================================================================
    const m = st.male;
    if (maleRootRef.current) {
      if (m.attachedToBike) {
        maleRootRef.current.position.set(st.bikePos[0], st.bikePos[1], st.bikePos[2]);
        maleRootRef.current.rotation.order = 'YXZ';
        maleRootRef.current.rotation.set(st.bikePitch, st.bikeYaw, st.bikeRoll);
      } else {
        const strideBounce =
          m.strideAmp > 0.02 ? Math.abs(Math.sin(m.stridePhase)) * 0.022 * m.strideAmp : 0;
        maleRootRef.current.position.set(
          m.worldPos[0],
          m.worldPos[1] + strideBounce,
          m.worldPos[2]
        );
        maleRootRef.current.rotation.order = 'YXZ';
        maleRootRef.current.rotation.set(0, m.yaw, 0);
      }

      const mHipY = THREE.MathUtils.lerp(0.855, 0.845, m.sitFactor);
      const pelvisCenter = m.attachedToBike ? m.bikePelvisLocal : [0, mHipY, 0];
      const torsoPitch = m.attachedToBike ? m.bikeTorsoPitch : m.strideAmp * 0.05;
      const bodyYaw = m.attachedToBike ? m.bodyYawLocal || 0 : 0;

      if (malePelvisRef.current) {
        malePelvisRef.current.position.set(pelvisCenter[0], pelvisCenter[1], pelvisCenter[2]);
      }
      if (maleBodyRotRef.current) {
        maleBodyRotRef.current.rotation.order = 'YXZ';
        maleBodyRotRef.current.rotation.set(torsoPitch, bodyYaw, 0);
      }
      if (maleHipWrapRef.current) {
        maleHipWrapRef.current.visible = m.useLegIK;
        maleHipWrapRef.current.rotation.set(0, bodyYaw, 0);
      }
      if (maleDhotiWrapRef.current) {
        maleDhotiWrapRef.current.visible = !m.useLegIK;
        maleDhotiWrapRef.current.rotation.set(
          0,
          0,
          m.strideAmp > 0.02 ? Math.sin(m.stridePhase) * 0.04 * m.strideAmp : 0
        );
      }
      if (maleHeadRef.current) {
        maleHeadRef.current.rotation.set(m.headPitch, m.headYaw, 0);
      }

      // Legs visibility (veshti thigh/shin garments during bike mount/ride/dismount)
      if (maleLeftLegClothRef.current) maleLeftLegClothRef.current.visible = m.useLegIK;
      if (maleRightLegClothRef.current) maleRightLegClothRef.current.visible = m.useLegIK;
      if (maleLeftShinClothRef.current) maleLeftShinClothRef.current.visible = m.useLegIK;
      if (maleRightShinClothRef.current) maleRightShinClothRef.current.visible = m.useLegIK;

      const strideSin = Math.sin(m.stridePhase);
      const hipL = computeRotatedOffset(pelvisCenter, [0.105, 0, 0], 0, bodyYaw);
      const hipR = computeRotatedOffset(pelvisCenter, [-0.105, 0, 0], 0, bodyYaw);

      let mFootTargetL;
      let mFootTargetR;
      let mKneePoleL;
      let mKneePoleR;
      let mFootPitch = 0.04;

      if (m.useLegIK) {
        mFootTargetL = m.leftFootLocalTarget;
        mFootTargetR = m.rightFootLocalTarget;
        mKneePoleL = computeRotatedOffset(pelvisCenter, [0.24, -0.21, 0.48], 0, bodyYaw);
        mKneePoleR = m.rightKneePole || computeRotatedOffset(pelvisCenter, [-0.24, -0.21, 0.48], 0, bodyYaw);
        mFootPitch = 0.08 * m.sitFactor;
      } else {
        const swingL = strideSin * 0.28 * m.strideAmp;
        const swingR = -strideSin * 0.28 * m.strideAmp;
        const liftL = Math.max(0, Math.cos(m.stridePhase)) * 0.075 * m.strideAmp;
        const liftR = Math.max(0, -Math.cos(m.stridePhase)) * 0.075 * m.strideAmp;
        mFootTargetL = [0.09, 0.056 + liftL, swingL];
        mFootTargetR = [-0.09, 0.056 + liftR, swingR];
        mKneePoleL = [0.11, mHipY * 0.54, 0.36];
        mKneePoleR = [-0.11, mHipY * 0.54, 0.36];
        mFootPitch = 0;
      }

      applyLegIK({
        thighRef: maleLeftThighRef.current,
        shinRef: maleLeftShinRef.current,
        footRef: maleLeftFootRef.current,
        hipLocal: hipL,
        footTargetLocal: mFootTargetL,
        kneePoleLocal: mKneePoleL,
        L1: 0.4,
        L2: 0.415,
        footPitch: mFootPitch,
        bodyYawLocal: bodyYaw
      });
      applyLegIK({
        thighRef: maleRightThighRef.current,
        shinRef: maleRightShinRef.current,
        footRef: maleRightFootRef.current,
        hipLocal: hipR,
        footTargetLocal: mFootTargetR,
        kneePoleLocal: mKneePoleR,
        L1: 0.4,
        L2: 0.415,
        footPitch: mFootPitch,
        bodyYawLocal: bodyYaw
      });

      // Male Arms IK (Handlebar grips during mount/ride vs natural swing during walk)
      const isGripping = m.handMode === 'grip';
      if (maleLeftHandOpenRef.current) maleLeftHandOpenRef.current.visible = !isGripping;
      if (maleLeftHandGripRef.current) maleLeftHandGripRef.current.visible = isGripping;
      if (maleRightHandOpenRef.current) maleRightHandOpenRef.current.visible = !isGripping;
      if (maleRightHandGripRef.current) maleRightHandGripRef.current.visible = isGripping;

      const shL = computeRotatedOffset(pelvisCenter, [0.194, 0.577, 0.004], torsoPitch, bodyYaw);
      const shR = computeRotatedOffset(pelvisCenter, [-0.194, 0.577, 0.004], torsoPitch, bodyYaw);

      let mHandL;
      let mHandR;
      let mPoleL;
      let mPoleR;

      if (m.leftHandLocalTarget && m.rightHandLocalTarget) {
        mHandL = m.leftHandLocalTarget;
        mHandR = m.rightHandLocalTarget;
        mPoleL = computeRotatedOffset(pelvisCenter, [0.34, 0.25, -0.05], 0, bodyYaw);
        mPoleR = computeRotatedOffset(pelvisCenter, [-0.34, 0.25, -0.05], 0, bodyYaw);
      } else {
        const armSwingL = -strideSin * 0.22 * m.strideAmp;
        const armSwingR = strideSin * 0.22 * m.strideAmp;
        mHandL = computeRotatedOffset(
          pelvisCenter,
          [0.215, 0.04 + Math.abs(armSwingL) * 0.04, 0.05 + armSwingL],
          0,
          bodyYaw
        );
        mHandR = computeRotatedOffset(
          pelvisCenter,
          [-0.215, 0.04 + Math.abs(armSwingR) * 0.04, 0.05 + armSwingR],
          0,
          bodyYaw
        );
        mPoleL = computeRotatedOffset(pelvisCenter, [0.28, 0.22, -0.18], 0, bodyYaw);
        mPoleR = computeRotatedOffset(pelvisCenter, [-0.28, 0.22, -0.18], 0, bodyYaw);
      }

      applyArmIK({
        upperRef: maleLeftUpperRef.current,
        forearmRef: maleLeftForearmRef.current,
        handRef: maleLeftHandRef.current,
        shoulderLocal: shL,
        targetLocal: mHandL,
        poleHintLocal: mPoleL,
        L1: 0.295,
        L2: 0.295,
        handSide: 1,
        gripMode: m.handMode
      });
      applyArmIK({
        upperRef: maleRightUpperRef.current,
        forearmRef: maleRightForearmRef.current,
        handRef: maleRightHandRef.current,
        shoulderLocal: shR,
        targetLocal: mHandR,
        poleHintLocal: mPoleR,
        L1: 0.295,
        L2: 0.295,
        handSide: -1,
        gripMode: m.handMode
      });
    }

    // =========================================================================
    // 3. ARTICULATE FEMALE PILLION (Walk -> Mount Second -> Pillion -> Dismount FIRST)
    // =========================================================================
    const f = st.female;
    if (femaleRootRef.current) {
      if (f.attachedToBike) {
        femaleRootRef.current.position.set(st.bikePos[0], st.bikePos[1], st.bikePos[2]);
        femaleRootRef.current.rotation.order = 'YXZ';
        femaleRootRef.current.rotation.set(st.bikePitch, st.bikeYaw, st.bikeRoll);
      } else {
        const fStrideBounce =
          f.strideAmp > 0.02 ? Math.abs(Math.sin(f.stridePhase)) * 0.018 * f.strideAmp : 0;
        femaleRootRef.current.position.set(
          f.worldPos[0],
          f.worldPos[1] + fStrideBounce,
          f.worldPos[2]
        );
        femaleRootRef.current.rotation.order = 'YXZ';
        femaleRootRef.current.rotation.set(0, f.yaw, 0);
      }

      const fHipY = 0.835;
      const fPelvisCenter = f.attachedToBike ? f.bikePelvisLocal : [0, fHipY, 0];
      const fTorsoPitch = f.attachedToBike ? f.bikeTorsoPitch : f.strideAmp * 0.04;
      const fBodyYaw = f.attachedToBike ? f.bodyYawLocal || 0 : 0;

      if (femalePelvisRef.current) {
        femalePelvisRef.current.position.set(fPelvisCenter[0], fPelvisCenter[1], fPelvisCenter[2]);
      }
      if (femaleBodyRotRef.current) {
        femaleBodyRotRef.current.rotation.order = 'YXZ';
        femaleBodyRotRef.current.rotation.set(fTorsoPitch, fBodyYaw, 0);
      }
      if (femaleHipWrapRef.current) {
        femaleHipWrapRef.current.visible = f.useLegIK;
        femaleHipWrapRef.current.rotation.set(0, fBodyYaw, 0);
      }
      if (femaleSingleSkirtRef.current) {
        femaleSingleSkirtRef.current.visible = !f.useLegIK;
        femaleSingleSkirtRef.current.rotation.set(
          f.strideAmp > 0.02 ? Math.cos(f.stridePhase) * 0.03 * f.strideAmp : 0,
          0,
          f.strideAmp > 0.02 ? Math.sin(f.stridePhase) * 0.035 * f.strideAmp : 0
        );
      }
      if (femaleHeadRef.current) {
        femaleHeadRef.current.rotation.set(f.headPitch, f.headYaw, 0);
      }

      if (femaleLeftLegClothRef.current) femaleLeftLegClothRef.current.visible = f.useLegIK;
      if (femaleRightLegClothRef.current) femaleRightLegClothRef.current.visible = f.useLegIK;
      if (femaleLeftShinClothRef.current) femaleLeftShinClothRef.current.visible = f.useLegIK;
      if (femaleRightShinClothRef.current) femaleRightShinClothRef.current.visible = f.useLegIK;

      const fStrideSin = Math.sin(f.stridePhase);
      const fHipL = computeRotatedOffset(fPelvisCenter, [0.088, 0, 0], 0, fBodyYaw);
      const fHipR = computeRotatedOffset(fPelvisCenter, [-0.088, 0, 0], 0, fBodyYaw);

      let fFootTargetL;
      let fFootTargetR;
      let fKneePoleL;
      let fKneePoleR;
      let fFootPitch = 0;

      if (f.useLegIK) {
        fFootTargetL = f.leftFootLocalTarget;
        fFootTargetR = f.rightFootLocalTarget;
        fKneePoleL = f.leftKneePole || computeRotatedOffset(fPelvisCenter, [0.27, -0.175, 0.355], 0, fBodyYaw);
        fKneePoleR = f.rightKneePole || computeRotatedOffset(fPelvisCenter, [-0.27, -0.175, 0.355], 0, fBodyYaw);
        fFootPitch = 0.08 * f.sitFactor;
      } else {
        const fSwingL = fStrideSin * 0.25 * f.strideAmp;
        const fSwingR = -fStrideSin * 0.25 * f.strideAmp;
        const fLiftL = Math.max(0, Math.cos(f.stridePhase)) * 0.065 * f.strideAmp;
        const fLiftR = Math.max(0, -Math.cos(f.stridePhase)) * 0.065 * f.strideAmp;
        fFootTargetL = [0.072, 0.052 + fLiftL, fSwingL];
        fFootTargetR = [-0.072, 0.052 + fLiftR, fSwingR];
        fKneePoleL = [0.085, fHipY * 0.54, 0.34];
        fKneePoleR = [-0.085, fHipY * 0.54, 0.34];
      }

      applyLegIK({
        thighRef: femaleLeftThighRef.current,
        shinRef: femaleLeftShinRef.current,
        footRef: femaleLeftFootRef.current,
        hipLocal: fHipL,
        footTargetLocal: fFootTargetL,
        kneePoleLocal: fKneePoleL,
        L1: 0.38,
        L2: 0.395,
        footPitch: fFootPitch,
        bodyYawLocal: fBodyYaw
      });
      applyLegIK({
        thighRef: femaleRightThighRef.current,
        shinRef: femaleRightShinRef.current,
        footRef: femaleRightFootRef.current,
        hipLocal: fHipR,
        footTargetLocal: fFootTargetR,
        kneePoleLocal: fKneePoleR,
        L1: 0.38,
        L2: 0.395,
        footPitch: fFootPitch,
        bodyYawLocal: fBodyYaw
      });

      const isWaistHold = f.handMode === 'waist-hold';
      if (femaleLeftHandOpenRef.current) femaleLeftHandOpenRef.current.visible = !isWaistHold;
      if (femaleLeftHandHoldRef.current) femaleLeftHandHoldRef.current.visible = isWaistHold;
      if (femaleRightHandOpenRef.current) femaleRightHandOpenRef.current.visible = !isWaistHold;
      if (femaleRightHandHoldRef.current) femaleRightHandHoldRef.current.visible = isWaistHold;

      const fShL = computeRotatedOffset(fPelvisCenter, [0.156, 0.373, 0], fTorsoPitch, fBodyYaw);
      const fShR = computeRotatedOffset(fPelvisCenter, [-0.156, 0.373, 0], fTorsoPitch, fBodyYaw);

      let fHandL;
      let fHandR;
      let fArmPoleL;
      let fArmPoleR;

      if (f.leftHandLocalTarget && f.rightHandLocalTarget) {
        fHandL = f.leftHandLocalTarget;
        fHandR = f.rightHandLocalTarget;
        fArmPoleL = computeRotatedOffset(fPelvisCenter, [0.27, 0.14, 0.08], 0, fBodyYaw);
        fArmPoleR = computeRotatedOffset(fPelvisCenter, [-0.27, 0.14, 0.08], 0, fBodyYaw);
      } else {
        const fArmSwingL = -fStrideSin * 0.2 * f.strideAmp;
        const fArmSwingR = fStrideSin * 0.2 * f.strideAmp;
        fHandL = computeRotatedOffset(
          fPelvisCenter,
          [0.18, -0.02 + Math.abs(fArmSwingL) * 0.04, 0.05 + fArmSwingL],
          0,
          fBodyYaw
        );
        fHandR = computeRotatedOffset(
          fPelvisCenter,
          [-0.18, -0.02 + Math.abs(fArmSwingR) * 0.04, 0.05 + fArmSwingR],
          0,
          fBodyYaw
        );
        fArmPoleL = computeRotatedOffset(fPelvisCenter, [0.22, 0.16, -0.14], 0, fBodyYaw);
        fArmPoleR = computeRotatedOffset(fPelvisCenter, [-0.22, 0.16, -0.14], 0, fBodyYaw);
      }

      applyArmIK({
        upperRef: femaleLeftUpperRef.current,
        forearmRef: femaleLeftForearmRef.current,
        handRef: femaleLeftHandRef.current,
        shoulderLocal: fShL,
        targetLocal: fHandL,
        poleHintLocal: fArmPoleL,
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
        targetLocal: fHandR,
        poleHintLocal: fArmPoleR,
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
      {/* 1. DYNAMIC HERO XPULSE 200 MOTORCYCLE WITH ARTICULATED RIG PARTS   */}
      {/* ================================================================= */}
      <group
        ref={bikeRootRef}
        position={initialPose.bikePos}
        rotation={[initialPose.bikePitch, initialPose.bikeYaw, initialPose.bikeRoll]}
      >
        <group ref={bikeModelWrapRef}>
          <HeroXPulse200 position={[0, 0, 0]} rotation={[0, 0, 0]} />
        </group>

        {/* Warm Headlight Pool & Soft Rider Illumination */}
        {isNight && enableExtraLights && (
          <>
            <pointLight
              ref={headlightMainRef}
              position={[0, 0.72, 2.5]}
              color="#e0f2fe"
              intensity={2.8}
              distance={15}
              decay={1.6}
            />
            <pointLight
              ref={headlightFarRef}
              position={[0, 0.55, 5.5]}
              color="#f0f9ff"
              intensity={1.1}
              distance={18}
              decay={1.7}
            />
            <pointLight
              position={[0, 1.78, 0.35]}
              color="#fff7ed"
              intensity={1.25}
              distance={4.8}
              decay={2}
            />
          </>
        )}
      </group>

      {/* ================================================================= */}
      {/* 2. MALE CHARACTER (Manjunath Gouda — Walk -> Mount -> Drive -> Exit) */}
      {/* ================================================================= */}
      <group
        ref={maleRootRef}
        position={initialPose.male.worldPos}
        rotation={[0, initialPose.male.yaw, 0]}
      >
        <group ref={malePelvisRef} position={[0, 0.855, 0]}>
          {/* Continuous Standing/Walking Veshti Column (hidden while straddling bike) */}
          <group ref={maleDhotiWrapRef} position={[0, -0.345, 0]}>
            <mesh scale={[1.08, 1, 0.82]} castShadow receiveShadow>
              <cylinderGeometry args={[0.165, 0.172, 0.86, 28]} />
              <meshStandardMaterial
                map={veshtiTex.map}
                bumpMap={veshtiTex.bumpMap}
                bumpScale={0.01}
                roughness={0.68}
              />
            </mesh>
          </group>

          {/* Seated / Straddling Veshti Pelvis Wrap (visible when riding/mounting) */}
          <group ref={maleHipWrapRef} visible={false}>
            <mesh position={[0, -0.025, -0.01]} scale={[1.06, 0.92, 0.86]} castShadow>
              <cylinderGeometry args={[0.158, 0.168, 0.22, 20]} />
              <meshStandardMaterial
                map={veshtiTex.map}
                bumpMap={veshtiTex.bumpMap}
                bumpScale={0.009}
                roughness={0.68}
              />
            </mesh>
          </group>

          {/* Upper Body: Curved-Shoulder Full-Sleeve Shirt, Neck & Sculpted Male Head */}
          <group ref={maleBodyRotRef}>
            <group position={[0, 0.125, 0]}>
              <MaleShirtTorso manAvatar={manAvatar} />
            </group>
            <mesh position={[0, 0.735, 0.008]}>
              <cylinderGeometry args={[0.054, 0.062, 0.17, 14]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
            </mesh>
            <group ref={maleHeadRef} position={[0, 0.885, 0]}>
              <SculptedMaleHead manAvatar={manAvatar} eyeGroupRef={maleEyeGroupRef} />
            </group>
          </group>
        </group>

        {/* Male IK Legs (Veshti-Wrapped Thighs & Shins when Riding + Sculpted Bare Feet) */}
        {[
          {
            side: 1,
            thighRef: maleLeftThighRef,
            shinRef: maleLeftShinRef,
            footRef: maleLeftFootRef,
            legClothRef: maleLeftLegClothRef,
            shinClothRef: maleLeftShinClothRef
          },
          {
            side: -1,
            thighRef: maleRightThighRef,
            shinRef: maleRightShinRef,
            footRef: maleRightFootRef,
            legClothRef: maleRightLegClothRef,
            shinClothRef: maleRightShinClothRef
          }
        ].map(({ side, thighRef, shinRef, footRef, legClothRef, shinClothRef }) => (
          <group key={`m_leg_${side}`}>
            <group ref={thighRef}>
              <group ref={legClothRef} visible={false}>
                <mesh position={[0, -0.2, 0]} castShadow>
                  <cylinderGeometry args={[0.088, 0.072, 0.4, 14]} />
                  <meshStandardMaterial
                    map={veshtiTex.map}
                    bumpMap={veshtiTex.bumpMap}
                    bumpScale={0.008}
                    roughness={0.68}
                  />
                </mesh>
                <mesh position={[0, -0.39, 0]}>
                  <sphereGeometry args={[0.068, 12, 10]} />
                  <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.68} />
                </mesh>
              </group>
            </group>

            <group ref={shinRef}>
              <group ref={shinClothRef} visible={false}>
                <mesh position={[0, -0.145, 0]} castShadow>
                  <cylinderGeometry args={[0.066, 0.052, 0.29, 14]} />
                  <meshStandardMaterial
                    map={veshtiTex.map}
                    bumpMap={veshtiTex.bumpMap}
                    bumpScale={0.008}
                    roughness={0.68}
                  />
                </mesh>
              </group>
              <mesh position={[0, -0.335, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.036, 0.16, 12]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
              </mesh>
            </group>

            <group ref={footRef}>
              <SculptedBareFoot skinColor={manAvatar.skinTone} side={side} />
            </group>
          </group>
        ))}

        {/* Male IK Arms (Curved Deltoids + Full-Sleeve Shirt + Cuffs + Open/Gripping Hands) */}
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
        ].map(({ side, upperRef, forearmRef, handRef, openRef, gripRef }) => (
          <group key={`m_arm_${side}`}>
            <group ref={upperRef}>
              <mesh position={[0, 0.004, 0]} scale={[0.92, 1.05, 0.92]} castShadow>
                <sphereGeometry args={[0.054, 14, 12]} />
                <meshStandardMaterial map={shirtTex.map} roughness={0.56} />
              </mesh>
              <mesh position={[0, -0.1475, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.044, 0.295, 14]} />
                <meshStandardMaterial
                  map={shirtTex.map}
                  bumpMap={shirtTex.bumpMap}
                  bumpScale={0.007}
                  roughness={0.58}
                />
              </mesh>
            </group>

            <group ref={forearmRef}>
              <mesh position={[0, -0.128, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.036, 0.256, 14]} />
                <meshStandardMaterial
                  map={shirtTex.map}
                  bumpMap={shirtTex.bumpMap}
                  bumpScale={0.007}
                  roughness={0.58}
                />
              </mesh>
              <mesh position={[0, -0.268, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.044, 14]} />
                <meshStandardMaterial map={shirtTex.map} roughness={0.48} />
              </mesh>
            </group>

            <group ref={handRef}>
              <group ref={openRef}>
                <SculptedHand skinColor={manAvatar.skinTone} gripCurl={0.22} mirrorSide={side} />
              </group>
              <group ref={gripRef} visible={false}>
                <SculptedHand skinColor={manAvatar.skinTone} gripCurl={0.72} mirrorSide={side} />
              </group>
            </group>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 3. FEMALE PILLION (Kavya — Walk -> Mount 2nd -> Hold -> Exit 1st) */}
      {/* ================================================================= */}
      <group
        ref={femaleRootRef}
        position={initialPose.female.worldPos}
        rotation={[0, initialPose.female.yaw, 0]}
      >
        <group ref={femalePelvisRef} position={[0, 0.835, 0]}>
          {/* Continuous Walking Maroon Silk Saree Skirt */}
          <group ref={femaleSingleSkirtRef} position={[0, -0.285, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.128, 0.194, 0.93, 28]} />
              <meshStandardMaterial
                map={sareeTex.map}
                bumpMap={sareeTex.bumpMap}
                bumpScale={0.008}
                roughness={0.48}
              />
            </mesh>
            {[-0.02, 0, 0.02].map((px, i) => (
              <mesh key={i} position={[px, -0.02, 0.138]} rotation={[0.07, 0, 0]}>
                <boxGeometry args={[0.015, 0.81, 0.018]} />
                <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.54} />
              </mesh>
            ))}
          </group>

          {/* Seated / Straddling Maroon Silk Saree Hip Wrap */}
          <group ref={femaleHipWrapRef} visible={false}>
            <mesh position={[0, -0.02, -0.01]} scale={[1.04, 0.9, 0.82]} castShadow>
              <cylinderGeometry args={[0.138, 0.152, 0.21, 20]} />
              <meshStandardMaterial
                map={sareeTex.map}
                bumpMap={sareeTex.bumpMap}
                bumpScale={0.008}
                roughness={0.48}
              />
            </mesh>
          </group>

          {/* Upper Body: Blouse, Diagonal Zari Pallu, Temple Haram, Jhumkas & Long Plait */}
          <group ref={femaleBodyRotRef}>
            <group position={[0, 0.135, 0]} scale={[0.96, 0.99, 0.96]}>
              <FemaleSareeUpper womanAvatar={womanAvatar} />
            </group>
            <mesh position={[0, 0.482, 0]}>
              <cylinderGeometry args={[0.036, 0.042, 0.12, 12]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.76} />
            </mesh>
            <group ref={femaleHeadRef} position={[0, 0.62, 0]} scale={[0.96, 0.99, 0.96]}>
              <SculptedFemaleHead womanAvatar={womanAvatar} eyeGroupRef={femaleEyeGroupRef} />
            </group>
          </group>
        </group>

        {/* Female IK Legs (Saree-Wrapped Thighs/Shins when Seated on Pillion + Bare Feet) */}
        {[
          {
            side: 1,
            thighRef: femaleLeftThighRef,
            shinRef: femaleLeftShinRef,
            footRef: femaleLeftFootRef,
            legClothRef: femaleLeftLegClothRef,
            shinClothRef: femaleLeftShinClothRef
          },
          {
            side: -1,
            thighRef: femaleRightThighRef,
            shinRef: femaleRightShinRef,
            footRef: femaleRightFootRef,
            legClothRef: femaleRightLegClothRef,
            shinClothRef: femaleRightShinClothRef
          }
        ].map(({ side, thighRef, shinRef, footRef, legClothRef, shinClothRef }) => (
          <group key={`f_leg_${side}`}>
            <group ref={thighRef}>
              <group ref={legClothRef} visible={false}>
                <mesh position={[0, -0.19, 0]} castShadow>
                  <cylinderGeometry args={[0.078, 0.064, 0.38, 14]} />
                  <meshStandardMaterial
                    map={sareeTex.map}
                    bumpMap={sareeTex.bumpMap}
                    bumpScale={0.008}
                    roughness={0.48}
                  />
                </mesh>
                <mesh position={[0, -0.37, 0]}>
                  <sphereGeometry args={[0.06, 12, 10]} />
                  <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.5} />
                </mesh>
              </group>
            </group>

            <group ref={shinRef}>
              <group ref={shinClothRef} visible={false}>
                <mesh position={[0, -0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.06, 0.048, 0.28, 14]} />
                  <meshStandardMaterial
                    map={sareeTex.map}
                    bumpMap={sareeTex.bumpMap}
                    bumpScale={0.008}
                    roughness={0.48}
                  />
                </mesh>
                <mesh position={[0, -0.275, 0]}>
                  <cylinderGeometry args={[0.05, 0.048, 0.025, 14]} />
                  <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
                </mesh>
              </group>
              <mesh position={[0, -0.33, 0]} castShadow>
                <cylinderGeometry args={[0.036, 0.03, 0.13, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.76} />
              </mesh>
            </group>

            <group ref={footRef}>
              <SculptedBareFoot skinColor={womanAvatar.skinTone} side={side} footScale={0.92} />
            </group>
          </group>
        ))}

        {/* Female IK Arms (Blouse Cap Sleeves + Gold Trim + Forearms + Stacked Bangles + Hands) */}
        {[
          {
            side: 1,
            upperRef: femaleLeftUpperRef,
            forearmRef: femaleLeftForearmRef,
            handRef: femaleLeftHandRef,
            openRef: femaleLeftHandOpenRef,
            holdRef: femaleLeftHandHoldRef
          },
          {
            side: -1,
            upperRef: femaleRightUpperRef,
            forearmRef: femaleRightForearmRef,
            handRef: femaleRightHandRef,
            openRef: femaleRightHandOpenRef,
            holdRef: femaleRightHandHoldRef
          }
        ].map(({ side, upperRef, forearmRef, handRef, openRef, holdRef }) => (
          <group key={`f_arm_${side}`}>
            <group ref={upperRef}>
              <mesh position={[0, 0, 0]} castShadow>
                <sphereGeometry args={[0.042, 12, 12]} />
                <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.052, 0]} castShadow>
                <cylinderGeometry args={[0.041, 0.038, 0.11, 12]} />
                <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.108, 0]}>
                <cylinderGeometry args={[0.039, 0.039, 0.018, 12]} />
                <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.185, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.03, 0.145, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
              </mesh>
            </group>

            <group ref={forearmRef}>
              <mesh position={[0, -0.1275, 0]} castShadow>
                <cylinderGeometry args={[0.029, 0.023, 0.255, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
              </mesh>
            </group>

            <group ref={handRef}>
              <group ref={openRef}>
                <SculptedHand
                  skinColor={womanAvatar.skinTone}
                  gripCurl={0.22}
                  mirrorSide={side}
                  banglesColor={womanAvatar.sareeColor}
                  goldColor={womanAvatar.jewelryColor}
                />
              </group>
              <group ref={holdRef} visible={false}>
                <SculptedHand
                  skinColor={womanAvatar.skinTone}
                  gripCurl={0.48}
                  mirrorSide={side}
                  banglesColor={womanAvatar.sareeColor}
                  goldColor={womanAvatar.jewelryColor}
                />
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
});
