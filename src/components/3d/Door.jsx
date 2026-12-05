import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../utils/audio';

const signTextureCache = new Map();

function getDoorSignTexture(label) {
  const title = String(label || 'DOOR')
    .replace(/\s*door$/i, '')
    .toUpperCase();
  if (signTextureCache.has(title)) return signTextureCache.get(title);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  // Deep espresso-burgundy enamel plaque with double gold border
  const grad = ctx.createLinearGradient(0, 0, 512, 112);
  grad.addColorStop(0, '#2a0d18');
  grad.addColorStop(0.5, '#3b1322');
  grad.addColorStop(1, '#240b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 112);

  ctx.strokeStyle = '#f3d285';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 96);

  ctx.fillStyle = '#fffbeb';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  signTextureCache.set(title, tex);
  return tex;
}

/**
 * Interactive 3D Honey-Walnut Door with bright cream-brass casing, illuminated nameplate & brass threshold
 */
export default React.memo(function Door({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isOpen = false,
  onToggle,
  label = "Door",
  swingDirection = -1, // -1 swings inwards, 1 outwards
  doorWidth = 1.4,
  doorHeight = 2.6,
  doubleDoor = false
}) {
  const [internalOpen, setInternalOpen] = useState(isOpen);
  const openState = onToggle ? isOpen : internalOpen;

  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const currentAngle = useRef(openState ? (Math.PI / 2) * swingDirection : 0);
  const signTex = useMemo(() => getDoorSignTexture(label), [label]);

  useEffect(() => {
    currentAngle.current = openState ? (Math.PI / 2) * swingDirection : 0;
  }, []);

  const toggle = (e) => {
    if (e) e.stopPropagation();
    soundManager.playDoorSound();
    if (onToggle) {
      onToggle(!isOpen);
    } else {
      setInternalOpen(!internalOpen);
    }
  };

  useFrame((state, delta) => {
    const targetAngle = openState ? (Math.PI / 2) * swingDirection : 0;
    const diff = targetAngle - currentAngle.current;
    if (Math.abs(diff) < 0.0005) return;

    currentAngle.current =
      Math.abs(diff) < 0.004
        ? targetAngle
        : THREE.MathUtils.lerp(currentAngle.current, targetAngle, Math.min(1, delta * 7.5));

    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = currentAngle.current;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = -currentAngle.current;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* High-Visibility Warm Ivory & Brushed Brass Architrave Door Casing (proud of both wall sides) */}
      <group position={[0, doorHeight / 2, 0]}>
        {/* Top lintel */}
        <mesh position={[0, doorHeight / 2 + 0.07, 0]} castShadow>
          <boxGeometry args={[doorWidth + 0.34, 0.16, 0.32]} />
          <meshStandardMaterial color="#f5ebe0" roughness={0.42} />
        </mesh>
        {/* Brass trim bar under lintel */}
        <mesh position={[0, doorHeight / 2 + 0.01, 0]}>
          <boxGeometry args={[doorWidth + 0.2, 0.04, 0.33]} />
          <meshStandardMaterial color="#d9b36c" metalness={0.78} roughness={0.25} />
        </mesh>
        {/* Left & Right visible Cream Architrave Posts */}
        <mesh position={[-(doorWidth / 2 + 0.08), 0, 0]} castShadow>
          <boxGeometry args={[0.16, doorHeight + 0.02, 0.32]} />
          <meshStandardMaterial color="#f5ebe0" roughness={0.42} />
        </mesh>
        <mesh position={[doorWidth / 2 + 0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.16, doorHeight + 0.02, 0.32]} />
          <meshStandardMaterial color="#f5ebe0" roughness={0.42} />
        </mesh>
        {/* Illuminated Brass Floor Threshold Plate (easily visible across rooms) */}
        <mesh position={[0, -doorHeight / 2 + 0.016, 0]}>
          <boxGeometry args={[doorWidth + 0.28, 0.032, 0.44]} />
          <meshStandardMaterial color="#e5c16c" metalness={0.65} roughness={0.3} />
        </mesh>

        {/* Crisp Identifiable Room Nameplate Plaque mounted clearly above door on BOTH sides */}
        {[0.175, -0.175].map((sz, idx) => (
          <group key={idx} position={[0, doorHeight / 2 + 0.27, sz]} rotation={[0, sz < 0 ? Math.PI : 0, 0]}>
            <mesh>
              <boxGeometry args={[1.38, 0.29, 0.03]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.78} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[1.32, 0.25]} />
              <meshBasicMaterial map={signTex} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Single Door or Left Door */}
      {!doubleDoor ? (
        <group
          position={[-doorWidth / 2, 0, 0]} // Hinge pivot point on the left side
          ref={leftDoorRef}
        >
          {/* Door Leaf (offset by half width from hinge) */}
          <group
            position={[doorWidth / 2, doorHeight / 2, 0]}
            onClick={toggle}
            userData={{ interactive: true, hidePrompt: true, onInteract: toggle }}
          >
            {/* Rich Honey-Walnut Main Wooden Slab */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[doorWidth - 0.02, doorHeight - 0.04, 0.08]} />
              <meshStandardMaterial color="#9a552c" roughness={0.52} />
            </mesh>

            {/* Recessed Panels + Bright Gold Center Accent Frame on BOTH sides */}
            {[-0.6, 0.2].map((py, idx) => (
              <mesh key={idx} position={[0, py, 0]}>
                <boxGeometry args={[doorWidth - 0.36, 0.64, 0.1]} />
                <meshStandardMaterial color="#703819" roughness={0.62} />
              </mesh>
            ))}

            {/* Visible Brass Door Handles & Plates on BOTH Front & Back faces */}
            {[1, -1].map((side) => (
              <group key={side} position={[doorWidth / 2 - 0.16, -0.05, side * 0.052]}>
                <mesh>
                  <boxGeometry args={[0.07, 0.24, 0.015]} />
                  <meshStandardMaterial color="#f3d285" metalness={0.82} roughness={0.2} />
                </mesh>
                <mesh position={[-0.06, 0, side * 0.032]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.14, 0.03, 0.032]} />
                  <meshStandardMaterial color="#f3d285" metalness={0.82} roughness={0.2} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ) : (
        /* Double Door (Main entrance doors) */
        <group>
          {/* Left Leaf */}
          <group position={[-doorWidth / 2, 0, 0]} ref={leftDoorRef}>
            <group
              position={[doorWidth / 4, doorHeight / 2, 0]}
              onClick={toggle}
              userData={{ interactive: true, hidePrompt: true, onInteract: toggle }}
            >
              <mesh castShadow receiveShadow>
                <boxGeometry args={[doorWidth / 2 - 0.02, doorHeight - 0.04, 0.08]} />
                <meshStandardMaterial color="#9a552c" roughness={0.52} />
              </mesh>
              {/* Left Handle (front & back) */}
              {[0.06, -0.06].map((hz, i) => (
                <mesh key={i} position={[doorWidth / 4 - 0.08, -0.05, hz]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.26, 12]} />
                  <meshStandardMaterial color="#f3d285" metalness={0.82} roughness={0.2} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Right Leaf */}
          <group position={[doorWidth / 2, 0, 0]} ref={rightDoorRef}>
            <group
              position={[-doorWidth / 4, doorHeight / 2, 0]}
              onClick={toggle}
              userData={{ interactive: true, hidePrompt: true, onInteract: toggle }}
            >
              <mesh castShadow receiveShadow>
                <boxGeometry args={[doorWidth / 2 - 0.02, doorHeight - 0.04, 0.08]} />
                <meshStandardMaterial color="#9a552c" roughness={0.52} />
              </mesh>
              {/* Right Handle (front & back) */}
              {[0.06, -0.06].map((hz, i) => (
                <mesh key={i} position={[-doorWidth / 4 + 0.08, -0.05, hz]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.26, 12]} />
                  <meshStandardMaterial color="#f3d285" metalness={0.82} roughness={0.2} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      )}
    </group>
  );
});
