import React, { useMemo } from 'react';
import * as THREE from 'three';
import Door from './Door';
import CeilingFan from './CeilingFan';
import PhotoFrame from './PhotoFrame';
import InteractiveTV from './InteractiveTV';
import { GALLERY_FRAME_SLOTS, GALLERY_GROUP_OFFSET } from '../../data/galleryFrames';
import {
  LivingRoomSofa,
  CoffeeTable,
  PottedPlant,
  BedroomBed,
  BedsideTable,
  CelebrationCenterpiece,
  MediaConsole,
  FloorLamp,
  BookshelfUnit,
  AccentArmchair,
  WallClock,
  CurtainedWindow,
  BedroomVanity,
  MusicalInstruments,
  WoodenCupboard
} from './Furniture';
import {
  getWoodFloorTexture,
  getLivingRoomWallTexture,
  getTvFeatureWallTexture,
  getBedroomWallTexture,
  getGalleryWallTexture,
  getCelebrationWallTexture,
  getMusicalWallTexture,
  getMusicalKannadaWallTexture,
  getRugTexture,
  getStonePavingTexture,
  getStuccoWallTexture,
  getTerracottaRoofTexture
} from '../../utils/textures';

/**
 * Full 3D Realistic House Architecture
 * Living Room, Bedroom, Memory Gallery, Celebration Room, Future Dreams Room & Entrance Porch
 */
