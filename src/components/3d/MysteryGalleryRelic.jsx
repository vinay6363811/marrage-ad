import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../utils/audio';

function createRunicFloorTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer arcane concentric rings
  const rings = [242, 224, 184, 174, 128];
  rings.forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(223, 183, 108, 0.9)';
    ctx.lineWidth = idx === 0 ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Sacred octagonal star geometry
  for (let pass = 0; pass < 2; pass++) {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate((pass * Math.PI) / 4);
    ctx.strokeStyle = pass === 0 ? 'rgba(192, 132, 252, 0.72)' : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2.5;
    const s = 156;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }

  // Mysterious glyph ticks around outer ring perimeter
  const glyphs = ['✦', '◈', '✧', '◇', '⋆', '❂', '❖', '✦', '◈', '✧', '◇', '❂'];
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  glyphs.forEach((g, idx) => {
    const a = (idx * Math.PI * 2) / glyphs.length;
    ctx.save();
    ctx.translate(c + Math.cos(a) * 204, c + Math.sin(a) * 204);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = idx % 2 === 0 ? '#7dd3fc' : '#f3d285';
    ctx.fillText(g, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

const ORB_WISPS = [
  { r: 0.92, y: 1.75, speed: 1.1, phase: 0, color: '#38bdf8', tilt: 0.28 },
  { r: 0.88, y: 1.98, speed: -1.3, phase: 1.1, color: '#e879f9', tilt: -0.35 },
  { r: 0.96, y: 1.62, speed: 0.9, phase: 2.2, color: '#fde047', tilt: 0.42 },
  { r: 0.82, y: 2.15, speed: -1.05, phase: 3.3, color: '#f43f5e', tilt: -0.22 },
  { r: 1.0, y: 1.85, speed: 1.25, phase: 4.4, color: '#a855f7', tilt: 0.18 },
  { r: 0.86, y: 2.04, speed: -0.95, phase: 5.2, color: '#7dd3fc', tilt: -0.3 }
];

/**
 * Mysterious Levitating Celestial Memory Relic in the Center of the Memory Gallery:
 * - Ancient obsidian & glowing astral-rune dais
 * - Hovering magnetic stone cap suspended above an energy spark
 * - Counter-rotating triple-axis brass armillary gyroscope rings
 * - Levitating cosmic crystal core + shimmering portal beam & orbiting wisps
 * - Clickable / [E]-interactable to awaken Portal Overdrive
 */
function MysteryGalleryRelic({
  position = [0, 0, 0],
  enableExtraLights = false,
  enableClearcoat = false
}) {
  const [isAwakened, setIsAwakened] = useState(false);

  const floorSigilRef = useRef();
  const hoverCapRef = useRef();
  const coreGroupRef = useRef();
  const crystalRef = useRef();
  const prismRef = useRef();
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const innerRingRef = useRef();
  const beamRef = useRef();
  const wispsRef = useRef([]);
  const portalBoostRef = useRef(0);

  const runicTex = useMemo(() => createRunicFloorTexture(), []);

  const toggleAwaken = (e) => {
    if (e) e.stopPropagation();
    soundManager.playChimeSound();
    setIsAwakened((prev) => !prev);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    portalBoostRef.current = THREE.MathUtils.lerp(
      portalBoostRef.current,
      isAwakened ? 1 : 0,
      Math.min(1, dt * 3.5)
    );
    const boost = portalBoostRef.current;
    const speedMul = 1 + boost * 2.1;

    if (floorSigilRef.current) {
      floorSigilRef.current.rotation.y += dt * (0.28 + boost * 0.65);
    }
    if (hoverCapRef.current) {
      hoverCapRef.current.position.y = 0.86 + boost * 0.08 + Math.sin(t * 2.2) * 0.032;
      hoverCapRef.current.rotation.y -= dt * 0.25 * speedMul;
    }
    if (coreGroupRef.current) {
      coreGroupRef.current.position.y = 1.9 + boost * 0.14 + Math.sin(t * 1.9) * 0.065;
    }
    if (crystalRef.current) {
      crystalRef.current.rotation.y += dt * 0.9 * speedMul;
      crystalRef.current.rotation.x = Math.sin(t * 1.3) * 0.25;
      const pulse = 1 + Math.sin(t * (2.8 + boost * 2.5)) * 0.06 + boost * 0.14;
      crystalRef.current.scale.setScalar(pulse);
    }
    if (prismRef.current) {
      prismRef.current.rotation.y -= dt * 0.65 * speedMul;
      prismRef.current.rotation.z += dt * 0.45 * speedMul;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += dt * 0.45 * speedMul;
      outerRingRef.current.rotation.x = 0.45 + Math.sin(t * 0.7) * 0.18;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x += dt * 0.62 * speedMul;
      midRingRef.current.rotation.z += dt * 0.32 * speedMul;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * 0.85 * speedMul;
      innerRingRef.current.rotation.y += dt * 0.55 * speedMul;
    }
    if (beamRef.current) {
      beamRef.current.rotation.y -= dt * 0.5 * speedMul;
      const beamScale = 1 + boost * 0.35 + Math.sin(t * 3.1) * 0.04;
      beamRef.current.scale.set(beamScale, 1, beamScale);
    }
    ORB_WISPS.forEach((w, idx) => {
      const m = wispsRef.current[idx];
      if (!m) return;
      const ang = t * w.speed * speedMul + w.phase;
      const rad = w.r + boost * 0.18;
      m.position.set(
        Math.cos(ang) * rad,
        w.y + boost * 0.14 + Math.sin(ang * 2) * w.tilt,
        Math.sin(ang) * rad
      );
    });
  });

  return (
    <group
      position={position}
      onClick={toggleAwaken}
      userData={{
        interactive: true,
        prompt: isAwakened ? 'Calm the Astral Mystery Relic' : 'Awaken the Mystery Relic',
        onInteract: toggleAwaken
      }}
    >
      {/* Glowing Arcane Floor Rune Ring Circle */}
      <mesh
        ref={floorSigilRef}
        position={[0, 0.022, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[2.35, 2.35]} />
        <meshBasicMaterial map={runicTex} transparent opacity={0.86} depthWrite={false} />
      </mesh>

      {/* Stepped Dark Obsidian Dais Plinth */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.84, 0.12, 8]} />
        <meshStandardMaterial color="#14111f" roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.74, 0.74, 0.02, 8]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Lower Split Obsidian Pillar */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.42, 0.42, 8]} />
        <meshStandardMaterial color="#18122b" roughness={0.32} metalness={0.5} />
      </mesh>

      {/* Suspended Glowing Violet-Cyan Energy Spark Inside the Split Pedestal Gap */}
      <mesh position={[0, 0.65, 0]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshBasicMaterial color={isAwakened ? '#7dd3fc' : '#c084fc'} />
      </mesh>
      <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.015, 8, 24]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={isAwakened ? 2.2 : 1.15}
        />
      </mesh>

      {/* Hovering Magnetic Upper Obsidian Pedestal Cap */}
      <group ref={hoverCapRef} position={[0, 0.86, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.28, 0.24, 8]} />
          <meshStandardMaterial color="#1e1638" roughness={0.28} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.032, 8]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.22, 0.34, 8]} />
          <meshBasicMaterial color={isAwakened ? '#38bdf8' : '#e879f9'} />
        </mesh>
      </group>

      {/* Translucent Vertical Astral Portal Beam */}
      <mesh ref={beamRef} position={[0, 2.25, 0]}>
        <cylinderGeometry args={[0.26, 0.46, 3.7, 16, 1, true]} />
        <meshBasicMaterial
          color={isAwakened ? '#38bdf8' : '#a855f7'}
          transparent
          opacity={isAwakened ? 0.18 : 0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Levitating Armillary Gyroscope Rings + Cosmic Crystal Core */}
      <group ref={coreGroupRef} position={[0, 1.9, 0]}>
        {/* Outer Gold Astrolabe Ring + Cardinal Star Gems */}
        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[0.7, 0.022, 10, 36]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.88} roughness={0.2} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a, idx) => (
            <mesh key={idx} position={[Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0]}>
              <octahedronGeometry args={[0.042, 0]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#38bdf8' : '#fde047'} />
            </mesh>
          ))}
        </group>

        {/* Middle Cosmic Indigo-Brass Ring */}
        <group ref={midRingRef} rotation={[0.8, 0.4, 0]}>
          <mesh>
            <torusGeometry args={[0.54, 0.018, 10, 32]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#0284c7"
              emissiveIntensity={isAwakened ? 1.4 : 0.75}
              metalness={0.65}
              roughness={0.22}
            />
          </mesh>
        </group>

        {/* Inner Rose-Gold Containment Ring */}
        <group ref={innerRingRef} rotation={[-0.6, 0.2, 0.5]}>
          <mesh>
            <torusGeometry args={[0.38, 0.015, 8, 28]} />
            <meshStandardMaterial color="#f5d0fe" emissive="#c084fc" emissiveIntensity={0.85} />
          </mesh>
        </group>

        {/* Outer Sacred Wireframe Polyhedron Cage */}
        <mesh ref={prismRef}>
          <icosahedronGeometry args={[0.32, 0]} />
          <meshBasicMaterial
            color={isAwakened ? '#7dd3fc' : '#f3d285'}
            wireframe
            transparent
            opacity={0.75}
          />
        </mesh>

        {/* Iridescent Floating Cosmic Heart-Gemstone Core */}
        <mesh ref={crystalRef}>
          <octahedronGeometry args={[0.21, 1]} />
          {enableClearcoat ? (
            <meshPhysicalMaterial
              color={isAwakened ? '#38bdf8' : '#f43f5e'}
              roughness={0.05}
              metalness={0.18}
              clearcoat={1}
              transparent
              opacity={0.9}
              emissive={isAwakened ? '#7c3aed' : '#be123c'}
              emissiveIntensity={isAwakened ? 1.45 : 0.85}
            />
          ) : (
            <meshStandardMaterial
              color={isAwakened ? '#38bdf8' : '#f43f5e'}
              roughness={0.12}
              metalness={0.3}
              transparent
              opacity={0.92}
              emissive={isAwakened ? '#7c3aed' : '#be123c'}
              emissiveIntensity={isAwakened ? 1.45 : 0.85}
            />
          )}
        </mesh>

        {enableExtraLights && (
          <pointLight
            position={[0, 0, 0]}
            intensity={isAwakened ? 3.2 : 1.7}
            distance={8.5}
            color={isAwakened ? '#38bdf8' : '#e879f9'}
            decay={2}
          />
        )}
      </group>

      {/* Orbiting Floating Luminous Memory Wisps */}
      {ORB_WISPS.map((w, idx) => (
        <mesh
          key={`wisp_${idx}`}
          ref={(el) => {
            wispsRef.current[idx] = el;
          }}
          position={[w.r, w.y, 0]}
        >
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color={w.color} />
        </mesh>
      ))}
    </group>
  );
}

export default React.memo(MysteryGalleryRelic);
