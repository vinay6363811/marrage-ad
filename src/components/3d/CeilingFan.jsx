import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { soundManager } from '../../utils/audio';

/**
 * Realistic 3D Rotating Ceiling Fan with warm ambient downlight
 */
export default function CeilingFan({
  position = [0, 3.8, 0],
  defaultSpeed = 3.5,
  defaultLight = true,
  enableLight = true
}) {
  const [speed, setSpeed] = useState(defaultSpeed);
  const [isLightOn, setIsLightOn] = useState(defaultLight);
  const bladesRef = useRef();

  useFrame((state, delta) => {
    if (bladesRef.current && speed > 0) {
      bladesRef.current.rotation.y += delta * speed;
    }
  });

  const toggleFan = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    setSpeed((s) => (s > 0 ? 0 : 3.5));
  };

  const toggleLight = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    setIsLightOn((l) => !l);
  };

  return (
    <group position={position}>
      {/* Ceiling Mount Canopy */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.1, 16]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Drop Rod */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.25, 12]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Motor Housing */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.22, 0.18, 0.14, 20]} />
        <meshStandardMaterial color="#3a1e12" roughness={0.4} />
      </mesh>

      {/* Gold Trim Ring */}
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.04, 20]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Rotating Blade Assembly */}
      <group ref={bladesRef} position={[0, -0.15, 0]}>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx * Math.PI) / 2;
          return (
            <group key={idx} rotation={[0, angle, 0]}>
              {/* Blade arm bracket */}
              <mesh position={[0.22, 0, 0]}>
                <boxGeometry args={[0.16, 0.015, 0.04]} />
                <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
              </mesh>
              {/* Wooden Blade (aerodynamic pitch) */}
              <mesh position={[0.65, 0, 0]} rotation={[0.14, 0, 0]}>
                <boxGeometry args={[0.75, 0.012, 0.18]} />
                <meshStandardMaterial color="#4a2511" roughness={0.6} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Frosted Glass Lamp Bowl */}
      <group
        position={[0, -0.25, 0]}
        onClick={toggleLight}
        userData={{
          interactive: true,
          prompt: isLightOn ? "Click to Turn Off Light" : "Click to Turn On Light",
          onInteract: toggleLight
        }}
      >
        <mesh>
          <sphereGeometry args={[0.14, 20, 20, 0, Math.PI * 2, 0, Math.PI / 1.5]} />
          <meshStandardMaterial
            color={isLightOn ? "#fffbeb" : "#d1d5db"}
            emissive={isLightOn ? "#fef3c7" : "#000000"}
            emissiveIntensity={isLightOn ? 1.0 : 0}
            roughness={0.2}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Warm Room Downlight (no expensive shadow cubemap) */}
        {isLightOn && enableLight && (
          <pointLight
            position={[0, -0.1, 0]}
            intensity={2.6}
            distance={11}
            decay={2}
            color="#fff3d1"
          />
        )}
      </group>
    </group>
  );
}
