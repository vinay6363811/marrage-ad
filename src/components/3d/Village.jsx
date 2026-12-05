import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getGardenGrassTexture,
  getAsphaltRoadTexture,
  getTerracottaRoofTexture,
  getWaterRippleTexture,
  getWoodBarkTexture
} from '../../utils/textures';
import VariedTree from './Trees';
import { MovingRoadTraffic } from './Vehicles';

// --- COZY VILLAGE COTTAGE / SHOP ---
function VillageCottage({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wallColor = '#f5ebe0',
  roofColor = '#8f3b2b',
  scale = 1,
  hasAwning = false,
  awningColor = '#e11d48',
  hasChimney = true,
  isLit = false,
  roofTex,
  enableChimneySmoke = false
}) {
  const winGlow = isLit ? 0.85 : 0.1;
  const winColor = isLit ? '#fef3c7' : '#bae6fd';
  const puffRef = useRef();

  useFrame((state) => {
    if (!enableChimneySmoke || !puffRef.current) return;
    const t = state.clock.getElapsedTime();
    puffRef.current.children.forEach((p, idx) => {
      const cy = ((t * 0.35 + idx * 0.33) % 1);
      p.position.y = cy * 1.45;
      p.position.x = Math.sin(cy * 4 + idx) * 0.14;
      const sc = 0.7 + cy * 1.2;
      p.scale.set(sc, sc, sc);
    });
  });

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.3, 3.8]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 2.5, 3.5]} />
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.25, 1.45, 4]} />
        <meshStandardMaterial map={roofTex} color={roofColor} roughness={0.85} />
      </mesh>
      {hasChimney && (
        <group position={[1.2, 3.65, -0.7]}>
          <mesh>
            <boxGeometry args={[0.45, 1.2, 0.45]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.9} />
          </mesh>
          {enableChimneySmoke && (
            <group ref={puffRef} position={[0, 0.7, 0]}>
              {[0, 1, 2].map((pi) => (
                <mesh key={pi}>
                  <sphereGeometry args={[0.16, 6, 6]} />
                  <meshStandardMaterial
                    color="#e2e8f0"
                    transparent
                    opacity={0.38}
                    depthWrite={false}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}
      <mesh position={[0, 1.1, 1.77]}>
        <boxGeometry args={[0.85, 1.7, 0.06]} />
        <meshStandardMaterial color="#42220f" roughness={0.6} />
      </mesh>
      <mesh position={[0.28, 1.1, 1.82]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#dfb76c" metalness={0.8} />
      </mesh>

      {[-1.25, 1.25].map((wx, idx) => (
        <group key={idx} position={[wx, 1.5, 1.77]}>
          <mesh>
            <boxGeometry args={[0.82, 0.92, 0.05]} />
            <meshStandardMaterial color="#3a1e12" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.68, 0.78]} />
            <meshStandardMaterial
              color={winColor}
              emissive="#fbbf24"
              emissiveIntensity={winGlow}
              roughness={0.14}
              metalness={0.32}
            />
          </mesh>
          <mesh position={[0, -0.52, 0.1]}>
            <boxGeometry args={[0.8, 0.16, 0.2]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, -0.4, 0.1]}>
            <boxGeometry args={[0.72, 0.12, 0.14]} />
            <meshStandardMaterial color={idx === 0 ? '#e11d48' : '#f472b6'} />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.07, 1.5, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
          <mesh>
            <boxGeometry args={[0.8, 0.9, 0.05]} />
            <meshStandardMaterial color="#3a1e12" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.66, 0.76]} />
            <meshStandardMaterial
              color={winColor}
              emissive="#fbbf24"
              emissiveIntensity={winGlow * 0.9}
              roughness={0.14}
              metalness={0.32}
            />
          </mesh>
        </group>
      ))}

      {hasAwning && (
        <group position={[0, 2.2, 2.15]}>
          <mesh rotation={[0.35, 0, 0]} castShadow>
            <boxGeometry args={[3.6, 0.08, 0.95]} />
            <meshStandardMaterial color={awningColor} roughness={0.6} />
          </mesh>
          {[-1.2, 1.2].map((tx, idx) => (
            <group key={idx} position={[tx, -2.0, 0.4]}>
              <mesh position={[0, 0.38, 0]} castShadow>
                <cylinderGeometry args={[0.35, 0.35, 0.04, 14]} />
                <meshStandardMaterial color="#f5f5f4" />
              </mesh>
              <mesh position={[0, 0.19, 0]}>
                <cylinderGeometry args={[0.04, 0.15, 0.38, 10]} />
                <meshStandardMaterial color="#1c1917" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

// --- VINTAGE VILLAGE STREET LAMP ---
function StreetLamp({ position = [0, 0, 0], isLit = false }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 0.5, 10]} />
        <meshStandardMaterial color="#1c1917" metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 2.8, 10]} />
        <meshStandardMaterial color="#1c1917" metalness={0.7} />
      </mesh>
      <mesh position={[0, 3.35, 0]}>
        <sphereGeometry args={[0.22, 14, 14]} />
        <meshStandardMaterial
          color={isLit ? '#fef08a' : '#f8fafc'}
          emissive="#fbbf24"
          emissiveIntensity={isLit ? 1.4 : 0.12}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 3.58, 0]}>
        <coneGeometry args={[0.25, 0.16, 10]} />
        <meshStandardMaterial color="#1c1917" metalness={0.7} />
      </mesh>
    </group>
  );
}

