import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getRugTexture, getMarbleTexture } from '../../utils/textures';
import { soundManager } from '../../utils/audio';

// --- COMFORTABLE LIVING ROOM SECTIONAL SOFA ---
export function LivingRoomSofa({ position = [0, 0, 1.2], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Base & Plinth */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.25, 1.3]} />
        <meshStandardMaterial color="#2d2a29" roughness={0.7} />
      </mesh>

      {/* Sofa Main Seat Cushions (Soft Cream/Blush Velvet Fabric) */}
      {[-1.0, 0, 1.0].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0.42, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.32, 1.15]} />
          <meshStandardMaterial color="#f7f2ea" roughness={0.8} />
        </mesh>
      ))}

      {/* Backrest */}
      <mesh position={[0, 0.85, -0.48]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.65, 0.32]} />
        <meshStandardMaterial color="#f2eae0" roughness={0.8} />
      </mesh>

      {/* Back Cushions */}
      {[-1.0, 0, 1.0].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0.88, -0.32]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.92, 0.55, 0.18]} />
          <meshStandardMaterial color="#efe4d8" roughness={0.85} />
        </mesh>
      ))}

      {/* Armrests */}
      <mesh position={[-1.68, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.58, 1.3]} />
        <meshStandardMaterial color="#f2eae0" roughness={0.8} />
      </mesh>
      <mesh position={[1.68, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.58, 1.3]} />
        <meshStandardMaterial color="#f2eae0" roughness={0.8} />
      </mesh>

      {/* Romantic Throw Pillows (Deep Rose & Mustard Gold) */}
      <mesh position={[-1.35, 0.65, -0.15]} rotation={[0.2, 0.4, 0.1]} castShadow>
        <boxGeometry args={[0.38, 0.38, 0.16]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.7} />
      </mesh>
      <mesh position={[1.35, 0.65, -0.15]} rotation={[0.2, -0.4, -0.1]} castShadow>
        <boxGeometry args={[0.38, 0.38, 0.16]} />
        <meshStandardMaterial color="#dfb76c" roughness={0.6} />
      </mesh>
      <mesh position={[-0.5, 0.62, -0.22]} rotation={[0.1, 0.1, 0]} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.14]} />
        <meshStandardMaterial color="#fda4af" roughness={0.7} />
      </mesh>

      {/* Wooden Legs */}
      {[
        [-1.5, 0.05, 0.55],
        [1.5, 0.05, 0.55],
        [-1.5, 0.05, -0.55],
        [1.5, 0.05, -0.55]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.035, 0.02, 0.12, 10]} />
          <meshStandardMaterial color="#3a1e12" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// --- COFFEE TABLE WITH ROSES & CANDLE ---
export function CoffeeTable({ position = [0, 0, -0.6], rotation = [0, 0, 0] }) {
  const flameRef = useRef();

  useFrame((state) => {
    if (flameRef.current) {
      const flicker = Math.sin(state.clock.getElapsedTime() * 12) * 0.08 + 1;
      flameRef.current.scale.set(flicker, flicker * 1.1, flicker);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Table Legs (Sleek Brass) */}
      {[
        [-0.75, 0.22, -0.4],
        [0.75, 0.22, -0.4],
        [-0.75, 0.22, 0.4],
        [0.75, 0.22, 0.4]
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.02, 0.015, 0.44, 12]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}

      {/* Marble Table Top */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.05, 0.95]} />
        <meshStandardMaterial
          color="#fcfcfc"
          roughness={0.15}
          metalness={0.05}
        />
      </mesh>

      {/* Brass Edge Trim */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[1.72, 0.03, 0.97]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Glass Vase with Red Roses */}
      <group position={[-0.35, 0.48, 0]}>
        {/* Glass cylinder vase */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.09, 0.08, 0.26, 14]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            opacity={0.42}
            transparent
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        {/* Water inside vase */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.085, 0.075, 0.16, 16]} />
          <meshStandardMaterial color="#93c5fd" transparent opacity={0.6} />
        </mesh>
        {/* Flower Stems */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
        {/* Red Roses Blooms */}
        {[
          [0, 0.32, 0],
          [-0.05, 0.29, 0.04],
          [0.05, 0.29, -0.04],
          [0.04, 0.28, 0.04]
        ].map(([rx, ry, rz], idx) => (
          <mesh key={idx} position={[rx, ry, rz]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#be123c" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Scented Romantic Candle */}
      <group position={[0.3, 0.48, 0.1]}>
        {/* Candle glass jar */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 16]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.3} transparent opacity={0.85} />
        </mesh>
        {/* Wax */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 16]} />
          <meshStandardMaterial color="#fffbeb" />
        </mesh>
        {/* Wick */}
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.02, 6]} />
          <meshStandardMaterial color="#1c1917" />
        </mesh>
        {/* Flickering Flame */}
        <mesh ref={flameRef} position={[0, 0.13, 0]}>
          <coneGeometry args={[0.015, 0.04, 8]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
      </group>

      {/* Two Coffee / Tea Mugs on coasters */}
      <group position={[0.1, 0.48, -0.2]}>
        {/* Wooden Serving Tray */}
        <mesh position={[0, 0.005, 0]} receiveShadow>
          <boxGeometry args={[0.38, 0.015, 0.24]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        {/* His mug (Navy) */}
        <mesh position={[-0.08, 0.06, 0]}>
          <cylinderGeometry args={[0.04, 0.035, 0.1, 14]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* Her mug (Soft Pink) */}
        <mesh position={[0.08, 0.06, 0]}>
          <cylinderGeometry args={[0.04, 0.035, 0.1, 14]} />
          <meshStandardMaterial color="#fb7185" />
        </mesh>
      </group>

      {/* Stacked Hardcover Coffee Table Books */}
      <group position={[-0.4, 0.48, 0.25]} rotation={[0, 0.2, 0]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.34, 0.04, 0.26]} />
          <meshStandardMaterial color="#4a1525" roughness={0.5} />
        </mesh>
        <mesh position={[0.01, 0.055, -0.01]} rotation={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[0.28, 0.03, 0.22]} />
          <meshStandardMaterial color="#dfb76c" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

// --- POTTED MONSTERA / INDOOR PLANT ---
export function PottedPlant({ position = [0, 0, 0], scale = 1.0 }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Terracotta Plant Pot */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.64, 20]} />
        <meshStandardMaterial color="#c2410c" roughness={0.8} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.05, 16]} />
        <meshStandardMaterial color="#292524" roughness={0.9} />
      </mesh>
      {/* Lush Green Monstera Stems & Leaves */}
      {[
        [0, 0.6, 0, 0.2, 0.1, 0.55],
        [0, 0.6, 0, -0.25, 0.3, 0.6],
        [0, 0.6, 0, 0.35, -0.2, 0.65],
        [0, 0.6, 0, -0.3, -0.3, 0.5],
        [0, 0.6, 0, 0, 0.4, 0.7]
      ].map(([x, y, z, rx, rz, length], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[rx, idx * 1.2, rz]}>
          {/* Stem */}
          <mesh position={[0, length / 2, 0]}>
            <cylinderGeometry args={[0.015, 0.02, length, 8]} />
            <meshStandardMaterial color="#166534" />
          </mesh>
          {/* Big Leaf */}
          <mesh position={[0, length, 0]} rotation={[0.4, 0, 0]} castShadow>
            <boxGeometry args={[0.35, 0.48, 0.01]} />
            <meshStandardMaterial color="#15803d" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- BEDROOM GRAND SUPER-KING BED ---
export function BedroomBed({ position = [0, 0, 0], rotation = [0, 0, 0], extraLength = 0 }) {
  const halfExtra = extraLength / 2;
  return (
    <group position={position} rotation={rotation}>
      {/* Solid Wooden Corner Legs */}
      {[
        [-1.38, 0.06, -1.42 - halfExtra],
        [1.38, 0.06, -1.42 - halfExtra],
        [-1.38, 0.06, 1.42 + halfExtra],
        [1.38, 0.06, 1.42 + halfExtra]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.14, 10]} />
          <meshStandardMaterial color="#3a1e12" roughness={0.5} />
        </mesh>
      ))}

      {/* Enlarged Wooden Bed Frame (3.0m wide x 3.1m+extraLength long) */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.0, 0.3, 3.1 + extraLength]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.6} />
      </mesh>

      {/* Tall Carved Wooden Headboard */}
      <group position={[0, 1.1, -1.52 - halfExtra]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.15, 1.5, 0.14]} />
          <meshStandardMaterial color="#42220f" roughness={0.5} />
        </mesh>
        {/* Soft Padded Inset Panels */}
        {[-0.78, 0.78].map((hx, idx) => (
          <mesh key={idx} position={[hx, 0.1, 0.08]} castShadow>
            <boxGeometry args={[1.28, 1.0, 0.06]} />
            <meshStandardMaterial color="#f7f2ea" roughness={0.8} />
          </mesh>
        ))}
        {/* Warm Fairy Lights draped across headboard */}
        {[-1.35, -1.0, -0.65, -0.3, 0.05, 0.4, 0.75, 1.1, 1.35].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.65 + Math.sin(idx * 0.9) * 0.1, 0.1]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fef08a"
              emissiveIntensity={1.5}
            />
          </mesh>
        ))}
      </group>

      {/* Footboard */}
      <mesh position={[0, 0.46, 1.52 + halfExtra]} castShadow receiveShadow>
        <boxGeometry args={[3.15, 0.52, 0.1]} />
        <meshStandardMaterial color="#42220f" roughness={0.5} />
      </mesh>

      {/* Plush Oversized Mattress */}
      <mesh position={[0, 0.5, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[2.82, 0.36, 2.86 + extraLength]} />
        <meshStandardMaterial color="#fcfcfc" roughness={0.8} />
      </mesh>

      {/* Romantic Blush Duvet */}
      <mesh position={[0, 0.7, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[2.86, 0.15, 2.18 + extraLength]} />
        <meshStandardMaterial color="#fecdd3" roughness={0.7} />
      </mesh>
      {/* Duvet Folded Top Edge (Soft Cream) */}
      <mesh position={[0, 0.72, -0.78 - halfExtra]} castShadow>
        <boxGeometry args={[2.86, 0.17, 0.38]} />
        <meshStandardMaterial color="#fff1f2" roughness={0.8} />
      </mesh>

      {/* 4 Soft Sleeping Pillows */}
      {[-0.72, 0.72].map((px, idx) => (
        <mesh key={idx} position={[px, 0.79, -1.14 - halfExtra]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.9, 0.24, 0.5]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
      ))}
      {/* Front decorative accent cushions */}
      {[-0.65, 0.65].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0.76, -0.92 - halfExtra]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.64, 0.22, 0.36]} />
          <meshStandardMaterial color={idx === 0 ? "#f43f5e" : "#dfb76c"} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

