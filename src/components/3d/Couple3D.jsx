import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CINEMATIC_COUPLE_WALK } from '../../data/cinematicShots';
import {
  getCottonShirtTextures,
  getVeshtiDhotiTextures,
  getMaroonSareeTextures
} from '../../utils/avatarTextures';
import {
  SculptedFacialFeatures,
  SculptedMaleHead,
  SculptedFemaleHead,
  SculptedHand,
  SculptedBareFoot,
  MaleShirtTorso,
  FemaleSareeUpper
} from './CoupleAvatarParts';

export { SculptedFacialFeatures as CoupleEyesAndFeatures };

/**
 * Animated Personalized 3D Couple (Manjunath Gouda & Kavya)
 * Modeled after the reference portrait:
 * - Manjunath: normal balanced build, white full-sleeve button-down shirt with open collar & silver pendant chain,
 *   traditional white dhoti, neatly groomed short beard & full textured dark hair, wrist kada/thread.
 * - Kavya: slender petite stature, deep maroon-red silk saree with antique gold zari border & draped pallu,
 *   center-parted flowing dark hair, gold haram temple necklace, gold jhumkas, stacked maroon & gold bangles.
 */
export default React.memo(function Couple3D({
  position = [0, 0.1, 7.7],
  pose = 'standing', // 'standing' | 'seated'
  manName = 'Manjunath Gouda',
  womanName = 'Kavya',
  avatars = {},
  isWalking = false,
  walkProgressRef = null,
  walkLegSpeed = 7.2,
  visible = true,
  hideFloatingHeart = false
}) {
  const rootGroupRef = useRef();

  // Man body part refs for animated kinematics
  const manRootRef = useRef();
  const manHeadRef = useRef();
  const manLeftArmRef = useRef();
  const manLeftForearmRef = useRef();
  const manRightArmRef = useRef();
  const manLeftLegRef = useRef();
  const manRightLegRef = useRef();

  // Woman body part refs
  const womanRootRef = useRef();
  const womanUpperRef = useRef();
  const womanHeadRef = useRef();
  const womanLeftArmRef = useRef();
  const womanRightArmRef = useRef();
  const womanSkirtRef = useRef();
  const womanLeftLegRef = useRef();
  const womanRightLegRef = useRef();

  // Heart particle above (exterior porch only)
  const heartFloatRef = useRef();

  const isWalkingToSofa = pose === 'walking-to-sofa';
  const isSeated = pose === 'seated' || pose === 'seated-woman-only' || isWalkingToSofa;
  const showMan = pose !== 'seated-woman-only';

  const walkHipRootRef = useRef();
  const standingVisualRef = useRef();
  const seatedVisualRef = useRef();
  const manStandingVisualRef = useRef();
  const manSeatedVisualRef = useRef();
  const womanUpperGroupRef = useRef();
  const manUpperGroupRef = useRef();
  const manWalkLeftLegRef = useRef();
  const manWalkRightLegRef = useRef();
  const womanWalkLeftLegRef = useRef();
  const womanWalkRightLegRef = useRef();
  const womanWalkSkirtRef = useRef();

  const manAvatar = {
    skinTone: avatars?.man?.skinTone || '#ab7654',
    hairColor: avatars?.man?.hairColor || '#141418',
    shirtColor: avatars?.man?.shirtColor || avatars?.man?.suitColor || '#eaecee',
    dhotiColor: avatars?.man?.trouserColor || '#ecebe7',
    zariKasavuColor: avatars?.man?.tieColor || '#c47e2f',
    hasBeard: avatars?.man?.hasBeard !== false
  };

  const womanAvatar = {
    skinTone: avatars?.woman?.skinTone || '#b8825d',
    hairColor: avatars?.woman?.hairColor || '#141418',
    sareeColor: avatars?.woman?.dressColor || '#68131d',
    blouseColor: '#5e111a',
    zariColor: avatars?.woman?.dressAccent || '#c89a48',
    jewelryColor: avatars?.woman?.jewelryColor || '#dab054'
  };

  const shirtTex = useMemo(() => getCottonShirtTextures(manAvatar.shirtColor), [manAvatar.shirtColor]);
  const veshtiTex = useMemo(
    () => getVeshtiDhotiTextures(manAvatar.dhotiColor, manAvatar.zariKasavuColor),
    [manAvatar.dhotiColor, manAvatar.zariKasavuColor]
  );
  const sareeTex = useMemo(
    () => getMaroonSareeTextures(womanAvatar.sareeColor, womanAvatar.zariColor),
    [womanAvatar.sareeColor, womanAvatar.zariColor]
  );

  useFrame((state, delta) => {
    if (!visible) return;
    const t = state.clock.getElapsedTime();

    // 0. Animated Walk-In From Porch Through Doors & Sit Together on Sofa
    if (isWalkingToSofa) {
      const p = THREE.MathUtils.clamp(
        walkProgressRef ? walkProgressRef.progress : CINEMATIC_COUPLE_WALK.progress,
        0,
        1
      );
      const easeStep = (a, b) => {
        const u = THREE.MathUtils.clamp((p - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      };

      let wx = 0;
      let wy = 0.1;
      let wz = 7.7;
      let coupleYaw = Math.PI;
      let strideAmp = 0;

      if (p < 0.38) {
        // Stage 1: Walk straight through centered main doorway (Z=5.0, X=0) into Hall, then curve cleanly East of sofa
        const u = easeStep(0, 0.38);
        const turnEastU = easeStep(0.24, 0.38);
        wx = THREE.MathUtils.lerp(0, 0.78, turnEastU);
        wy = THREE.MathUtils.lerp(0.1, 0, Math.min(1, u * 3.5));
        wz = THREE.MathUtils.lerp(7.7, 2.55, u);
        coupleYaw = Math.PI;
        strideAmp = 1;
      } else if (p < 0.54) {
        // Stage 2: Walk North along open aisle East of sofa (X=+0.78), then turn Left (+Y=+0.48*PI) toward West (-X)
        const u = easeStep(0.38, 0.54);
        const turnU = easeStep(0.47, 0.54);
        wx = 0.78;
        wy = 0;
        wz = THREE.MathUtils.lerp(2.55, 0.08, u);
        coupleYaw = THREE.MathUtils.lerp(Math.PI, Math.PI * 1.48, turnU);
        strideAmp = 1;
      } else if (p < 0.76) {
        // Stage 3: Walk West between Sofa & Coffee Table to center cushions, then turn Right to face TV (-Z)
        const u = easeStep(0.54, 0.76);
        const faceTvU = easeStep(0.66, 0.76);
        wx = THREE.MathUtils.lerp(0.78, -1.75, u);
        wy = 0;
        wz = THREE.MathUtils.lerp(0.08, 0.46, u);
        coupleYaw = THREE.MathUtils.lerp(Math.PI * 1.48, Math.PI, faceTvU);
        strideAmp = u < 0.92 ? 1 : 0.25;
      } else if (p < 0.83) {
        // Stage 4a: Pause cleanly in front of sofa cushion edge (Z=0.46) preparing to sit
        wx = -1.75;
        wy = 0;
        wz = 0.46;
        coupleYaw = Math.PI;
        strideAmp = 0;
      } else {
        // Stage 4b: Lower smoothly from just above cushions (Y=+0.16 -> 0) onto sofa & snuggle together
        const sitU = easeStep(0.83, 0.94);
        wx = -1.75;
        wy = 0;
        wz = THREE.MathUtils.lerp(0.96, 1.25, sitU);
        coupleYaw = Math.PI;
        strideAmp = 0;
      }

      const showSeatedHalf = p >= 0.83;
      const crouchY = !showSeatedHalf
        ? -0.05 * easeStep(0.76, 0.83)
        : 0.16 * (1 - easeStep(0.83, 0.94));
      const legStride = walkProgressRef && p < 0.015 ? 0 : strideAmp;
      const legSwing = Math.sin(t * walkLegSpeed) * 0.28 * legStride;
      const embraceU = easeStep(0.91, 1.0);
      const sitCloserU = easeStep(0.78, 0.93);

      if (rootGroupRef.current) {
        rootGroupRef.current.position.set(wx, wy + Math.abs(Math.sin(t * walkLegSpeed)) * 0.025 * legStride, wz);
        rootGroupRef.current.rotation.y = coupleYaw - Math.PI;
      }

      if (standingVisualRef.current) standingVisualRef.current.visible = !showSeatedHalf;
      if (seatedVisualRef.current) seatedVisualRef.current.visible = showSeatedHalf;
      if (manStandingVisualRef.current) manStandingVisualRef.current.visible = !showSeatedHalf;
      if (manSeatedVisualRef.current) manSeatedVisualRef.current.visible = showSeatedHalf;
      if (manUpperGroupRef.current) {
        manUpperGroupRef.current.position.set(0, -0.35, showSeatedHalf ? -0.08 : 0);
      }
      if (womanUpperGroupRef.current) {
        womanUpperGroupRef.current.position.set(0, -0.34, showSeatedHalf ? -0.08 : 0);
      }

      if (manRootRef.current) {
        manRootRef.current.position.set(
          THREE.MathUtils.lerp(-0.38, -0.24, sitCloserU),
          crouchY + (showSeatedHalf ? 0 : 0.35),
          showSeatedHalf ? 0.04 : 0
        );
        manRootRef.current.rotation.y = Math.PI;
      }
      if (womanRootRef.current) {
        womanRootRef.current.position.set(
          THREE.MathUtils.lerp(0.32, 0.13, sitCloserU),
          crouchY + (showSeatedHalf ? 0 : 0.34),
          showSeatedHalf ? -0.04 : 0
        );
        womanRootRef.current.rotation.y = Math.PI;
      }

      if (manWalkLeftLegRef.current) manWalkLeftLegRef.current.rotation.x = legSwing;
      if (manWalkRightLegRef.current) manWalkRightLegRef.current.rotation.x = -legSwing;
      if (womanWalkLeftLegRef.current) womanWalkLeftLegRef.current.rotation.x = -legSwing;
      if (womanWalkRightLegRef.current) womanWalkRightLegRef.current.rotation.x = legSwing;
      if (womanWalkSkirtRef.current) womanWalkSkirtRef.current.rotation.x = legSwing * 0.25;

      if (manHeadRef.current) {
        manHeadRef.current.rotation.y = THREE.MathUtils.lerp(0, -0.18, embraceU);
        manHeadRef.current.rotation.x = THREE.MathUtils.lerp(0, 0.11, embraceU);
        manHeadRef.current.rotation.z = THREE.MathUtils.lerp(0, 0.1, embraceU);
      }
      if (manLeftArmRef.current) {
        manLeftArmRef.current.rotation.x = THREE.MathUtils.lerp(-legSwing * 0.6, 0.38, embraceU);
        manLeftArmRef.current.rotation.z = THREE.MathUtils.lerp(-0.2, -0.58, embraceU);
      }
      if (manLeftForearmRef.current) {
        manLeftForearmRef.current.rotation.x = THREE.MathUtils.lerp(-0.18, -1.25, embraceU);
        manLeftForearmRef.current.rotation.z = THREE.MathUtils.lerp(0, 0.18, embraceU);
      }
      if (manRightArmRef.current) {
        manRightArmRef.current.rotation.x = THREE.MathUtils.lerp(legSwing * 0.6, -0.62, embraceU);
        manRightArmRef.current.rotation.z = THREE.MathUtils.lerp(0.2, 0.08, embraceU);
      }
      if (womanUpperRef.current) {
        womanUpperRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.15, embraceU);
        womanUpperRef.current.rotation.x = THREE.MathUtils.lerp(0, 0.03, embraceU);
      }
      if (womanHeadRef.current) {
        womanHeadRef.current.rotation.y = THREE.MathUtils.lerp(0, 0.1, embraceU);
        womanHeadRef.current.rotation.x = THREE.MathUtils.lerp(0, 0.14, embraceU);
        womanHeadRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.12, embraceU);
      }
      if (womanLeftArmRef.current) {
        womanLeftArmRef.current.rotation.x = THREE.MathUtils.lerp(legSwing * 0.65, -0.72, embraceU);
        womanLeftArmRef.current.rotation.z = THREE.MathUtils.lerp(-0.22, 0.34, embraceU);
      }
      if (womanRightArmRef.current) {
        womanRightArmRef.current.rotation.x = THREE.MathUtils.lerp(-legSwing * 0.65, -0.68, embraceU);
        womanRightArmRef.current.rotation.z = THREE.MathUtils.lerp(0.22, -0.34, embraceU);
      }
      return;
    }

    // 1. Seated Sofa Watching TV Mode (Inside Hall) — cozy cuddle in arms while watching TV
    if (isSeated) {
      const breath = Math.sin(t * 1.4);
      const glance = Math.sin(t * 0.45);

      if (manRootRef.current) {
        manRootRef.current.rotation.y = Math.PI;
        manRootRef.current.rotation.z = 0;
      }
      if (manHeadRef.current) {
        manHeadRef.current.rotation.y = -0.18 + Math.max(-0.1, glance * 0.12);
        manHeadRef.current.rotation.x = 0.11 + breath * 0.015;
        manHeadRef.current.rotation.z = 0.1;
      }
      if (manLeftArmRef.current) {
        manLeftArmRef.current.rotation.x = 0.38 + breath * 0.015;
        manLeftArmRef.current.rotation.z = -0.58;
      }
      if (manLeftForearmRef.current) {
        manLeftForearmRef.current.rotation.x = -1.25 + breath * 0.02;
        manLeftForearmRef.current.rotation.z = 0.18;
      }
      if (manRightArmRef.current) {
        manRightArmRef.current.rotation.x = -0.62 + breath * 0.02;
        manRightArmRef.current.rotation.z = 0.08;
      }

      if (womanRootRef.current) {
        womanRootRef.current.rotation.y = Math.PI;
        womanRootRef.current.rotation.z = 0;
      }
      if (womanUpperRef.current) {
        womanUpperRef.current.rotation.z = -0.15 - breath * 0.008;
        womanUpperRef.current.rotation.x = 0.03;
      }
      if (womanHeadRef.current) {
        womanHeadRef.current.rotation.y = 0.1 - glance * 0.08;
        womanHeadRef.current.rotation.x = 0.14 + breath * 0.015;
        womanHeadRef.current.rotation.z = -0.12;
      }
      if (womanLeftArmRef.current) {
        womanLeftArmRef.current.rotation.x = -0.72 + breath * 0.02;
        womanLeftArmRef.current.rotation.z = 0.34;
      }
      if (womanRightArmRef.current) {
        womanRightArmRef.current.rotation.x = -0.68 + breath * 0.02;
        womanRightArmRef.current.rotation.z = -0.4;
      }
      return;
    }

    // 2. Smooth Walk-In Glide (only during initial entrance transition)
    if (isWalking && rootGroupRef.current) {
      rootGroupRef.current.position.z = THREE.MathUtils.lerp(
        rootGroupRef.current.position.z,
        3.2,
        delta * 1.4
      );

      if (manRootRef.current) {
        manRootRef.current.rotation.y = THREE.MathUtils.lerp(
          manRootRef.current.rotation.y,
          Math.PI,
          delta * 3.5
        );
      }
      if (womanRootRef.current) {
        womanRootRef.current.rotation.y = THREE.MathUtils.lerp(
          womanRootRef.current.rotation.y,
          Math.PI,
          delta * 3.5
        );
      }

      const walkSpeed = 7.5;
      const legSwing = Math.sin(t * walkSpeed) * 0.25;

      if (manLeftLegRef.current) manLeftLegRef.current.rotation.x = legSwing;
      if (manRightLegRef.current) manRightLegRef.current.rotation.x = -legSwing;
      if (womanLeftLegRef.current) womanLeftLegRef.current.rotation.x = -legSwing;
      if (womanRightLegRef.current) womanRightLegRef.current.rotation.x = legSwing;

      if (manLeftArmRef.current) {
        manLeftArmRef.current.rotation.x = THREE.MathUtils.lerp(manLeftArmRef.current.rotation.x, -legSwing * 0.5, delta * 5);
        manLeftArmRef.current.rotation.z = THREE.MathUtils.lerp(manLeftArmRef.current.rotation.z, 0, delta * 5);
      }
      if (manLeftForearmRef.current) {
        manLeftForearmRef.current.rotation.set(0, 0, 0);
      }
      if (womanUpperRef.current) {
        womanUpperRef.current.rotation.set(0, 0, 0);
      }
      if (manRightArmRef.current) {
        manRightArmRef.current.rotation.x = THREE.MathUtils.lerp(manRightArmRef.current.rotation.x, legSwing * 0.5, delta * 5);
        manRightArmRef.current.rotation.z = THREE.MathUtils.lerp(manRightArmRef.current.rotation.z, 0, delta * 5);
      }

      rootGroupRef.current.position.y = position[1] + Math.abs(Math.sin(t * walkSpeed)) * 0.035;
      return;
    }

    // 3. Opening Standing Pose: Welcoming Together at Entrance Porch
    const breath = Math.sin(t * 1.8);
    const slowSway = Math.sin(t * 0.8);
    const lookCycle = Math.sin(t * 0.85);

    if (rootGroupRef.current) {
      rootGroupRef.current.position.y = position[1] + breath * 0.01;
    }

    if (heartFloatRef.current) {
      heartFloatRef.current.position.y = 2.28 + Math.sin(t * 2.5) * 0.06;
      heartFloatRef.current.scale.setScalar(0.9 + Math.sin(t * 3) * 0.1);
    }

    if (manRootRef.current) {
      manRootRef.current.rotation.y = Math.PI * 0.78 + slowSway * 0.02;
      manRootRef.current.rotation.z = slowSway * 0.01;
    }
    if (manHeadRef.current) {
      manHeadRef.current.rotation.y = -0.14 + lookCycle * 0.28;
      manHeadRef.current.rotation.x = -0.04 + Math.cos(t * 1.4) * 0.035;
      manHeadRef.current.rotation.z = slowSway * 0.015;
    }
    if (manRightArmRef.current) {
      manRightArmRef.current.rotation.x = -0.88 + Math.sin(t * 1.5) * 0.12;
      manRightArmRef.current.rotation.z = 0.22 + Math.cos(t * 1.2) * 0.07;
    }
    if (manLeftArmRef.current) {
      manLeftArmRef.current.rotation.x = -0.44 + breath * 0.03;
      manLeftArmRef.current.rotation.z = -0.22;
    }
    if (manLeftForearmRef.current) {
      manLeftForearmRef.current.rotation.set(0, 0, 0);
    }

    if (womanRootRef.current) {
      womanRootRef.current.rotation.y = -Math.PI * 0.82 - slowSway * 0.02;
      womanRootRef.current.rotation.z = -slowSway * 0.01;
    }
    if (womanUpperRef.current) {
      womanUpperRef.current.rotation.set(0, 0, 0);
    }
    if (womanHeadRef.current) {
      womanHeadRef.current.rotation.y = 0.16 - lookCycle * 0.24;
      womanHeadRef.current.rotation.x = -0.12 + Math.sin(t * 1.3) * 0.035;
      womanHeadRef.current.rotation.z = slowSway * 0.015;
    }
    if (womanLeftArmRef.current) {
      womanLeftArmRef.current.rotation.x = -0.42 + breath * 0.03;
      womanLeftArmRef.current.rotation.z = -0.22;
    }
    if (womanRightArmRef.current) {
      womanRightArmRef.current.rotation.x = -0.46 + breath * 0.03;
      womanRightArmRef.current.rotation.z = 0.22;
    }
    if (womanSkirtRef.current) {
      womanSkirtRef.current.rotation.z = Math.sin(t * 1.8) * 0.02;
      womanSkirtRef.current.rotation.x = Math.cos(t * 1.6) * 0.015;
    }
  });

  if (!visible) return null;

  const womanPos = isSeated ? [0.13, 0, -0.04] : [0.45, 0, -0.08];
  const womanRot = isSeated ? [0, Math.PI, 0] : [0, -Math.PI * 0.82, 0];
  const manPos = isSeated ? [-0.24, 0, 0.04] : [-0.48, 0, 0.12];
  const manRot = isSeated ? [0, Math.PI, 0] : [0, Math.PI * 0.78, 0];

  const manUpperOffset = isSeated ? [0, -0.35, -0.08] : [0, 0, 0];
  const womanUpperOffset = isSeated ? [0, -0.34, -0.08] : [0, 0, 0];

  return (
    <group ref={rootGroupRef} position={position}>
      {/* Warm Spotlight illuminating the couple (only outside porch) */}
      {!isSeated && (
        <spotLight
          position={[0.5, 4.8, 3.2]}
          target-position={[0, 1.2, 0]}
          intensity={2.6}
          color="#fff5ea"
          angle={0.7}
          penumbra={0.85}
        />
      )}

      {/* Floating Beating Heart above couple (only outside porch exploration, hidden during Cinema Video) */}
      {!isSeated && !hideFloatingHeart && (
        <group ref={heartFloatRef} position={[0, 2.28, 0]}>
          <mesh>
            <sphereGeometry args={[0.072, 14, 14]} />
            <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {/* ================================================================= */}
      {/* --- WOMAN (Kavya - Maroon Silk Saree, Gold Zari, Braid & Jhumkas) - */}
      {/* ================================================================= */}
      <group ref={womanRootRef} position={womanPos} rotation={womanRot} scale={[0.96, 0.99, 0.96]}>
        {!isSeated ? (
          <>
            {/* Standing Natural Bare Feet with Sculpted Toes (sole flush on floor) */}
            <group ref={womanLeftLegRef} position={[-0.072, 0.052, 0]}>
              <SculptedBareFoot skinColor={womanAvatar.skinTone} side={-1} footScale={0.92} />
            </group>
            <group ref={womanRightLegRef} position={[0.072, 0.052, 0]}>
              <SculptedBareFoot skinColor={womanAvatar.skinTone} side={1} footScale={0.92} />
            </group>

            {/* Draped Maroon Silk Saree Lower Skirt with Woven Pleats & Antique Gold Zari Hem */}
            <group ref={womanSkirtRef} position={[0, 0.56, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.132, 0.202, 0.94, 28]} />
                <meshStandardMaterial
                  map={sareeTex.map}
                  bumpMap={sareeTex.bumpMap}
                  bumpScale={0.008}
                  roughness={0.48}
                />
              </mesh>
              {/* Sculpted Center Front Pleat Depth */}
              {[-0.022, 0, 0.022].map((px, i) => (
                <mesh key={i} position={[px, -0.02, 0.145]} rotation={[0.07, 0, 0]}>
                  <boxGeometry args={[0.016, 0.82, 0.02]} />
                  <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.54} />
                </mesh>
              ))}
            </group>
          </>
        ) : (
          <>
            {isWalkingToSofa && (
              <group ref={standingVisualRef} position={[0, -0.34, 0]}>
                <group ref={womanWalkLeftLegRef} position={[-0.072, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.2, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.042, 0.034, 0.36, 10]} />
                    <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.76} />
                  </mesh>
                  <group position={[0, -0.398, 0]}>
                    <SculptedBareFoot skinColor={womanAvatar.skinTone} side={-1} footScale={0.92} />
                  </group>
                </group>
                <group ref={womanWalkRightLegRef} position={[0.072, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.2, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.042, 0.034, 0.36, 10]} />
                    <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.76} />
                  </mesh>
                  <group position={[0, -0.398, 0]}>
                    <SculptedBareFoot skinColor={womanAvatar.skinTone} side={1} footScale={0.92} />
                  </group>
                </group>
                <group ref={womanWalkSkirtRef} position={[0, 0.59, 0]} frustumCulled={false}>
                  <mesh castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.132, 0.202, 0.88, 28]} />
                    <meshStandardMaterial
                      map={sareeTex.map}
                      bumpMap={sareeTex.bumpMap}
                      bumpScale={0.008}
                      roughness={0.48}
                    />
                  </mesh>
                </group>
              </group>
            )}
            {/* Seated Draped Maroon Silk Saree over Sofa Cushion + Gold Zari Hem + Bare Feet */}
            <group ref={seatedVisualRef} visible={!isWalkingToSofa}>
              <mesh position={[0, 0.62, 0.2]} castShadow receiveShadow>
                <boxGeometry args={[0.32, 0.14, 0.58]} />
                <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.35, 0.54]} castShadow receiveShadow>
                <cylinderGeometry args={[0.155, 0.192, 0.54, 24]} />
                <meshStandardMaterial
                  map={sareeTex.map}
                  bumpMap={sareeTex.bumpMap}
                  bumpScale={0.007}
                  roughness={0.48}
                />
              </mesh>
              {[-0.07, 0.07].map((fx, idx) => (
                <group key={idx} position={[fx, 0.054, 0.6]}>
                  <SculptedBareFoot skinColor={womanAvatar.skinTone} side={idx === 0 ? -1 : 1} footScale={0.92} />
                </group>
              ))}
            </group>
          </>
        )}

        {/* Slender Upper Torso, Cropped Blouse, Left-Shoulder Pallu, Temple Haram & Braided Head */}
        <group ref={womanUpperGroupRef} position={womanUpperOffset}>
          <group ref={womanUpperRef} position={[0, 0.96, 0]}>
            <group position={[0, -0.96, 0]}>
              <group position={[0, 0.98, 0]}>
                <FemaleSareeUpper womanAvatar={womanAvatar} />
              </group>

              {/* Wearer's RIGHT Arm (-X): Short Cap Sleeve + Gold Trim + Bangles + 5-Finger Hand */}
              <group ref={womanLeftArmRef} position={[-0.162, 1.22, 0]} frustumCulled={false}>
                <mesh position={[0, 0, 0.005]} castShadow frustumCulled={false}>
                  <sphereGeometry args={[0.044, 12, 12]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.052, 0.005]} castShadow frustumCulled={false}>
                  <cylinderGeometry args={[0.043, 0.04, 0.12, 12]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.108, 0.005]}>
                  <cylinderGeometry args={[0.041, 0.041, 0.02, 12]} />
                  <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
                </mesh>
                <mesh position={[0, -0.245, 0.015]} castShadow>
                  <cylinderGeometry args={[0.031, 0.024, 0.27, 12]} />
                  <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
                </mesh>
                <group position={[0, -0.382, 0.022]}>
                  <SculptedHand
                    skinColor={womanAvatar.skinTone}
                    gripCurl={0.22}
                    mirrorSide={-1}
                    banglesColor={womanAvatar.sareeColor}
                    goldColor={womanAvatar.jewelryColor}
                  />
                </group>
              </group>

              {/* Wearer's LEFT Arm (+X): Short Cap Sleeve + Gold Trim + Bangles + 5-Finger Hand */}
              <group ref={womanRightArmRef} position={[0.162, 1.22, 0]} frustumCulled={false}>
                <mesh position={[0, 0, 0.005]} castShadow frustumCulled={false}>
                  <sphereGeometry args={[0.044, 12, 12]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.052, 0.005]} castShadow frustumCulled={false}>
                  <cylinderGeometry args={[0.043, 0.04, 0.12, 12]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.108, 0.005]}>
                  <cylinderGeometry args={[0.041, 0.041, 0.02, 12]} />
                  <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
                </mesh>
                <mesh position={[0, -0.245, 0.015]} castShadow>
                  <cylinderGeometry args={[0.031, 0.024, 0.27, 12]} />
                  <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
                </mesh>
                <group position={[0, -0.382, 0.022]}>
                  <SculptedHand
                    skinColor={womanAvatar.skinTone}
                    gripCurl={0.22}
                    mirrorSide={1}
                    banglesColor={womanAvatar.sareeColor}
                    goldColor={womanAvatar.jewelryColor}
                  />
                </group>
              </group>

              {/* Graceful Neck */}
              <mesh position={[0, 1.33, 0]}>
                <cylinderGeometry args={[0.037, 0.043, 0.12, 12]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.76} />
              </mesh>

              {/* Sculpted Oval Face, Clean Forehead, Center-Parted Hair, Gold Jhumkas & Long Back Braid */}
              <group ref={womanHeadRef} position={[0, 1.47, 0]}>
                <SculptedFemaleHead womanAvatar={womanAvatar} dreamyEyes={isSeated} />
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* --- MAN (Manjunath Gouda - White Shirt, Asymmetric Kasavu Dhoti) - */}
      {/* ================================================================= */}
      {showMan && (
      <group ref={manRootRef} position={manPos} rotation={manRot}>
        {!isSeated ? (
          <>
            {/* Bare Ankles & Sculpted Bare Feet stepping beneath Veshti Hem */}
            <group ref={manLeftLegRef} position={[-0.082, 0.056, 0]}>
              <mesh position={[0, 0.05, -0.02]}>
                <cylinderGeometry args={[0.042, 0.036, 0.12, 12]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
              </mesh>
              <SculptedBareFoot skinColor={manAvatar.skinTone} side={-1} />
            </group>
            <group ref={manRightLegRef} position={[0.082, 0.056, 0]}>
              <mesh position={[0, 0.05, -0.02]}>
                <cylinderGeometry args={[0.042, 0.036, 0.12, 12]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
              </mesh>
              <SculptedBareFoot skinColor={manAvatar.skinTone} side={1} />
            </group>

            {/* Continuous Single-Wrap Traditional Cotton Veshti / Dhoti with Left-Side Double Gold Stripe */}
            <mesh position={[0, 0.51, 0]} scale={[1.08, 1, 0.82]} castShadow receiveShadow>
              <cylinderGeometry args={[0.165, 0.172, 0.86, 28]} />
              <meshStandardMaterial
                map={veshtiTex.map}
                bumpMap={veshtiTex.bumpMap}
                bumpScale={0.01}
                roughness={0.68}
              />
            </mesh>
          </>
        ) : (
          <>
            {isWalkingToSofa && (
              <group ref={manStandingVisualRef} position={[0, -0.35, 0]} frustumCulled={false}>
                <group ref={manWalkLeftLegRef} position={[-0.082, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.34, -0.02]} frustumCulled={false}>
                    <cylinderGeometry args={[0.042, 0.036, 0.14, 12]} />
                    <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
                  </mesh>
                  <group position={[0, -0.394, 0]}>
                    <SculptedBareFoot skinColor={manAvatar.skinTone} side={-1} />
                  </group>
                </group>
                <group ref={manWalkRightLegRef} position={[0.082, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.34, -0.02]} frustumCulled={false}>
                    <cylinderGeometry args={[0.042, 0.036, 0.14, 12]} />
                    <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
                  </mesh>
                  <group position={[0, -0.394, 0]}>
                    <SculptedBareFoot skinColor={manAvatar.skinTone} side={1} />
                  </group>
                </group>
                {/* Continuous Draped Veshti Column with Vertical Gold Kasavu Border */}
                <mesh position={[0, 0.51, 0]} scale={[1.08, 1, 0.82]} castShadow frustumCulled={false}>
                  <cylinderGeometry args={[0.165, 0.172, 0.86, 28]} />
                  <meshStandardMaterial
                    map={veshtiTex.map}
                    bumpMap={veshtiTex.bumpMap}
                    bumpScale={0.01}
                    roughness={0.68}
                  />
                </mesh>
              </group>
            )}
            {/* Seated Traditional White Veshti Drape over Sofa Cushion + Bare Feet */}
            <group ref={manSeatedVisualRef} visible={!isWalkingToSofa}>
              <mesh position={[0, 0.63, 0.22]} castShadow receiveShadow>
                <boxGeometry args={[0.37, 0.14, 0.58]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.36, 0.54]} scale={[1.15, 1, 0.78]} castShadow>
                <cylinderGeometry args={[0.165, 0.175, 0.54, 24]} />
                <meshStandardMaterial
                  map={veshtiTex.map}
                  bumpMap={veshtiTex.bumpMap}
                  bumpScale={0.009}
                  roughness={0.68}
                />
              </mesh>
              {[-0.088, 0.088].map((lx, idx) => (
                <group key={idx} position={[lx, 0.056, 0.6]}>
                  <SculptedBareFoot skinColor={manAvatar.skinTone} side={idx === 0 ? -1 : 1} />
                </group>
              ))}
            </group>
          </>
        )}

        {/* Normal Balanced Upper Body — Woven Off-White Full-Sleeve Shirt & Sculpted Head */}
        <group ref={manUpperGroupRef} position={manUpperOffset}>
          <group position={[0, 0.98, 0]}>
            <MaleShirtTorso manAvatar={manAvatar} />
          </group>

          {/* Wearer's RIGHT Sleeve (-X): Curved Deltoid Shoulder + Tailored Sleeve + 5-Finger Hand */}
          <group ref={manLeftArmRef} position={[-0.194, 1.432, 0.004]}>
            <mesh position={[0.006, 0.004, 0]} rotation={[0, 0, 0.2]} scale={[0.9, 1.06, 0.92]} castShadow>
              <sphereGeometry args={[0.056, 14, 12]} />
              <meshStandardMaterial map={shirtTex.map} roughness={0.56} />
            </mesh>
            <mesh position={[-0.006, -0.14, 0.006]} castShadow>
              <cylinderGeometry args={[0.052, 0.045, 0.27, 14]} />
              <meshStandardMaterial map={shirtTex.map} bumpMap={shirtTex.bumpMap} bumpScale={0.007} roughness={0.58} />
            </mesh>
            <group ref={manLeftForearmRef} position={[-0.006, -0.25, 0.01]}>
              <mesh position={[0, -0.11, 0.008]} castShadow>
                <cylinderGeometry args={[0.045, 0.036, 0.22, 14]} />
                <meshStandardMaterial map={shirtTex.map} bumpMap={shirtTex.bumpMap} bumpScale={0.007} roughness={0.58} />
              </mesh>
              <mesh position={[0, -0.21, 0.013]}>
                <cylinderGeometry args={[0.038, 0.038, 0.044, 14]} />
                <meshStandardMaterial map={shirtTex.map} roughness={0.48} />
              </mesh>
              <group position={[0, -0.232, 0.018]}>
                <SculptedHand skinColor={manAvatar.skinTone} gripCurl={0.22} mirrorSide={-1} />
              </group>
            </group>
          </group>

          {/* Wearer's LEFT Sleeve (+X): Curved Deltoid Shoulder + Tailored Sleeve + 5-Finger Hand */}
          <group ref={manRightArmRef} position={[0.194, 1.432, 0.004]}>
            <mesh position={[-0.006, 0.004, 0]} rotation={[0, 0, -0.2]} scale={[0.9, 1.06, 0.92]} castShadow>
              <sphereGeometry args={[0.056, 14, 12]} />
              <meshStandardMaterial map={shirtTex.map} roughness={0.56} />
            </mesh>
            <mesh position={[0.006, -0.14, 0.006]} castShadow>
              <cylinderGeometry args={[0.052, 0.045, 0.27, 14]} />
              <meshStandardMaterial map={shirtTex.map} bumpMap={shirtTex.bumpMap} bumpScale={0.007} roughness={0.58} />
            </mesh>
            <mesh position={[0.006, -0.36, 0.018]} castShadow>
              <cylinderGeometry args={[0.045, 0.036, 0.22, 14]} />
              <meshStandardMaterial map={shirtTex.map} bumpMap={shirtTex.bumpMap} bumpScale={0.007} roughness={0.58} />
            </mesh>
            <mesh position={[0.006, -0.46, 0.023]}>
              <cylinderGeometry args={[0.038, 0.038, 0.044, 14]} />
              <meshStandardMaterial map={shirtTex.map} roughness={0.48} />
            </mesh>
            <group position={[0.006, -0.482, 0.026]}>
              <SculptedHand skinColor={manAvatar.skinTone} gripCurl={0.22} mirrorSide={1} />
            </group>
          </group>

          {/* Natural Neck */}
          <mesh position={[0, 1.59, 0.008]}>
            <cylinderGeometry args={[0.054, 0.062, 0.17, 14]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
          </mesh>

          {/* Sculpted Reference-Accurate Male Head, Hairline & Connected Beard/Mustache */}
          <group ref={manHeadRef} position={[0, 1.74, 0]}>
            <SculptedMaleHead manAvatar={manAvatar} />
          </group>
        </group>
      </group>
      )}
    </group>
  );
});
