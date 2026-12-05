import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CINEMATIC_COUPLE_WALK } from '../../data/cinematicShots';

export function CoupleEyesAndFeatures({ eyebrowColor = '#141418', lipColor = '#7d3c34', bindi = false, noseRing = false, goldColor = '#eab83d', dreamyEyes = false }) {
  return (
    <group>
      {/* Expressive Eyebrows & Eyes */}
      {[-0.036, 0.036].map((ex, i) => (
        <group key={i} position={[ex, 0.012, 0.094]}>
          <mesh position={[0, 0.022, 0.002]} rotation={[0, 0, i === 0 ? 0.06 : -0.06]}>
            <boxGeometry args={[0.028, 0.006, 0.006]} />
            <meshStandardMaterial color={eyebrowColor} roughness={0.9} />
          </mesh>
          <mesh scale={[1.15, dreamyEyes ? 0.36 : 0.72, 0.55]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[0, dreamyEyes ? -0.001 : 0, 0.005]} scale={[0.9, dreamyEyes ? 0.45 : 0.9, 0.6]}>
            <sphereGeometry args={[0.0065, 10, 10]} />
            <meshStandardMaterial color="#1f140e" roughness={0.2} />
          </mesh>
          {dreamyEyes && (
            <mesh position={[0, 0.003, 0.0065]} rotation={[0, 0, i === 0 ? -0.08 : 0.08]}>
              <boxGeometry args={[0.024, 0.0045, 0.005]} />
              <meshStandardMaterial color="#3b2016" roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}
      {/* Nose Bridge & Tip */}
      <mesh position={[0, -0.008, 0.104]} scale={[0.75, 1.35, 0.85]}>
        <sphereGeometry args={[0.01, 10, 10]} />
        <meshStandardMaterial color={lipColor} transparent opacity={0.18} />
      </mesh>
      {/* Gentle Lips */}
      <mesh position={[0, -0.044, 0.096]} scale={[1.4, 0.52, 0.6]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color={lipColor} roughness={0.55} />
      </mesh>
      {/* Traditional Forehead Bindi */}
      {bindi && (
        <mesh position={[0, 0.032, 0.098]}>
          <sphereGeometry args={[0.0055, 8, 8]} />
          <meshStandardMaterial color="#8e1424" emissive="#4c0519" emissiveIntensity={0.3} />
        </mesh>
      )}
      {/* Delicate Gold Nose Stud */}
      {noseRing && (
        <mesh position={[0.014, -0.013, 0.102]}>
          <sphereGeometry args={[0.0038, 8, 8]} />
          <meshStandardMaterial color={goldColor} metalness={0.95} roughness={0.15} />
        </mesh>
      )}
    </group>
  );
}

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
    skinTone: avatars?.man?.skinTone || '#b0744c',
    hairColor: avatars?.man?.hairColor || '#141418',
    shirtColor: avatars?.man?.shirtColor || avatars?.man?.suitColor || '#f8f9fa',
    dhotiColor: avatars?.man?.trouserColor || '#f3f2ed',
    zariKasavuColor: '#dec89e',
    chainColor: avatars?.man?.tieColor || '#d1d5db',
    hasBeard: avatars?.man?.hasBeard !== false
  };

  const womanAvatar = {
    skinTone: avatars?.woman?.skinTone || '#c28960',
    hairColor: avatars?.woman?.hairColor || '#141418',
    sareeColor: avatars?.woman?.dressColor || '#8e1424',
    blouseColor: '#7b1120',
    zariColor: avatars?.woman?.dressAccent || '#d9a456',
    jewelryColor: avatars?.woman?.jewelryColor || '#eab83d'
  };

  useFrame((state, delta) => {
    if (!visible) return;
    const t = state.clock.getElapsedTime();

    // 0. Animated Walk-In From Porch Through Doors & Sit Together on Sofa
    if (isWalkingToSofa) {
      const p = THREE.MathUtils.clamp(CINEMATIC_COUPLE_WALK.progress, 0, 1);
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
      const legSwing = Math.sin(t * 7.2) * 0.28 * strideAmp;
      const embraceU = easeStep(0.91, 1.0);
      const sitCloserU = easeStep(0.78, 0.93);

      if (rootGroupRef.current) {
        rootGroupRef.current.position.set(wx, wy + Math.abs(Math.sin(t * 7.2)) * 0.025 * strideAmp, wz);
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
      {/* --- WOMAN (Kavya - Deep Maroon Silk Saree & Gold Temple Jewelry) - */}
      {/* ================================================================= */}
      <group ref={womanRootRef} position={womanPos} rotation={womanRot} scale={[0.96, 0.99, 0.96]}>
        {!isSeated ? (
          <>
            {/* Standing Dainty Feet in Warm Sandals */}
            <group ref={womanLeftLegRef} position={[-0.075, 0, 0]}>
              <mesh position={[0, 0.032, 0.02]} castShadow>
                <boxGeometry args={[0.068, 0.05, 0.175]} />
                <meshStandardMaterial color="#5c3a21" roughness={0.55} />
              </mesh>
            </group>
            <group ref={womanRightLegRef} position={[0.075, 0, 0]}>
              <mesh position={[0, 0.032, 0.02]} castShadow>
                <boxGeometry args={[0.068, 0.05, 0.175]} />
                <meshStandardMaterial color="#5c3a21" roughness={0.55} />
              </mesh>
            </group>

            {/* Draped Maroon Silk Saree Lower Skirt + Vertical Front Pleats + Gold Zari Border */}
            <group ref={womanSkirtRef} position={[0, 0.56, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.132, 0.21, 0.94, 24]} />
                <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
              </mesh>
              {/* Front vertical saree pleats */}
              {[-0.025, 0, 0.025].map((px, i) => (
                <mesh key={i} position={[px, -0.02, 0.142]} rotation={[0.07, 0, 0]}>
                  <boxGeometry args={[0.018, 0.88, 0.028]} />
                  <meshStandardMaterial color="#730e1c" roughness={0.58} />
                </mesh>
              ))}
              {/* Gold Zari Saree Lower Hem Border */}
              <mesh position={[0, -0.43, 0]}>
                <cylinderGeometry args={[0.198, 0.212, 0.08, 24]} />
                <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.55} roughness={0.32} />
              </mesh>
            </group>
          </>
        ) : (
          <>
            {isWalkingToSofa && (
              <group ref={standingVisualRef} position={[0, -0.34, 0]}>
                <group ref={womanWalkLeftLegRef} position={[-0.078, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.21, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.044, 0.036, 0.4, 10]} />
                    <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
                  </mesh>
                  <mesh position={[0, -0.42, 0.025]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.068, 0.05, 0.175]} />
                    <meshStandardMaterial color="#5c3a21" roughness={0.55} />
                  </mesh>
                </group>
                <group ref={womanWalkRightLegRef} position={[0.078, 0.45, 0]} frustumCulled={false}>
                  <mesh position={[0, -0.21, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.044, 0.036, 0.4, 10]} />
                    <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
                  </mesh>
                  <mesh position={[0, -0.42, 0.025]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.068, 0.05, 0.175]} />
                    <meshStandardMaterial color="#5c3a21" roughness={0.55} />
                  </mesh>
                </group>
                <group ref={womanWalkSkirtRef} position={[0, 0.59, 0]} frustumCulled={false}>
                  <mesh castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.132, 0.21, 0.88, 24]} />
                    <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
                  </mesh>
                  {[-0.025, 0, 0.025].map((px, i) => (
                    <mesh key={i} position={[px, -0.02, 0.142]} rotation={[0.07, 0, 0]} frustumCulled={false}>
                      <boxGeometry args={[0.018, 0.82, 0.028]} />
                      <meshStandardMaterial color="#730e1c" roughness={0.58} />
                    </mesh>
                  ))}
                  <mesh position={[0, -0.4, 0]} frustumCulled={false}>
                    <cylinderGeometry args={[0.198, 0.212, 0.08, 24]} />
                    <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.55} roughness={0.32} />
                  </mesh>
                </group>
              </group>
            )}
            {/* Seated Draped Maroon Silk Saree over Sofa Cushion + Gold Zari Border + Sandals */}
            <group ref={seatedVisualRef} visible={!isWalkingToSofa}>
              <mesh position={[0, 0.62, 0.2]} castShadow receiveShadow>
                <boxGeometry args={[0.32, 0.14, 0.58]} />
                <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
              </mesh>
              <mesh position={[0, 0.34, 0.54]} castShadow receiveShadow>
                <cylinderGeometry args={[0.155, 0.195, 0.55, 20]} />
                <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
              </mesh>
              <mesh position={[0, 0.11, 0.54]}>
                <cylinderGeometry args={[0.186, 0.196, 0.075, 20]} />
                <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.55} roughness={0.32} />
              </mesh>
              {[-0.072, 0.072].map((fx, idx) => (
                <mesh key={idx} position={[fx, 0.035, 0.6]} castShadow>
                  <boxGeometry args={[0.068, 0.05, 0.175]} />
                  <meshStandardMaterial color="#5c3a21" roughness={0.55} />
                </mesh>
              ))}
            </group>
          </>
        )}

        {/* Slender Upper Torso, Maroon Silk Blouse & Diagonal Draped Pallu */}
        <group ref={womanUpperGroupRef} position={womanUpperOffset}>
          <group ref={womanUpperRef} position={[0, 0.96, 0]}>
            <group position={[0, -0.96, 0]}>
          {/* Fitted Maroon Silk Blouse */}
          <mesh position={[0, 1.13, 0]} scale={[1.08, 1, 0.78]} castShadow>
            <cylinderGeometry args={[0.125, 0.112, 0.32, 20]} />
            <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
          </mesh>

          {/* Diagonal Draped Maroon Silk Saree Pallu across Chest & Left Shoulder */}
          <mesh position={[-0.015, 1.14, 0.018]} rotation={[0.04, 0, 0.56]}>
            <boxGeometry args={[0.125, 0.37, 0.16]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.48} />
          </mesh>
          {/* Antique Gold Zari Border Edge along Front & Shoulder Pallu */}
          <mesh position={[0.032, 1.13, 0.022]} rotation={[0.04, 0, 0.56]}>
            <boxGeometry args={[0.024, 0.38, 0.168]} />
            <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
          </mesh>
          {/* Flowing Pallu Back Drape Behind Left Shoulder */}
          <mesh position={[-0.09, 1.04, -0.105]} rotation={[-0.08, 0, 0.1]}>
            <boxGeometry args={[0.12, 0.46, 0.035]} />
            <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.52} />
          </mesh>

          {/* Ornate Gold Temple / Haram Necklace */}
          <group position={[0, 1.24, 0.055]} rotation={[0.78, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.072, 0.0085, 8, 22]} />
              <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
          <mesh position={[0, 1.165, 0.104]} rotation={[0.12, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.028, 0.032, 12]} />
            <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.2} />
          </mesh>

          {/* Left Arm: Short Blouse Sleeve + Gold Zari Sleeve Cuff + Stacked Maroon & Gold Bangles */}
          <group ref={womanLeftArmRef} position={[-0.162, 1.22, 0]} frustumCulled={false}>
            <mesh position={[0, 0, 0.005]} castShadow frustumCulled={false}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.055, 0.005]} castShadow frustumCulled={false}>
              <cylinderGeometry args={[0.044, 0.041, 0.13, 12]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.115, 0.005]}>
              <cylinderGeometry args={[0.042, 0.042, 0.022, 12]} />
              <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.25, 0.015]} castShadow>
              <cylinderGeometry args={[0.032, 0.026, 0.28, 12]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
            </mesh>
            {[0, 0.016, 0.032].map((dy, idx) => (
              <mesh key={idx} position={[0, -0.365 + dy, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.03, 0.0055, 8, 16]} />
                <meshStandardMaterial
                  color={idx === 1 ? womanAvatar.jewelryColor : '#8e1424'}
                  metalness={idx === 1 ? 0.9 : 0.25}
                  roughness={idx === 1 ? 0.2 : 0.4}
                />
              </mesh>
            ))}
            <mesh position={[0, -0.4, 0.025]}>
              <sphereGeometry args={[0.034, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
            </mesh>
          </group>

          {/* Right Arm: Short Blouse Sleeve + Gold Zari Sleeve Cuff + Stacked Maroon & Gold Bangles */}
          <group ref={womanRightArmRef} position={[0.162, 1.22, 0]} frustumCulled={false}>
            <mesh position={[0, 0, 0.005]} castShadow frustumCulled={false}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.055, 0.005]} castShadow frustumCulled={false}>
              <cylinderGeometry args={[0.044, 0.041, 0.13, 12]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.115, 0.005]}>
              <cylinderGeometry args={[0.042, 0.042, 0.022, 12]} />
              <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.25, 0.015]} castShadow>
              <cylinderGeometry args={[0.032, 0.026, 0.28, 12]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
            </mesh>
            {[0, 0.016, 0.032].map((dy, idx) => (
              <mesh key={idx} position={[0, -0.365 + dy, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.03, 0.0055, 8, 16]} />
                <meshStandardMaterial
                  color={idx === 1 ? womanAvatar.jewelryColor : '#8e1424'}
                  metalness={idx === 1 ? 0.9 : 0.25}
                  roughness={idx === 1 ? 0.2 : 0.4}
                />
              </mesh>
            ))}
            <mesh position={[0, -0.4, 0.025]}>
              <sphereGeometry args={[0.034, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
            </mesh>
          </group>

          {/* Graceful Neck */}
          <mesh position={[0, 1.33, 0]}>
            <cylinderGeometry args={[0.038, 0.044, 0.12, 12]} />
            <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
          </mesh>

          {/* Head, Facial Features, Gold Jhumkas & Center-Parted Dark Wavy Hair */}
          <group ref={womanHeadRef} position={[0, 1.47, 0]}>
            <mesh scale={[0.96, 1.04, 0.98]} castShadow>
              <sphereGeometry args={[0.1, 22, 22]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.72} />
            </mesh>

            <CoupleEyesAndFeatures
              eyebrowColor={womanAvatar.hairColor}
              lipColor="#8e2430"
              bindi={true}
              noseRing={true}
              goldColor={womanAvatar.jewelryColor}
              dreamyEyes={isSeated}
            />

            {/* Gold Bell Jhumka Earrings on Both Ears */}
            {[-0.101, 0.101].map((ex, i) => (
              <group key={i} position={[ex, -0.012, 0.004]}>
                <mesh>
                  <sphereGeometry args={[0.009, 8, 8]} />
                  <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                </mesh>
                <mesh position={[0, -0.018, 0]}>
                  <coneGeometry args={[0.014, 0.024, 10]} />
                  <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                </mesh>
              </group>
            ))}

            {/* Center-Parted Front Hair Arches + Crown + Flowing Long Back Hair */}
            <mesh position={[-0.044, 0.058, 0.012]} rotation={[0, 0, 0.34]} scale={[0.95, 0.72, 1.02]}>
              <sphereGeometry args={[0.068, 14, 14]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
            </mesh>
            <mesh position={[0.044, 0.058, 0.012]} rotation={[0, 0, -0.34]} scale={[0.95, 0.72, 1.02]}>
              <sphereGeometry args={[0.068, 14, 14]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.042, -0.028]} castShadow>
              <sphereGeometry args={[0.106, 16, 16]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
            </mesh>
            {/* Half-tied crown curl & long dark hair cascading down back */}
            <mesh position={[0, -0.025, -0.088]}>
              <sphereGeometry args={[0.062, 12, 12]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.17, -0.078]} rotation={[0.15, 0, 0]} scale={[1.25, 1, 0.65]} castShadow>
              <cylinderGeometry args={[0.068, 0.092, 0.34, 14]} />
              <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
            </mesh>
          </group>
            </group>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* --- MAN (Manjunath Gouda - White Shirt, Dhoti, Chain & Beard) --- */}
      {/* ================================================================= */}
      {showMan && (
      <group ref={manRootRef} position={manPos} rotation={manRot}>
        {!isSeated ? (
          <>
            {/* Tailored White Traditional Dhoti Legs + Black Formal Shoes */}
            <group ref={manLeftLegRef} position={[-0.088, 0.48, 0]}>
              <mesh position={[0, 0.01, 0]} castShadow>
                <cylinderGeometry args={[0.078, 0.068, 0.84, 16]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.36, 0]}>
                <cylinderGeometry args={[0.069, 0.068, 0.032, 16]} />
                <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
              </mesh>
              {/* Black Leather Formal Shoe */}
              <mesh position={[0, -0.435, 0.02]} castShadow>
                <boxGeometry args={[0.092, 0.056, 0.195]} />
                <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
              </mesh>
              <mesh position={[0, -0.468, 0.02]} castShadow>
                <boxGeometry args={[0.096, 0.016, 0.205]} />
                <meshStandardMaterial color="#050507" roughness={0.55} />
              </mesh>
            </group>
            <group ref={manRightLegRef} position={[0.088, 0.48, 0]}>
              <mesh position={[0, 0.01, 0]} castShadow>
                <cylinderGeometry args={[0.078, 0.068, 0.84, 16]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.36, 0]}>
                <cylinderGeometry args={[0.069, 0.068, 0.032, 16]} />
                <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
              </mesh>
              {/* Black Leather Formal Shoe */}
              <mesh position={[0, -0.435, 0.02]} castShadow>
                <boxGeometry args={[0.092, 0.056, 0.195]} />
                <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
              </mesh>
              <mesh position={[0, -0.468, 0.02]} castShadow>
                <boxGeometry args={[0.096, 0.016, 0.205]} />
                <meshStandardMaterial color="#050507" roughness={0.55} />
              </mesh>
            </group>
            {/* Slim Hip Waist Wrap + Vertical Center Pleat Fold (zero floating round hoop at legs) */}
            <mesh position={[0, 0.78, 0]} scale={[1.14, 1, 0.84]} castShadow>
              <cylinderGeometry args={[0.162, 0.168, 0.36, 20]} />
              <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
            </mesh>
            <mesh position={[0.01, 0.72, 0.142]}>
              <boxGeometry args={[0.05, 0.34, 0.016]} />
              <meshStandardMaterial color="#e6e4dc" roughness={0.75} />
            </mesh>
          </>
        ) : (
          <>
            {isWalkingToSofa && (
              <group ref={manStandingVisualRef} position={[0, -0.35, 0]} frustumCulled={false}>
                <group ref={manWalkLeftLegRef} position={[-0.088, 0.48, 0]} frustumCulled={false}>
                  <mesh position={[0, 0.01, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.078, 0.068, 0.84, 16]} />
                    <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                  </mesh>
                  <mesh position={[0, -0.36, 0]} frustumCulled={false}>
                    <cylinderGeometry args={[0.069, 0.068, 0.032, 16]} />
                    <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
                  </mesh>
                  <mesh position={[0, -0.435, 0.02]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.092, 0.056, 0.195]} />
                    <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
                  </mesh>
                  <mesh position={[0, -0.468, 0.02]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.096, 0.016, 0.205]} />
                    <meshStandardMaterial color="#050507" roughness={0.55} />
                  </mesh>
                </group>
                <group ref={manWalkRightLegRef} position={[0.088, 0.48, 0]} frustumCulled={false}>
                  <mesh position={[0, 0.01, 0]} castShadow frustumCulled={false}>
                    <cylinderGeometry args={[0.078, 0.068, 0.84, 16]} />
                    <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                  </mesh>
                  <mesh position={[0, -0.36, 0]} frustumCulled={false}>
                    <cylinderGeometry args={[0.069, 0.068, 0.032, 16]} />
                    <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
                  </mesh>
                  <mesh position={[0, -0.435, 0.02]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.092, 0.056, 0.195]} />
                    <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
                  </mesh>
                  <mesh position={[0, -0.468, 0.02]} castShadow frustumCulled={false}>
                    <boxGeometry args={[0.096, 0.016, 0.205]} />
                    <meshStandardMaterial color="#050507" roughness={0.55} />
                  </mesh>
                </group>
                <mesh position={[0, 0.78, 0]} scale={[1.14, 1, 0.84]} castShadow frustumCulled={false}>
                  <cylinderGeometry args={[0.162, 0.168, 0.36, 20]} />
                  <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                </mesh>
                <mesh position={[0.01, 0.72, 0.142]} frustumCulled={false}>
                  <boxGeometry args={[0.05, 0.34, 0.016]} />
                  <meshStandardMaterial color="#e6e4dc" roughness={0.75} />
                </mesh>
              </group>
            )}
            {/* Seated Traditional White Dhoti Drape over Sofa Cushion + Black Shoes */}
            <group ref={manSeatedVisualRef} visible={!isWalkingToSofa}>
              <mesh position={[0, 0.63, 0.22]} castShadow receiveShadow>
                <boxGeometry args={[0.37, 0.14, 0.58]} />
                <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
              </mesh>
              {[-0.1, 0.1].map((lx, idx) => (
                <group key={idx} position={[lx, 0, 0]}>
                  <mesh position={[0, 0.35, 0.55]} castShadow>
                    <cylinderGeometry args={[0.082, 0.072, 0.54, 14]} />
                    <meshStandardMaterial color={manAvatar.dhotiColor} roughness={0.72} />
                  </mesh>
                  <mesh position={[0, 0.12, 0.55]}>
                    <cylinderGeometry args={[0.073, 0.072, 0.032, 14]} />
                    <meshStandardMaterial color={manAvatar.zariKasavuColor} roughness={0.5} />
                  </mesh>
                  <mesh position={[0, 0.045, 0.61]} castShadow>
                    <boxGeometry args={[0.092, 0.056, 0.195]} />
                    <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.012, 0.61]} castShadow>
                    <boxGeometry args={[0.096, 0.016, 0.205]} />
                    <meshStandardMaterial color="#050507" roughness={0.55} />
                  </mesh>
                </group>
              ))}
            </group>
          </>
        )}

        {/* Normal Balanced Upper Body — Crisp White Full-Sleeve Formal Shirt & Silver Chain */}
        <group ref={manUpperGroupRef} position={manUpperOffset}>
          {/* Shirt Chest & Trim Midsection (Natural Realistic Proportions) */}
          <mesh position={[0, 1.29, 0]} scale={[1.14, 1, 0.64]} castShadow>
            <cylinderGeometry args={[0.185, 0.165, 0.48, 20]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
          </mesh>
          <mesh position={[0, 1.0, 0]} scale={[1.1, 1, 0.68]} castShadow>
            <cylinderGeometry args={[0.165, 0.17, 0.22, 18]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.5} />
          </mesh>

          {/* Left Chest Patch Pocket */}
          <mesh position={[0.088, 1.36, 0.118]}>
            <boxGeometry args={[0.072, 0.082, 0.01]} />
            <meshStandardMaterial color="#eceff2" roughness={0.5} />
          </mesh>

          {/* Center Button Placket & Mother-of-Pearl Buttons */}
          <mesh position={[0, 1.24, 0.118]}>
            <boxGeometry args={[0.026, 0.44, 0.01]} />
            <meshStandardMaterial color="#eef0f3" roughness={0.45} />
          </mesh>
          {[1.4, 1.31, 1.22, 1.13].map((by, idx) => (
            <mesh key={idx} position={[0, by, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.007, 0.007, 0.005, 8]} />
              <meshStandardMaterial color="#d6d3d1" roughness={0.25} />
            </mesh>
          ))}

          {/* Open Spread Shirt Collar & Smooth V-Neck Skin Opening */}
          <mesh position={[0, 1.515, 0.056]} scale={[0.72, 1.0, 0.68]}>
            <sphereGeometry args={[0.056, 12, 12]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
          </mesh>
          <mesh position={[-0.048, 1.545, 0.054]} rotation={[0.15, 0.32, -0.34]}>
            <boxGeometry args={[0.042, 0.066, 0.022]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.42} />
          </mesh>
          <mesh position={[0.048, 1.545, 0.054]} rotation={[0.15, -0.32, 0.34]}>
            <boxGeometry args={[0.042, 0.066, 0.022]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.565, -0.012]}>
            <cylinderGeometry args={[0.066, 0.074, 0.052, 16, 1, false, Math.PI * 0.38, Math.PI * 1.24]} />
            <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.42} />
          </mesh>

          {/* Subtle Silver Chain & Pendant Visible Inside Open Shirt Collar */}
          <mesh position={[0, 1.525, 0.055]} rotation={[0.92, 0, 0]}>
            <torusGeometry args={[0.052, 0.004, 8, 18]} />
            <meshStandardMaterial color={manAvatar.chainColor} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 1.482, 0.095]}>
            <boxGeometry args={[0.014, 0.02, 0.006]} />
            <meshStandardMaterial color={manAvatar.chainColor} metalness={0.95} roughness={0.15} />
          </mesh>

          {/* Natural Left White Shirt Sleeve + Elbow Forearm + Buttoned Cuff */}
          <group ref={manLeftArmRef} position={[-0.23, 1.46, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.062, 12, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.15, 0.008]} castShadow>
              <cylinderGeometry args={[0.056, 0.048, 0.27, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            <group ref={manLeftForearmRef} position={[0, -0.26, 0.012]}>
              <mesh position={[0, -0.11, 0.008]} castShadow>
                <cylinderGeometry args={[0.046, 0.038, 0.22, 12]} />
                <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.21, 0.013]}>
                <cylinderGeometry args={[0.04, 0.04, 0.045, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.265, 0.02]}>
                <sphereGeometry args={[0.042, 10, 10]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
              </mesh>
            </group>
          </group>

          {/* Natural Right White Shirt Sleeve + Buttoned Cuff + Red/Silver Wristband */}
          <group ref={manRightArmRef} position={[0.23, 1.46, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.062, 12, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.15, 0.008]} castShadow>
              <cylinderGeometry args={[0.056, 0.048, 0.27, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.37, 0.02]} castShadow>
              <cylinderGeometry args={[0.046, 0.038, 0.22, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.47, 0.025]}>
              <cylinderGeometry args={[0.04, 0.04, 0.045, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            {/* Silver Kada & Festive Thread on Right Wrist */}
            <mesh position={[0, -0.495, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.038, 0.005, 8, 16]} />
              <meshStandardMaterial color="#d1d5db" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.485, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.039, 0.004, 8, 16]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.525, 0.032]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
            </mesh>
          </group>

          {/* Natural Neck */}
          <mesh position={[0, 1.59, 0.008]}>
            <cylinderGeometry args={[0.056, 0.064, 0.18, 14]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
          </mesh>

          {/* Head, Expressive Features, Short Full Beard & Natural Neat Black Hair */}
          <group ref={manHeadRef} position={[0, 1.74, 0]}>
            <mesh scale={[0.96, 1.08, 1.0]} castShadow>
              <sphereGeometry args={[0.108, 22, 22]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.74} />
            </mesh>

            {/* Ears */}
            {[-0.104, 0.104].map((ex, i) => (
              <mesh key={i} position={[ex, -0.008, 0]} scale={[0.45, 0.9, 0.65]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
              </mesh>
            ))}

            <CoupleEyesAndFeatures
              eyebrowColor={manAvatar.hairColor}
              lipColor="#703d34"
              bindi={false}
              noseRing={false}
            />

            {/* Connected Groomed Beard & Sculpted Mustache with Attached Side Connectors */}
            {manAvatar.hasBeard && (
              <group>
                {/* Sculpted Mustache above Upper Lip + Corner Connectors down into Beard */}
                {[-1, 1].map((side) => (
                  <group key={`c_stache_conn_${side}`}>
                    <mesh
                      position={[side * 0.015, -0.029, 0.101]}
                      rotation={[0, 0, side * -0.18]}
                      scale={[1.55, 0.44, 0.65]}
                    >
                      <sphereGeometry args={[0.012, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                    {/* Descending Mustache-to-Beard Edge Connector framing Mouth Corners */}
                    <mesh
                      position={[side * 0.034, -0.051, 0.088]}
                      rotation={[0.28, side * 0.35, side * 0.18]}
                      scale={[0.52, 1.88, 0.55]}
                    >
                      <sphereGeometry args={[0.012, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                    {/* Continuous Cheek/Jawline Beard Strip from Sideburn into Chin & Mustache Corner */}
                    <mesh
                      position={[side * 0.069, -0.062, 0.044]}
                      rotation={[0.38, side * 0.62, side * 0.25]}
                      scale={[0.52, 0.92, 2.3]}
                    >
                      <sphereGeometry args={[0.02, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                    </mesh>
                  </group>
                ))}
                {/* Connected Lower-Jaw & Chin Beard leaving Upper/Lower Lips Clearly Visible */}
                <mesh position={[0, -0.083, 0.016]} scale={[0.98, 0.36, 0.94]}>
                  <sphereGeometry args={[0.096, 16, 16]} />
                  <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                </mesh>
                <mesh position={[0, -0.082, 0.055]} scale={[1.06, 0.44, 0.8]}>
                  <sphereGeometry args={[0.052, 14, 14]} />
                  <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                </mesh>
                {[-0.091, 0.091].map((sx, idx) => (
                  <mesh key={`c_sideburn_${idx}`} position={[sx, -0.035, -0.008]}>
                    <boxGeometry args={[0.016, 0.07, 0.03]} />
                    <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                  </mesh>
                ))}
              </group>
            )}

            {/* Neat Full-Top Tapered Black Hair */}
            <mesh position={[0, 0.062, -0.016]} scale={[1.0, 0.88, 1.04]} castShadow>
              <sphereGeometry args={[0.112, 16, 16]} />
              <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.102, 0.025]} scale={[1.15, 0.62, 0.9]} castShadow>
              <sphereGeometry args={[0.088, 14, 14]} />
              <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
            </mesh>
          </group>
        </group>
      </group>
      )}
    </group>
  );
});