// --- BEDSIDE TABLE WITH TOGGLEABLE LAMP & LOVE LETTER ---
export function BedsideTable({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  hasLoveLetter = false,
  onOpenLoveLetter,
  defaultLamp = true,
  enableLight = true
}) {
  const [lampOn, setLampOn] = useState(defaultLamp);

  const toggleLamp = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    setLampOn(!lampOn);
  };

  const handleLetterClick = (e) => {
    if (e) e.stopPropagation();
    soundManager.playPaperRustle();
    if (onOpenLoveLetter) {
      onOpenLoveLetter();
    }
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Wooden Nightstand Table */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.7, 0.55]} />
        <meshStandardMaterial color="#42220f" roughness={0.6} />
      </mesh>

      {/* Drawers & Brass Pull Knobs */}
      {[-0.1, 0.18].map((dy, idx) => (
        <group key={idx} position={[0, 0.35 + dy, 0.28]}>
          <mesh>
            <boxGeometry args={[0.58, 0.22, 0.02]} />
            <meshStandardMaterial color="#321a0c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Table Legs */}
      {[
        [-0.3, 0.05, 0.22],
        [0.3, 0.05, 0.22],
        [-0.3, 0.05, -0.22],
        [0.3, 0.05, -0.22]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.025, 0.018, 0.1, 8]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.7} />
        </mesh>
      ))}

      {/* Bedside Lamp */}
      <group
        position={[0, 0.7, -0.1]}
        onClick={toggleLamp}
        userData={{
          interactive: true,
          prompt: lampOn ? "Click to Turn Off Lamp" : "Click to Turn On Lamp",
          onInteract: toggleLamp
        }}
      >
        {/* Brass Base */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 16]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Stem */}
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.38, 12]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Warm Fabric Lampshade */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.22, 0.28, 20]} />
          <meshStandardMaterial
            color={lampOn ? "#fffbeb" : "#e5e7eb"}
            emissive={lampOn ? "#fef3c7" : "#000000"}
            emissiveIntensity={lampOn ? 0.8 : 0}
            roughness={0.3}
          />
        </mesh>
        {/* Lamp Light */}
        {lampOn && enableLight && (
          <pointLight
            position={[0, 0.4, 0]}
            intensity={1.6}
            distance={5}
            color="#fff3d1"
          />
        )}
      </group>

      {/* --- CUSTOMIZABLE LOVE LETTER ON BEDSIDE TABLE --- */}
      {hasLoveLetter && (
        <group
          position={[0, 0.71, 0.12]}
          rotation={[-Math.PI / 2, 0, 0.2]}
          onClick={handleLetterClick}
          userData={{
            interactive: true,
            prompt: "Read Love Letter ❤️",
            onInteract: handleLetterClick
          }}
        >
          {/* Parchment Envelope / Folded Letter */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.18, 0.015]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.8} />
          </mesh>

          {/* Red Wax Seal with Heart */}
          <mesh position={[0, 0, 0.012]}>
            <cylinderGeometry args={[0.035, 0.035, 0.01, 16]} />
            <meshStandardMaterial color="#be123c" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#e11d48" emissive="#e11d48" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// --- CELEBRATION ROOM TABLE & CAKE WITH FLOATING BALLOONS ---
export function CelebrationCenterpiece({ position = [0, 0, 0] }) {
  const balloonsRef = useRef();

  useFrame((state) => {
    if (balloonsRef.current) {
      balloonsRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.08;
    }
  });

  return (
    <group position={position}>
      {/* Round Celebration Dining Table */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.0, 1.0, 0.06, 32]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.3} roughness={0.4} />
      </mesh>
      {/* White Silk Tablecloth */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.02, 1.1, 0.4, 32]} />
        <meshStandardMaterial color="#fff1f2" roughness={0.7} />
      </mesh>
      {/* Table Pillar Base */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.35, 0.36, 16]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.7} />
      </mesh>

      {/* Birthday / Anniversary Cake */}
      <group position={[0, 0.44, 0]}>
        {/* Cake Stand */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.38, 0.28, 0.06, 24]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Bottom Cake Tier (Strawberry Cream) */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.16, 24]} />
          <meshStandardMaterial color="#fda4af" roughness={0.6} />
        </mesh>
        {/* Top Cake Tier (Vanilla White) */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.6} />
        </mesh>
        {/* Red Strawberries on Top */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const a = (idx * Math.PI * 2) / 5;
          return (
            <mesh key={idx} position={[Math.cos(a) * 0.12, 0.37, Math.sin(a) * 0.12]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial color="#e11d48" roughness={0.3} />
            </mesh>
          );
        })}
        {/* Golden Birthday Candle */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.12, 10]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} />
        </mesh>
        {/* Candle Flame */}
        <mesh position={[0, 0.5, 0]}>
          <coneGeometry args={[0.02, 0.045, 8]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
      </group>

      {/* Floating Helium Balloons Cluster */}
      <group ref={balloonsRef} position={[0.6, 2.2, -0.4]}>
        {[
          { x: 0, y: 0, z: 0, color: "#f43f5e" },
          { x: -0.25, y: 0.15, z: 0.15, color: "#dfb76c" },
          { x: 0.25, y: 0.2, z: -0.1, color: "#e11d48" },
          { x: 0.1, y: 0.35, z: 0.2, color: "#f472b6" },
          { x: -0.18, y: 0.4, z: -0.15, color: "#fb7185" }
        ].map((b, idx) => (
          <group key={idx} position={[b.x, b.y, b.z]}>
            <mesh castShadow>
              <sphereGeometry args={[0.22, 18, 18]} />
              <meshStandardMaterial color={b.color} roughness={0.2} metalness={0.2} />
            </mesh>
            {/* Balloon knot */}
            <mesh position={[0, -0.22, 0]}>
              <coneGeometry args={[0.03, 0.04, 8]} />
              <meshStandardMaterial color={b.color} />
            </mesh>
            {/* String hanging down */}
            <mesh position={[0, -0.65, 0]}>
              <cylinderGeometry args={[0.003, 0.003, 0.8, 6]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2 Romantic Dining Chairs facing across Celebration Table (2 chairs removed for roomy flow) */}
      {[-Math.PI / 2, Math.PI / 2].map((ang, idx) => {
        const dist = 1.45;
        return (
          <group
            key={idx}
            position={[Math.sin(ang) * dist, 0, Math.cos(ang) * dist]}
            rotation={[0, ang + Math.PI, 0]}
          >
            {/* Chair Cushion */}
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.46, 0.08, 0.46]} />
              <meshStandardMaterial color="#ffe4e6" roughness={0.75} />
            </mesh>
            {/* Chair Backrest */}
            <mesh position={[0, 0.72, -0.2]} castShadow>
              <boxGeometry args={[0.44, 0.52, 0.06]} />
              <meshStandardMaterial color="#f43f5e" roughness={0.7} />
            </mesh>
            {/* 4 Brass Chair Legs */}
            {[
              [-0.19, 0.22, -0.19],
              [0.19, 0.22, -0.19],
              [-0.19, 0.22, 0.19],
              [0.19, 0.22, 0.19]
            ].map(([lx, ly, lz], li) => (
              <mesh key={li} position={[lx, ly, lz]} castShadow>
                <cylinderGeometry args={[0.018, 0.014, 0.44, 8]} />
                <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Wrapped Gift Boxes with Satin Ribbons */}
      {[
        { pos: [-1.8, 0, -1.8], size: [0.55, 0.42, 0.55], color: "#f43f5e", ribbon: "#dfb76c" },
        { pos: [-1.3, 0, -2.1], size: [0.38, 0.3, 0.38], color: "#fff1f2", ribbon: "#e11d48" },
        { pos: [-1.8, 0.42, -1.8], size: [0.3, 0.24, 0.3], color: "#dfb76c", ribbon: "#ffffff" }
      ].map((g, idx) => (
        <group key={idx} position={[g.pos[0], g.pos[1] + g.size[1] / 2, g.pos[2]]} rotation={[0, idx * 0.4, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.color} roughness={0.4} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] + 0.02, g.size[1] + 0.02, 0.05]} />
            <meshStandardMaterial color={g.ribbon} metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.05, g.size[1] + 0.02, g.size[2] + 0.02]} />
            <meshStandardMaterial color={g.ribbon} metalness={0.3} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- LIVING ROOM TV MEDIA CONSOLE & REAL ELECTRONICS ---
export function MediaConsole({ position = [0, 0, -3.6], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Walnut Credenza Cabinet Body */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.48, 0.48]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.5} />
      </mesh>
      {/* Marble Top Slab */}
      <mesh position={[0, 0.61, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.94, 0.04, 0.52]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.2} />
      </mesh>
      {/* 4 Brass Legs */}
      {[
        [-1.3, 0.06, -0.18],
        [1.3, 0.06, -0.18],
        [-1.3, 0.06, 0.18],
        [1.3, 0.06, 0.18]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.022, 0.015, 0.12, 10]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Cabinet Doors & Brass Knobs */}
      {[-1.0, -0.33, 0.33, 1.0].map((dx, idx) => (
        <group key={idx} position={[dx, 0.36, 0.25]}>
          <mesh>
            <boxGeometry args={[0.62, 0.4, 0.02]} />
            <meshStandardMaterial color="#4a2617" roughness={0.55} />
          </mesh>
          <mesh position={[idx % 2 === 0 ? 0.2 : -0.2, 0, 0.02]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.9} />
          </mesh>
        </group>
      ))}
      {/* Streaming Media Box & Glowing Power Indicator */}
      <group position={[-0.65, 0.66, 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.36, 0.06, 0.26]} />
          <meshStandardMaterial color="#171717" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.12, 0, 0.132]}>
          <sphereGeometry args={[0.008, 8, 8]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
      {/* Smart Cylindrical Home Speaker */}
      <group position={[0.75, 0.72, 0.02]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.085, 0.19, 20]} />
          <meshStandardMaterial color="#292524" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.098, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.01, 20]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.7} />
        </mesh>
      </group>
      {/* Decorative Ceramic Keepsake Vase */}
      <mesh position={[1.15, 0.75, -0.02]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 0.24, 16]} />
        <meshStandardMaterial color="#fecdd3" roughness={0.3} />
      </mesh>
    </group>
  );
}

