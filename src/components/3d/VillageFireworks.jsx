import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getSoftParticleTexture } from '../../utils/textures';
import { soundManager } from '../../utils/audio';

const ROCKET_SLOTS = 6;
const TRAIL_PER_ROCKET = 12;
const SPARKS_PER_BURST = 44;

const LAUNCH_PADS = [
  [-24, -18],
  [24, -16],
  [-18, 22],
  [20, 20],
  [0, -28],
  [-28, 4]
];

const BURST_PALETTES = [
  ['#fde047', '#f43f5e'],
  ['#38bdf8', '#f8fafc'],
  ['#e879f9', '#fbbf24'],
  ['#ef4444', '#fef08a'],
  ['#34d399', '#fde68a'],
  ['#fb7185', '#fef3c7']
];

let cachedSkyBannerTex = null;

function createAnniversarySkyTexture() {
  if (cachedSkyBannerTex) return cachedSkyBannerTex;

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 210;
  const ctx = canvas.getContext('2d');

  // Soft elliptical stardust halo that fades completely before canvas edges (zero box seam)
  ctx.save();
  ctx.translate(384, 105);
  ctx.scale(2.15, 0.65);
  const rad = ctx.createRadialGradient(0, 0, 10, 0, 0, 145);
  rad.addColorStop(0, 'rgba(34, 10, 38, 0.52)');
  rad.addColorStop(0.55, 'rgba(20, 8, 28, 0.22)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lightweight stardust sparkles flanking the text
  for (let i = 0; i < 32; i++) {
    const sx = 40 + ((i * 73) % 688);
    const sy = 20 + ((i * 41) % 170);
    const r = 1 + (i % 2);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(251, 113, 133, 0.8)';
    ctx.fillRect(sx, sy, r * 2, r * 2);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const gradTop = ctx.createLinearGradient(0, 52, 0, 98);
  gradTop.addColorStop(0, '#fffbeb');
  gradTop.addColorStop(0.55, '#fde047');
  gradTop.addColorStop(1, '#f59e0b');

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.strokeText('HAPPY ANNIVERSARY', 384, 76);
  ctx.fillStyle = gradTop;
  ctx.fillText('HAPPY ANNIVERSARY', 384, 76);

  const gradNames = ctx.createLinearGradient(0, 118, 0, 162);
  gradNames.addColorStop(0, '#ffe4e6');
  gradNames.addColorStop(0.5, '#f472b6');
  gradNames.addColorStop(1, '#fde047');

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.strokeText('MANJU AND KAVYA', 384, 139);
  ctx.fillStyle = gradNames;
  ctx.fillText('MANJU AND KAVYA', 384, 139);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  cachedSkyBannerTex = tex;
  return tex;
}

/**
 * High-Performance 3D Aerial Sky Rockets & Fireworks Celebration
 * Fires 4 sequential opening sky shots before revealing "HAPPY ANNIVERSARY MANJU AND KAVYA"
 */
function VillageFireworks({
  active = false,
  introShotCount = 4,
  canRevealWish = true,
  qualityPreset = null
}) {
  const { camera } = useThree();
  const softTex = useMemo(() => getSoftParticleTexture(), []);
  const bannerTex = useMemo(() => createAnniversarySkyTexture(), []);
  const bannerRef = useRef();
  const bannerMatRef = useRef();
  const flashLightRef = useRef();
  const trailGeoRef = useRef();
  const sparkGeoRef = useRef();

  const isLowEnd = qualityPreset?.lowEndMode ?? true;
  const enableFlashLight = Boolean(qualityPreset?.enableExtraLights);
  const activeRockets = isLowEnd ? 4 : ROCKET_SLOTS;
  const activeTrailPts = qualityPreset?.fireworkTrail ?? 6;
  const activeSparks = qualityPreset?.fireworkSparks ?? 16;

  const totalTrailPts = ROCKET_SLOTS * TRAIL_PER_ROCKET;
  const totalSparkPts = ROCKET_SLOTS * SPARKS_PER_BURST;

  const { trailPos, trailCol, sparkPos, sparkCol, stateRef } = useMemo(() => {
    const rockets = Array.from({ length: ROCKET_SLOTS }).map((_, i) => ({
      slot: i,
      phase: 'waiting',
      timer: i < 4 ? 0.05 + i * 0.55 : 0.25,
      x: 0,
      y: -50,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      apexY: 27,
      burstAge: 0,
      c1: new THREE.Color('#fde047'),
      c2: new THREE.Color('#f43f5e'),
      trail: Array.from({ length: TRAIL_PER_ROCKET }).map(() => ({ x: 0, y: -50, z: 0 })),
      sparks: Array.from({ length: SPARKS_PER_BURST }).map(() => ({
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        alt: false
      }))
    }));

    return {
      trailPos: new Float32Array(totalTrailPts * 3).fill(-100),
      trailCol: new Float32Array(totalTrailPts * 3),
      sparkPos: new Float32Array(totalSparkPts * 3).fill(-100),
      sparkCol: new Float32Array(totalSparkPts * 3),
      stateRef: {
        rockets,
        flashIntensity: 0,
        burstCount: 0,
        statementRevealed: false,
        bannerOpacity: 0
      }
    };
  }, [totalTrailPts, totalSparkPts]);

  useEffect(() => {
    if (!active) {
      stateRef.burstCount = 0;
      stateRef.statementRevealed = false;
      stateRef.bannerOpacity = 0;
      if (bannerRef.current) bannerRef.current.visible = false;
      if (bannerMatRef.current) bannerMatRef.current.opacity = 0;
      return;
    }

    stateRef.burstCount = 0;
    stateRef.statementRevealed = false;
    stateRef.bannerOpacity = 0;
    stateRef.flashIntensity = 0;
    if (bannerRef.current) bannerRef.current.visible = false;
    if (bannerMatRef.current) bannerMatRef.current.opacity = 0;

    stateRef.rockets.forEach((rk, i) => {
      rk.phase = 'waiting';
      rk.timer = i < introShotCount ? 0.05 + i * 0.55 : 0.25;
      rk.trail.forEach((tp) => {
        tp.y = -120;
      });
      rk.sparks.forEach((sp) => {
        sp.y = -120;
      });
    });
  }, [active, introShotCount, stateRef]);

  useFrame((_, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.05);

    if (canRevealWish && !stateRef.statementRevealed && stateRef.burstCount >= introShotCount) {
      stateRef.statementRevealed = true;
    }

    if (canRevealWish && stateRef.statementRevealed) {
      stateRef.bannerOpacity = Math.min(1, stateRef.bannerOpacity + dt * 1.45);
    } else {
      stateRef.bannerOpacity = 0;
    }

    if (bannerRef.current) {
      bannerRef.current.visible = stateRef.bannerOpacity > 0.01;
      bannerRef.current.lookAt(camera.position.x, camera.position.y, camera.position.z);
    }
    if (bannerMatRef.current) {
      bannerMatRef.current.opacity = stateRef.bannerOpacity;
    }

    stateRef.flashIntensity = Math.max(0, stateRef.flashIntensity - dt * 4.5);

    for (let rIdx = 0; rIdx < activeRockets; rIdx++) {
      const rk = stateRef.rockets[rIdx];
      if (rk.phase === 'waiting') {
        if (rk.slot >= introShotCount && stateRef.burstCount < introShotCount) {
          continue;
        }
        rk.timer -= dt;
        if (rk.timer <= 0) {
          const pad = LAUNCH_PADS[rk.slot % LAUNCH_PADS.length];
          const pal = BURST_PALETTES[(rk.slot + Math.floor(Math.random() * 6)) % BURST_PALETTES.length];
          rk.x = pad[0] + (Math.random() - 0.5) * 6;
          rk.y = 0.5;
          rk.z = pad[1] + (Math.random() - 0.5) * 6;
          rk.vx = (Math.random() - 0.5) * 3.0;
          rk.vy = 23 + Math.random() * 6;
          rk.vz = (Math.random() - 0.5) * 3.0;
          rk.apexY = 23 + Math.random() * 8;
          rk.c1.set(pal[0]);
          rk.c2.set(pal[1]);
          for (let tIdx = 0; tIdx < activeTrailPts; tIdx++) {
            rk.trail[tIdx].x = rk.x;
            rk.trail[tIdx].y = rk.y;
            rk.trail[tIdx].z = rk.z;
          }
          rk.phase = 'ascending';
          soundManager.playFireworkLaunch();
        }
      } else if (rk.phase === 'ascending') {
        rk.x += rk.vx * dt;
        rk.y += rk.vy * dt;
        rk.z += rk.vz * dt;
        rk.vy -= 4.2 * dt;

        for (let tIdx = activeTrailPts - 1; tIdx > 0; tIdx--) {
          rk.trail[tIdx].x = rk.trail[tIdx - 1].x;
          rk.trail[tIdx].y = rk.trail[tIdx - 1].y;
          rk.trail[tIdx].z = rk.trail[tIdx - 1].z;
        }
        rk.trail[0].x = rk.x;
        rk.trail[0].y = rk.y;
        rk.trail[0].z = rk.z;

        if (rk.y >= rk.apexY || rk.vy <= 3.5) {
          rk.phase = 'burst';
          rk.burstAge = 0;
          stateRef.flashIntensity = Math.min(4.2, stateRef.flashIntensity + 2.4);
          stateRef.burstCount += 1;
          soundManager.playFireworkBurst();

          if (canRevealWish && !stateRef.statementRevealed && stateRef.burstCount >= introShotCount) {
            stateRef.statementRevealed = true;
          }

          for (let tIdx = 0; tIdx < activeTrailPts; tIdx++) {
            rk.trail[tIdx].y = -120;
          }

          for (let s = 0; s < activeSparks; s++) {
            const sp = rk.sparks[s];
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = 10 + Math.random() * 11;
            sp.x = rk.x;
            sp.y = rk.y;
            sp.z = rk.z;
            sp.vx = Math.sin(phi) * Math.cos(theta) * speed;
            sp.vy = Math.cos(phi) * speed + 2.0;
            sp.vz = Math.sin(phi) * Math.sin(theta) * speed;
            sp.alt = s % 2 === 0;
          }
        }
      } else if (rk.phase === 'burst') {
        rk.burstAge += dt;
        const drag = Math.pow(0.32, dt);
        for (let s = 0; s < activeSparks; s++) {
          const sp = rk.sparks[s];
          sp.vx *= drag;
          sp.vy = sp.vy * drag - 5.2 * dt;
          sp.vz *= drag;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.z += sp.vz * dt;
        }

        if (rk.burstAge >= 1.95) {
          rk.phase = 'waiting';
          rk.timer = 0.25 + Math.random() * 0.7;
          for (let s = 0; s < activeSparks; s++) {
            rk.sparks[s].y = -120;
          }
        }
      }

      const tOffset = rk.slot * TRAIL_PER_ROCKET;
      for (let tIdx = 0; tIdx < activeTrailPts; tIdx++) {
        const idx3 = (tOffset + tIdx) * 3;
        const tp = rk.trail[tIdx];
        const fade = rk.phase === 'ascending' ? Math.max(0, 1 - tIdx / activeTrailPts) : 0;
        trailPos[idx3] = tp.x;
        trailPos[idx3 + 1] = tp.y;
        trailPos[idx3 + 2] = tp.z;
        trailCol[idx3] = rk.c1.r * fade;
        trailCol[idx3 + 1] = rk.c1.g * fade;
        trailCol[idx3 + 2] = rk.c1.b * fade;
      }

      const sOffset = rk.slot * SPARKS_PER_BURST;
      const lifeFade = rk.phase === 'burst' ? Math.max(0, 1 - rk.burstAge / 1.95) : 0;
      for (let s = 0; s < activeSparks; s++) {
        const idx3 = (sOffset + s) * 3;
        const sp = rk.sparks[s];
        const col = sp.alt ? rk.c1 : rk.c2;
        sparkPos[idx3] = sp.x;
        sparkPos[idx3 + 1] = sp.y;
        sparkPos[idx3 + 2] = sp.z;
        sparkCol[idx3] = col.r * lifeFade;
        sparkCol[idx3 + 1] = col.g * lifeFade;
        sparkCol[idx3 + 2] = col.b * lifeFade;
      }
    }

    if (trailGeoRef.current) {
      trailGeoRef.current.attributes.position.needsUpdate = true;
      trailGeoRef.current.attributes.color.needsUpdate = true;
    }
    if (sparkGeoRef.current) {
      sparkGeoRef.current.attributes.position.needsUpdate = true;
      sparkGeoRef.current.attributes.color.needsUpdate = true;
    }
    if (flashLightRef.current) {
      flashLightRef.current.intensity = stateRef.flashIntensity;
    }
  });

  if (!active) return null;

  return (
    <group>
      {/* Dynamic Sky Burst Illuminating Flash Light (High tier only) */}
      {enableFlashLight && (
        <pointLight
          ref={flashLightRef}
          position={[0, 30, -6]}
          intensity={0}
          distance={110}
          decay={1.5}
          color="#fde68a"
        />
      )}

      {/* Rising Sky Rocket Streams */}
      <points frustumCulled={false}>
        <bufferGeometry ref={trailGeoRef}>
          <bufferAttribute
            attach="attributes-position"
            count={totalTrailPts}
            array={trailPos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={totalTrailPts}
            array={trailCol}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.65}
          map={softTex}
          alphaTest={0.01}
          vertexColors
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Exploding Starburst Firework Showers */}
      <points frustumCulled={false}>
        <bufferGeometry ref={sparkGeoRef}>
          <bufferAttribute
            attach="attributes-position"
            count={totalSparkPts}
            array={sparkPos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={totalSparkPts}
            array={sparkCol}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={2.3}
          map={softTex}
          alphaTest={0.01}
          vertexColors
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Luminous 3D Upper-Case Anniversary Sky Display (sole wishing displayed in sky after sky shots) */}
      <mesh ref={bannerRef} position={[0, 28.5, -4]} visible={false}>
        <planeGeometry args={[44, 12]} />
        <meshBasicMaterial
          ref={bannerMatRef}
          map={bannerTex}
          transparent
          opacity={0}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default React.memo(VillageFireworks);
