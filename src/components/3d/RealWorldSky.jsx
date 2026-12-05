import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { getSoftParticleTexture } from '../../utils/textures';

export const ATMOSPHERE_CONFIGS = {
  day: {
    label: 'Daylight',
    bgColor: '#b7daf5',
    fogColor: '#cfe7f7',
    fogNear: 95,
    fogFar: 255,
    sunPosition: [72, 46, 62],
    skyProps: { turbidity: 1.8, rayleigh: 0.72, mieCoefficient: 0.004, mieDirectionalG: 0.8 },
    cloudColor: '#ffffff',
    cloudOpacity: 0.94,
    ambientIntensity: 0.55,
    ambientColor: '#fffdf8',
    hemiSky: '#bae6fd',
    hemiGround: '#4d6f32',
    hemiIntensity: 0.95,
    sunLightPos: [34, 42, 26],
    sunLightIntensity: 1.95,
    sunLightColor: '#fff5da',
    fillLightPos: [-20, 14, -18],
    fillLightIntensity: 0.45,
    fillLightColor: '#bfdbfe',
    envTopColor: '#7dd3fc',
    envGroundColor: '#4a6e30',
    envSunColor: '#fffbeb',
    lampIntensity: 0.12
  },
  sunset: {
    label: 'Golden Sunset',
    bgColor: '#f2b88a',
    fogColor: '#eab996',
    fogNear: 85,
    fogFar: 235,
    sunPosition: [95, 8.5, 42],
    skyProps: { turbidity: 7.2, rayleigh: 2.5, mieCoefficient: 0.009, mieDirectionalG: 0.86 },
    cloudColor: '#ffe4cc',
    cloudOpacity: 0.9,
    ambientIntensity: 0.48,
    ambientColor: '#ffe8d6',
    hemiSky: '#fdba74',
    hemiGround: '#4a3d28',
    hemiIntensity: 0.78,
    sunLightPos: [44, 16, 22],
    sunLightIntensity: 1.65,
    sunLightColor: '#fdba74',
    fillLightPos: [-18, 12, -14],
    fillLightIntensity: 0.45,
    fillLightColor: '#c4b5fd',
    envTopColor: '#fb923c',
    envGroundColor: '#3f3622',
    envSunColor: '#fef08a',
    lampIntensity: 1.15
  },
  night: {
    label: 'Evening Night',
    bgColor: '#111629',
    fogColor: '#141a30',
    fogNear: 75,
    fogFar: 210,
    sunPosition: null,
    skyProps: null,
    cloudColor: '#334155',
    cloudOpacity: 0.42,
    ambientIntensity: 0.65,
    ambientColor: '#dbeafe',
    hemiSky: '#475569',
    hemiGround: '#1e2b1b',
    hemiIntensity: 0.6,
    sunLightPos: [-16, 28, 14],
    sunLightIntensity: 0.85,
    sunLightColor: '#c7d2fe',
    fillLightPos: [12, 16, 12],
    fillLightIntensity: 0.42,
    fillLightColor: '#fef3c7',
    envTopColor: '#1e293b',
    envGroundColor: '#1a2e19',
    envSunColor: '#e0e7ff',
    lampIntensity: 1.6
  }
};

const CLOUD_LAYOUT = [
  [-95, 42, -75, 1.4, 0.55],
  [-42, 46, -98, 1.65, 0.45],
  [28, 44, -85, 1.5, 0.6],
  [92, 40, -68, 1.35, 0.4],
  [-110, 48, -10, 1.55, 0.5],
  [-65, 52, 55, 1.45, 0.62],
  [18, 50, 75, 1.6, 0.48],
  [85, 45, 42, 1.4, 0.55],
  [-15, 47, -125, 1.85, 0.42],
  [65, 51, -118, 1.5, 0.52],
  [-120, 44, 65, 1.45, 0.46],
  [115, 49, -18, 1.6, 0.5]
];