// --- STANDING BRASS FLOOR LAMP (Clickable Light) ---
export function FloorLamp({ position = [2.2, 0, 1.2], defaultOn = true, enableLight = true }) {
  const [isOn, setIsOn] = useState(defaultOn);
  const toggle = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    setIsOn((v) => !v);
  };
  return (
    <group
      position={position}
      onClick={toggle}
      userData={{
        interactive: true,
        prompt: isOn ? "Click to Turn Off Floor Lamp" : "Click to Turn On Floor Lamp",
        onInteract: toggle
      }}
    >
      {/* Heavy Marble Base */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.06, 24]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.2} />
      </mesh>
      {/* Tall Brushed Brass Pole */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.025, 1.75, 14]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Warm Linen Drum Shade */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.36, 24]} />
        <meshStandardMaterial
          color={isOn ? "#fffbeb" : "#d6d3d1"}
          emissive={isOn ? "#fde68a" : "#000000"}
          emissiveIntensity={isOn ? 0.75 : 0}
          roughness={0.4}
        />
      </mesh>
      {isOn && enableLight && (
        <pointLight position={[0, 1.65, 0]} intensity={1.8} distance={6} color="#fef08a" />
      )}
    </group>
  );
}

// --- BOOKSHELF / DISPLAY CABINET WITH BOOKS & DECOR ---
export function BookshelfUnit({ position = [-3.75, 0, 2.4], rotation = [0, Math.PI / 2, 0] }) {
  const bookColors = ["#be123c", "#1e3a8a", "#047857", "#b45309", "#6d28d9", "#dfb76c"];
  return (
    <group position={position} rotation={rotation}>
      {/* Side Uprights & Back */}
      <mesh position={[-0.62, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 2.3, 0.38]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.55} />
      </mesh>
      <mesh position={[0.62, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 2.3, 0.38]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.15, -0.18]} receiveShadow>
        <boxGeometry args={[1.24, 2.3, 0.03]} />
        <meshStandardMaterial color="#2a150b" roughness={0.7} />
      </mesh>
      {/* 5 Shelves */}
      {[0.12, 0.65, 1.18, 1.72, 2.26].map((sy, sIdx) => (
        <group key={sIdx} position={[0, sy, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.24, 0.04, 0.38]} />
            <meshStandardMaterial color="#42220f" roughness={0.5} />
          </mesh>
          {/* Books on middle shelves */}
          {sIdx > 0 && sIdx < 4 && (
            <group position={[-0.45, 0.14, 0]}>
              {[0, 1, 2, 3, 4, 5].map((bIdx) => (
                <mesh
                  key={bIdx}
                  position={[bIdx * 0.075, 0, 0.02]}
                  rotation={[0, 0, bIdx === 5 ? -0.12 : 0]}
                  castShadow
                >
                  <boxGeometry args={[0.06, 0.24 + (bIdx % 3) * 0.03, 0.22]} />
                  <meshStandardMaterial color={bookColors[(bIdx + sIdx) % bookColors.length]} roughness={0.6} />
                </mesh>
              ))}
            </group>
          )}
          {/* Golden Trophy / Globe / Vase accent */}
          {sIdx === 2 && (
            <mesh position={[0.35, 0.12, 0]} castShadow>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
            </mesh>
          )}
          {sIdx === 3 && (
            <mesh position={[0.3, 0.11, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.06, 0.18, 14]} />
              <meshStandardMaterial color="#15803d" roughness={0.6} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// --- ACCENT VELVET ARMCHAIR ---
export function AccentArmchair({ position = [-2.4, 0, -0.3], rotation = [0, Math.PI / 3, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Legs */}
      {[
        [-0.32, 0.12, -0.32],
        [0.32, 0.12, -0.32],
        [-0.32, 0.12, 0.32],
        [0.32, 0.12, 0.32]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.025, 0.018, 0.24, 10]} />
          <meshStandardMaterial color="#3a1e12" roughness={0.4} />
        </mesh>
      ))}
      {/* Plush Seat */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.22, 0.8]} />
        <meshStandardMaterial color="#e11d48" roughness={0.75} />
      </mesh>
      {/* Backrest & Armrests */}
      <mesh position={[0, 0.68, -0.32]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.56, 0.18]} />
        <meshStandardMaterial color="#be123c" roughness={0.75} />
      </mesh>
      <mesh position={[-0.35, 0.52, 0.04]} castShadow>
        <boxGeometry args={[0.14, 0.28, 0.72]} />
        <meshStandardMaterial color="#be123c" roughness={0.75} />
      </mesh>
      <mesh position={[0.35, 0.52, 0.04]} castShadow>
        <boxGeometry args={[0.14, 0.28, 0.72]} />
        <meshStandardMaterial color="#be123c" roughness={0.75} />
      </mesh>
      {/* Cream Accent Cushion */}
      <mesh position={[0, 0.54, -0.14]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.34, 0.12]} />
        <meshStandardMaterial color="#fff1f2" roughness={0.85} />
      </mesh>
    </group>
  );
}

