import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createMemoryCanvasTexture } from '../../utils/textures';
import { soundManager } from '../../utils/audio';

const FRAME_STYLES = {
  gold: {
    color: '#dfb76c',
    accent: '#fef3c7',
    mat: '#fefefe',
    metalness: 0.78,
    roughness: 0.24
  },
  rose: {
    color: '#9f1239',
    accent: '#dfb76c',
    mat: '#fff5f7',
    metalness: 0.25,
    roughness: 0.42
  },
  wood: {
    color: '#452314',
    accent: '#c9a86a',
    mat: '#faf6f0',
    metalness: 0.15,
    roughness: 0.62
  },
  antique: {
    color: '#8c6b32',
    accent: '#f3d999',
    mat: '#f9f5eb',
    metalness: 0.65,
    roughness: 0.36
  },
  ivory: {
    color: '#f3ede2',
    accent: '#dfb76c',
    mat: '#ffffff',
    metalness: 0.12,
    roughness: 0.52
  },
  obsidian: {
    color: '#1e242b',
    accent: '#cbd5e1',
    mat: '#f8fafc',
    metalness: 0.38,
    roughness: 0.38
  },
  champagne: {
    color: '#d6ccb8',
    accent: '#881337',
    mat: '#fafafa',
    metalness: 0.78,
    roughness: 0.22
  },
  emerald: {
    color: '#164e3f',
    accent: '#dfb76c',
    mat: '#f6faf8',
    metalness: 0.22,
    roughness: 0.48
  }
};