function CloudCluster({ position, scale, color, opacity, speed, animate = true, segments = 8 }) {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (!animate || !groupRef.current) return;
    groupRef.current.position.x += Math.min(delta, 0.05) * speed;
    if (groupRef.current.position.x > 145) {
      groupRef.current.position.x = -145;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={[scale, scale * 0.68, scale]}>
      {[
        [0, 0, 0, 5.2],
        [-4.2, -0.5, 0.6, 3.8],
        [4.4, -0.4, -0.5, 4.1],
        [-2.0, 1.2, -0.8, 3.6],
        [2.2, 1.0, 0.9, 3.5]
      ].map(([cx, cy, cz, r], idx) => (
        <mesh key={idx} position={[cx, cy, cz]}>
          <sphereGeometry args={[r, segments, Math.max(6, segments - 2)]} />
          <meshStandardMaterial
            color={color}
            roughness={1}
            metalness={0}
            transparent
            opacity={opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

const BIRD_ROUTES = [
  { cx: 14, cy: 17, cz: -18, radius: 18, speed: 0.28, phase: 0 },
  { cx: 14, cy: 17.8, cz: -18, radius: 19.5, speed: 0.28, phase: 0.42 },
  { cx: 14, cy: 16.5, cz: -18, radius: 16.5, speed: 0.28, phase: 0.85 },
  { cx: -32, cy: 20, cz: 10, radius: 22, speed: 0.24, phase: 2.1 },
  { cx: -32, cy: 20.9, cz: 10, radius: 23.2, speed: 0.24, phase: 2.55 },
  { cx: 48, cy: 18.5, cz: -8, radius: 24, speed: 0.26, phase: 4.2 }
];

function GlidingBird({ route, animate = true }) {
  const birdRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();

  useFrame((state) => {
    if (!animate) return;
    const t = state.clock.getElapsedTime();
    const angle = route.phase + t * route.speed;
    if (birdRef.current) {
      const bx = route.cx + Math.cos(angle) * route.radius;
      const bz = route.cz + Math.sin(angle) * route.radius;
      birdRef.current.position.set(bx, route.cy + Math.sin(t * 1.3 + route.phase) * 0.45, bz);
      birdRef.current.rotation.y = -angle;
    }
    const flap = Math.sin(t * 7.5 + route.phase * 4) * 0.55;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group ref={birdRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.055, 0.36, 5]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      <mesh ref={leftWingRef} position={[-0.22, 0.02, 0]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.42, 0.015, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh ref={rightWingRef} position={[0.22, 0.02, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.42, 0.015, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
    </group>
  );
}

function NightStarsAndMoon({ count = 420 }) {
  const starTex = useMemo(() => getSoftParticleTexture(), []);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.46;
      const r = 135 + Math.random() * 45;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) + 8;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, [count]);

  return (
    <group>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.65}
          map={starTex}
          alphaTest={0.01}
          color="#fef3c7"
          transparent
          opacity={0.9}
          fog={false}
          depthWrite={false}
        />
      </points>
      <mesh position={[-65, 58, -82]}>
        <sphereGeometry args={[3.4, 24, 24]} />
        <meshBasicMaterial color="#fef9c3" fog={false} />
      </mesh>
    </group>
  );
}

/**
 * Physical Sky Dome, Sun/Moon Illumination, Offline IBL Reflections, Drifting Clouds & Birds
 */
function RealWorldSky({
  atmosphereMode = 'day',
  qualityPreset = null,
  isInteriorFocus = false
}) {
  const cfg = ATMOSPHERE_CONFIGS[atmosphereMode] || ATMOSPHERE_CONFIGS.day;
  const isLowEnd = qualityPreset?.lowEndMode ?? true;
  const shadowSize = qualityPreset?.shadowMapSize ?? 256;
  const castShadows = qualityPreset?.shadows ?? false;
  const enableEnv = qualityPreset?.enableEnv ?? false;
  const cloudCount = qualityPreset?.cloudCount ?? 2;
  const birdCount = qualityPreset?.birdCount ?? 0;
  const ambientInt = isInteriorFocus
    ? Math.max(atmosphereMode === 'night' ? 0.96 : 0.86, cfg.ambientIntensity)
    : cfg.ambientIntensity;
  const hemiInt = isInteriorFocus ? Math.max(1.08, cfg.hemiIntensity) : cfg.hemiIntensity;

  return (
    <>
      <color attach="background" args={[cfg.bgColor]} />
      <fog attach="fog" args={[cfg.fogColor, cfg.fogNear, cfg.fogFar]} />

      {cfg.sunPosition && cfg.skyProps && (
        <Sky
          distance={450}
          sunPosition={cfg.sunPosition}
          turbidity={cfg.skyProps.turbidity}
          rayleigh={cfg.skyProps.rayleigh}
          mieCoefficient={cfg.skyProps.mieCoefficient}
          mieDirectionalG={cfg.skyProps.mieDirectionalG}
        />
      )}

      {atmosphereMode === 'night' && <NightStarsAndMoon count={isLowEnd ? 120 : 380} />}

      {/* 100% Offline Procedural Outdoor Cubemap Reflections for Cars, Glass & Water */}
      {enableEnv && (
        <Environment frames={1} resolution={128}>
          <mesh scale={[40, 40, 40]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color={cfg.envTopColor} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, -10, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[80, 80]} />
            <meshBasicMaterial color={cfg.envGroundColor} />
          </mesh>
          <mesh position={[12, 16, 12]}>
            <sphereGeometry args={[4.5, 10, 10]} />
            <meshBasicMaterial color={cfg.envSunColor} />
          </mesh>
        </Environment>
      )}

      {/* Natural Sky + Earth Bounce Illumination */}
      <ambientLight intensity={ambientInt} color={cfg.ambientColor} />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, hemiInt]} />

      {/* Main Sunlight / Moonlight Key Light */}
      <directionalLight
        position={cfg.sunLightPos}
        intensity={isLowEnd ? cfg.sunLightIntensity * 1.12 : cfg.sunLightIntensity}
        color={cfg.sunLightColor}
        castShadow={castShadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-camera-near={0.5}
        shadow-camera-far={125}
        shadow-camera-left={-52}
        shadow-camera-right={52}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
      />

      {/* Opposite Soft Sky Fill Light (skipped in low-end mode to save shader passes) */}
      {!isLowEnd && (
        <directionalLight
          position={cfg.fillLightPos}
          intensity={cfg.fillLightIntensity}
          color={cfg.fillLightColor}
        />
      )}

      {/* Drifting Volumetric-Style Puffy Clouds */}
      {CLOUD_LAYOUT.slice(0, cloudCount).map(([cx, cy, cz, sc, sp], idx) => (
        <CloudCluster
          key={idx}
          position={[cx, cy, cz]}
          scale={sc}
          speed={sp}
          color={cfg.cloudColor}
          opacity={cfg.cloudOpacity}
          animate={!isInteriorFocus}
          segments={isLowEnd ? 7 : 11}
        />
      ))}

      {/* Soaring Birds Gliding Overhead in Daylight & Sunset */}
      {atmosphereMode !== 'night' &&
        !isInteriorFocus &&
        BIRD_ROUTES.slice(0, birdCount).map((route, idx) => (
          <GlidingBird key={idx} route={route} animate={!isInteriorFocus} />
        ))}
    </>
  );
}

export default React.memo(RealWorldSky);