// --- REAL-TIME ANALOG & DIGITAL WALL CLOCK WITH TIME ---
export function WallClock({ position = [2.5, 3.42, -3.85], rotation = [0, 0, 0] }) {
  const hourRef = useRef();
  const minuteRef = useRef();
  const secondRef = useRef();
  const dialCanvasRef = useRef(null);
  const dialTexRef = useRef(null);

  if (!dialCanvasRef.current) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    dialCanvasRef.current = c;
    dialTexRef.current = new THREE.CanvasTexture(c);
  }

  const drawClockFace = (now) => {
    const canvas = dialCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cx = 256;
    const cy = 256;

    // Warm ivory dial face
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.fill();

    // Inner gold ring
    ctx.strokeStyle = '#dfb76c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 232, 0, Math.PI * 2);
    ctx.stroke();

    // 60 minute tick marks
    for (let i = 0; i < 60; i++) {
      const ang = (i * Math.PI) / 30;
      const isHour = i % 5 === 0;
      const r1 = isHour ? 202 : 214;
      const r2 = 224;
      ctx.strokeStyle = isHour ? '#3a1e12' : '#a8a29e';
      ctx.lineWidth = isHour ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(ang) * r1, cy - Math.cos(ang) * r1);
      ctx.lineTo(cx + Math.sin(ang) * r2, cy - Math.cos(ang) * r2);
      ctx.stroke();
    }

    // Hour Numbers 1-12
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let h = 1; h <= 12; h++) {
      const ang = (h * Math.PI) / 6;
      const r = 172;
      ctx.fillText(String(h), cx + Math.sin(ang) * r, cy - Math.cos(ang) * r);
    }

    // Live Digital Time Display Box inside dial
    const timeStr = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(cx - 108, cy + 58, 216, 46, 10);
    } else {
      ctx.rect(cx - 108, cy + 58, 216, 46);
    }
    ctx.fill();
    ctx.strokeStyle = '#dfb76c';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(timeStr, cx, cy + 82);

    if (dialTexRef.current) {
      dialTexRef.current.needsUpdate = true;
    }
  };

  React.useEffect(() => {
    drawClockFace(new Date());
    const id = setInterval(() => drawClockFace(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useFrame(() => {
    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + secs / 60;
    const hrs = (now.getHours() % 12) + mins / 60;
    if (secondRef.current) secondRef.current.rotation.z = -(secs / 60) * Math.PI * 2;
    if (minuteRef.current) minuteRef.current.rotation.z = -(mins / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(hrs / 12) * Math.PI * 2;
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Brass Rim Bezel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.06, 32]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Detailed Clock Face with Numerals & Live Digital Time */}
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.34, 32]} />
        <meshBasicMaterial map={dialTexRef.current} toneMapped={false} />
      </mesh>
      {/* Hour Hand */}
      <group ref={hourRef} position={[0, 0, 0.04]}>
        <mesh position={[0, 0.085, 0]}>
          <boxGeometry args={[0.024, 0.17, 0.008]} />
          <meshStandardMaterial color="#1c1917" />
        </mesh>
      </group>
      {/* Minute Hand */}
      <group ref={minuteRef} position={[0, 0, 0.045]}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.016, 0.24, 0.008]} />
          <meshStandardMaterial color="#3a1e12" />
        </mesh>
      </group>
      {/* Sweeping Second Hand */}
      <group ref={secondRef} position={[0, 0, 0.05]}>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.007, 0.26, 0.006]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
      </group>
      {/* Center Brass Cap */}
      <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.014, 14]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.9} />
      </mesh>
    </group>
  );
}