// --- VILLAGE SQUARE GAZEBO PAVILION ---
function VillageGazebo({ position = [0, 0, 41.5], isLit = false, enableExtraLights = false }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[5.8, 6.0, 0.08, 32]} />
        <meshStandardMaterial color="#968f87" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 2.9, 0.28, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((idx) => {
        const a = (idx * Math.PI * 2) / 6;
        return (
          <mesh key={idx} position={[Math.cos(a) * 2.25, 1.65, Math.sin(a) * 2.25]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 2.6, 10]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.5} />
          </mesh>
        );
      })}
      <mesh position={[0, 3.55, 0]} castShadow>
        <coneGeometry args={[3.1, 1.45, 8]} />
        <meshStandardMaterial color="#be123c" roughness={0.65} />
      </mesh>
      <mesh position={[0, 2.75, 0]}>
        <sphereGeometry args={[0.2, 14, 14]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={isLit ? 1.5 : 0.2}
        />
      </mesh>
      {isLit && enableExtraLights && (
        <pointLight position={[0, 2.6, 0]} intensity={2.4} distance={18} color="#fde68a" />
      )}
    </group>
  );
}

// --- GRAZING COUNTRYSIDE COW ---
function GrazingCow({ position = [0, 0, 0], rotationY = 0, spotColor = '#1c1917', animate = true }) {
  const headRef = useRef();
  const phase = useMemo(() => position[0] * 0.2 + position[2] * 0.15, [position]);

  useFrame((state) => {
    if (!animate || !headRef.current) return;
    headRef.current.rotation.x = 0.35 + Math.sin(state.clock.getElapsedTime() * 1.4 + phase) * 0.18;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Body */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[0.56, 0.54, 1.15]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 0.76, -0.15]}>
        <boxGeometry args={[0.38, 0.38, 0.48]} />
        <meshStandardMaterial color={spotColor} roughness={0.85} />
      </mesh>
      {/* 4 Legs */}
      {[
        [-0.2, 0.28, -0.4],
        [0.2, 0.28, -0.4],
        [-0.2, 0.28, 0.4],
        [0.2, 0.28, 0.4]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.055, 0.045, 0.56, 8]} />
          <meshStandardMaterial color="#f5f5f4" roughness={0.85} />
        </mesh>
      ))}
      {/* Grazing Head + Horns */}
      <group ref={headRef} position={[0, 0.85, 0.58]}>
        <mesh position={[0, -0.08, 0.18]} castShadow>
          <boxGeometry args={[0.32, 0.3, 0.38]} />
          <meshStandardMaterial color={spotColor} roughness={0.85} />
        </mesh>
        {[-0.14, 0.14].map((hx, idx) => (
          <mesh key={idx} position={[hx, 0.08, 0.1]} rotation={[0, 0, idx === 0 ? 0.5 : -0.5]}>
            <coneGeometry args={[0.03, 0.14, 6]} />
            <meshStandardMaterial color="#d6d3d1" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// --- ROADSIDE RURAL WOODEN UTILITY POLE ---
function RoadsidePole({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.75, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 5.5, 8]} />
        <meshStandardMaterial color="#5c4028" roughness={0.92} />
      </mesh>
      <mesh position={[0, 5.15, 0]} castShadow>
        <boxGeometry args={[1.2, 0.09, 0.09]} />
        <meshStandardMaterial color="#4a321d" roughness={0.9} />
      </mesh>
    </group>
  );
}

// --- PLOWED / IRRIGATED CROP PLOT WITH INSTANCED CROP STALKS (1-2 DRAW CALLS TOTAL) ---
const _dummy = new THREE.Object3D();

function CropField({
  position = [0, -0.1, 0],
  width = 16,
  length = 18,
  soilColor = '#452b18',
  isIrrigated = false,
  rows = 6,
  cols = 5,
  cropColor = '#22c55e',
  flowerTopColor = null,
  cropHeight = 0.55,
  cropRadius = 0.24,
  enableWindSway = true
}) {
  const swayRef = useRef();
  const stalkMeshRef = useRef();
  const flowerMeshRef = useRef();
  const phase = useMemo(() => position[0] * 0.07 + position[2] * 0.05, [position]);
  const totalCount = rows * cols;

  useLayoutEffect(() => {
    let idx = 0;
    for (let ri = 0; ri < rows; ri++) {
      const rz = -length / 2 + 1.5 + (ri * (length - 3.0)) / Math.max(1, rows - 1);
      for (let ci = 0; ci < cols; ci++) {
        const cx = -width / 2 + 1.6 + (ci * (width - 3.2)) / Math.max(1, cols - 1);
        if (stalkMeshRef.current) {
          _dummy.position.set(cx, 0.06 + cropHeight / 2, rz);
          _dummy.updateMatrix();
          stalkMeshRef.current.setMatrixAt(idx, _dummy.matrix);
        }
        if (flowerMeshRef.current) {
          _dummy.position.set(cx, 0.06 + cropHeight * 1.02, rz);
          _dummy.updateMatrix();
          flowerMeshRef.current.setMatrixAt(idx, _dummy.matrix);
        }
        idx++;
      }
    }
    if (stalkMeshRef.current) stalkMeshRef.current.instanceMatrix.needsUpdate = true;
    if (flowerMeshRef.current) flowerMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [rows, cols, width, length, cropHeight, flowerTopColor]);

  useFrame((state) => {
    if (!enableWindSway || !swayRef.current) return;
    swayRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 1.45 + phase) * 0.032;
  });

  return (
    <group position={position}>
      {/* Plowed Dark Soil Bed */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[width, 0.08, length]} />
        <meshStandardMaterial color={soilColor} roughness={0.95} />
      </mesh>
      {/* Shallow Standing Water Sheet for Irrigated Rice Paddy Terraces */}
      {isIrrigated && (
        <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width - 0.6, length - 0.6]} />
          <meshStandardMaterial
            color="#0ea5e9"
            roughness={0.12}
            metalness={0.35}
            transparent
            opacity={0.72}
          />
        </mesh>
      )}
      {/* Raised Mud Bunds (Medh) enclosing the field */}
      <mesh position={[0, 0.1, -length / 2 + 0.18]}>
        <boxGeometry args={[width, 0.18, 0.36]} />
        <meshStandardMaterial color="#5c4028" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.1, length / 2 - 0.18]}>
        <boxGeometry args={[width, 0.18, 0.36]} />
        <meshStandardMaterial color="#5c4028" roughness={0.95} />
      </mesh>
      <mesh position={[-width / 2 + 0.18, 0.1, 0]}>
        <boxGeometry args={[0.36, 0.18, length]} />
        <meshStandardMaterial color="#5c4028" roughness={0.95} />
      </mesh>
      <mesh position={[width / 2 - 0.18, 0.1, 0]}>
        <boxGeometry args={[0.36, 0.18, length]} />
        <meshStandardMaterial color="#5c4028" roughness={0.95} />
      </mesh>

      {/* GPU-Instanced Crop Rows */}
      <group ref={swayRef}>
        {Array.from({ length: rows }).map((_, ri) => {
          const rz = -length / 2 + 1.5 + (ri * (length - 3.0)) / Math.max(1, rows - 1);
          return (
            <mesh key={ri} position={[0, 0.06, rz]}>
              <boxGeometry args={[width - 1.2, 0.06, 0.45]} />
              <meshStandardMaterial color="#3b2313" roughness={0.95} />
            </mesh>
          );
        })}

        <instancedMesh ref={stalkMeshRef} args={[null, null, totalCount]}>
          <cylinderGeometry args={[cropRadius * 0.72, cropRadius, cropHeight, 6]} />
          <meshStandardMaterial color={cropColor} roughness={0.85} />
        </instancedMesh>

        {flowerTopColor && (
          <instancedMesh ref={flowerMeshRef} args={[null, null, totalCount]}>
            <sphereGeometry args={[cropRadius * 0.85, 5, 5]} />
            <meshStandardMaterial color={flowerTopColor} roughness={0.75} />
          </instancedMesh>
        )}
      </group>
    </group>
  );
}

