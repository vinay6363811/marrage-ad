import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getWoodBarkTexture } from '../../utils/textures';

/**
 * Collection of distinct realistic 3D tree species with ribbed bark & wind sway
 */
function CoconutPalmTree({ barkTex }) {
  return (
    <group>
      {/* Gently curved segmented coconut palm trunk */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const y = 0.3 + i * 0.52;
        const lean = Math.sin(i * 0.25) * 0.28;
        const rBot = 0.2 - i * 0.012;
        const rTop = 0.18 - i * 0.012;
        return (
          <mesh key={i} position={[lean, y, 0]} rotation={[0, 0, -0.06]} castShadow receiveShadow>
            <cylinderGeometry args={[rTop, rBot, 0.56, 10]} />
            <meshStandardMaterial
              map={barkTex}
              color={i % 2 === 0 ? '#9c7863' : '#85624e'}
              roughness={0.92}
            />
          </mesh>
        );
      })}
      {/* Cluster of Coconuts */}
      <group position={[0.25, 4.25, 0]}>
        {[
          [0.14, 0, 0.1],
          [-0.12, -0.04, 0.14],
          [0.02, -0.02, -0.15]
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} castShadow>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#3f6212" roughness={0.7} />
          </mesh>
        ))}
        {/* Radiating Arching Pinnate Fronds */}
        {Array.from({ length: 9 }).map((_, fi) => {
          const ang = (fi * Math.PI * 2) / 9;
          return (
            <group key={fi} rotation={[0, ang, 0]}>
              <mesh position={[0.85, 0.12, 0]} rotation={[0, 0, -0.32]} castShadow>
                <boxGeometry args={[1.75, 0.04, 0.42]} />
                <meshStandardMaterial color={fi % 2 === 0 ? '#15803d' : '#166534'} roughness={0.78} />
              </mesh>
              <mesh position={[1.72, -0.26, 0]} rotation={[0, 0, -0.78]} castShadow>
                <boxGeometry args={[0.8, 0.03, 0.28]} />
                <meshStandardMaterial color="#22c55e" roughness={0.8} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function BanyanShadeTree({ barkTex }) {
  return (
    <group>
      {/* Thick Gnarled Buttress Trunk + Aerial Prop Roots */}
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.46, 2.4, 12]} />
        <meshStandardMaterial map={barkTex} color="#8c6850" roughness={0.95} />
      </mesh>
      {[-0.45, 0.45].map((rx, idx) => (
        <mesh key={idx} position={[rx, 1.0, idx === 0 ? 0.25 : -0.25]} castShadow>
          <cylinderGeometry args={[0.04, 0.07, 2.0, 6]} />
          <meshStandardMaterial map={barkTex} color="#7c5b44" roughness={0.95} />
        </mesh>
      ))}
      {/* Spreading Multi-Dome Deep Emerald Canopy */}
      <mesh position={[0, 2.75, 0]} castShadow>
        <dodecahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color="#1e6b34" roughness={0.86} />
      </mesh>
      <mesh position={[-1.05, 2.45, 0.4]} castShadow>
        <dodecahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#267b3c" roughness={0.86} />
      </mesh>
      <mesh position={[1.05, 2.5, -0.35]} castShadow>
        <dodecahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color="#195c2c" roughness={0.86} />
      </mesh>
    </group>
  );
}

function PineCypressTree({ barkTex }) {
  return (
    <group>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.18, 2.0, 8]} />
        <meshStandardMaterial map={barkTex} color="#78523a" roughness={0.92} />
      </mesh>
      {/* Four Tiered Evergreen Conifer Skirts */}
      {[
        { y: 1.75, r: 1.15, h: 1.45, col: '#14532d' },
        { y: 2.55, r: 0.92, h: 1.35, col: '#166534' },
        { y: 3.3, r: 0.7, h: 1.2, col: '#15803d' },
        { y: 3.95, r: 0.45, h: 1.05, col: '#1e8a45' }
      ].map((tier, idx) => (
        <mesh key={idx} position={[0, tier.y, 0]} castShadow receiveShadow>
          <coneGeometry args={[tier.r, tier.h, 12]} />
          <meshStandardMaterial color={tier.col} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function FloweringTree({ colorPalette = ['#fb7185', '#f472b6', '#fbcfe8'], barkTex }) {
  return (
    <group>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 2.3, 10]} />
        <meshStandardMaterial map={barkTex} color="#825b43" roughness={0.9} />
      </mesh>
      <mesh position={[-0.35, 1.85, 0.1]} rotation={[0.15, 0, 0.55]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.9, 8]} />
        <meshStandardMaterial map={barkTex} color="#825b43" roughness={0.9} />
      </mesh>
      <mesh position={[0.35, 1.9, -0.1]} rotation={[-0.15, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.85, 8]} />
        <meshStandardMaterial map={barkTex} color="#825b43" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.85, 0]} castShadow>
        <dodecahedronGeometry args={[1.18, 1]} />
        <meshStandardMaterial color={colorPalette[0]} roughness={0.82} />
      </mesh>
      <mesh position={[-0.65, 2.5, 0.35]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color={colorPalette[1]} roughness={0.82} />
      </mesh>
      <mesh position={[0.68, 2.55, -0.3]} castShadow>
        <dodecahedronGeometry args={[0.88, 1]} />
        <meshStandardMaterial color={colorPalette[2]} roughness={0.82} />
      </mesh>
    </group>
  );
}

function MangoOrchardTree({ barkTex }) {
  const fruits = [
    [-0.65, 2.35, 0.65],
    [0.55, 2.4, 0.72],
    [0.15, 2.25, -0.78],
    [-0.45, 2.85, -0.45],
    [0.72, 2.75, 0.15]
  ];
  return (
    <group>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 2.2, 10]} />
        <meshStandardMaterial map={barkTex} color="#825b43" roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.65, 0]} castShadow>
        <dodecahedronGeometry args={[1.22, 1]} />
        <meshStandardMaterial color="#257a37" roughness={0.82} />
      </mesh>
      <mesh position={[0.45, 2.35, 0.35]} castShadow>
        <dodecahedronGeometry args={[0.86, 1]} />
        <meshStandardMaterial color="#2c8f41" roughness={0.82} />
      </mesh>
      {fruits.map(([fx, fy, fz], idx) => (
        <mesh key={idx} position={[fx, fy, fz]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#f59e0b' : '#eab308'} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

const TREE_RENDERERS = {
  palm: CoconutPalmTree,
  banyan: BanyanShadeTree,
  pine: PineCypressTree,
  blossom: (props) => <FloweringTree {...props} colorPalette={['#fb7185', '#f472b6', '#fbcfe8']} />,
  gulmohar: (props) => <FloweringTree {...props} colorPalette={['#ea580c', '#ef4444', '#f97316']} />,
  mango: MangoOrchardTree
};

export default function VariedTree({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  species = 'mango',
  enableWindSway = true
}) {
  const swayRef = useRef();
  const barkTex = useMemo(() => getWoodBarkTexture(1, 2), []);
  const phase = useMemo(() => (position[0] * 0.37 + position[2] * 0.21), [position]);

  useFrame((state) => {
    if (!enableWindSway || !swayRef.current) return;
    const t = state.clock.getElapsedTime();
    swayRef.current.rotation.z = Math.sin(t * 0.85 + phase) * 0.014;
    swayRef.current.rotation.x = Math.cos(t * 0.65 + phase) * 0.01;
  });

  const Component = TREE_RENDERERS[species] || MangoOrchardTree;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      <group ref={swayRef}>
        <Component barkTex={barkTex} />
      </group>
    </group>
  );
}