// --- REALISTIC CURTAINED WINDOW ---
export function CurtainedWindow({
  position = [0, 2.1, 0],
  rotation = [0, 0, 0],
  width = 1.6,
  height = 1.7,
  curtainColor = "#ffe4e6",
  variant = "classic"
}) {
  if (variant === "royal-arch") {
    const archRadius = width * 0.44;
    const bayW = width / 3;
    const pelmetY = height / 2 + archRadius + 0.14;
    return (
      <group position={position} rotation={rotation}>
        {/* Deep Carved Walnut & Marble Window Sill Ledge */}
        <mesh position={[0, -height / 2 - 0.06, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.56, 0.09, 0.28]} />
          <meshStandardMaterial color="#3b1d12" roughness={0.42} />
        </mesh>
        <mesh position={[0, -height / 2 - 0.01, 0.11]} receiveShadow>
          <boxGeometry args={[width + 0.5, 0.025, 0.25]} />
          <meshStandardMaterial color="#f5ebe0" roughness={0.28} />
        </mesh>

        {/* Moulded Side Pilasters & Gold Capitals */}
        {[-1, 1].map((side) => (
          <group key={`pil-${side}`}>
            <mesh position={[side * (width / 2 + 0.06), 0, 0.03]} castShadow>
              <boxGeometry args={[0.12, height + 0.06, 0.14]} />
              <meshStandardMaterial color="#42220f" roughness={0.45} />
            </mesh>
            <mesh position={[side * (width / 2 + 0.06), height / 2 + 0.04, 0.05]}>
              <boxGeometry args={[0.16, 0.07, 0.16]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* Horizontal Transom Bar separating Triple French Casements & Roman Arch */}
        <mesh position={[0, height / 2 + 0.03, 0.035]} castShadow>
          <boxGeometry args={[width + 0.22, 0.09, 0.15]} />
          <meshStandardMaterial color="#42220f" roughness={0.45} />
        </mesh>

        {/* Semi-Circular Roman Arched Glass Crown + Sunburst Mullions */}
        <group position={[0, height / 2 + 0.06, 0.015]}>
          <mesh position={[0, 0, -0.005]}>
            <circleGeometry args={[archRadius, 32, 0, Math.PI]} />
            <meshStandardMaterial
              color="#dbeafe"
              emissive="#fef3c7"
              emissiveIntensity={0.45}
              transparent
              opacity={0.62}
              roughness={0.08}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[archRadius + 0.03, 0.045, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#42220f" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <torusGeometry args={[archRadius * 0.62, 0.016, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.82} roughness={0.22} />
          </mesh>
          {[-0.95, -0.48, 0, 0.48, 0.95].map((ang, idx) => (
            <mesh
              key={`ray-${idx}`}
              position={[
                Math.sin(ang) * (archRadius * 0.5),
                Math.cos(ang) * (archRadius * 0.5),
                0.015
              ]}
              rotation={[0, 0, -ang]}
            >
              <boxGeometry args={[0.022, archRadius, 0.022]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.82} roughness={0.24} />
            </mesh>
          ))}
        </group>

        {/* Triple-Bay French Glass Panes */}
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial
            color="#cffafe"
            emissive="#fde68a"
            emissiveIntensity={0.38}
            transparent
            opacity={0.56}
            roughness={0.08}
          />
        </mesh>

        {/* Two Vertical Casement Mullions & French Gold Latch Handles */}
        {[-bayW * 0.5, bayW * 0.5].map((mx, idx) => (
          <group key={`mul-${idx}`}>
            <mesh position={[mx, 0, 0.03]}>
              <boxGeometry args={[0.048, height, 0.04]} />
              <meshStandardMaterial color="#3b1d12" roughness={0.45} />
            </mesh>
            <mesh position={[mx + (idx === 0 ? -0.04 : 0.04), -0.05, 0.055]}>
              <boxGeometry args={[0.018, 0.09, 0.02]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.9} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Two Georgian Horizontal Glazing Bars */}
        {[-height * 0.18, height * 0.22].map((my, idx) => (
          <mesh key={`hbar-${idx}`} position={[0, my, 0.028]}>
            <boxGeometry args={[width, 0.026, 0.028]} />
            <meshStandardMaterial color="#42220f" roughness={0.45} />
          </mesh>
        ))}

        {/* Ornate Brass Curtain Rod & Imperial Finials */}
        <mesh position={[0, pelmetY, 0.14]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, width + 0.92, 14]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.88} roughness={0.18} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={`drape-${side}`}>
            <mesh
              position={[side * (width / 2 + 0.48), pelmetY, 0.14]}
              rotation={[0, 0, side * (-Math.PI / 2)]}
            >
              <coneGeometry args={[0.048, 0.1, 12]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Sheer Ivory Lace Inner Drape */}
            <mesh position={[side * (width * 0.36), 0.14, 0.06]}>
              <boxGeometry args={[width * 0.28, height + archRadius * 0.72, 0.025]} />
              <meshStandardMaterial color="#fff8f1" transparent opacity={0.45} roughness={0.9} />
            </mesh>
            {/* Upper Sculpted Fluted Velvet Drapes */}
            {[-0.08, -0.025, 0.03, 0.085].map((fx, fi) => (
              <mesh
                key={`topf-${fi}`}
                position={[
                  side * (width / 2 + 0.18) + fx * side,
                  (height + archRadius) * 0.26,
                  0.13 + (fi % 2) * 0.015
                ]}
                castShadow
              >
                <cylinderGeometry args={[0.042, 0.03, (height + archRadius) * 0.62, 10]} />
                <meshStandardMaterial color={curtainColor} roughness={0.78} />
              </mesh>
            ))}
            {/* Golden Satin Tie-Back Ring */}
            <mesh
              position={[side * (width / 2 + 0.22), -0.18, 0.13]}
              rotation={[Math.PI / 2, 0, side * 0.18]}
            >
              <torusGeometry args={[0.085, 0.016, 8, 18]} />
              <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Lower Flared Velvet Skirt Folds */}
            {[-0.085, -0.025, 0.035, 0.095].map((fx, fi) => (
              <mesh
                key={`botf-${fi}`}
                position={[
                  side * (width / 2 + 0.2) + fx * side,
                  -height * 0.36 - 0.06,
                  0.13 + (fi % 2) * 0.015
                ]}
                castShadow
              >
                <cylinderGeometry args={[0.032, 0.052, height * 0.56, 10]} />
                <meshStandardMaterial color={curtainColor} roughness={0.82} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Twin Crystal Rose Vases on Window Sill */}
        {[-width * 0.28, width * 0.28].map((vx, i) => (
          <group key={`vase-${i}`} position={[vx, -height / 2 + 0.08, 0.13]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.045, 0.032, 0.14, 12]} />
              <meshStandardMaterial color={i === 0 ? "#f43f5e" : "#dfb76c"} roughness={0.22} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.09, 0]}>
              <sphereGeometry args={[0.05, 10, 10]} />
              <meshStandardMaterial color={i === 0 ? "#fda4af" : "#fef08a"} roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Mahogany Window Frame & Sill */}
      <mesh position={[0, -height / 2 - 0.04, 0.06]} castShadow>
        <boxGeometry args={[width + 0.25, 0.07, 0.22]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.5} />
      </mesh>
      <mesh position={[0, height / 2 + 0.04, 0.02]}>
        <boxGeometry args={[width + 0.16, 0.08, 0.12]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.5} />
      </mesh>
      <mesh position={[-width / 2 - 0.04, 0, 0.02]}>
        <boxGeometry args={[0.08, height, 0.12]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.5} />
      </mesh>
      <mesh position={[width / 2 + 0.04, 0, 0.02]}>
        <boxGeometry args={[0.08, height, 0.12]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.5} />
      </mesh>
      {/* Glowing Window Glass Pane + Mullions */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#bae6fd"
          emissive="#fef3c7"
          emissiveIntensity={0.35}
          transparent
          opacity={0.55}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[width, 0.035, 0.03]} />
        <meshStandardMaterial color="#3a1e12" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[0.035, height, 0.03]} />
        <meshStandardMaterial color="#3a1e12" />
      </mesh>
      {/* Brass Curtain Rod & Finials */}
      <mesh position={[0, height / 2 + 0.18, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, width + 0.7, 12]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (width / 2 + 0.36), height / 2 + 0.18, 0.12]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.85} />
          </mesh>
          {/* Pleated Drape Panels */}
          <mesh position={[side * (width / 2 + 0.14), -0.15, 0.12]} castShadow>
            <boxGeometry args={[0.38, height + 0.65, 0.08]} />
            <meshStandardMaterial color={curtainColor} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- MASTER BEDROOM VANITY / DRESSING TABLE ---
export function BedroomVanity({ position = [2.2, 0, 2.8], rotation = [0, Math.PI, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Dressing Table Top & Drawers */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.14, 0.5]} />
        <meshStandardMaterial color="#f7f2ea" roughness={0.4} />
      </mesh>
      {/* Brass Legs */}
      {[
        [-0.6, 0.36, -0.2],
        [0.6, 0.36, -0.2],
        [-0.6, 0.36, 0.2],
        [0.6, 0.36, 0.2]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.02, 0.015, 0.72, 10]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Brass Oval Vanity Mirror */}
      <group position={[0, 1.32, -0.18]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 0.04, 24]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.01, 24]} />
          <meshPhysicalMaterial color="#e0f2fe" metalness={0.95} roughness={0.05} />
        </mesh>
      </group>
      {/* Perfume Bottles & Jewelry Box */}
      <mesh position={[-0.35, 0.87, 0.05]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
        <meshStandardMaterial color="#f43f5e" transparent opacity={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0.35, 0.85, 0.05]}>
        <boxGeometry args={[0.18, 0.08, 0.14]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Velvet Vanity Stool */}
      <group position={[0, 0, 0.55]}>
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.14, 20]} />
          <meshStandardMaterial color="#fda4af" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.4, 20]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

// --- MUSICAL ROOM INSTRUMENTS (Placed cleanly around perimeter, center kept open for walking) ---
export function MusicalInstruments() {
  return (
    <group>
      {/* 1. Glossy Upright Piano & Bench against North Wall (Z = -2.55 inside room) */}
      <group position={[0.2, 0, -2.55]}>
        {/* Lower Piano Cabinet */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.84, 0.48]} />
          <meshStandardMaterial color="#141318" roughness={0.22} metalness={0.35} />
        </mesh>
        {/* Upper Vertical Soundboard */}
        <mesh position={[0, 0.98, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.46, 0.28]} />
          <meshStandardMaterial color="#141318" roughness={0.2} metalness={0.35} />
        </mesh>
        {/* White Ivory & Black Ebony Piano Keys */}
        <mesh position={[0, 0.72, 0.2]}>
          <boxGeometry args={[1.45, 0.05, 0.22]} />
          <meshStandardMaterial color="#fafaf9" roughness={0.25} />
        </mesh>
        {[-0.55, -0.45, -0.3, -0.2, -0.1, 0.05, 0.15, 0.3, 0.4, 0.55].map((kx, i) => (
          <mesh key={i} position={[kx, 0.755, 0.16]}>
            <boxGeometry args={[0.04, 0.03, 0.12]} />
            <meshStandardMaterial color="#09090b" roughness={0.3} />
          </mesh>
        ))}
        {/* Brass Foot Pedals */}
        {[-0.1, 0, 0.1].map((px, i) => (
          <mesh key={i} position={[px, 0.05, 0.25]}>
            <boxGeometry args={[0.04, 0.04, 0.12]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        {/* Sheet Music Stand */}
        <mesh position={[0, 0.94, 0.06]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.42, 0.26, 0.015]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.8} />
        </mesh>
        {/* Matching Piano Bench */}
        <mesh position={[0, 0.46, 0.65]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.08, 0.36]} />
          <meshStandardMaterial color="#4a1525" roughness={0.7} />
        </mesh>
        {[-0.36, 0.36].map((bx) =>
          [-0.12, 0.12].map((bz, idx) => (
            <mesh key={`${bx}_${idx}`} position={[bx, 0.22, 0.65 + bz]}>
              <boxGeometry args={[0.04, 0.44, 0.04]} />
              <meshStandardMaterial color="#141318" roughness={0.4} />
            </mesh>
          ))
        )}
      </group>

      {/* Acoustic Drum Kit cleanly tucked near West-South Corner (doorway North-West corner kept clear) */}
      <group position={[-2.05, 0, 1.55]} rotation={[0, 0.65, 0]}>
        {/* Bass Kick Drum */}
        <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.44, 24]} />
          <meshStandardMaterial color="#881337" roughness={0.32} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.38, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.02, 22]} />
          <meshStandardMaterial color="#fafaf9" roughness={0.5} />
        </mesh>
        {/* Snare Drum on Brass Stand */}
        <mesh position={[-0.45, 0.62, 0.12]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.14, 18]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[-0.45, 0.31, 0.12]}>
          <cylinderGeometry args={[0.02, 0.02, 0.62, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        {/* Golden Ride Cymbal on Tall Stand */}
        <mesh position={[0.48, 0.52, -0.08]}>
          <cylinderGeometry args={[0.015, 0.02, 1.04, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        <mesh position={[0.48, 1.06, -0.08]} rotation={[0.15, 0, 0.12]}>
          <cylinderGeometry args={[0.27, 0.27, 0.014, 24]} />
          <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      {/* 4. Classical Violin & Music Stand near East Corner */}
      <group position={[2.05, 0, 1.45]} rotation={[0, -0.6, 0]}>
        {/* Pedestal */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.26, 0.9, 16]} />
          <meshStandardMaterial color="#3a1e12" roughness={0.5} />
        </mesh>
        {/* Violin Display */}
        <group position={[0, 1.08, 0]} rotation={[0.2, 0, 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.13, 0.05, 16]} />
            <meshStandardMaterial color="#9a3412" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.08, 0.095, 0.05, 14]} />
            <meshStandardMaterial color="#9a3412" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.032, 0.28, 0.03]} />
            <meshStandardMaterial color="#1c1917" />
          </mesh>
        </group>
        {/* Conductor Sheet Music Stand beside Violin */}
        <group position={[-0.65, 0, -0.25]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 1.1, 8]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.12, 0]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.45, 0.3, 0.018]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// --- CRAFTED SOLID WOODEN CUPBOARD / WARDROBE ---
