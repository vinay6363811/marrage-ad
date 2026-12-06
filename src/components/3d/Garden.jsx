import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getGardenGrassTexture,
  getSoftParticleTexture,
  getStonePavingTexture,
  getWaterRippleTexture
} from '../../utils/textures';
import VariedTree from './Trees';
import { ParkingBay } from './Vehicles';

// --- FLOWERING GARDEN BED / SHRUB CLUSTER ---
function FlowerBed({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  length = 2.4,
  flowerColors = ['#e11d48', '#f472b6', '#fef08a']
}) {
  const numClusters = Math.max(3, Math.floor(length * 2.0));
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[length, 0.08, 0.72]} />
        <meshStandardMaterial color="#3b2618" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.05, 0.37]} receiveShadow>
        <boxGeometry args={[length + 0.08, 0.1, 0.06]} />
        <meshStandardMaterial color="#78716c" roughness={0.85} />
      </mesh>

      {Array.from({ length: numClusters }).map((_, idx) => {
        const offset = -length / 2 + 0.25 + (idx * (length - 0.5)) / Math.max(1, numClusters - 1);
        const fColor = flowerColors[idx % flowerColors.length];
        return (
          <group key={idx} position={[offset, 0.22, idx % 2 === 0 ? 0.05 : -0.05]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.26, 1]} />
              <meshStandardMaterial color="#166534" roughness={0.85} />
            </mesh>
            {[
              [0, 0.2, 0.08],
              [-0.12, 0.15, -0.05],
              [0.12, 0.16, 0.04]
            ].map(([fx, fy, fz], fi) => (
              <mesh key={fi} position={[fx, fy, fz]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshStandardMaterial color={fColor} roughness={0.4} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

// --- ROMANTIC WOODEN GARDEN BENCH ---
function GardenBench({ position = [-10.5, 0, 14.5], rotation = [0, 0.55, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {[-0.65, 0.65].map((bx, idx) => (
        <group key={idx} position={[bx, 0, 0]}>
          <mesh position={[0, 0.22, 0.18]} castShadow>
            <boxGeometry args={[0.06, 0.44, 0.06]} />
            <meshStandardMaterial color="#1c1917" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.45, -0.22]} rotation={[-0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.9, 0.06]} />
            <meshStandardMaterial color="#1c1917" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.07, 0.04, 0.46]} />
            <meshStandardMaterial color="#1c1917" metalness={0.6} />
          </mesh>
        </group>
      ))}
      {[-0.12, 0.02, 0.16].map((sz, idx) => (
        <mesh key={idx} position={[0, 0.42, sz]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.04, 0.11]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
      ))}
      {[0.65, 0.8].map((by, idx) => (
        <mesh key={idx} position={[0, by, -0.23]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[1.45, 0.1, 0.035]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

// --- ANIMATED STONE GARDEN FOUNTAIN WITH WATER JETS ---
function GardenFountain({
  position = [11.5, 0, 15.0],
  atmosphereMode = 'day',
  animate = true,
  enableExtraLights = false,
  enableClearcoat = false
}) {
  const waterRingRef = useRef();
  const jetsRef = useRef([]);
  const paveTex = useMemo(() => getStonePavingTexture(2, 2), []);
  const waterTex = useMemo(() => getWaterRippleTexture(2, 2), []);
  const isLit = atmosphereMode !== 'day';

  useFrame((state, delta) => {
    if (!animate) return;
    const t = state.clock.getElapsedTime();
    if (waterRingRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.08;
      waterRingRef.current.scale.set(s, 1, s);
    }
    waterTex.offset.x = (waterTex.offset.x + delta * 0.08) % 1;
    waterTex.offset.y = (waterTex.offset.y + delta * 0.06) % 1;
    jetsRef.current.forEach((jet, i) => {
      if (!jet) return;
      const cycle = ((t * 1.45 + i * 0.16) % 1);
      const ang = (i * Math.PI * 2) / 6;
      const rad = 0.18 + cycle * 0.85;
      const y = 1.25 + Math.sin(cycle * Math.PI) * 0.68 - cycle * 0.65;
      jet.position.set(Math.cos(ang) * rad, Math.max(0.45, y), Math.sin(ang) * rad);
    });
  });

  return (
    <group position={position}>
      {/* Circular Natural Flagstone Plaza underneath fountain */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[2.4, 2.5, 0.05, 32]} />
        <meshStandardMaterial map={paveTex} color="#bdb6ae" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.55, 0.44, 28]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.32, 28]} />
        {enableClearcoat ? (
          <meshPhysicalMaterial
            map={waterTex}
            color="#38bdf8"
            roughness={0.08}
            metalness={0.15}
            clearcoat={1}
            transparent
            opacity={0.9}
          />
        ) : (
          <meshStandardMaterial
            map={waterTex}
            color="#38bdf8"
            roughness={0.12}
            metalness={0.22}
            transparent
            opacity={0.9}
          />
        )}
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.28, 0.95, 18]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.24, 0.24, 24]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
      </mesh>
      <mesh ref={waterRingRef} position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.14, 0.3, 0.24, 14]} />
        <meshStandardMaterial
          color="#e0f2fe"
          roughness={0.12}
          transparent
          opacity={0.82}
        />
      </mesh>
      {/* 6 Glistening Water Jet Arcs */}
      {[0, 1, 2, 3, 4, 5].map((ji) => (
        <mesh
          key={ji}
          ref={(el) => {
            jetsRef.current[ji] = el;
          }}
          position={[0.4, 1.1, 0]}
        >
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshStandardMaterial color="#e0f7ff" roughness={0.1} transparent opacity={0.85} />
        </mesh>
      ))}
      {isLit && enableExtraLights && (
        <pointLight position={[0, 0.95, 0]} intensity={1.5} distance={6} color="#7dd3fc" />
      )}
    </group>
  );
}

// --- TRANQUIL KOI & LILY POND WITH RIVER BOULDERS & REEDS ---
function GardenPond({ position = [-18.5, -0.07, -4.0], animate = true, enableClearcoat = false }) {
  const waterTex = useMemo(() => getWaterRippleTexture(2, 2), []);
  const koiARef = useRef();
  const koiBRef = useRef();

  useFrame((state, delta) => {
    if (!animate) return;
    const t = state.clock.getElapsedTime();
    waterTex.offset.x = (waterTex.offset.x + delta * 0.03) % 1;
    if (koiARef.current) {
      const a = t * 0.55;
      koiARef.current.position.set(Math.cos(a) * 1.15, 0.005, Math.sin(a) * 0.85);
      koiARef.current.rotation.y = -a;
    }
    if (koiBRef.current) {
      const b = -t * 0.42 + 2.1;
      koiBRef.current.position.set(Math.cos(b) * 0.85, 0.005, Math.sin(b) * 1.25);
      koiBRef.current.rotation.y = b + Math.PI;
    }
  });

  const rimStones = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => {
      const a = (i * Math.PI * 2) / 18;
      const r = 2.68 + Math.sin(i * 2.4) * 0.12;
      const sc = 0.22 + (i % 3) * 0.07;
      return {
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        sx: sc * 1.35,
        sy: sc * 0.72,
        sz: sc * 1.1,
        ry: a,
        col: i % 3 === 0 ? '#78716c' : i % 3 === 1 ? '#64605b' : '#8c867f'
      };
    });
  }, []);

  return (
    <group position={position}>
      {/* Natural Smooth River Boulders framing the Pond */}
      {rimStones.map((st, idx) => (
        <mesh
          key={idx}
          position={[st.x, st.sy * 0.35, st.z]}
          rotation={[0, st.ry, 0]}
          scale={[st.sx, st.sy, st.sz]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={st.col} roughness={0.88} />
        </mesh>
      ))}
      {/* Shimmering Pond Water Surface */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.62, 32]} />
        {enableClearcoat ? (
          <meshPhysicalMaterial
            map={waterTex}
            color="#0ea5e9"
            roughness={0.08}
            metalness={0.22}
            clearcoat={1}
          />
        ) : (
          <meshStandardMaterial
            map={waterTex}
            color="#0ea5e9"
            roughness={0.12}
            metalness={0.28}
          />
        )}
      </mesh>
      {/* Swimming Colorful Koi Fish */}
      {[koiARef, koiBRef].map((ref, idx) => (
        <group key={idx} ref={ref}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.07, 0.22, 0.05]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={idx === 0 ? '#f97316' : '#fef3c7'} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Cattail Reeds on Back Pond Edge */}
      {[-2.35, -2.15, -2.55].map((rx, idx) => (
        <group key={idx} position={[rx, 0, -1.1 + idx * 0.35]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.02, 0.9, 6]} />
            <meshStandardMaterial color="#3f6212" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.16, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Lily Pads & Pink Lotus */}
      {[
        [-0.8, 0.6],
        [0.9, -0.5],
        [-0.3, -1.1],
        [0.7, 0.9]
      ].map(([lx, lz], idx) => (
        <group key={idx} position={[lx, 0.02, lz]}>
          <mesh rotation={[-Math.PI / 2, 0, idx]}>
            <circleGeometry args={[0.28, 14]} />
            <meshStandardMaterial color="#15803d" roughness={0.7} />
          </mesh>
          {idx % 2 === 0 && (
            <mesh position={[0, 0.05, 0]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial color="#f472b6" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// --- ROSE-COVERED WOODEN GARDEN ARCHWAY ---
function RoseArchway({ position = [0, 0, 25.0], atmosphereMode = 'day', enableExtraLights = false }) {
  const isLit = atmosphereMode !== 'day';
  return (
    <group position={position}>
      {[-1.7, 1.7].map((px, idx) => (
        <group key={idx} position={[px, 1.7, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 3.4, 0.16]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.5} />
          </mesh>
          {[0.6, 1.4, 2.2, 2.9].map((vy, vi) => (
            <group key={vi} position={[idx === 0 ? 0.08 : -0.08, vy - 1.6, 0]}>
              <mesh>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial color="#15803d" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.05, 0.09]}>
                <sphereGeometry args={[0.07, 8, 8]} />
                <meshStandardMaterial color={vi % 2 === 0 ? '#f43f5e' : '#f472b6'} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, 3.45, 0]} castShadow>
        <boxGeometry args={[3.9, 0.18, 0.28]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.5} />
      </mesh>
      {[-1.3, -0.65, 0, 0.65, 1.3].map((bx, idx) => (
        <mesh key={idx} position={[bx, 3.3, 0.1]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={isLit ? 1.55 : 0.15}
          />
        </mesh>
      ))}
      {isLit && enableExtraLights && (
        <pointLight position={[0, 3.1, 0]} intensity={1.8} distance={8} color="#fde68a" />
      )}
    </group>
  );
}

// --- LARGE ESTATE WHITE TIMBER GARDEN PERIMETER FENCE (54m x 52m) ---
function GardenFence() {
  const segments = [
    // Front Left & Front Right segments (leaving walkway opening [-1.8, 1.8] and driveway gate [15.0, 22.2])
    { pos: [-14.4, 0, 25.8], rotY: 0, len: 25.2 },
    { pos: [8.4, 0, 25.8], rotY: 0, len: 13.2 },
    { pos: [24.6, 0, 25.8], rotY: 0, len: 4.8 },
    // Back Perimeter
    { pos: [0, 0, -26.0], rotY: 0, len: 54.0 },
    // West & East Side Fences
    { pos: [-27.0, 0, -0.1], rotY: Math.PI / 2, len: 51.8 },
    { pos: [27.0, 0, -0.1], rotY: Math.PI / 2, len: 51.8 }
  ];

  return (
    <group>
      {segments.map((seg, idx) => {
        const postCount = Math.floor(seg.len / 2.6) + 1;
        return (
          <group key={idx} position={seg.pos} rotation={[0, seg.rotY, 0]}>
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[seg.len, 0.06, 0.05]} />
              <meshStandardMaterial color="#f5f5f4" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[seg.len, 0.06, 0.05]} />
              <meshStandardMaterial color="#f5f5f4" roughness={0.7} />
            </mesh>
            {Array.from({ length: postCount }).map((_, pi) => {
              const px = -seg.len / 2 + (pi * seg.len) / (postCount - 1);
              return (
                <mesh key={pi} position={[px, 0.48, 0]}>
                  <boxGeometry args={[0.1, 0.96, 0.1]} />
                  <meshStandardMaterial color="#e7e5e4" roughness={0.6} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

// --- TWINKLING GARDEN FIREFLIES ---
function GardenFireflies({ count = 160, animate = true }) {
  const ref = useRef();
  const fireflyTex = useMemo(() => getSoftParticleTexture(), []);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 16;
      arr[i * 3] = Math.cos(angle) * dist;
      arr[i * 3 + 1] = 0.4 + Math.random() * 2.8;
      arr[i * 3 + 2] = Math.sin(angle) * dist;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!animate) return;
    if (ref.current) {
      const t = state.clock.getElapsedTime();
      ref.current.rotation.y = t * 0.03;
      ref.current.position.y = Math.sin(t * 0.9) * 0.15;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        map={fireflyTex}
        alphaTest={0.01}
        color="#fde68a"
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// --- FLUTTERING DAYTIME GARDEN BUTTERFLIES ---
function GardenButterflies({ animate = true }) {
  const routes = useMemo(
    () => [
      { cx: -2.2, cy: 0.75, cz: 15.2, r: 1.4, sp: 1.1, col: '#fbbf24', ph: 0 },
      { cx: 2.3, cy: 0.9, cz: 19.2, r: 1.3, sp: 1.25, col: '#f472b6', ph: 1.4 },
      { cx: -11.5, cy: 0.85, cz: 13.0, r: 1.6, sp: 0.95, col: '#38bdf8', ph: 2.8 },
      { cx: -17.5, cy: 0.7, cz: -4.0, r: 1.8, sp: 1.05, col: '#fb923c', ph: 4.1 },
      { cx: 6.8, cy: 0.85, cz: 8.5, r: 1.4, sp: 1.15, col: '#a855f7', ph: 5.2 }
    ],
    []
  );
  const refs = useRef([]);

  useFrame((state) => {
    if (!animate) return;
    const t = state.clock.getElapsedTime();
    refs.current.forEach((grp, idx) => {
      if (!grp) return;
      const rt = routes[idx];
      const ang = t * rt.sp + rt.ph;
      grp.position.set(
        rt.cx + Math.cos(ang) * rt.r,
        rt.cy + Math.sin(t * 3.1 + rt.ph) * 0.22,
        rt.cz + Math.sin(ang * 2) * (rt.r * 0.55)
      );
      grp.rotation.y = -ang + Math.PI / 2;
      const flap = Math.sin(t * 16 + rt.ph) * 0.75;
      if (grp.children[0]) grp.children[0].rotation.z = flap;
      if (grp.children[1]) grp.children[1].rotation.z = -flap;
    });
  });

  return (
    <group>
      {routes.map((rt, idx) => (
        <group
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
        >
          <mesh position={[-0.045, 0, 0]}>
            <planeGeometry args={[0.085, 0.065]} />
            <meshStandardMaterial color={rt.col} side={THREE.DoubleSide} roughness={0.4} />
          </mesh>
          <mesh position={[0.045, 0, 0]}>
            <planeGeometry args={[0.085, 0.065]} />
            <meshStandardMaterial color={rt.col} side={THREE.DoubleSide} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- SCATTERED 3D LAWN GRASS TUFTS & WILDFLOWERS ---
function LawnGrassTufts() {
  const tufts = useMemo(
    () => [
      [-6.2, 12.2], [-8.8, 16.5], [-14.2, 12.4], [-19.5, 13.8], [-15.8, 5.6],
      [-11.5, -13.5], [-18.2, -16.8], [-8.0, -21.2], [9.4, -18.5], [17.8, -14.2],
      [20.2, 2.2], [14.6, 12.2], [8.2, 19.4], [5.8, 11.4], [-4.8, 22.8],
      [4.5, 22.6], [-23.4, 21.8], [23.8, 20.5]
    ],
    []
  );
  return (
    <group>
      {tufts.map(([gx, gz], idx) => (
        <group key={idx} position={[gx, -0.09, gz]} rotation={[0, idx * 1.1, 0]}>
          <mesh position={[0, 0.14, 0]} rotation={[0.18, 0, 0.12]}>
            <coneGeometry args={[0.08, 0.28, 5]} />
            <meshStandardMaterial color="#3f7f29" roughness={0.9} />
          </mesh>
          <mesh position={[0.07, 0.11, 0.05]} rotation={[-0.2, 0.4, -0.15]}>
            <coneGeometry args={[0.06, 0.22, 5]} />
            <meshStandardMaterial color="#4d9335" roughness={0.9} />
          </mesh>
          {idx % 3 === 0 && (
            <mesh position={[-0.05, 0.22, -0.04]}>
              <sphereGeometry args={[0.04, 6, 6]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#fde047' : '#f472b6'} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// --- CLASSIC FRONT GATE BRICK PILLARS & WOODEN MAILBOX ---
function FrontGateAndMailbox() {
  return (
    <group>
      {[-1.95, 1.95, 14.8, 22.4].map((px, idx) => (
        <group key={idx} position={[px, -0.1, 25.8]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 1.44, 0.42]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <boxGeometry args={[0.5, 0.12, 0.5]} />
            <meshStandardMaterial color="#78716c" roughness={0.75} />
          </mesh>
        </group>
      ))}
      <group position={[2.85, -0.1, 26.35]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[0.1, 1.1, 0.1]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.26, 0.24, 0.42]} />
          <meshStandardMaterial color="#9f1239" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0.14, 1.16, 0.06]}>
          <boxGeometry args={[0.02, 0.14, 0.04]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Large Lush Real-Life Garden Estate (54m x 52m) Surrounding the House
 */
function Garden({
  atmosphereMode = 'day',
  qualityPreset = null,
  animate = true,
  onSelectVehicle,
  visible = true,
  hideStaticParkedCar = false,
  hideStaticParkedBike = false
}) {
  const grassTex = useMemo(() => getGardenGrassTexture(10), []);
  const paveTex = useMemo(() => getStonePavingTexture(2, 10), []);
  const isLit = atmosphereMode !== 'day';
  const enableWindSway = (qualityPreset?.enableWindSway ?? true) && animate;
  const particleCount = qualityPreset?.particleCount ?? 48;
  const enableExtraLights = qualityPreset?.enableExtraLights ?? false;
  const enableClearcoat = qualityPreset?.enableClearcoat ?? false;

  return (
    <group visible={visible}>
      {/* Estate Lawn Ground fitted cleanly inside the 54m x 52m fence */}
      <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[54, 52]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>

      {/* Grand Textured Flagstone Garden Promenade extending from Porch Steps (z=10) to Road (z=28) */}
      <mesh position={[0, -0.09, 19.0]} receiveShadow>
        <boxGeometry args={[2.8, 0.04, 18.2]} />
        <meshStandardMaterial map={paveTex} color="#cfcac2" roughness={0.88} />
      </mesh>
      {[-1.44, 1.44].map((kx, idx) => (
        <mesh key={idx} position={[kx, -0.08, 19.0]} receiveShadow>
          <boxGeometry args={[0.12, 0.06, 18.2]} />
          <meshStandardMaterial color="#8a8279" roughness={0.9} />
        </mesh>
      ))}

      {/* Garden Pathway Lanterns along the Extended Front Promenade */}
      {[-1.65, 1.65].map((lx, li) =>
        [15.8, 20.5].map((lz, pi) => (
          <group key={`${li}_${pi}`} position={[lx, 0.3, lz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.04, 0.05, 0.7, 8]} />
              <meshStandardMaterial color="#292524" metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fbbf24"
                emissiveIntensity={isLit ? 1.5 : 0.18}
              />
            </mesh>
          </group>
        ))
      )}

      {/* Decorative Stepping Stone Trails to Bench, Fountain, and Pond */}
      {[
        [-2.4, 14.2], [-4.2, 14.3], [-6.0, 14.4], [-7.8, 14.4], [-9.4, 14.4],
        [2.4, 14.8], [4.4, 14.9], [6.4, 15.0], [8.4, 15.0],
        [-14.0, 4.0], [-15.8, 1.8], [-17.4, -0.5]
      ].map(([sx, sz], idx) => (
        <mesh key={idx} position={[sx, -0.09, sz]} receiveShadow>
          <cylinderGeometry args={[0.4, 0.44, 0.04, 12]} />
          <meshStandardMaterial color="#78716c" roughness={0.9} />
        </mesh>
      ))}

      {/* Front Porch & Facade Foundation Flower Beds */}
      <FlowerBed position={[-4.0, -0.08, 5.45]} length={2.2} flowerColors={['#e11d48', '#fb7185', '#fff1f2']} />
      <FlowerBed position={[4.0, -0.08, 5.45]} length={2.2} flowerColors={['#e11d48', '#fb7185', '#fff1f2']} />

      {/* Extended Flower Borders flanking the Front Promenade */}
      <FlowerBed position={[-1.95, -0.08, 17.5]} rotation={[0, Math.PI / 2, 0]} length={11.0} flowerColors={['#f43f5e', '#f472b6', '#fde047']} />
      <FlowerBed position={[1.95, -0.08, 17.5]} rotation={[0, Math.PI / 2, 0]} length={11.0} flowerColors={['#f43f5e', '#f472b6', '#fde047']} />

      {/* Flower Beds around Windows & Yard Corners */}
      <FlowerBed position={[-8.7, -0.08, 4.0]} length={3.4} flowerColors={['#fb7185', '#f472b6', '#fef08a']} />
      <FlowerBed position={[6.6, -0.08, 8.45]} length={2.8} flowerColors={['#34d399', '#fef08a', '#f472b6']} />
      <FlowerBed position={[7.0, -0.08, -4.95]} length={3.2} flowerColors={['#f43f5e', '#dfb76c', '#fff1f2']} />
      <FlowerBed position={[-11.5, -0.08, 13.0]} length={3.2} flowerColors={['#e11d48', '#fbcfe8', '#fde047']} />
      <FlowerBed position={[11.5, -0.08, 11.8]} length={3.2} flowerColors={['#fb7185', '#fde047', '#ffffff']} />

      {/* Diverse Tree Species across the Large Garden Estate */}
      {/* Front-Left Grand Lawn */}
      <VariedTree position={[-12.2, -0.1, 15.8]} scale={1.3} species="blossom" enableWindSway={enableWindSway} />
      <VariedTree position={[-21.0, -0.1, 18.0]} scale={1.35} species="banyan" enableWindSway={enableWindSway} />
      <VariedTree position={[-18.0, -0.1, 8.5]} scale={1.25} species="mango" enableWindSway={enableWindSway} />
      <VariedTree position={[-7.0, -0.1, 21.8]} scale={1.15} species="palm" rotationY={0.4} enableWindSway={enableWindSway} />
      {/* Front-Right Lawn beside Parking Driveway */}
      <VariedTree position={[7.2, -0.1, 21.2]} scale={1.2} species="palm" rotationY={-0.6} enableWindSway={enableWindSway} />
      <VariedTree position={[24.4, -0.1, 16.2]} scale={1.25} species="gulmohar" enableWindSway={enableWindSway} />
      <VariedTree position={[23.8, -0.1, 10.5]} scale={1.35} species="mango" enableWindSway={enableWindSway} />
      {/* West Side Park Yard */}
      <VariedTree position={[-22.5, -0.1, -1.5]} scale={1.35} species="pine" enableWindSway={enableWindSway} />
      <VariedTree position={[-20.5, -0.1, -14.5]} scale={1.25} species="blossom" enableWindSway={enableWindSway} />
      <VariedTree position={[-14.0, -0.1, -19.5]} scale={1.35} species="banyan" enableWindSway={enableWindSway} />
      {/* Backyard behind Enlarged Memory Gallery */}
      <VariedTree position={[-9.2, -0.1, -18.2]} scale={1.3} species="gulmohar" enableWindSway={enableWindSway} />
      <VariedTree position={[0.5, -0.1, -23.5]} scale={1.3} species="palm" rotationY={1.1} enableWindSway={enableWindSway} />
      <VariedTree position={[11.5, -0.1, -19.5]} scale={1.25} species="blossom" enableWindSway={enableWindSway} />
      {/* East Side Park Yard */}
      <VariedTree position={[19.0, -0.1, -11.5]} scale={1.3} species="pine" enableWindSway={enableWindSway} />
      <VariedTree position={[22.0, -0.1, -2.5]} scale={1.35} species="gulmohar" enableWindSway={enableWindSway} />
      <VariedTree position={[21.5, -0.1, 5.0]} scale={1.25} species="mango" enableWindSway={enableWindSway} />

      {/* Outside Car & Bike Parking Slot with Mahindra XUV300 & Hero XPulse 200 */}
      <ParkingBay
        position={[18.6, -0.09, 21.8]}
        atmosphereMode={atmosphereMode}
        onSelectVehicle={onSelectVehicle}
        hideStaticCar={hideStaticParkedCar}
        hideStaticBike={hideStaticParkedBike}
      />

      {/* Garden Bench under Cherry Blossom Tree */}
      <GardenBench position={[-10.5, -0.1, 14.5]} rotation={[0, 0.55, 0]} />

      {/* Tiered Stone Fountain on East Lawn */}
      <GardenFountain
        position={[11.5, -0.1, 15.0]}
        atmosphereMode={atmosphereMode}
        animate={animate}
        enableExtraLights={enableExtraLights}
        enableClearcoat={enableClearcoat}
      />

      {/* Tranquil Lily Pond in West Lawn */}
      <GardenPond animate={animate} enableClearcoat={enableClearcoat} />

      {/* Rose-Covered Wooden Garden Archway at Promenade Entrance */}
      <RoseArchway position={[0, -0.1, 25.0]} atmosphereMode={atmosphereMode} enableExtraLights={enableExtraLights} />

      {/* Entrance Gate Stone Pillars & Front Letterbox */}
      <FrontGateAndMailbox />

      {/* 3D Meadow Grass Tufts & Wildflowers */}
      <LawnGrassTufts />

      {/* Spacious 54m x 52m Estate Perimeter Fence */}
      <GardenFence />

      {/* Fluttering Daytime Butterflies or Evening Fireflies */}
      {atmosphereMode === 'night' ? (
        <GardenFireflies count={particleCount} animate={animate && visible} />
      ) : (
        <GardenButterflies animate={animate && visible} />
      )}
    </group>
  );
}

export default React.memo(Garden);