// --- RUSTIC FARMER SHED, BULLOCK CART, HAYSTACKS & WELL ---
function FarmerShed({ position = [78, -0.1, -1], rotationY = -Math.PI / 2 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.16, 3.6]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>
      {[
        [-1.9, -1.5],
        [1.9, -1.5],
        [-1.9, 1.5],
        [1.9, 1.5]
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.25, pz]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 2.4, 8]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.9} />
        </mesh>
      ))}
      {/* Back mud wall & Sloped Thatch Straw Roof */}
      <mesh position={[0, 1.15, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[4.0, 2.2, 0.16]} />
        <meshStandardMaterial color="#a8845a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.5, 1.55, 4]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.92} />
      </mesh>
    </group>
  );
}

function BullockCart({ position = [76.5, -0.1, 5.2], rotationY = 0.35 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden Bed */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[1.45, 0.12, 2.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {[-0.68, 0.68].map((rx, idx) => (
        <mesh key={idx} position={[rx, 1.02, 0]} castShadow>
          <boxGeometry args={[0.08, 0.52, 2.2]} />
          <meshStandardMaterial color="#92400e" roughness={0.85} />
        </mesh>
      ))}
      {/* Drawbar Pole & Resting Yoke */}
      <mesh position={[0, 0.66, 1.65]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.6, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Large Spoked Wooden Wheels */}
      {[-0.84, 0.84].map((wx, idx) => (
        <group key={idx} position={[wx, 0.65, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.6, 0.055, 8, 18]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          {[0, 1, 2, 3].map((si) => (
            <mesh key={si} rotation={[(si * Math.PI) / 4, 0, 0]}>
              <boxGeometry args={[0.04, 1.18, 0.045]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function VillageAgriculturalLand({ enableWindSway = true }) {
  return (
    <group>
      {/* ---------------- EAST COUNTRYSIDE FARMS (Paddy, Wheat, Shed, Cart, Well) ---------------- */}
      {/* Lush Irrigated Green Rice / Paddy Fields */}
      <CropField
        position={[66.5, -0.1, -13.5]}
        width={17}
        length={18}
        isIrrigated={true}
        rows={7}
        cols={7}
        cropColor="#16a34a"
        cropHeight={0.55}
        cropRadius={0.28}
        enableWindSway={enableWindSway}
      />
      {/* Golden Wheat & Harvested Hay Field */}
      <CropField
        position={[66.5, -0.1, 10.5]}
        width={17}
        length={18}
        soilColor="#52371e"
        rows={7}
        cols={7}
        cropColor="#eab308"
        flowerTopColor="#fef08a"
        cropHeight={0.78}
        cropRadius={0.24}
        enableWindSway={enableWindSway}
      />
      {/* Neighboring Farmland Strip further East */}
      <CropField
        position={[84.5, -0.1, -1.5]}
        width={14}
        length={38}
        rows={10}
        cols={6}
        cropColor="#15803d"
        cropHeight={0.68}
        cropRadius={0.3}
        enableWindSway={enableWindSway}
      />

      {/* Farmer Shed, Wooden Bullock Cart, Haystacks, Well & Scarecrow */}
      <FarmerShed position={[76.5, -0.1, -2.5]} rotationY={-Math.PI / 2} />
      <BullockCart position={[74.5, -0.1, 5.2]} rotationY={-0.35} />

      {/* Conical Harvested Golden Haystacks */}
      {[
        [75.5, -10.5, 1.1],
        [75.0, -14.2, 0.95],
        [-75.5, 11.5, 1.05]
      ].map(([hx, hz, hs], idx) => (
        <group key={idx} position={[hx, -0.1, hz]} scale={[hs, hs, hs]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <coneGeometry args={[1.45, 2.2, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Traditional Stone Irrigation Well */}
      <group position={[59.0, -0.1, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.9, 16]} />
          <meshStandardMaterial color="#78716c" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.82, 16]} />
          <meshStandardMaterial color="#0369a1" roughness={0.15} />
        </mesh>
        {[-0.95, 0.95].map((px, i) => (
          <mesh key={i} position={[px, 1.45, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.4, 8]} />
            <meshStandardMaterial color="#5c3a21" />
          </mesh>
        ))}
        <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 2.0, 8]} />
          <meshStandardMaterial color="#5c3a21" />
        </mesh>
      </group>

      {/* Friendly Farm Scarecrow in Golden Wheat */}
      <group position={[66.5, -0.1, 10.5]}>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 2.2, 6]} />
          <meshStandardMaterial color="#5c3a21" />
        </mesh>
        <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.4, 6]} />
          <meshStandardMaterial color="#5c3a21" />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[0.48, 0.72, 0.24]} />
          <meshStandardMaterial color="#dc2626" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.92, 0]}>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial color="#fde68a" />
        </mesh>
        <mesh position={[0, 2.08, 0]}>
          <coneGeometry args={[0.38, 0.25, 10]} />
          <meshStandardMaterial color="#ca8a04" />
        </mesh>
      </group>

      {/* ---------------- WEST COUNTRYSIDE FARMS (Mustard Blossoms & Sugarcane) ---------------- */}
      <CropField
        position={[-66.5, -0.1, -13.5]}
        width={17}
        length={18}
        rows={7}
        cols={7}
        cropColor="#166534"
        flowerTopColor="#facc15"
        cropHeight={0.82}
        cropRadius={0.26}
        enableWindSway={enableWindSway}
      />
      <CropField
        position={[-66.5, -0.1, 10.5]}
        width={17}
        length={18}
        rows={7}
        cols={7}
        cropColor="#4d7c0f"
        cropHeight={1.45}
        cropRadius={0.14}
        enableWindSway={enableWindSway}
      />
      <CropField
        position={[-84.5, -0.1, -1.5]}
        width={14}
        length={38}
        isIrrigated={true}
        rows={10}
        cols={6}
        cropColor="#22c55e"
        cropHeight={0.55}
        cropRadius={0.28}
        enableWindSway={enableWindSway}
      />
      <FarmerShed position={[-76.5, -0.1, -2.5]} rotationY={Math.PI / 2} />

      {/* Grazing Village Cows in East & West Farmland Meadows */}
      <GrazingCow position={[56.5, -0.1, -8.5]} rotationY={0.8} spotColor="#1c1917" />
      <GrazingCow position={[59.5, -0.1, 7.5]} rotationY={-1.1} spotColor="#92400e" />
      <GrazingCow position={[-57.5, -0.1, 5.5]} rotationY={1.4} spotColor="#1c1917" />

      {/* Irrigation Water Canal along West Farmland */}
      <mesh position={[-75.5, -0.09, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 42]} />
        <meshStandardMaterial color="#0284c7" roughness={0.18} />
      </mesh>

      {/* ---------------- NORTH COUNTRYSIDE AGRICULTURAL TERRACES ---------------- */}
      <CropField
        position={[-20.0, -0.1, -67.5]}
        width={30}
        length={15}
        isIrrigated={true}
        rows={5}
        cols={10}
        cropColor="#16a34a"
        cropHeight={0.58}
        cropRadius={0.32}
        enableWindSway={enableWindSway}
      />
      <CropField
        position={[20.0, -0.1, -67.5]}
        width={30}
        length={15}
        rows={5}
        cols={10}
        cropColor="#eab308"
        flowerTopColor="#fde047"
        cropHeight={0.82}
        cropRadius={0.26}
        enableWindSway={enableWindSway}
      />
    </group>
  );
}

// --- ANIMATED VILLAGE STREAM, RIVER STONES & BARK WOODEN BRIDGES ---
function VillageStream({ animate = true }) {
  const waterTex = useMemo(() => getWaterRippleTexture(18, 2), []);
  const barkTex = useMemo(() => getWoodBarkTexture(1, 2), []);

  useFrame((_, delta) => {
    if (!animate) return;
    waterTex.offset.x = (waterTex.offset.x + Math.min(delta, 0.05) * 0.035) % 1;
  });

  return (
    <group>
      {/* Flowing Shimmering Stream behind the Estate */}
      <mesh position={[0, -0.1, -32.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 5.4]} />
        <meshStandardMaterial
          map={waterTex}
          color="#0ea5e9"
          roughness={0.14}
          metalness={0.32}
        />
      </mesh>
      <mesh position={[0, -0.05, -29.8]}>
        <boxGeometry args={[240, 0.14, 0.45]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.05, -35.2]}>
        <boxGeometry args={[240, 0.14, 0.45]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>

      {/* Riverbank Boulders along Stream Edges */}
      {[-42, -24, -14, -3, 9, 21, 39, -18, 12, 46].map((rx, idx) => (
        <mesh
          key={idx}
          position={[rx, -0.04, idx % 2 === 0 ? -29.9 : -35.1]}
          scale={[0.45, 0.25, 0.35]}
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#78716c' : '#6b655e'} roughness={0.9} />
        </mesh>
      ))}

      {/* Two Wooden Bridges crossing the Stream on West & East Lanes */}
      {[-33.0, 33.0].map((bx, idx) => (
        <group key={idx} position={[bx, 0, -32.5]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.18, 6.4]} />
            <meshStandardMaterial map={barkTex} color="#a1623b" roughness={0.75} />
          </mesh>
          {[-1.95, 1.95].map((rx, ri) => (
            <group key={ri} position={[rx, 0.98, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.12, 0.12, 6.4]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
              {[-2.6, 0, 2.6].map((pz, pi) => (
                <mesh key={pi} position={[0, -0.25, pz]}>
                  <boxGeometry args={[0.14, 0.72, 0.14]} />
                  <meshStandardMaterial color="#451a03" />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// --- MULTI-LAYERED HORIZON MOUNTAINS & GREEN FOOTHILLS ---
function DistantMountainHorizon() {
  const ridges = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i * Math.PI * 2) / 24;
      const distFoothill = 128 + (i % 3) * 8;
      const h1 = 11 + (i % 4) * 3.5;
      const r1 = 22 + (i % 3) * 5;
      arr.push({
        kind: 'foothill',
        x: Math.cos(ang) * distFoothill,
        z: Math.sin(ang) * distFoothill,
        r: r1,
        h: h1,
        rot: i * 0.7,
        col: i % 2 === 0 ? '#3f6e33' : '#4a7a3c'
      });
      const distPeak = 156 + ((i + 1) % 3) * 10;
      const h2 = 24 + ((i + 2) % 4) * 5.5;
      const r2 = 28 + (i % 3) * 6;
      arr.push({
        kind: 'peak',
        x: Math.cos(ang + 0.13) * distPeak,
        z: Math.sin(ang + 0.13) * distPeak,
        r: r2,
        h: h2,
        rot: i * 1.1,
        col: i % 2 === 0 ? '#647f90' : '#738e9e'
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {ridges.map((m, idx) => (
        <mesh
          key={idx}
          position={[m.x, m.h * 0.44 - 0.5, m.z]}
          rotation={[0, m.rot, 0]}
          scale={[1.45, 1, 1.1]}
        >
          <coneGeometry args={[m.r, m.h, 7]} />
          <meshStandardMaterial color={m.col} roughness={0.96} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Expansive Real-Life Village Surrounding the House, Farms, Roads & Mountains
 */
function Village({
  atmosphereMode = 'day',
  qualityPreset = null,
  animate = true,
  onSelectVehicle,
  visible = true,
  hideFrontRoadTraffic = false
}) {
  const grassTex = useMemo(() => getGardenGrassTexture(56), []);
  const mainRoadTex = useMemo(() => getAsphaltRoadTexture(22, 1, true), []);
  const sideLaneTex = useMemo(() => getAsphaltRoadTexture(12, 1, false), []);
  const roofTex = useMemo(() => getTerracottaRoofTexture(5, 3, 'terracotta'), []);
  const isLit = atmosphereMode !== 'day';
  const enableWindSway = (qualityPreset?.enableWindSway ?? true) && animate && visible;
  const enableChimneySmoke = (qualityPreset?.enableChimneySmoke ?? false) && animate && visible;
  const enableExtraLights = qualityPreset?.enableExtraLights ?? false;

  return (
    <group visible={visible}>
      {/* Expansive Rolling Meadow Countryside (320m x 320m reaching horizon mountains) */}
      <mesh position={[0, -0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>

      {/* Main East-West Paved Village Avenue with Road Markings */}
      <mesh position={[0, -0.1, 31.0]} receiveShadow>
        <boxGeometry args={[210, 0.05, 6.2]} />
        <meshStandardMaterial map={mainRoadTex} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.08, 27.8]} receiveShadow>
        <boxGeometry args={[210, 0.08, 0.28]} />
        <meshStandardMaterial color="#968f86" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.08, 34.2]} receiveShadow>
        <boxGeometry args={[210, 0.08, 0.28]} />
        <meshStandardMaterial color="#968f86" roughness={0.9} />
      </mesh>

      {/* North Village Lane across the Stream */}
      <mesh position={[0, -0.1, -41.5]} receiveShadow>
        <boxGeometry args={[170, 0.05, 4.8]} />
        <meshStandardMaterial map={sideLaneTex} roughness={0.9} />
      </mesh>

      {/* West & East Side Village Lanes */}
      <mesh position={[-33.0, -0.1, -4.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[96, 0.05, 4.6]} />
        <meshStandardMaterial map={sideLaneTex} roughness={0.9} />
      </mesh>
      <mesh position={[33.0, -0.1, -4.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[96, 0.05, 4.6]} />
        <meshStandardMaterial map={sideLaneTex} roughness={0.9} />
      </mesh>

      {/* Vintage Street Lamps & Countryside Timber Poles along Village Roads */}
      {[-48, -32, -18, -5, 5, 14, 23, 32, 48].map((lx, idx) => (
        <StreetLamp key={`front_${idx}`} position={[lx, -0.1, 27.6]} isLit={isLit} />
      ))}
      {[-68, -40, -10, 26, 56].map((px, idx) => (
        <RoadsidePole key={`pole_${idx}`} position={[px, -0.1, 27.15]} />
      ))}
      {[-44, -28, -14, 14, 28, 44].map((lx, idx) => (
        <StreetLamp key={`across_${idx}`} position={[lx, -0.1, 34.4]} isLit={isLit} />
      ))}
      {[-22, -8, 6, 20].map((lz, idx) => (
        <React.Fragment key={`side_${idx}`}>
          <StreetLamp position={[-30.4, -0.1, lz]} isLit={isLit} />
          <StreetLamp position={[30.4, -0.1, lz]} isLit={isLit} />
        </React.Fragment>
      ))}

      {/* Central Village Square Gazebo across Main Avenue */}
      <VillageGazebo position={[0, -0.1, 41.5]} isLit={isLit} enableExtraLights={enableExtraLights} />

      {/* Bookstore Café & Flower Bakery Shops across Main Avenue */}
      <VillageCottage
        position={[-14.5, -0.1, 40.5]}
        rotation={[0, Math.PI, 0]}
        wallColor="#fde68a"
        roofColor="#9a3a28"
        scale={1.25}
        hasAwning={true}
        awningColor="#be123c"
        isLit={isLit}
        roofTex={roofTex}
        enableChimneySmoke={enableChimneySmoke}
      />
      <VillageCottage
        position={[14.5, -0.1, 40.5]}
        rotation={[0, Math.PI, 0]}
        wallColor="#fff1f2"
        roofColor="#a1384b"
        scale={1.25}
        hasAwning={true}
        awningColor="#f43f5e"
        isLit={isLit}
        roofTex={roofTex}
        enableChimneySmoke={enableChimneySmoke}
      />
      {/* Additional Main Street Village Cottages */}
      <VillageCottage position={[-28.0, -0.1, 40.2]} rotation={[0, Math.PI, 0]} wallColor="#e0f2fe" roofColor="#3b5a8c" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[28.0, -0.1, 40.2]} rotation={[0, Math.PI, 0]} wallColor="#fef3c7" roofColor="#9e4722" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[-43.0, -0.1, 39.8]} rotation={[0, Math.PI, 0]} wallColor="#fce7f3" roofColor="#94324c" scale={1.1} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[43.0, -0.1, 39.8]} rotation={[0, Math.PI, 0]} wallColor="#ecfdf5" roofColor="#2b5f3d" scale={1.1} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />

      {/* West Village Neighborhood Cottages */}
      <VillageCottage position={[-41.5, -0.1, 16.0]} rotation={[0, Math.PI / 2, 0]} wallColor="#f5ebe0" roofColor="#783f26" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[-41.5, -0.1, 0.0]} rotation={[0, Math.PI / 2, 0]} wallColor="#e0f2fe" roofColor="#475569" scale={1.1} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[-41.5, -0.1, -16.0]} rotation={[0, Math.PI / 2, 0]} wallColor="#fff1f2" roofColor="#9b3446" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />

      {/* East Village Neighborhood Cottages */}
      <VillageCottage position={[41.5, -0.1, 16.0]} rotation={[0, -Math.PI / 2, 0]} wallColor="#fce7f3" roofColor="#6d3a78" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[41.5, -0.1, 0.0]} rotation={[0, -Math.PI / 2, 0]} wallColor="#ecfdf5" roofColor="#2d6340" scale={1.1} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[41.5, -0.1, -16.0]} rotation={[0, -Math.PI / 2, 0]} wallColor="#fef3c7" roofColor="#9a3a28" scale={1.15} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />

      {/* Winding Stream & Wooden Bridges */}
      <VillageStream animate={animate} />

      {/* North Village Neighborhood across the Stream */}
      <VillageCottage position={[-25.5, -0.1, -49.0]} rotation={[0, 0, 0]} wallColor="#fef3c7" roofColor="#9a3a28" scale={1.18} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[-8.5, -0.1, -49.0]} rotation={[0, 0, 0]} wallColor="#ffe4e6" roofColor="#94324c" scale={1.2} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[9.5, -0.1, -49.0]} rotation={[0, 0, 0]} wallColor="#e0f2fe" roofColor="#3b5a8c" scale={1.2} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />
      <VillageCottage position={[26.5, -0.1, -49.0]} rotation={[0, 0, 0]} wallColor="#ecfdf5" roofColor="#2b5f3d" scale={1.18} isLit={isLit} roofTex={roofTex} enableChimneySmoke={enableChimneySmoke} />

      {/* Agricultural Farmlands for Village Residents Outside the House & Cottages */}
      <VillageAgriculturalLand enableWindSway={enableWindSway} />

      {/* Diverse Village Trees & Outer Countryside Woods */}
      {[
        [-54, 24, 1.4, 'banyan'], [-52, 42, 1.35, 'gulmohar'], [-36, 48, 1.4, 'palm'],
        [-20, 49, 1.35, 'blossom'], [20, 49, 1.35, 'mango'], [36, 48, 1.4, 'palm'],
        [52, 42, 1.35, 'pine'], [54, 22, 1.4, 'banyan'], [52, -8, 1.4, 'mango'],
        [-52, -8, 1.4, 'pine'], [-50, -26, 1.45, 'palm'], [50, -26, 1.45, 'gulmohar'],
        [-38, -48, 1.4, 'pine'], [-18, -56, 1.35, 'mango'], [0, -54, 1.35, 'banyan'],
        [18, -56, 1.35, 'palm'], [38, -48, 1.4, 'blossom'], [-48, 8, 1.3, 'gulmohar'],
        [48, 8, 1.3, 'palm'], [-22, -26, 1.25, 'blossom'], [22, -26, 1.25, 'mango'],
        [-6, -27, 1.25, 'pine'], [8, -27, 1.25, 'palm']
      ].map(([tx, tz, sc, sp], idx) => (
        <VariedTree
          key={idx}
          position={[tx, -0.1, tz]}
          scale={sc}
          species={sp}
          rotationY={idx * 0.7}
          enableWindSway={enableWindSway}
        />
      ))}

      {/* Moving Vehicles Driving Along Village Roads (Clickable to Follow) */}
      <MovingRoadTraffic
        atmosphereMode={atmosphereMode}
        animate={animate}
        onSelectVehicle={onSelectVehicle}
        hideFrontRoadTraffic={hideFrontRoadTraffic}
      />

      {/* Multi-Layered Horizon Mountain Peaks & Green Foothills */}
      <DistantMountainHorizon />
    </group>
  );
}

export default React.memo(Village);