export function WoodenCupboard({ position = [1.35, 0, -2.95], rotation = [0, 0, 0] }) {
  const [isOpen, setIsOpen] = useState(false);
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const doorAngle = useRef(0);

  const toggleDoors = (e) => {
    if (e) e.stopPropagation();
    soundManager.playDoorSound();
    setIsOpen((prev) => !prev);
  };

  useFrame((_, delta) => {
    const target = isOpen ? Math.PI * 0.48 : 0;
    doorAngle.current = THREE.MathUtils.lerp(doorAngle.current, target, Math.min(1, delta * 7));
    if (leftDoorRef.current) leftDoorRef.current.rotation.y = -doorAngle.current;
    if (rightDoorRef.current) rightDoorRef.current.rotation.y = doorAngle.current;
  });

  const width = 2.3;
  const height = 2.68;
  const depth = 0.68;

  return (
    <group position={position} rotation={rotation}>
      {/* Solid Timber Base Plinth & Feet */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.06, 0.12, depth + 0.04]} />
        <meshStandardMaterial color="#3b1d0d" roughness={0.65} />
      </mesh>

      {/* Main Wooden Carcass Sides, Back, Top & Bottom Partition */}
      <mesh position={[0, 1.38, -depth / 2 + 0.03]} castShadow receiveShadow>
        <boxGeometry args={[width, height - 0.16, 0.06]} />
        <meshStandardMaterial color="#4a2613" roughness={0.65} />
      </mesh>
      {[-width / 2 + 0.035, width / 2 - 0.035].map((sx, idx) => (
        <mesh key={idx} position={[sx, 1.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.07, height - 0.16, depth]} />
          <meshStandardMaterial color="#5c3118" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, height - 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.12, 0.1, depth + 0.08]} />
        <meshStandardMaterial color="#3b1d0d" roughness={0.55} />
      </mesh>
      {/* Decorative Crown Cornice Trim */}
      <mesh position={[0, height, 0.01]} castShadow>
        <boxGeometry args={[width + 0.18, 0.09, depth + 0.12]} />
        <meshStandardMaterial color="#4a2613" roughness={0.55} />
      </mesh>

      {/* Interior Wooden Shelves & Center Divider */}
      <mesh position={[0, 1.62, -0.02]}>
        <boxGeometry args={[0.04, 1.84, depth - 0.12]} />
        <meshStandardMaterial color="#6e3c20" roughness={0.65} />
      </mesh>
      {[1.18, 1.72, 2.2].map((sy, idx) => (
        <mesh key={idx} position={[-width / 4 + 0.02, sy, -0.02]} receiveShadow>
          <boxGeometry args={[width / 2 - 0.09, 0.04, depth - 0.14]} />
          <meshStandardMaterial color="#7c4727" roughness={0.6} />
        </mesh>
      ))}
      {/* Brass Wardrobe Rail on Right Side + Hanging Shirts, Sarees & Blazer */}
      <mesh position={[width / 4 - 0.02, 2.28, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, width / 2 - 0.14, 12]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.25} />
      </mesh>
      {[
        { x: 0.19, color: '#f8fafc', length: 0.78, trim: '#cbd5e1' },
        { x: 0.32, color: '#1e3a8a', length: 0.84, trim: '#60a5fa' },
        { x: 0.45, color: '#8e1424', length: 1.06, trim: '#d9a456' },
        { x: 0.58, color: '#f472b6', length: 0.96, trim: '#fbcfe8' },
        { x: 0.71, color: '#047857', length: 0.88, trim: '#6ee7b7' },
        { x: 0.84, color: '#d97706', length: 0.92, trim: '#fde68a' },
        { x: 0.97, color: '#334155', length: 0.82, trim: '#94a3b8' }
      ].map((garment, idx) => (
        <group key={`hang_${idx}`} position={[garment.x, 2.26, 0]}>
          {/* Metal Coat Hanger Hook & Shoulder Triangle */}
          <mesh position={[0, -0.03, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.06, 6]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.075, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.38, 0.025, 0.016]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Hanging Garment Drape Silhouette */}
          <mesh position={[0, -0.09 - garment.length / 2, 0]} castShadow>
            <boxGeometry args={[0.082, garment.length, 0.36]} />
            <meshStandardMaterial color={garment.color} roughness={0.72} />
          </mesh>
          {/* Decorative Collar / Zari Border Accent facing Front */}
          <mesh position={[0, -0.14 - garment.length * 0.68, 0.184]}>
            <boxGeometry args={[0.074, 0.08, 0.01]} />
            <meshStandardMaterial color={garment.trim} metalness={0.35} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Folded Clothes Stacks Neatly Arranged on All Three Left Shelves */}
      {[
        {
          shelfY: 1.2,
          stacks: [
            { x: -0.78, colors: ['#1e3a8a', '#334155', '#0f766e', '#e2e8f0'] },
            { x: -0.34, colors: ['#f8fafc', '#fda4af', '#f59e0b'] }
          ]
        },
        {
          shelfY: 1.74,
          stacks: [
            { x: -0.78, colors: ['#8e1424', '#be185d', '#d97706'], hasZari: true },
            { x: -0.34, colors: ['#6d28d9', '#fef3c7', '#047857'], hasZari: true }
          ]
        },
        {
          shelfY: 2.22,
          stacks: [
            { x: -0.78, colors: ['#b45309', '#9f1239', '#fef2f2'] },
            { x: -0.34, colors: ['#475569', '#0284c7'] }
          ]
        }
      ].map((shelf, sIdx) =>
        shelf.stacks.map((stack, stIdx) => (
          <group key={`shelf_${sIdx}_st_${stIdx}`} position={[stack.x, shelf.shelfY, 0.02]}>
            {stack.colors.map((c, cIdx) => (
              <group key={cIdx} position={[0, 0.032 + cIdx * 0.068, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.36, 0.062, 0.4]} />
                  <meshStandardMaterial color={c} roughness={0.78} />
                </mesh>
                {shelf.hasZari && (
                  <mesh position={[0, 0, 0.203]}>
                    <boxGeometry args={[0.34, 0.018, 0.008]} />
                    <meshStandardMaterial color="#dfb76c" metalness={0.6} roughness={0.3} />
                  </mesh>
                )}
              </group>
            ))}
          </group>
        ))
      )}

      {/* Lower Divider & Two Wide Wooden Storage Drawers */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <boxGeometry args={[width - 0.08, 0.05, depth - 0.02]} />
        <meshStandardMaterial color="#4a2613" roughness={0.6} />
      </mesh>
      {[0.26, 0.52].map((dy, idx) => (
        <group key={idx} position={[0, dy, 0.01]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[width - 0.18, 0.22, depth - 0.06]} />
            <meshStandardMaterial color="#5c3118" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, depth / 2 - 0.02]}>
            <boxGeometry args={[width - 0.28, 0.16, 0.02]} />
            <meshStandardMaterial color="#6e3c20" roughness={0.5} />
          </mesh>
          {[-0.52, 0.52].map((kx, ki) => (
            <mesh key={ki} position={[kx, 0, depth / 2 + 0.01]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Hinged Double Wooden Cupboard Doors */}
      {[
        { ref: leftDoorRef, hingeX: -width / 2 + 0.06, leafX: (width / 2 - 0.08) / 2, handleX: width / 2 - 0.14, key: 'left' },
        { ref: rightDoorRef, hingeX: width / 2 - 0.06, leafX: -(width / 2 - 0.08) / 2, handleX: -(width / 2 - 0.14), key: 'right' }
      ].map((door) => {
        const doorW = width / 2 - 0.07;
        const doorH = 1.84;
        return (
          <group key={door.key} position={[door.hingeX, 1.62, depth / 2 - 0.02]} ref={door.ref}>
            <group
              position={[door.leafX, 0, 0]}
              onClick={toggleDoors}
              userData={{
                interactive: true,
                prompt: isOpen ? 'Close Wooden Cupboard' : 'Open Wooden Cupboard',
                onInteract: toggleDoors
              }}
            >
              {/* Framed Wooden Stile Border + Clear Glass Showcase Panes (so clothes inside stay visible) */}
              {/* Outer Top, Bottom, Left & Right Stiles */}
              <mesh position={[0, doorH / 2 - 0.045, 0]} castShadow receiveShadow>
                <boxGeometry args={[doorW, 0.09, 0.045]} />
                <meshStandardMaterial color="#5c3118" roughness={0.54} />
              </mesh>
              <mesh position={[0, -doorH / 2 + 0.045, 0]} castShadow receiveShadow>
                <boxGeometry args={[doorW, 0.09, 0.045]} />
                <meshStandardMaterial color="#5c3118" roughness={0.54} />
              </mesh>
              <mesh position={[-doorW / 2 + 0.045, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.09, doorH - 0.18, 0.045]} />
                <meshStandardMaterial color="#5c3118" roughness={0.54} />
              </mesh>
              <mesh position={[doorW / 2 - 0.045, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.09, doorH - 0.18, 0.045]} />
                <meshStandardMaterial color="#5c3118" roughness={0.54} />
              </mesh>
              {/* Center Horizontal Mullion Bar */}
              <mesh position={[0, 0, 0]} castShadow>
                <boxGeometry args={[doorW - 0.18, 0.06, 0.042]} />
                <meshStandardMaterial color="#4a2613" roughness={0.58} />
              </mesh>
              {/* Crystal-Clear Showcase Glass Panes revealing Clothes Inside */}
              {[0.44, -0.44].map((py, pi) => (
                <mesh key={pi} position={[0, py, 0]}>
                  <boxGeometry args={[doorW - 0.18, 0.78, 0.012]} />
                  <meshStandardMaterial
                    color="#e0f2fe"
                    transparent
                    opacity={0.18}
                    roughness={0.12}
                    metalness={0.2}
                    depthWrite={false}
                  />
                </mesh>
              ))}
              {/* Vertical Wooden Stile Molding & Brass Door Handle */}
              <mesh position={[door.key === 'left' ? doorW / 2 - 0.12 : -doorW / 2 + 0.12, -0.05, 0.045]}>
                <cylinderGeometry args={[0.016, 0.016, 0.26, 12]} />
                <meshStandardMaterial color="#dfb76c" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