export default React.memo(function House({
  memories = [],
  onSelectMemory,
  focusedFrameId = null,
  onStepGalleryFrame,
  onOpenLoveLetter,
  doorsState,
  onToggleDoor,
  showCeilingAndRoof = true,
  tvVideo = null,
  isTvOn = true,
  onToggleTvPower,
  onToggleTvPlay,
  onToggleTvMute,
  onOpenTvModal,
  atmosphereMode = 'day',
  qualityPreset = null,
  animateTvReel = true,
  isCinematicFilm = false,
  isCinematicPaused = false,
  onCinematicTvFinished
}) {
  const isLit = atmosphereMode !== 'day';
  const memoryTexSize = qualityPreset?.memoryTexSize ?? 2048;
  const anisotropy = qualityPreset?.anisotropy ?? 16;
  const enableExtraLights = qualityPreset?.enableExtraLights ?? false;
  const enableClearcoat = qualityPreset?.enableClearcoat ?? false;
  // Map memories by frameId for quick lookup
  const memoriesByFrame = useMemo(() => {
    const map = {};
    memories.forEach((m) => {
      if (m.frameId) map[m.frameId] = m;
    });
    return map;
  }, [memories]);

  // Textures (every room painted distinctly so each room & doorway stands out)
  const woodFloor = useMemo(() => getWoodFloorTexture(), []);
  const livingWallTex = useMemo(() => getLivingRoomWallTexture(), []);
  const tvFeatureWallTex = useMemo(() => getTvFeatureWallTexture(), []);
  const bedroomWallTex = useMemo(() => getBedroomWallTexture(), []);
  const galleryWallTex = useMemo(() => getGalleryWallTexture(), []);
  const celebrationWallTex = useMemo(() => getCelebrationWallTexture(), []);
  const musicalWallTex = useMemo(() => getMusicalWallTexture(), []);
  const kannadaWallTex = useMemo(() => getMusicalKannadaWallTexture(anisotropy), [anisotropy]);
  const rugTex = useMemo(() => getRugTexture(), []);
  const porchStoneTex = useMemo(() => getStonePavingTexture(2, 2), []);
  const stuccoTex = useMemo(() => getStuccoWallTexture(3, 2), []);
  const roofTex = useMemo(() => getTerracottaRoofTexture(5, 3, 'slate'), []);

  return (
    <group>
      {/* ======================================================== */}
      {/* 1. OUTDOOR ENTRANCE PORCH                                 */}
      {/* ======================================================== */}
      <group position={[0, 0, 8.0]}>
        {/* Stone Porch Landing */}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[4.5, 0.1, 4.0]} />
          <meshStandardMaterial map={porchStoneTex} color="#a8a29e" roughness={0.85} />
        </mesh>
        {/* Stone Steps */}
        <mesh position={[0, -0.05, 2.2]} receiveShadow>
          <boxGeometry args={[3.8, 0.1, 0.8]} />
          <meshStandardMaterial map={porchStoneTex} color="#b8b2aa" roughness={0.85} />
        </mesh>
        {/* Coir Welcome Mat */}
        <mesh position={[0, 0.11, -1.8]}>
          <boxGeometry args={[1.4, 0.02, 0.8]} />
          <meshStandardMaterial color="#a16207" roughness={0.95} />
        </mesh>

        {/* Porch Columns / Pillars */}
        {[-2.0, 2.0].map((colX, idx) => (
          <group key={idx} position={[colX, 2.35, 1.8]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.15, 0.18, 4.7, 16]} />
              <meshStandardMaterial color="#f5f5f4" roughness={0.6} />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
              <boxGeometry args={[0.5, 0.15, 0.5]} />
              <meshStandardMaterial color="#e7e5e4" />
            </mesh>
          </group>
        ))}

        {/* Porch Roof / Portico */}
        <mesh position={[0, 4.85, 0]} castShadow>
          <boxGeometry args={[4.8, 0.3, 4.4]} />
          <meshStandardMaterial color="#292524" roughness={0.8} />
        </mesh>

        {/* Outdoor Wall Lantern Sconces beside front door */}
        {[-1.2, 1.2].map((lx, idx) => (
          <group key={idx} position={[lx, 2.4, -2.85]}>
            <mesh castShadow>
              <boxGeometry args={[0.18, 0.32, 0.18]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
            {enableExtraLights && (
              <pointLight position={[0, 0, 0.25]} intensity={2.0} distance={5} color="#fef08a" />
            )}
          </group>
        ))}

        {/* Warm Garden Pathway Lanterns along Walkway */}
        {[-1.55, 1.55].map((wx, wi) =>
          [3.6, 5.8].map((wz, li) => (
            <group key={`${wi}_${li}`} position={[wx, 0.35, wz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.04, 0.05, 0.7, 10]} />
                <meshStandardMaterial color="#292524" metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <sphereGeometry args={[0.09, 12, 12]} />
                <meshStandardMaterial
                  color="#fef08a"
                  emissive="#fbbf24"
                  emissiveIntensity={isLit ? 1.5 : 0.2}
                />
              </mesh>
              {isLit && enableExtraLights && (
                <pointLight position={[0, 0.45, 0]} intensity={1.1} distance={3.5} color="#fde68a" />
              )}
            </group>
          ))
        )}

        {/* Porch Potted Roses flanking the steps */}
        <PottedPlant position={[-2.1, 0.1, 1.5]} scale={0.9} />
        <PottedPlant position={[2.1, 0.1, 1.5]} scale={0.9} />
      </group>

      {/* ======================================================== */}
      {/* 2. MAIN ENTRANCE WALL & OPERABLE DOUBLE DOORS            */}
      {/* ======================================================== */}
      <group position={[0, 0, 5.0]}>
        {/* Exterior Facade Wall (Z: +5.0) */}
        {/* Left Wall Segment */}
        <mesh position={[-3.1, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 4.7, 0.25]} />
          <meshStandardMaterial map={stuccoTex} color="#f8f2e9" roughness={0.78} />
        </mesh>
        {/* Right Wall Segment */}
        <mesh position={[3.1, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 4.7, 0.25]} />
          <meshStandardMaterial map={stuccoTex} color="#f8f2e9" roughness={0.78} />
        </mesh>
        {/* Top Header over double door */}
        <mesh position={[0, 3.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 1.9, 0.25]} />
          <meshStandardMaterial map={stuccoTex} color="#f8f2e9" roughness={0.78} />
        </mesh>

        {/* Pitched Roof Gable above Larger Living Room & Porch */}
        {showCeilingAndRoof && (
          <group>
            <mesh position={[0, 5.9, -5.0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[7.8, 2.3, 4]} />
              <meshStandardMaterial map={roofTex} color="#7c4a38" roughness={0.85} />
            </mesh>
            {/* Front Gable Trim Fascia */}
            <mesh position={[0, 4.75, 0.12]}>
              <boxGeometry args={[10.8, 0.18, 0.35]} />
              <meshStandardMaterial color="#3a1e12" roughness={0.5} />
            </mesh>
          </group>
        )}

        {/* Reflective / Warm Lit Exterior Facade Windows flanking the Porch */}
        {[-3.95, 3.95].map((wx, idx) => (
          <group key={idx} position={[wx, 2.1, 0.14]}>
            <mesh>
              <boxGeometry args={[1.2, 1.65, 0.06]} />
              <meshStandardMaterial color="#3a1e12" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.05, 1.45]} />
              {enableClearcoat ? (
                <meshPhysicalMaterial
                  color={isLit ? '#fef3c7' : '#bfdbfe'}
                  emissive="#fbbf24"
                  emissiveIntensity={isLit ? 0.65 : 0.12}
                  roughness={0.12}
                  metalness={0.35}
                  clearcoat={1}
                />
              ) : (
                <meshStandardMaterial
                  color={isLit ? '#fef3c7' : '#bfdbfe'}
                  emissive="#fbbf24"
                  emissiveIntensity={isLit ? 0.65 : 0.12}
                  roughness={0.14}
                  metalness={0.35}
                />
              )}
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <boxGeometry args={[1.08, 0.04, 0.02]} />
              <meshStandardMaterial color="#3a1e12" />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <boxGeometry args={[0.04, 1.48, 0.02]} />
              <meshStandardMaterial color="#3a1e12" />
            </mesh>
          </group>
        ))}

        {/* Inside Curtained Windows matching the Exterior Facade Windows */}
        <CurtainedWindow
          position={[-3.95, 2.1, -0.14]}
          rotation={[0, Math.PI, 0]}
          width={1.15}
          height={1.55}
          curtainColor="#ffe4e6"
        />
        <CurtainedWindow
          position={[3.95, 2.1, -0.14]}
          rotation={[0, Math.PI, 0]}
          width={1.15}
          height={1.55}
          curtainColor="#ffe4e6"
        />

        {/* The Main Entrance Double Doors */}
        <Door
          position={[0, 0, 0]}
          doorWidth={2.0}
          doorHeight={2.8}
          doubleDoor={true}
          isOpen={doorsState.mainDoor}
          onToggle={(val) => onToggleDoor('mainDoor', val)}
          label="Main Entrance Door"
          swingDirection={-1}
        />

        {/* Photo Frames on Inside of Entrance Wall (clear of windows) */}
        <PhotoFrame
          position={[-2.15, 2.2, -0.15]}
          rotation={[0, Math.PI, 0]}
          memory={memoriesByFrame['LR_FRAME_1']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
        <PhotoFrame
          position={[2.15, 2.2, -0.15]}
          rotation={[0, Math.PI, 0]}
          memory={memoriesByFrame['LR_FRAME_2']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
      </group>

      {/* ======================================================== */}
      {/* 3. LARGE LIVING ROOM / HALL (X: [-5.2, 5.2], Z: [-5, 5]) */}
      {/* ======================================================== */}
      <group>
        {/* Hardwood Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10.4, 10.0]} />
          <meshStandardMaterial map={woodFloor} roughness={0.4} metalness={0.1} />
        </mesh>

        {/* Modern Luxury Stepped Octagonal Star-Lotus & Walnut-Gold POP False Ceiling Design */}
        {showCeilingAndRoof && (
          <group>
            {/* Upper Recessed Satin Ivory Gypsum POP Slab */}
            <mesh position={[0, 4.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[10.4, 10.0]} />
              <meshStandardMaterial color="#f5ede3" roughness={0.8} />
            </mesh>

            {/* Outer Dropped POP Bulkhead Frame + Chamfered Gold Edge Lip along all 4 Hall Walls */}
            {[
              { pos: [0, 4.61, -4.55], args: [10.4, 0.18, 0.9], lipPos: [0, 4.53, -4.09], lipArgs: [8.6, 0.03, 0.05] },
              { pos: [0, 4.61, 4.55], args: [10.4, 0.18, 0.9], lipPos: [0, 4.53, 4.09], lipArgs: [8.6, 0.03, 0.05] },
              { pos: [-4.75, 4.61, 0], args: [0.9, 0.18, 8.2], lipPos: [-4.29, 4.53, 0], lipArgs: [0.05, 0.03, 8.2] },
              { pos: [4.75, 4.61, 0], args: [0.9, 0.18, 8.2], lipPos: [4.29, 4.53, 0], lipArgs: [0.05, 0.03, 8.2] }
            ].map((b, i) => (
              <group key={`pop_bulkhead_${i}`}>
                <mesh position={b.pos}>
                  <boxGeometry args={b.args} />
                  <meshStandardMaterial color="#fffaf3" roughness={0.55} />
                </mesh>
                <mesh position={b.lipPos}>
                  <boxGeometry args={b.lipArgs} />
                  <meshStandardMaterial color="#dfb76c" metalness={0.75} roughness={0.28} />
                </mesh>
              </group>
            ))}

            {/* Concealed Dual-Strip Warm Golden LED Cove Glow around Outer Tray Step */}
            {[
              { pos: [0, 4.585, -4.05], args: [8.2, 0.04, 0.045] },
              { pos: [0, 4.585, 4.05], args: [8.2, 0.04, 0.045] },
              { pos: [-4.25, 4.585, 0], args: [0.045, 0.04, 8.1] },
              { pos: [4.25, 4.585, 0], args: [0.045, 0.04, 8.1] }
            ].map((c, i) => (
              <mesh key={`pop_cove_${i}`} position={c.pos}>
                <boxGeometry args={c.args} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#f59e0b"
                  emissiveIntensity={isLit ? 1.25 : 0.5}
                />
              </mesh>
            ))}

            {/* 45-Degree Angled Octagonal Corner POP Beams + Architectural Walnut Coffer Louvers */}
            {[
              [-3.35, -3.15, -Math.PI / 4, -1, -1],
              [3.35, -3.15, Math.PI / 4, 1, -1],
              [-3.35, 3.15, Math.PI / 4, -1, 1],
              [3.35, 3.15, -Math.PI / 4, 1, 1]
            ].map(([cx, cz, rotY, sx, sz], idx) => (
              <group key={`pop_oct_${idx}`}>
                {/* Angled Chamfer Octagonal Beam */}
                <mesh position={[cx, 4.62, cz]} rotation={[0, rotY, 0]}>
                  <boxGeometry args={[2.1, 0.14, 0.24]} />
                  <meshStandardMaterial color="#fff9f2" roughness={0.5} />
                </mesh>
                {/* Brushed Gold Strip along Inner Edge of Octagonal Beam */}
                <mesh position={[cx - sx * 0.06, 4.565, cz - sz * 0.06]} rotation={[0, rotY, 0]}>
                  <boxGeometry args={[2.06, 0.03, 0.05]} />
                  <meshStandardMaterial
                    color="#fde68a"
                    emissive="#fbbf24"
                    emissiveIntensity={isLit ? 1.15 : 0.45}
                  />
                </mesh>
                {/* Warm Walnut Decorative Corner Louver Ribs */}
                {[-0.28, 0, 0.28].map((off, li) => (
                  <mesh
                    key={`louver_${li}`}
                    position={[cx + sx * (0.48 + off * 0.35), 4.655, cz + sz * (0.48 - off * 0.35)]}
                    rotation={[0, rotY, 0]}
                  >
                    <boxGeometry args={[1.15, 0.06, 0.065]} />
                    <meshStandardMaterial color="#5c3322" roughness={0.48} metalness={0.12} />
                  </mesh>
                ))}
              </group>
            ))}

            {/* Central Stepped Geometric 8-Point Star (Octagram) & Lotus Crown POP Medallion */}
            <group position={[0, 4.66, 0]}>
              {/* Axis-Aligned Outer Square Molding Frame + Rotated 45° Diamond Frame = Octagram Star */}
              {[0, Math.PI / 4].map((rot, fi) => (
                <group key={`star_sq_${fi}`} rotation={[0, rot, 0]}>
                  {[
                    [0, 0, -1.62, 3.24, 0.12],
                    [0, 0, 1.62, 3.24, 0.12],
                    [-1.62, 0, 0, 0.12, 3.24],
                    [1.62, 0, 0, 0.12, 3.24]
                  ].map(([px, py, pz, w, d], bi) => (
                    <group key={`bar_${bi}`}>
                      <mesh position={[px, py, pz]}>
                        <boxGeometry args={[w, 0.08, d]} />
                        <meshStandardMaterial color={fi === 0 ? '#fffaf4' : '#5c3322'} roughness={0.48} />
                      </mesh>
                      <mesh position={[px, py - 0.045, pz]}>
                        <boxGeometry args={[w * 0.98, 0.018, d * 0.55]} />
                        <meshStandardMaterial color="#dfb76c" metalness={0.78} roughness={0.25} />
                      </mesh>
                    </group>
                  ))}
                </group>
              ))}

              {/* Inner Illuminated Backlit Frosted Halo Ring */}
              <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.22, 0.032, 8, 8]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#fbbf24"
                  emissiveIntensity={isLit ? 1.25 : 0.5}
                />
              </mesh>

              {/* Center Sculpted Polygonal Lotus Hub Framing the Fan */}
              <mesh position={[0, 0.01, 0]}>
                <cylinderGeometry args={[0.56, 0.62, 0.07, 8]} />
                <meshStandardMaterial color="#fffaf4" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.025, 0]}>
                <cylinderGeometry args={[0.42, 0.45, 0.025, 8]} />
                <meshStandardMaterial color="#dfb76c" metalness={0.78} roughness={0.25} />
              </mesh>

              {/* 12 Tapered Sculpted Lotus Petals Radiating from Center Hub */}
              {Array.from({ length: 12 }, (_, i) => {
                const ang = (i * Math.PI) / 6;
                const isMajor = i % 2 === 0;
                return (
                  <group key={`lotus_petal_${i}`} position={[Math.cos(ang) * 0.86, 0, Math.sin(ang) * 0.86]} rotation={[0, -ang, 0]}>
                    <mesh position={[0, 0.01, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.26, 1, 1]}>
                      <coneGeometry args={[isMajor ? 0.16 : 0.11, isMajor ? 0.56 : 0.44, 4]} />
                      <meshStandardMaterial
                        color={isMajor ? '#fffaf4' : '#e7d4b5'}
                        roughness={0.46}
                        metalness={isMajor ? 0.05 : 0.28}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>

            {/* Recessed Square Architectural LED Downlights along Bulkhead Perimeter */}
            {[
              [-2.8, -4.55],
              [0, -4.55],
              [2.8, -4.55],
              [-2.8, 4.55],
              [0, 4.55],
              [2.8, 4.55],
              [-4.75, -1.8],
              [-4.75, 1.8],
              [4.75, -1.8],
              [4.75, 1.8]
            ].map(([lx, lz], idx) => (
              <group key={`pop_spot_${idx}`} position={[lx, 4.515, lz]}>
                <mesh>
                  <boxGeometry args={[0.24, 0.02, 0.24]} />
                  <meshStandardMaterial color="#3a1e12" roughness={0.4} />
                </mesh>
                <mesh position={[0, -0.008, 0]}>
                  <boxGeometry args={[0.17, 0.016, 0.17]} />
                  <meshStandardMaterial
                    color="#fffbeb"
                    emissive="#fde68a"
                    emissiveIntensity={isLit ? 1.55 : 0.58}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* Crown Molding Trim */}
        <mesh position={[0, 4.65, -4.9]}>
          <boxGeometry args={[10.4, 0.1, 0.1]} />
          <meshStandardMaterial color="#fff9f4" />
        </mesh>

        {/* Baseboard & Side Wall Wainscot Chair-Rail Trims (split cleanly around doorways) */}
        <mesh position={[0, 0.08, -4.9]}>
          <boxGeometry args={[10.4, 0.16, 0.06]} />
          <meshStandardMaterial color="#f5ebe2" />
        </mesh>
        {[-2.85, 2.85].map((tz, idx) => (
          <mesh key={`w_rail_${idx}`} position={[-5.06, 0.96, tz]}>
            <boxGeometry args={[0.04, 0.07, 4.1]} />
            <meshStandardMaterial color="#fdf6f0" roughness={0.45} />
          </mesh>
        ))}
        {[
          [-3.7, 2.5],
          [0.25, 2.4],
          [3.95, 2.0]
        ].map(([tz, len], idx) => (
          <mesh key={`e_rail_${idx}`} position={[5.06, 0.96, tz]}>
            <boxGeometry args={[0.04, 0.07, len]} />
            <meshStandardMaterial color="#fdf6f0" roughness={0.45} />
          </mesh>
        ))}

        {/* Large Bohemian / Persian Rug under sofa & coffee table (aligned left with TV, wide corridor to Gallery) */}
        <mesh position={[-1.75, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[5.4, 4.4]} />
          <meshStandardMaterial map={rugTex} roughness={0.9} />
        </mesh>

        {/* Comfortable Sectional Sofa — TURNED TOWARDS THE TV (-Z) */}
        <LivingRoomSofa position={[-1.75, 0, 1.25]} rotation={[0, Math.PI, 0]} />

        {/* Real-Life Living Room Products: Armchair, Floor Lamp, Bookshelf, Media Console & Clock */}
        <AccentArmchair position={[-4.25, 0, -2.35]} rotation={[0, Math.PI * 0.72, 0]} />
        <FloorLamp position={[0.45, 0, 1.25]} defaultOn={true} enableLight={enableExtraLights} />
        <BookshelfUnit position={[-4.8, 0, 3.2]} rotation={[0, Math.PI / 2, 0]} />
        <group position={[-1.85, 0, -4.55]} scale={[1.55, 1, 1]}>
          <MediaConsole position={[0, 0, 0]} rotation={[0, 0, 0]} />
        </group>
        {/* Wall Clock mounted centered directly above Memory Gallery Door */}
        <WallClock position={[3.3, 3.92, -4.84]} rotation={[0, 0, 0]} />

        {/* Marble & Brass Coffee Table with Red Roses, Tea Tray, Books & Candle */}
        <CoffeeTable position={[-1.75, 0, -1.1]} />

        {/* Rotating Ceiling Fan with Warm Light */}
        {showCeilingAndRoof && (
          <CeilingFan
            position={[0, 4.5, 0]}
            defaultSpeed={3.5}
            defaultLight={true}
            enableLight={enableExtraLights}
          />
        )}

        {/* Potted Indoor Plants in Living Room */}
        <PottedPlant position={[-4.65, 0, -4.3]} scale={1.15} />
        <PottedPlant position={[4.6, 0, 4.3]} scale={1.05} />

        {/* North Wall (Back Wall Z: -5.0, Height 4.7m) */}
        {/* Deep Walnut & Velvet-Aubergine Accent Feature Wall (X: [-5.2, +1.4]) leaving wide bright corridor for Gallery Door */}
        <mesh position={[-1.9, 2.35, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 4.7, 0.25]} />
          <meshStandardMaterial map={tvFeatureWallTex} roughness={0.58} />
        </mesh>
        {/* Brushed Gold Vertical Accent Divider Trims framing the TV Feature Wall */}
        <mesh position={[-5.06, 2.35, -4.86]}>
          <boxGeometry args={[0.06, 4.65, 0.04]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.78} roughness={0.25} />
        </mesh>
        <mesh position={[1.38, 2.35, -4.86]}>
          <boxGeometry args={[0.06, 4.65, 0.04]} />
          <meshStandardMaterial color="#dfb76c" metalness={0.78} roughness={0.25} />
        </mesh>
        {/* Matching Lovely Rose-Gold Wall Sconces flanking the TV */}
        {[-4.7, 1.0].map((sx, idx) => (
          <group key={idx} position={[sx, 2.55, -4.82]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.09, 0.24, 12]} />
              <meshStandardMaterial color="#dfb76c" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.08, 0.04]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial
                color="#fffbeb"
                emissive="#fbbf24"
                emissiveIntensity={0.9}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}
        {/* Wide Bright Champagne-Rose Vestibule Segments flanking the Memory Gallery Door (X: [1.4, 5.2]) */}
        <mesh position={[1.925, 2.35, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 4.7, 0.25]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.68} />
        </mesh>
        <mesh position={[4.675, 2.35, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 4.7, 0.25]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.68} />
        </mesh>
        <mesh position={[3.3, 3.75, -5.0]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 1.9, 0.25]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.68} />
        </mesh>

        {/* Generous Wide Doorway / Door to Memory Gallery (at X = 3.3, Z = -5.0) */}
        <Door
          position={[3.3, 0, -5.0]}
          doorWidth={1.65}
          doorHeight={2.8}
          isOpen={doorsState.galleryDoor}
          onToggle={(val) => onToggleDoor('galleryDoor', val)}
          label="Memory Gallery Door"
          swingDirection={-1}
        />

        {/* Enlarged Cinema Wall TV on Back Wall (Auto-Playing Vivid Display, 5.4m x 3.0m) */}
        <InteractiveTV
          position={[-1.85, 2.52, -4.82]}
          rotation={[0, 0, 0]}
          width={5.4}
          height={3.0}
          tvVideo={tvVideo}
          isTvOn={isTvOn}
          isCinematicFilm={isCinematicFilm}
          isCinematicPaused={isCinematicPaused}
          forceMuteAudio={isCinematicFilm}
          onCinematicTvFinished={onCinematicTvFinished}
          enableExtraLights={enableExtraLights}
          animateReel={animateTvReel}
          qualityPreset={qualityPreset}
          onTogglePower={onToggleTvPower}
          onTogglePlay={onToggleTvPlay}
          onToggleMute={onToggleTvMute}
          onOpenTvModal={onOpenTvModal}
        />

        {/* West Wall Photo Frame (moved off TV wall so TV is big and clear) */}
        <PhotoFrame
          position={[-5.05, 2.2, -2.5]}
          rotation={[0, Math.PI / 2, 0]}
          memory={memoriesByFrame['LR_FRAME_3']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />

        {/* West Wall (Left Wall X: -5.2) with Bedroom Door */}
        <mesh position={[-5.2, 2.35, -2.85]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.7, 4.3]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>
        <mesh position={[-5.2, 2.35, 2.85]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.7, 4.3]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>
        <mesh position={[-5.2, 3.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 1.9, 1.6]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>

        {/* --- SEPARATE BEDROOM DOOR (X: -5.2, Z: 0) --- */}
        <Door
          position={[-5.2, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          doorWidth={1.4}
          doorHeight={2.8}
          isOpen={doorsState.bedroomDoor}
          onToggle={(val) => onToggleDoor('bedroomDoor', val)}
          label="Master Bedroom Door"
          swingDirection={-1}
        />

        {/* East Wall (Right Wall X: +5.2) leading to Celebration & Future Dreams */}
        <mesh position={[5.2, 2.35, -3.7]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.7, 2.6]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>
        <mesh position={[5.2, 2.35, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.7, 2.5]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>
        <mesh position={[5.2, 2.35, 3.95]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.7, 2.1]} />
          <meshStandardMaterial map={livingWallTex} roughness={0.7} />
        </mesh>
        {/* Headers over doorways */}
        <mesh position={[5.2, 3.75, -1.7]}>
          <boxGeometry args={[0.25, 1.9, 1.6]} />
          <meshStandardMaterial map={livingWallTex} />
        </mesh>
        <mesh position={[5.2, 3.75, 2.2]}>
          <boxGeometry args={[0.25, 1.9, 1.6]} />
          <meshStandardMaterial map={livingWallTex} />
        </mesh>

        {/* Door to Celebration Room (X: 5.2, Z: -1.7) */}
        <Door
          position={[5.2, 0, -1.7]}
          rotation={[0, -Math.PI / 2, 0]}
          doorWidth={1.4}
          doorHeight={2.8}
          isOpen={doorsState.celebrationDoor}
          onToggle={(val) => onToggleDoor('celebrationDoor', val)}
          label="Celebration Room Door"
          swingDirection={1}
        />

        {/* Door to Future Musical Room (X: 5.2, Z: 2.2) */}
        <Door
          position={[5.2, 0, 2.2]}
          rotation={[0, -Math.PI / 2, 0]}
          doorWidth={1.4}
          doorHeight={2.8}
          isOpen={doorsState.dreamsDoor}
          onToggle={(val) => onToggleDoor('dreamsDoor', val)}
          label="Musical Room Door"
          swingDirection={1}
        />

        {/* Photo Frame on Right Wall (Center) */}
        <PhotoFrame
          position={[5.05, 2.2, 0.25]}
          rotation={[0, -Math.PI / 2, 0]}
          memory={memoriesByFrame['LR_FRAME_4']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
      </group>

      {/* ======================================================== */}
      {/* 4. BEDROOM (X: [-12.2, -5.2], Z: [-3.5, 3.5])            */}
      {/* ======================================================== */}
      <group position={[-8.7, 0, 0]}>
        {/* Bedroom Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.0, 7.0]} />
          <meshStandardMaterial map={woodFloor} roughness={0.5} />
        </mesh>

        {/* Bedroom Ceiling & Pitched Roof (Height 4.5m) */}
        {showCeilingAndRoof && (
          <group>
            <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[7.0, 7.0]} />
              <meshStandardMaterial color="#fff5f5" roughness={0.9} />
            </mesh>
            <mesh position={[-0.12, 5.66, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[5.15, 1.9, 4]} />
              <meshStandardMaterial map={roofTex} color="#7c4a38" roughness={0.85} />
            </mesh>
            <CeilingFan
              position={[0, 4.3, 0]}
              defaultSpeed={2.8}
              defaultLight={true}
              enableLight={enableExtraLights}
            />
          </group>
        )}

        {/* Plush Bedroom Rug under Larger Super-King Bed */}
        <mesh position={[-1.2, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.2, 4.8]} />
          <meshStandardMaterial map={rugTex} roughness={0.95} />
        </mesh>

        {/* Bedroom North Wall (Z: -3.5) */}
        <mesh position={[0, 2.25, -3.5]} castShadow receiveShadow>
          <boxGeometry args={[7.0, 4.5, 0.25]} />
          <meshStandardMaterial map={bedroomWallTex} roughness={0.7} />
        </mesh>

        {/* Bedroom South Wall (Z: +3.5) with Curtained Window */}
        <mesh position={[0, 2.25, 3.5]} castShadow receiveShadow>
          <boxGeometry args={[7.0, 4.5, 0.25]} />
          <meshStandardMaterial map={bedroomWallTex} roughness={0.7} />
        </mesh>
        <CurtainedWindow
          variant="royal-arch"
          position={[0, 1.88, 3.35]}
          rotation={[0, Math.PI, 0]}
          width={2.45}
          height={1.82}
          curtainColor="#be123c"
        />
        {/* Exterior Bedroom Royal Arched Window Trim */}
        <group position={[0, 1.88, 3.64]}>
          <mesh>
            <boxGeometry args={[2.6, 1.92, 0.04]} />
            <meshStandardMaterial color="#3a1e12" />
          </mesh>
          <mesh position={[0, 0.96, 0.005]}>
            <circleGeometry args={[1.1, 24, 0, Math.PI]} />
            <meshStandardMaterial color="#3a1e12" />
          </mesh>
        </group>

        {/* Bedroom West Wall (Back Wall X: -3.5) */}
        <mesh position={[-3.5, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 7.0]} />
          <meshStandardMaterial map={bedroomWallTex} roughness={0.7} />
        </mesh>
        {/* Bedroom Interior Sage East Wall Accent (distinct inside Bedroom around door) */}
        {[-2.1, 2.1].map((ez, i) => (
          <mesh key={i} position={[3.36, 2.25, ez]}>
            <boxGeometry args={[0.02, 4.5, 2.8]} />
            <meshStandardMaterial map={bedroomWallTex} roughness={0.72} />
          </mesh>
        ))}

        {/* Enlarged Longer Super-King Bed centered against West Wall */}
        <BedroomBed position={[-1.44, 0, 0]} rotation={[0, Math.PI / 2, 0]} extraLength={0.75} />

        {/* Left & Right Bedside Tables placed symmetrically outside the bigger bed */}
        <BedsideTable
          position={[-2.95, 0, -2.15]}
          rotation={[0, Math.PI / 2, 0]}
          defaultLamp={true}
          enableLight={enableExtraLights}
        />

        <BedsideTable
          position={[-2.95, 0, 2.15]}
          rotation={[0, Math.PI / 2, 0]}
          hasLoveLetter={true}
          onOpenLoveLetter={onOpenLoveLetter}
          defaultLamp={true}
          enableLight={enableExtraLights}
        />

        {/* Bedroom Vanity / Dressing Table & Stool */}
        <BedroomVanity position={[2.25, 0, 2.85]} rotation={[0, Math.PI, 0]} />

        {/* Real-Life Solid Wooden Cupboard along North Wall */}
        <WoodenCupboard position={[1.35, 0, -2.95]} rotation={[0, 0, 0]} />

        {/* --- BEDROOM MEMORY WALL PHOTO FRAMES --- */}
        <PhotoFrame
          position={[-1.6, 2.25, -3.35]}
          rotation={[0, 0, 0]}
          memory={memoriesByFrame['BR_FRAME_1']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="rose"
        />
        <PhotoFrame
          position={[-2.4, 2.25, 3.35]}
          rotation={[0, Math.PI, 0]}
          memory={memoriesByFrame['BR_FRAME_2']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
        {/* Larger frame on back wall behind bed: centered equally at Z = 0 above headboard */}
        <PhotoFrame
          position={[-3.35, 2.68, 0]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.72}
          height={1.18}
          memory={memoriesByFrame['BR_FRAME_3']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
          frameVariant="double-border"
        />
      </group>

      {/* ======================================================== */}
      {/* 5. SPACIOUS MEMORY GALLERY (10.4m x 15.6m, 20 Frames)    */}
      {/* World Bounds: X [-5.2 to 5.2], Z [-20.6 to -5.0]         */}
      {/* ======================================================== */}
      <group position={GALLERY_GROUP_OFFSET}>
        {/* Gallery Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10.4, 15.6]} />
          <meshStandardMaterial map={woodFloor} roughness={0.3} metalness={0.2} />
        </mesh>

        {/* Wide Central Exhibition Carpet Runner */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.4, 12.4]} />
          <meshStandardMaterial map={rugTex} roughness={0.9} />
        </mesh>

        {/* Gallery Ceiling & Conservatory Roof (Height 4.5m) */}
        {showCeilingAndRoof && (
          <group>
            <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[10.4, 15.6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.9} />
            </mesh>
            <mesh position={[0, 5.05, 0]} castShadow>
              <boxGeometry args={[10.8, 1.1, 15.9]} />
              <meshStandardMaterial map={roofTex} color="#7c4a38" roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* Gallery Back Wall (North Z: -7.8 -> world -20.6) */}
        <mesh position={[0, 2.25, -7.8]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 4.5, 0.25]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.7} />
        </mesh>

        {/* Gallery Left Wall (West X: -5.2) */}
        <mesh position={[-5.2, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 15.6]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.74} />
        </mesh>

        {/* Gallery Right Wall (East X: +5.2) */}
        <mesh position={[5.2, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 15.6]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.74} />
        </mesh>

        {/* Gallery Inner South Accent Wall flanking Gallery Exit Door (so back wall matches Museum Gallery paint) */}
        <mesh position={[-1.4, 2.25, 7.66]}>
          <boxGeometry args={[7.4, 4.5, 0.02]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.74} />
        </mesh>
        <mesh position={[4.66, 2.25, 7.66]}>
          <boxGeometry args={[1.05, 4.5, 0.02]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.74} />
        </mesh>
        <mesh position={[3.3, 3.65, 7.66]}>
          <boxGeometry args={[1.95, 1.7, 0.02]} />
          <meshStandardMaterial map={galleryWallTex} roughness={0.74} />
        </mesh>

        {/* Subtle Baseboard Trim */}
        <mesh position={[-5.06, 0.09, 0]}>
          <boxGeometry args={[0.05, 0.18, 15.4]} />
          <meshStandardMaterial color="#e7e5e4" />
        </mesh>
        <mesh position={[5.06, 0.09, 0]}>
          <boxGeometry args={[0.05, 0.18, 15.4]} />
          <meshStandardMaterial color="#e7e5e4" />
        </mesh>
        <mesh position={[0, 0.09, -7.66]}>
          <boxGeometry args={[10.2, 0.18, 0.05]} />
          <meshStandardMaterial color="#e7e5e4" />
        </mesh>

        {/* Gallery Ceiling Spotlights Illuminating All 20 Well-Spaced Frames (2 optimized wide lights) */}
        {[-4.6, 0, 4.6].map((sz, zIdx) =>
          [-2.6, 2.6].map((sx, xIdx) => (
            <group key={`spot_${zIdx}_${xIdx}`} position={[sx, 4.36, sz]}>
              <mesh>
                <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
                <meshStandardMaterial color="#dfb76c" metalness={0.8} />
              </mesh>
              <mesh position={[0, -0.04, 0]}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            </group>
          ))
        )}
        {enableExtraLights && (
          <>
            <pointLight position={[0, 4.1, -3.8]} intensity={2.6} distance={15} color="#fffbeb" />
            <pointLight position={[0, 4.1, 3.8]} intensity={2.6} distance={15} color="#fffbeb" />
          </>
        )}

        {/* Central Display Pedestal with Romantic Crystal Heart (Open Walkways All Around) */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.36, 1.0, 20]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.04, 20]} />
            <meshStandardMaterial color="#dfb76c" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <octahedronGeometry args={[0.18, 1]} />
            {enableClearcoat ? (
              <meshPhysicalMaterial
                color="#f43f5e"
                roughness={0.08}
                clearcoat={1}
                transparent
                opacity={0.86}
                emissive="#be123c"
                emissiveIntensity={0.55}
              />
            ) : (
              <meshStandardMaterial
                color="#f43f5e"
                roughness={0.14}
                metalness={0.25}
                transparent
                opacity={0.88}
                emissive="#be123c"
                emissiveIntensity={0.55}
              />
            )}
          </mesh>
        </group>

        {/* Decorative Potted Plants tucked cleanly in Far North Corners */}
        <PottedPlant position={[-4.55, 0, -7.1]} scale={1.0} />
        <PottedPlant position={[4.55, 0, -7.1]} scale={1.0} />

        {/* 20 Diverse Photo Frames spaced cleanly across All Four Gallery Walls */}
        {GALLERY_FRAME_SLOTS.map((slot) => {
          const slotMemory = memoriesByFrame[slot.id];
          return (
            <PhotoFrame
              key={slot.id}
              position={slot.pos}
              rotation={slot.rot}
              width={slot.w}
              height={slot.h}
              memory={slotMemory}
              onSelectMemory={onSelectMemory}
              isFocused={Boolean(slotMemory && focusedFrameId === slotMemory.id)}
              onStepFrame={onStepGalleryFrame}
              memoryTexSize={memoryTexSize}
              anisotropy={anisotropy}
              frameStyle={slot.style}
              frameVariant={slot.variant}
            />
          );
        })}
      </group>

      {/* ======================================================== */}
      {/* 6. ENLARGED CELEBRATION ROOM (8.4m x 7.2m, Golden Peach) */}
      {/* World Bounds: X [5.2, 13.6], Z [-5.7, 1.5]               */}
      {/* ======================================================== */}
      <group position={[9.4, 0, -2.1]}>
        {/* Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[8.4, 7.2]} />
          <meshStandardMaterial map={woodFloor} roughness={0.4} />
        </mesh>
        {/* Ceiling & Pitched Roof (Height 4.5m) */}
        {showCeilingAndRoof && (
          <group>
            <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[8.4, 7.2]} />
              <meshStandardMaterial color="#fff3e6" roughness={0.82} />
            </mesh>
            <mesh position={[0.1, 5.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[6.0, 1.9, 4]} />
              <meshStandardMaterial map={roofTex} color="#7c4a38" roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* Walls in Festive Golden Apricot-Peach Paint (distinct from Hall & Musical Room) */}
        {/* East Wall */}
        <mesh position={[4.2, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 7.2]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>
        {/* North Wall */}
        <mesh position={[0, 2.25, -3.6]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 4.5, 0.25]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>
        {/* West Exterior Corner Segment closing North Overhang (Z: -5.7 to -5.0) */}
        <mesh position={[-4.2, 2.25, -3.25]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 0.7]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>
        {/* Inner West Accent Flanking Celebration Door */}
        <mesh position={[-4.06, 2.25, -1.65]}>
          <boxGeometry args={[0.02, 4.5, 2.5]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>
        <mesh position={[-4.06, 2.25, 2.35]}>
          <boxGeometry args={[0.02, 4.5, 2.5]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>
        {/* North Curtained Window */}
        <CurtainedWindow
          position={[-2.2, 2.0, -3.45]}
          rotation={[0, 0, 0]}
          width={1.5}
          height={1.65}
          curtainColor="#fed7aa"
        />
        {/* South Dividing Wall (at local Z = 3.6 -> world Z = 1.5) */}
        <mesh position={[0, 2.25, 3.6]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 4.5, 0.25]} />
          <meshStandardMaterial map={celebrationWallTex} roughness={0.72} />
        </mesh>

        {/* Celebration Cake, Table, 2 Dining Chairs, Gift Boxes & Balloons */}
        <CelebrationCenterpiece position={[0, 0, 0]} />

        {/* Festive Celebration Wardrobe Cupboard stocked with Clothes along South Wall */}
        <WoodenCupboard position={[-2.1, 0, 3.05]} rotation={[0, Math.PI, 0]} />

        {/* Celebration Memory Frames */}
        <PhotoFrame
          position={[1.1, 2.1, -3.45]}
          rotation={[0, 0, 0]}
          memory={memoriesByFrame['CEL_FRAME_1']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
        <PhotoFrame
          position={[4.05, 2.1, -1.2]}
          rotation={[0, -Math.PI / 2, 0]}
          memory={memoriesByFrame['CEL_FRAME_2']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="rose"
        />
        <PhotoFrame
          position={[4.05, 2.1, 1.2]}
          rotation={[0, -Math.PI / 2, 0]}
          memory={memoriesByFrame['CEL_FRAME_3']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
      </group>

      {/* ======================================================== */}
      {/* 7. MUSICAL ROOM (X: [5.2, 11.2], Z: [1.5, 8.0])          */}
      {/* Painted in Lavender-Indigo Acoustic Theme with Open Center*/}
      {/* ======================================================== */}
      <group position={[8.2, 0, 5.0]}>
        {/* Floor */}
        <mesh position={[0, 0, -0.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[6.0, 6.5]} />
          <meshStandardMaterial map={woodFloor} roughness={0.3} />
        </mesh>

        {/* Skylight Ceiling & Roof (Height 4.5m) */}
        {showCeilingAndRoof && (
          <group>
            <mesh position={[0, 4.5, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[6.0, 6.5]} />
              <meshStandardMaterial color="#1e1b4b" roughness={0.4} metalness={0.2} />
            </mesh>
            <mesh position={[0, 4.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.2, 3.2]} />
              {enableClearcoat ? (
                <meshPhysicalMaterial
                  color="#38bdf8"
                  roughness={0.08}
                  clearcoat={1}
                  transparent
                  opacity={0.72}
                  emissive="#1e1b4b"
                  emissiveIntensity={0.6}
                />
              ) : (
                <meshStandardMaterial
                  color="#38bdf8"
                  roughness={0.14}
                  metalness={0.25}
                  transparent
                  opacity={0.72}
                  emissive="#1e1b4b"
                  emissiveIntensity={0.6}
                />
              )}
            </mesh>
            <mesh position={[0.15, 5.56, -0.25]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[4.5, 1.7, 4]} />
              <meshStandardMaterial map={roofTex} color="#7c4a38" roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* Distinct Lavender-Indigo Musical Room Walls */}
        {/* East Wall */}
        <mesh position={[3.0, 2.25, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 6.5]} />
          <meshStandardMaterial map={musicalWallTex} roughness={0.72} />
        </mesh>
        {/* South Wall */}
        <mesh position={[0, 2.25, 3.0]} castShadow receiveShadow>
          <boxGeometry args={[6.0, 4.5, 0.25]} />
          <meshStandardMaterial map={musicalWallTex} roughness={0.72} />
        </mesh>
        {/* West Exterior Wall Segment (from Z = 5.0 to 8.0, i.e., local 0 to +3.0) */}
        <mesh position={[-3.0, 2.25, 1.5]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.5, 3.0]} />
          <meshStandardMaterial map={musicalWallTex} roughness={0.72} />
        </mesh>
        {/* Inner North Wall Acoustic Overlay facing Musical Room */}
        <mesh position={[0, 2.25, -3.36]}>
          <boxGeometry args={[5.8, 4.5, 0.02]} />
          <meshStandardMaterial map={musicalWallTex} roughness={0.72} />
        </mesh>
        {/* Kannada Love Dedication Typography painted on the empty North Wall */}
        <mesh position={[0, 2.66, -3.338]}>
          <planeGeometry args={[4.2, 2.0]} />
          <meshBasicMaterial map={kannadaWallTex} transparent toneMapped={false} />
        </mesh>
        {/* South Curtained Window */}
        <CurtainedWindow
          position={[-1.75, 2.0, 2.85]}
          rotation={[0, Math.PI, 0]}
          width={1.4}
          height={1.6}
          curtainColor="#ddd6fe"
        />
        {/* Exterior South Window Frame */}
        <mesh position={[-1.75, 2.0, 3.14]}>
          <boxGeometry args={[1.55, 1.7, 0.04]} />
          <meshStandardMaterial color="#3a1e12" />
        </mesh>

        {/* Musical Instruments arranged along walls & corners with open center floor */}
        <MusicalInstruments />

        {/* Musical Room Memory Frames */}
        <PhotoFrame
          position={[0.8, 2.1, 2.85]}
          rotation={[0, Math.PI, 0]}
          memory={memoriesByFrame['FD_FRAME_1']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
        <PhotoFrame
          position={[2.85, 2.1, -1.0]}
          rotation={[0, -Math.PI / 2, 0]}
          memory={memoriesByFrame['FD_FRAME_2']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="rose"
        />
        <PhotoFrame
          position={[2.85, 2.1, 1.0]}
          rotation={[0, -Math.PI / 2, 0]}
          memory={memoriesByFrame['FD_FRAME_3']}
          onSelectMemory={onSelectMemory}
          memoryTexSize={memoryTexSize}
          anisotropy={anisotropy}
          frameStyle="gold"
        />
      </group>
    </group>
  );
});