const createArrowBadgeTexture = (direction) => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Rich rose-gold circular backing
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, '#881337');
  grad.addColorStop(1, '#2a0a14');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  // Bold chevron arrow mark
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (direction < 0) {
    ctx.moveTo(76, 36);
    ctx.lineTo(44, 64);
    ctx.lineTo(76, 92);
  } else {
    ctx.moveTo(52, 36);
    ctx.lineTo(84, 64);
    ctx.lineTo(52, 92);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

let SHARED_ARROW_TEXTURES = null;

function getSharedArrowTextures() {
  if (!SHARED_ARROW_TEXTURES) {
    SHARED_ARROW_TEXTURES = {
      left: createArrowBadgeTexture(-1),
      right: createArrowBadgeTexture(1)
    };
  }
  return SHARED_ARROW_TEXTURES;
}

/**
 * Interactive Large 3D Photo Frame mounted on the wall with crystal-clear picture rendering.
 * Clicking a frame passes its exact world position & outward normal so the viewer stands squarely in front of it.
 */
function PhotoFrame({
  position = [0, 2, 0],
  rotation = [0, 0, 0],
  memory,
  onSelectMemory,
  isFocused = false,
  onStepFrame,
  memoryTexSize = 256,
  anisotropy = 1,
  width = 1.48,
  height = 1.68,
  frameStyle = 'gold',
  frameVariant = 'classic',
  hasSpotLight = true
}) {
  const groupRef = useRef();

  const styleCfg = FRAME_STYLES[frameStyle] || FRAME_STYLES.gold;
  const isShadowbox = frameVariant === 'shadowbox';
  const moldingDepth = isShadowbox ? 0.085 : 0.055;
  const matInset = isShadowbox ? 0.16 : 0.1;
  const artW = Math.max(0.2, width - matInset);
  const artH = Math.max(0.2, height - matInset);
  const frameAspect = artW / artH;

  const photoTexture = useMemo(() => {
    if (!memory) return null;
    const isCustom =
      typeof memory.imageUrl === 'string' &&
      (memory.imageUrl.startsWith('/custom/') ||
        memory.imageUrl.startsWith('data:') ||
        memory.imageUrl.startsWith('blob:'));
    const requestedSize = isFocused
      ? 3840
      : isCustom
        ? Math.max(2560, memoryTexSize)
        : Math.max(2048, memoryTexSize);
    return createMemoryCanvasTexture(memory, requestedSize, Math.max(16, anisotropy), frameAspect);
  }, [memory?.id, memory?.imageUrl, memoryTexSize, anisotropy, frameAspect, isFocused]);

  const arrowTextures = isFocused && onStepFrame ? getSharedArrowTextures() : null;

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [isFocused]);

  const handleClick = (e) => {
    if (e) e.stopPropagation();
    soundManager.playChimeSound();
    if (onSelectMemory && memory) {
      let focusData = null;
      if (groupRef.current) {
        groupRef.current.updateWorldMatrix(true, false);
        const worldPos = new THREE.Vector3();
        const worldQuat = new THREE.Quaternion();
        groupRef.current.getWorldPosition(worldPos);
        groupRef.current.getWorldQuaternion(worldQuat);
        const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat).normalize();
        focusData = { worldPos, normal, width, height };
      }
      onSelectMemory(memory, focusData);
    }
  };

  if (!memory) return null;

  const cornerOffsets = [
    [-width / 2 - 0.02, height / 2 + 0.02],
    [width / 2 + 0.02, height / 2 + 0.02],
    [-width / 2 - 0.02, -height / 2 - 0.02],
    [width / 2 + 0.02, -height / 2 - 0.02]
  ];

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onClick={handleClick}
      userData={{
        interactive: true,
        hidePrompt: true,
        longRange: true,
        onInteract: handleClick
      }}
    >
      {/* Outer Beveled Frame Molding */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width + 0.14, height + 0.14, moldingDepth]} />
        <meshStandardMaterial
          color={styleCfg.color}
          metalness={styleCfg.metalness}
          roughness={styleCfg.roughness}
        />
      </mesh>

      {/* Secondary Outer Trim Step for Double-Border / Shadowbox */}
      {(frameVariant === 'double-border' || isShadowbox) && (
        <mesh position={[0, 0, moldingDepth / 2 - 0.012]} castShadow>
          <boxGeometry args={[width + 0.05, height + 0.05, 0.028]} />
          <meshStandardMaterial color={styleCfg.accent} metalness={0.82} roughness={0.22} />
        </mesh>
      )}

      {/* Sculpted Corner Brackets for Ornate-Corner Variant */}
      {frameVariant === 'ornate-corner' &&
        cornerOffsets.map(([cx, cy], idx) => (
          <mesh key={idx} position={[cx, cy, moldingDepth / 2 + 0.005]} castShadow>
            <boxGeometry args={[0.15, 0.15, 0.022]} />
            <meshStandardMaterial color={styleCfg.accent} metalness={0.85} roughness={0.2} />
          </mesh>
        ))}

      {/* Curved Architectural Arch Crown for Arched Variant */}
      {frameVariant === 'arched' && (
        <group position={[0, height / 2 + 0.02, 0]}>
          <group scale={[1, 0.45, 1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[width * 0.42, width * 0.42, moldingDepth * 0.88, 28]} />
              <meshStandardMaterial
                color={styleCfg.color}
                metalness={styleCfg.metalness}
                roughness={styleCfg.roughness}
              />
            </mesh>
          </group>
          <mesh position={[0, width * 0.21, 0]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={styleCfg.accent} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Inner Museum Passe-Partout Matting */}
      <mesh position={[0, 0, moldingDepth / 2 + 0.002]}>
        <boxGeometry args={[width, height, 0.01]} />
        <meshStandardMaterial color={styleCfg.mat} roughness={0.9} />
      </mesh>

      {/* Crisp Glassless 4K Canvas Artwork (no milky glare overlay over photos) */}
      <mesh position={[0, 0, moldingDepth / 2 + 0.009]} receiveShadow>
        <planeGeometry args={[width - matInset, height - matInset]} />
        {photoTexture ? (
          <meshBasicMaterial map={photoTexture} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#f43f5e" />
        )}
      </mesh>

      {/* 3D Left & Right Arrow Marks beside focused Memory Hall frame to move directly to adjacent frames */}
      {isFocused && onStepFrame && arrowTextures && (
        [-1, 1].map((dir) => {
          const handleStep = (e) => {
            if (e) e.stopPropagation();
            soundManager.playSwitchSound();
            onStepFrame(dir);
          };
          return (
            <group
              key={dir}
              position={[dir * (width / 2 + 0.165), 0, moldingDepth / 2 + 0.085]}
              onClick={handleStep}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
              userData={{
                interactive: true,
                hidePrompt: true,
                disableEKey: true,
                longRange: true,
                onInteract: handleStep
              }}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.118, 0.118, 0.024, 24]} />
                <meshStandardMaterial
                  color="#dfb76c"
                  emissive="#b45309"
                  emissiveIntensity={0.35}
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0, 0.014]}>
                <circleGeometry args={[0.106, 24]} />
                <meshBasicMaterial
                  map={dir < 0 ? arrowTextures.left : arrowTextures.right}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })
      )}

      {/* Warm Brass Gallery Picture Light Bar */}
      {hasSpotLight && (
        <group position={[0, height / 2 + (frameVariant === 'arched' ? 0.34 : 0.12), 0.14]}>
          <mesh rotation={[Math.PI / 4, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.06, 0.04]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, width * 0.5, 12]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default React.memo(PhotoFrame);
