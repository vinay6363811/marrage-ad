import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getXUV300BadgeTexture,
  getXUV300EmblemTexture,
  getXUV300GrilleTexture,
  getXUV300LowerGrilleTexture,
  getXUV300PlateTexture,
  getXUV300TaillightTexture,
  getXUV300TireBumpTexture
} from '../../utils/vehicleTextures';

export const XUV300_COLORS = {
  bodyWhite: '#f8fafc',
  roofBlack: '#0e1117',
  pillarBlack: '#11151d',
  claddingDark: '#1b1f27',
  skidSilver: '#cbd5e1',
  alloyDarkGrey: '#464d59',
  alloyBarrelDark: '#262b34',
  chrome: '#e2e8f0',
  panelSeam: '#94a3b8'
};

/**
 * Create shared sculpted 3D geometries for the Mahindra XUV300 once on module load.
 * Note: 2D Shapes are drawn in (x = Z car-axis, y = Y car-height) and rotated -PI/2 around Y
 * so +shape.x -> +Z (front), +shape.y -> +Y (up), and extrusion thickness lies along X.
 */
function createXUV300Geometries() {
  const bevelSide = {
    depth: 0.145,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3
  };

  // Helper to build centered side panels along car Z/Y
  const toSidePanel = (shape, opts = bevelSide) => {
    const geom = new THREE.ExtrudeGeometry(shape, opts);
    geom.translate(0, 0, -opts.depth / 2);
    geom.rotateY(-Math.PI / 2);
    geom.computeVertexNormals();
    return geom;
  };

  const wellRadius = 0.405;
  const wellBottomY = 0.28;
  const dy = wellBottomY - 0.34;
  const dz = Math.sqrt(wellRadius * wellRadius - dy * dy);
  const arcStart = Math.PI + Math.atan2(-dy, dz); // back bottom lip
  const arcEnd = -Math.atan2(-dy, dz); // front bottom lip

  // 1. Sculpted Front Fender Wing (Z: +0.74 to +1.93, circular wheel cutout at Z=+1.30)
  const frontFenderShape = new THREE.Shape();
  frontFenderShape.moveTo(0.74, wellBottomY);
  frontFenderShape.lineTo(1.3 - dz, wellBottomY);
  frontFenderShape.absarc(1.3, 0.34, wellRadius, arcStart, arcEnd, true);
  frontFenderShape.lineTo(1.85, 0.32);
  frontFenderShape.lineTo(1.93, 0.56);
  frontFenderShape.lineTo(1.92, 0.8);
  frontFenderShape.lineTo(1.83, 0.88);
  frontFenderShape.lineTo(1.32, 0.945);
  frontFenderShape.lineTo(0.74, 0.98);
  frontFenderShape.closePath();

  // 2. Sculpted Rear Quarter & Fixed Rear Door Wing (Z: -1.89 to -0.32, cutout at Z=-1.30)
  const rearQuarterShape = new THREE.Shape();
  rearQuarterShape.moveTo(-1.89, 0.42);
  rearQuarterShape.lineTo(-1.3 - dz, wellBottomY);
  rearQuarterShape.absarc(-1.3, 0.34, wellRadius, arcStart, arcEnd, true);
  rearQuarterShape.lineTo(-0.32, wellBottomY);
  rearQuarterShape.lineTo(-0.32, 0.955);
  rearQuarterShape.lineTo(-0.82, 0.955);
  // Signature upward-kicking cheetah rear beltline haunch
  rearQuarterShape.lineTo(-1.38, 1.035);
  rearQuarterShape.lineTo(-1.78, 1.025);
  rearQuarterShape.lineTo(-1.88, 0.92);
  rearQuarterShape.lineTo(-1.9, 0.62);
  rearQuarterShape.closePath();

  // 3. Static Flush Front Door Panel (used when openCabinShell === false, Z: -0.315 to +0.735)
  const staticDoorShape = new THREE.Shape();
  staticDoorShape.moveTo(-0.315, wellBottomY);
  staticDoorShape.lineTo(0.735, wellBottomY);
  staticDoorShape.lineTo(0.735, 0.975);
  staticDoorShape.lineTo(-0.315, 0.955);
  staticDoorShape.closePath();

  // 4. Sculpted Central Hood & Nose Crown (recessed cleanly at Z <= 1.945 behind front grille/bumper trim)
  const hoodDepth = 1.46;
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0.74, 0.34);
  hoodShape.lineTo(1.88, 0.34);
  hoodShape.lineTo(1.91, 0.48);
  hoodShape.lineTo(1.91, 0.72);
  hoodShape.lineTo(1.915, 0.835);
  hoodShape.lineTo(1.8, 0.895);
  hoodShape.lineTo(1.25, 0.955);
  hoodShape.lineTo(0.74, 0.99);
  hoodShape.closePath();
  const hoodGeom = toSidePanel(hoodShape, {
    depth: hoodDepth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 3
  });

  // 5. Sculpted Rear Cargo & Contoured Tailgate Core (recessed at Z >= -1.895 behind rear badges/lamps)
  const rearCoreShape = new THREE.Shape();
  rearCoreShape.moveTo(-1.87, 0.34);
  rearCoreShape.lineTo(-0.84, 0.34);
  rearCoreShape.lineTo(-0.84, 0.96);
  rearCoreShape.lineTo(-1.66, 0.965);
  rearCoreShape.lineTo(-1.84, 0.895);
  rearCoreShape.lineTo(-1.875, 0.65);
  rearCoreShape.lineTo(-1.875, 0.48);
  rearCoreShape.closePath();
  const rearCoreGeom = toSidePanel(rearCoreShape, {
    depth: hoodDepth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 3
  });

  // 6. Contoured Passenger Tire Carcass with Rounded Shoulder Profile (Lathe around +Y -> rotated +90 Z -> axle X)
  // Points wound from -w -> +w along outer tread so vertex normals face strictly outward (+R)
  const tirePoints = [
    new THREE.Vector2(0.225, -0.088),
    new THREE.Vector2(0.278, -0.105),
    new THREE.Vector2(0.324, -0.102),
    new THREE.Vector2(0.338, -0.086),
    new THREE.Vector2(0.34, -0.044),
    new THREE.Vector2(0.34, 0.044),
    new THREE.Vector2(0.338, 0.086),
    new THREE.Vector2(0.324, 0.102),
    new THREE.Vector2(0.278, 0.105),
    new THREE.Vector2(0.225, 0.088),
    new THREE.Vector2(0.218, 0.075),
    new THREE.Vector2(0.218, -0.075),
    new THREE.Vector2(0.225, -0.088)
  ];
  const tireGeom = new THREE.LatheGeometry(tirePoints, 32);
  tireGeom.rotateZ(Math.PI / 2);
  tireGeom.computeVertexNormals();

  // 7. Curved Metallic-Silver Roof Rail Bar (Z: -1.32 to +0.34, slight aerodynamic camber)
  const railShape = new THREE.Shape();
  railShape.moveTo(-1.32, 0);
  railShape.lineTo(-1.26, 0.042);
  railShape.quadraticCurveTo(-0.48, 0.074, 0.28, 0.038);
  railShape.lineTo(0.35, 0);
  railShape.lineTo(0.24, 0.018);
  railShape.quadraticCurveTo(-0.48, 0.046, -1.21, 0.018);
  railShape.closePath();
  const roofRailGeom = toSidePanel(railShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2
  });

  return {
    frontFenderGeom: toSidePanel(frontFenderShape),
    rearQuarterGeom: toSidePanel(rearQuarterShape),
    staticDoorGeom: toSidePanel(staticDoorShape),
    hoodGeom,
    rearCoreGeom,
    tireGeom,
    roofRailGeom
  };
}

let cachedXUV300Geoms = null;
function getXUV300Geoms() {
  if (!cachedXUV300Geoms) cachedXUV300Geoms = createXUV300Geometries();
  return cachedXUV300Geoms;
}

/**
 * 17-inch 5-Twin-Spoke Dark Metallic Grey Y-Alloy Wheel with Rounded Treaded Tyre,
 * Ventilated Brake Rotor & Caliper (PDF Page 8).
 * Backward compatible: supports optional `side` (-1 left / +1 right) and `position`.
 */
export function AlloyWheel({ position = [0, 0, 0], side = 0 }) {
  const geoms = useMemo(() => getXUV300Geoms(), []);
  const tireBump = useMemo(() => getXUV300TireBumpTexture(), []);
  const emblemTex = useMemo(() => getXUV300EmblemTexture(), []);

  // Build outward-facing 5-twin-spoke dish on -X when side <= 0, flipped via Y=PI when side > 0
  const dishRotation = side > 0 ? Math.PI : 0;
  const bothSides = side === 0;

  const renderSpokeDish = (faceRotationY) => (
    <group rotation={[0, faceRotationY, 0]}>
      {/* Outer Dark Gunmetal Rim Flange Ring */}
      <mesh position={[-0.088, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.23, 0.012, 8, 28]} />
        <meshStandardMaterial color={XUV300_COLORS.alloyDarkGrey} metalness={0.82} roughness={0.22} />
      </mesh>

      {/* 5 Pairs of V/Y-Split Sculpted Dark Metallic Grey Spokes (Page 8) */}
      {[0, 1, 2, 3, 4].map((si) => {
        const baseAng = (si * Math.PI * 2) / 5;
        return (
          <group key={`yspoke_${si}`} rotation={[baseAng, 0, 0]}>
            {[-1, 1].map((branch) => (
              <group key={`branch_${branch}`} rotation={[branch * 0.25, 0, 0]}>
                <mesh position={[-0.072, 0.142, branch * 0.022]} rotation={[branch * -0.15, 0, -0.1]}>
                  <boxGeometry args={[0.026, 0.158, 0.028]} />
                  <meshStandardMaterial
                    color={XUV300_COLORS.alloyDarkGrey}
                    metalness={0.82}
                    roughness={0.24}
                  />
                </mesh>
                {/* Machined Metallic Grey Bevel Highlight along outer spoke face */}
                <mesh position={[-0.086, 0.146, branch * 0.024]} rotation={[branch * -0.15, 0, -0.1]}>
                  <boxGeometry args={[0.008, 0.15, 0.016]} />
                  <meshStandardMaterial color="#687283" metalness={0.88} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* 5 Chrome Wheel Lug Nuts */}
      {[0, 1, 2, 3, 4].map((li) => {
        const ang = (li * Math.PI * 2) / 5 + 0.314;
        return (
          <mesh
            key={`lug_${li}`}
            position={[-0.068, Math.cos(ang) * 0.044, Math.sin(ang) * 0.044]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.008, 0.008, 0.016, 6]} />
            <meshStandardMaterial color={XUV300_COLORS.chrome} metalness={0.92} roughness={0.18} />
          </mesh>
        );
      })}

      {/* Center Cap with Mahindra Oval Emblem */}
      <mesh
        position={[-0.076, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <circleGeometry args={[0.028, 16]} />
        <meshStandardMaterial map={emblemTex} metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );

  return (
    <group position={position}>
      {/* Contoured Black Rubber Tyre with Highway SUV Tread Bump */}
      <mesh geometry={geoms.tireGeom} castShadow receiveShadow>
        <meshStandardMaterial
          color="#16181d"
          bumpMap={tireBump}
          bumpScale={0.01}
          roughness={0.86}
          metalness={0.06}
        />
      </mesh>

      {/* Deep Dark Gunmetal Alloy Rim Inner Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.222, 0.222, 0.17, 24, 1, true]} />
        <meshStandardMaterial
          color={XUV300_COLORS.alloyBarrelDark}
          metalness={0.78}
          roughness={0.32}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Recessed Center Hub Boss */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.068, 0.068, 0.135, 16]} />
        <meshStandardMaterial color="#333944" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Ventilated Metallic Brake Disc Rotor & Caliper Visible Behind Open Y-Spokes */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.165, 0.165, 0.014, 24]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.105, -0.095]}>
        <boxGeometry args={[0.048, 0.095, 0.056]} />
        <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.36} />
      </mesh>

      {/* Outward 5-Twin-Spoke Alloy Face (or symmetric if caller omits side prop) */}
      {bothSides ? (
        <>
          {renderSpokeDish(0)}
          {renderSpokeDish(Math.PI)}
        </>
      ) : (
        renderSpokeDish(dishRotation)
      )}
    </group>
  );
}

/**
 * Shared Glossy Pearl White Paint Material matching the Dual-Tone White & Black Mahindra XUV300.
 */
function CarBodyMaterial() {
  return (
    <meshPhysicalMaterial
      color={XUV300_COLORS.bodyWhite}
      metalness={0.22}
      roughness={0.18}
      clearcoat={0.88}
      clearcoatRoughness={0.1}
      reflectivity={0.88}
    />
  );
}

/**
 * Detailed Front Fascia: Upper Honeycomb Grille + Chrome Mahindra Emblem,
 * Swept-Back Projector Headlamps, Cheetah-Fang LED DRLs, Triangular Fog Lamps,
 * Lower 3-Silver-Bar Air Dam, "HUM3D" Plate & Brushed Silver Skid Plate (Pages 1, 6, 10).
 */
function XUV300FrontFascia({ grilleTex, lowerGrilleTex, plateTex }) {
  return (
    <group>
      {/* Black Upper Grille Mesh + Chrome Ticks + Central Mahindra Oval Emblem */}
      <mesh position={[0, 0.77, 1.976]}>
        <planeGeometry args={[0.96, 0.15]} />
        <meshStandardMaterial map={grilleTex} metalness={0.35} roughness={0.32} />
      </mesh>
      {/* Top & Bottom Black Matte Grille Surround Trim */}
      <mesh position={[0, 0.852, 1.972]}>
        <boxGeometry args={[1.02, 0.018, 0.04]} />
        <meshStandardMaterial color="#11151d" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.692, 1.976]}>
        <boxGeometry args={[1.0, 0.018, 0.04]} />
        <meshStandardMaterial color="#11151d" roughness={0.45} />
      </mesh>

      {/* Lower Trapezoidal Matte Black Bumper Air-Dam Frame */}
      <mesh position={[0, 0.455, 1.965]}>
        <boxGeometry args={[1.24, 0.27, 0.055]} />
        <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.82} />
      </mesh>
      {/* Textured Lower Grille with 3 Metallic-Silver Horizontal Louver Bars */}
      <mesh position={[0, 0.455, 1.996]}>
        <planeGeometry args={[1.12, 0.23]} />
        <meshStandardMaterial map={lowerGrilleTex} metalness={0.3} roughness={0.5} />
      </mesh>
      {/* Angled Left & Right Matte Black Bumper Cheek Gussets */}
      {[-0.64, 0.64].map((gx, idx) => (
        <mesh key={`fgusset_${idx}`} position={[gx, 0.45, 1.94]} rotation={[0, gx > 0 ? 0.24 : -0.24, 0]}>
          <boxGeometry args={[0.14, 0.26, 0.08]} />
          <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.84} />
        </mesh>
      ))}

      {/* Front Showroom Plate ("HUM3D") */}
      <mesh position={[0, 0.48, 2.003]}>
        <boxGeometry args={[0.45, 0.105, 0.016]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 2.012]}>
        <planeGeometry args={[0.43, 0.095]} />
        <meshStandardMaterial map={plateTex} roughness={0.35} />
      </mesh>

      {/* Brushed Metallic Silver Front Skid Plate / Chin Bash Guard */}
      <mesh position={[0, 0.295, 1.968]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[1.02, 0.085, 0.095]} />
        <meshStandardMaterial color={XUV300_COLORS.skidSilver} metalness={0.76} roughness={0.28} />
      </mesh>
      {/* Subtle Dark Aero Under-Bumper Deflector Spats Ahead of Front Wheels */}
      {[-0.78, 0.78].map((sx, idx) => (
        <mesh key={`spat_${idx}`} position={[sx, 0.245, 1.66]}>
          <boxGeometry args={[0.14, 0.065, 0.12]} />
          <meshStandardMaterial color="#14161b" roughness={0.88} />
        </mesh>
      ))}

      {/* Twin Swept-Back Projector Headlamps + Cheetah-Fang LED DRLs + Triangular Fog Lamps */}
      {[-1, 1].map((side) => (
        <group key={`headlight_asm_${side}`}>
          {/* Smoked Dark Interior Reflector Housing */}
          <mesh position={[side * 0.645, 0.79, 1.925]} rotation={[0, side * -0.22, side * 0.05]}>
            <boxGeometry args={[0.35, 0.145, 0.09]} />
            <meshStandardMaterial color="#15181e" metalness={0.45} roughness={0.35} />
          </mesh>
          {/* Main Bi-Function Chrome-Ring Projector Lens */}
          <mesh
            position={[side * 0.67, 0.79, 1.962]}
            rotation={[Math.PI / 2, 0, side * -0.22]}
          >
            <cylinderGeometry args={[0.044, 0.044, 0.032, 16]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#fef9c3"
              emissiveIntensity={0.75}
              metalness={0.6}
              roughness={0.18}
            />
          </mesh>
          {/* Inner Multi-Reflector High-Beam Cone */}
          <mesh position={[side * 0.56, 0.785, 1.972]} rotation={[Math.PI / 2, 0, side * -0.15]}>
            <cylinderGeometry args={[0.03, 0.034, 0.025, 14]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
          {/* Outer Corner Swept-Back Clear Acrylic Cover */}
          <mesh position={[side * 0.648, 0.792, 1.968]} rotation={[0, side * -0.22, side * 0.05]}>
            <boxGeometry args={[0.355, 0.142, 0.018]} />
            <meshPhysicalMaterial
              color="#e2e8f0"
              transparent
              opacity={0.3}
              roughness={0.05}
              clearcoat={1}
              reflectivity={0.9}
            />
          </mesh>

          {/* Iconic Vertical "Cheetah Fang" LED DRL Flowing Down Bumper Cheek */}
          <mesh
            position={[side * 0.798, 0.635, 1.886]}
            rotation={[0, side * -0.34, side * 0.03]}
          >
            <boxGeometry args={[0.044, 0.37, 0.026]} />
            <meshStandardMaterial color="#181c24" roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[side * 0.802, 0.635, 1.898]} rotation={[0, side * -0.34, side * 0.03]}>
            <boxGeometry args={[0.026, 0.34, 0.022]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.35} />
          </mesh>
          {/* Upper Headlamp Brow LED DRL Connection */}
          <mesh position={[side * 0.77, 0.845, 1.88]} rotation={[0, side * -0.35, side * 0.08]}>
            <boxGeometry args={[0.14, 0.018, 0.022]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.2} />
          </mesh>

          {/* Matte Black Triangular Fog-Lamp Bezel & Multi-Reflector Fog Light */}
          <mesh position={[side * 0.7, 0.455, 1.928]} rotation={[0, side * -0.25, 0]}>
            <boxGeometry args={[0.17, 0.11, 0.05]} />
            <meshStandardMaterial color="#12161c" roughness={0.7} />
          </mesh>
          <mesh position={[side * 0.695, 0.455, 1.954]} rotation={[0, side * -0.25, 0]}>
            <boxGeometry args={[0.095, 0.055, 0.016]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#fef3c7" emissiveIntensity={0.45} metalness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Detailed Rear Fascia: Glossy Red Spoiler + CHMSL, Chrome Mahindra Emblem,
 * Split C-Shaped LED Tail Lamps, W8 & XUV300 Badges, "HUM3D" Plate,
 * Matte Charcoal Bumper, Corner Red Reflectors, Silver Skid Diffuser & Exhaust (Pages 2, 4, 7, 12).
 */
function XUV300RearFascia({
  tailLeftTex,
  tailRightTex,
  plateTex,
  emblemTex,
  w8Tex,
  xuvTex,
  transparentCabin = false
}) {
  return (
    <group>
      {/* Glossy Metallic Red Roof Spoiler & Center High-Mount LED Brake Light Bar */}
      <mesh position={[0, 1.548, -1.555]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.38, 0.068, 0.25]} />
        <CarBodyMaterial />
      </mesh>
      <mesh position={[0, 1.545, -1.682]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[0.42, 0.022, 0.016]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.25} />
      </mesh>
      {/* Matte Black Vertical Rear Window Aero Side Flicks (Page 2 & 7) */}
      {[-0.695, 0.695].map((fx, idx) => (
        <mesh key={`aflick_${idx}`} position={[fx, 1.28, -1.54]} rotation={[0.415, 0, 0]}>
          <boxGeometry args={[0.042, 0.56, 0.055]} />
          <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.35} />
        </mesh>
      ))}

      {/* Tailgate Horizontal Black Trim Strip Below Rear Glass & Rear Wiper (static model; hero renders on backlight) */}
      {!transparentCabin && (
        <>
          <mesh position={[0, 0.96, -1.695]}>
            <boxGeometry args={[1.52, 0.036, 0.045]} />
            <meshStandardMaterial color="#12151c" roughness={0.55} />
          </mesh>
          <mesh position={[0.04, 1.035, -1.67]} rotation={[0.425, 0, 0.09]}>
            <boxGeometry args={[0.34, 0.018, 0.02]} />
            <meshStandardMaterial color="#090b10" roughness={0.6} />
          </mesh>
        </>
      )}

      {/* Center Tailgate Chrome Mahindra Oval Emblem */}
      <mesh position={[0, 1.015, -1.872]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.125, 0.082]} />
        <meshStandardMaterial map={emblemTex} transparent metalness={0.75} roughness={0.2} />
      </mesh>

      {/* Sculpted Tailgate License Plate Recess + Rear "HUM3D" Plate */}
      <mesh position={[0, 0.84, -1.91]}>
        <boxGeometry args={[0.48, 0.115, 0.018]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.84, -1.922]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.44, 0.098]} />
        <meshStandardMaterial map={plateTex} roughness={0.35} />
      </mesh>

      {/* Left "W8" & Right "XUV 300" Chrome Tailgate Badges (Page 2 & 7) */}
      <mesh position={[-0.63, 0.72, -1.915]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.13, 0.036]} />
        <meshStandardMaterial map={w8Tex} transparent metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0.56, 0.71, -1.918]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.21, 0.05]} />
        <meshStandardMaterial map={xuvTex} transparent metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Wrap-Around Split C-Shaped LED Tail Lamps */}
      {[-1, 1].map((side) => (
        <group key={`taillamp_${side}`}>
          {/* Rear Face Tail-Lamp Cluster with C-Shaped Light Guide & Reverse Wedge */}
          <mesh
            position={[side * 0.65, 0.91, -1.908]}
            rotation={[0, Math.PI + side * 0.14, side * -0.04]}
          >
            <planeGeometry args={[0.37, 0.165]} />
            <meshStandardMaterial
              map={side < 0 ? tailLeftTex : tailRightTex}
              emissive="#991b1b"
              emissiveIntensity={0.48}
              roughness={0.18}
              metalness={0.25}
            />
          </mesh>
          {/* Side Quarter Wrap-Around Ruby LED Wing */}
          <mesh position={[side * 0.88, 0.92, -1.805]} rotation={[0, side * 0.15, 0]}>
            <boxGeometry args={[0.045, 0.145, 0.2]} />
            <meshStandardMaterial color="#880e16" emissive="#dc2626" emissiveIntensity={0.35} roughness={0.16} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Matte Charcoal Rear Bumper Lower Cladding */}
      <mesh position={[0, 0.435, -1.925]}>
        <boxGeometry args={[1.64, 0.34, 0.07]} />
        <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.85} />
      </mesh>
      {/* Left & Right Rear Bumper Corner Wrap Blocks */}
      {[-0.78, 0.78].map((rx, idx) => (
        <mesh key={`rbumper_c_${idx}`} position={[rx, 0.435, -1.84]} rotation={[0, rx > 0 ? -0.35 : 0.35, 0]}>
          <boxGeometry args={[0.24, 0.33, 0.16]} />
          <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.85} />
        </mesh>
      ))}

      {/* Horizontal Rear Bumper Red Fog / Reflector Strips (Page 2 & 7) */}
      {[-0.66, 0.66].map((rx, idx) => (
        <mesh key={`rref_${idx}`} position={[rx, 0.51, -1.962]} rotation={[0, rx > 0 ? -0.18 : 0.18, 0]}>
          <boxGeometry args={[0.22, 0.044, 0.014]} />
          <meshStandardMaterial color="#b91c1c" emissive="#7f1d1d" emissiveIntensity={0.4} roughness={0.25} />
        </mesh>
      ))}

      {/* Broad Trapezoidal Brushed Silver Rear Skid Diffuser with Vertical Channel Strakes */}
      <mesh position={[0, 0.315, -1.958]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[1.04, 0.155, 0.05]} />
        <meshStandardMaterial color={XUV300_COLORS.skidSilver} metalness={0.74} roughness={0.3} />
      </mesh>
      {[-0.32, -0.11, 0.11, 0.32].map((dx, di) => (
        <mesh key={`diff_rib_${di}`} position={[dx, 0.315, -1.98]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[0.022, 0.14, 0.018]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}

      {/* Angled Dark Steel Rear Exhaust Tip (Right/Passenger Underside per Page 2 & 7) */}
      <mesh position={[0.42, 0.22, -1.915]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.11, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.38} />
      </mesh>
    </group>
  );
}

/**
 * Full Side Cladding, Circular Wheel Arch Flares, Door Handles, Mirrors & Greenhouse.
 */
function XUV300ExteriorAndGreenhouse({
  geoms,
  openCabinShell,
  transparentCabin
}) {
  return (
    <group>
      {/* Left (-1) & Right (+1) Sculpted Body Sides */}
      {[-1, 1].map((side) => (
        <group key={`body_side_${side}`}>
          {/* Front Fender Wing with Circular Wheel Arch Cutout */}
          <mesh geometry={geoms.frontFenderGeom} position={[side * 0.785, 0, 0]} castShadow receiveShadow>
            <CarBodyMaterial />
          </mesh>

          {/* Rear Quarter Panel & Fixed Rear Door with Upward Beltline Haunch */}
          <mesh geometry={geoms.rearQuarterGeom} position={[side * 0.785, 0, 0]} castShadow receiveShadow>
            <CarBodyMaterial />
          </mesh>

          {/* Sculpted Rear Quarter Haunch Crease Rib above Rear Arch (Page 5 & 12) */}
          <mesh position={[side * 0.888, 0.79, -1.24]} rotation={[0.22, 0, 0]}>
            <boxGeometry args={[0.022, 0.035, 0.74]} />
            <CarBodyMaterial />
          </mesh>

          {/* Driver-Side Circular Fuel Filler Flap (Page 4 & 5) */}
          {side < 0 && (
            <mesh position={[-0.892, 0.88, -1.28]} rotation={[0, -Math.PI / 2, 0]}>
              <ringGeometry args={[0.058, 0.064, 24]} />
              <meshStandardMaterial color={XUV300_COLORS.panelSeam} roughness={0.55} />
            </mesh>
          )}

          {/* Static Flush Front Door when openCabinShell === false */}
          {!openCabinShell && (
            <group>
              <mesh geometry={geoms.staticDoorGeom} position={[side * 0.785, 0, 0]} castShadow receiveShadow>
                <CarBodyMaterial />
              </mesh>
              {/* Crisp Vertical Front/Rear Door Shut-Lines */}
              {[-0.315, 0.735].map((dz, si) => (
                <mesh key={`shut_${si}`} position={[side * 0.89, 0.64, dz]}>
                  <boxGeometry args={[0.01, 0.58, 0.012]} />
                  <meshStandardMaterial color={XUV300_COLORS.panelSeam} roughness={0.55} />
                </mesh>
              ))}
            </group>
          )}

          {/* Continuous Matte Charcoal Lower Door Rocker Cladding (Page 5 & 8) */}
          <mesh position={[side * 0.862, 0.305, 0]}>
            <boxGeometry args={[0.072, 0.145, 1.78]} />
            <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.85} />
          </mesh>

          {/* Rear Door Vertical Shut-Line & Beltline Weatherstrip */}
          <mesh position={[side * 0.89, 0.64, -0.86]}>
            <boxGeometry args={[0.01, 0.56, 0.012]} />
            <meshStandardMaterial color={XUV300_COLORS.panelSeam} roughness={0.55} />
          </mesh>
          <mesh position={[side * 0.875, 0.958, -0.58]}>
            <boxGeometry args={[0.032, 0.026, 0.54]} />
            <meshStandardMaterial color="#11151d" roughness={0.35} />
          </mesh>

          {/* Circular Wheel Arch Cladding Flares & Sealed Dark Wheel-Well Tubs */}
          {[-1.3, 1.3].map((az, ai) => (
            <group key={`wheel_well_${side}_${ai}`} position={[0, 0.34, az]}>
              {/* Smooth Semicircular Matte Charcoal Fender Flare Arch */}
              <mesh
                position={[side * 0.868, 0, 0]}
                rotation={[0, Math.PI / 2, -0.15]}
                scale={[1, 1, 0.65]}
              >
                <torusGeometry args={[0.415, 0.038, 8, 28, Math.PI + 0.3]} />
                <meshStandardMaterial color={XUV300_COLORS.claddingDark} roughness={0.84} />
              </mesh>
              {/* Dark Inner Wheel-Well Liner Sealing Body Gap Behind Tire */}
              <mesh position={[side * 0.695, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.395, 0.395, 0.24, 18, 1, false, 0, Math.PI]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.95} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[side * 0.605, 0.07, 0]}>
                <boxGeometry args={[0.06, 0.52, 0.76]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.95} />
              </mesh>
            </group>
          ))}

          {/* Body-Colored Aerodynamic Pull Handles (Front only if !openCabinShell; Rear always) */}
          {(openCabinShell ? [-0.76] : [-0.18, -0.76]).map((hz, hi) => (
            <group key={`dhandle_${hi}`} position={[side * 0.892, hz < -0.5 ? 0.905 : 0.88, hz]}>
              <mesh position={[side * 0.008, 0, 0]} castShadow>
                <boxGeometry args={[0.024, 0.03, 0.145]} />
                <CarBodyMaterial />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.012, 0.056, 0.165]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
              </mesh>
            </group>
          ))}

          {/* Static Wing Mirrors (Two-Tone Red Upper Cap, LED Strip, Black Stalk; Hero HingedFrontDoor handles its own) */}
          {!openCabinShell && (
            <group position={[side * 0.905, 1.01, 0.69]}>
              {/* Matte Black Stalk & Lower Housing */}
              <mesh position={[side * 0.065, -0.015, 0]} rotation={[0, side * -0.15, 0]}>
                <boxGeometry args={[0.14, 0.055, 0.11]} />
                <meshStandardMaterial color="#11151d" roughness={0.45} />
              </mesh>
              {/* Glossy Metallic Red Upper Mirror Cap */}
              <mesh position={[side * 0.095, 0.025, 0]} rotation={[0, side * -0.15, 0]} castShadow>
                <boxGeometry args={[0.145, 0.055, 0.115]} />
                <CarBodyMaterial />
              </mesh>
              {/* Clear Side LED Turn Repeater Strip (Page 1 & 6) */}
              <mesh position={[side * 0.115, 0.004, 0.058]} rotation={[0, side * -0.15, 0]}>
                <boxGeometry args={[0.11, 0.014, 0.01]} />
                <meshStandardMaterial color="#f8fafc" emissive="#fef3c7" emissiveIntensity={0.45} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Sculpted Hood Center Core + Twin Power-Dome Hood Creases + Cowl Scuttle Trim */}
      <mesh geometry={geoms.hoodGeom} castShadow receiveShadow>
        <CarBodyMaterial />
      </mesh>
      {[-0.54, 0.54].map((hx, idx) => (
        <mesh key={`hood_rib_${idx}`} position={[hx, 0.945, 1.32]} rotation={[0.095, idx === 0 ? -0.08 : 0.08, 0]}>
          <boxGeometry args={[0.075, 0.032, 0.98]} />
          <CarBodyMaterial />
        </mesh>
      ))}
      <mesh position={[0, 0.985, 0.89]}>
        <boxGeometry args={[1.54, 0.042, 0.14]} />
        <meshStandardMaterial color="#14171f" roughness={0.78} />
      </mesh>

      {/* Solid Rear Cargo Core */}
      <mesh geometry={geoms.rearCoreGeom} castShadow receiveShadow>
        <CarBodyMaterial />
      </mesh>

      {/* Static Closed Cabin Greenhouse + Tinted Glass + RHD Interior Silhouette (!transparentCabin only) */}
      {!transparentCabin && (
        <group>
          {/* Interior Silhouette Visible Through Tinted Windows & Sunroof (Pages 1, 9, 10) */}
          <mesh position={[0, 0.92, 0.56]}>
            <boxGeometry args={[1.4, 0.14, 0.32]} />
            <meshStandardMaterial color="#161920" roughness={0.8} />
          </mesh>
          <mesh position={[-0.36, 1.03, 0.34]} rotation={[-0.4, 0, 0]}>
            <torusGeometry args={[0.135, 0.018, 8, 20]} />
            <meshStandardMaterial color="#181c24" roughness={0.5} />
          </mesh>
          {[-0.36, 0.36].map((sx, idx) => (
            <group key={`int_seat_${idx}`} position={[sx, 0.84, -0.14]}>
              <mesh rotation={[-0.14, 0, 0]}>
                <boxGeometry args={[0.38, 0.5, 0.1]} />
                <meshStandardMaterial color="#181c24" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.31, -0.04]}>
                <boxGeometry args={[0.2, 0.15, 0.08]} />
                <meshStandardMaterial color="#14171e" roughness={0.75} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.43, 0.52]}>
            <boxGeometry args={[0.18, 0.045, 0.03]} />
            <meshStandardMaterial color="#11151d" roughness={0.4} />
          </mesh>

          {/* Sloped Front Tinted Windshield Glass + Twin Wipers + A-Pillars */}
          <mesh position={[0, 1.255, 0.75]} rotation={[-0.588, 0, 0]}>
            <boxGeometry args={[1.42, 0.69, 0.022]} />
            <meshPhysicalMaterial
              color="#141a24"
              metalness={0.28}
              roughness={0.06}
              clearcoat={1}
              transparent
              opacity={0.7}
            />
          </mesh>
          {[-0.3, 0.25].map((wx, wi) => (
            <mesh key={`static_wiper_${wi}`} position={[wx, 1.0, 0.92]} rotation={[-0.588, 0, -0.18]}>
              <boxGeometry args={[0.45, 0.016, 0.02]} />
              <meshStandardMaterial color="#0b0d12" roughness={0.65} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <group key={`static_pillars_${side}`}>
              {/* Front Sloped Black A-Pillar */}
              <mesh position={[side * 0.748, 1.255, 0.75]} rotation={[-0.588, 0, side * 0.055]} castShadow>
                <boxGeometry args={[0.062, 0.7, 0.062]} />
                <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.28} metalness={0.25} />
              </mesh>
              {/* Tumblehome Side Greenhouse Frame (B/C/D Pillars + Tinted Windows) */}
              <group position={[side * 0.83, 0.94, 0]} rotation={[0, 0, side * 0.165]}>
                {/* B-Pillar Post */}
                <mesh position={[0, 0.295, -0.32]} castShadow>
                  <boxGeometry args={[0.046, 0.59, 0.095]} />
                  <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.3} />
                </mesh>
                {/* C-Pillar Post */}
                <mesh position={[0, 0.295, -1.08]} castShadow>
                  <boxGeometry args={[0.046, 0.59, 0.135]} />
                  <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.3} />
                </mesh>
                {/* Iconic Wide Floating Blackout D-Pillar Panel (Page 2, 5, 7) */}
                <mesh position={[0, 0.305, -1.52]} rotation={[0.372, 0, 0]} castShadow>
                  <boxGeometry args={[0.052, 0.64, 0.22]} />
                  <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.24} />
                </mesh>
                {/* Upper Roof-Rail Window Surround & Beltline Trim */}
                <mesh position={[0, 0.575, -0.52]}>
                  <boxGeometry args={[0.042, 0.048, 1.98]} />
                  <meshStandardMaterial color={XUV300_COLORS.pillarBlack} roughness={0.28} />
                </mesh>
                {/* Front & Rear Side Dark-Tinted Automotive Glass */}
                <mesh position={[0, 0.305, -0.46]}>
                  <boxGeometry args={[0.018, 0.52, 1.88]} />
                  <meshPhysicalMaterial
                    color="#121822"
                    metalness={0.3}
                    roughness={0.07}
                    clearcoat={1}
                    transparent
                    opacity={0.72}
                  />
                </mesh>
              </group>
            </group>
          ))}

          {/* Rear Tinted Backlight Glass */}
          <mesh position={[0, 1.248, -1.53]} rotation={[0.425, 0, 0]}>
            <boxGeometry args={[1.36, 0.635, 0.022]} />
            <meshPhysicalMaterial
              color="#121822"
              metalness={0.3}
              roughness={0.07}
              clearcoat={1}
              transparent
              opacity={0.72}
            />
          </mesh>
        </group>
      )}

      {/* Glossy Black Floating Roof + Panoramic Sunroof Glass Inset + Arched Silver Roof Rails + Antenna */}
      <mesh position={[0, 1.56, -0.44]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.068, 2.06]} />
        <meshPhysicalMaterial
          color={XUV300_COLORS.roofBlack}
          metalness={0.32}
          roughness={0.18}
          clearcoat={0.78}
          clearcoatRoughness={0.12}
        />
      </mesh>
      {/* Roof Sunroof Bezel + Dark Tinted Sunroof Glass Pane (Page 9) */}
      <mesh position={[0, 1.594, -0.14]}>
        <boxGeometry args={[1.04, 0.016, 0.72]} />
        <meshStandardMaterial color="#0b0e14" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.6, -0.14]}>
        <boxGeometry args={[0.98, 0.014, 0.66]} />
        <meshPhysicalMaterial
          color="#090d16"
          metalness={0.45}
          roughness={0.05}
          clearcoat={1}
          transparent
          opacity={0.78}
        />
      </mesh>
      {/* Twin Contoured Metallic Silver Roof Rails with Matte Black End Stanchions (Page 9) */}
      {[-0.64, 0.64].map((rx, idx) => (
        <group key={`rrail_${idx}`} position={[rx, 1.59, 0]}>
          <mesh geometry={geoms.roofRailGeom} castShadow>
            <meshStandardMaterial color={XUV300_COLORS.skidSilver} metalness={0.82} roughness={0.24} />
          </mesh>
          {[-1.29, 0.32].map((mz, mi) => (
            <mesh key={`mount_${mi}`} position={[0, 0.015, mz]}>
              <boxGeometry args={[0.044, 0.032, 0.095]} />
              <meshStandardMaterial color="#181b22" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Rear Angled Whip Antenna & Base Boss (Pages 2, 4, 5, 7, 9, 10) */}
      <mesh position={[0, 1.598, -1.3]}>
        <boxGeometry args={[0.038, 0.025, 0.055]} />
        <meshStandardMaterial color="#11151d" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.69, -1.36]} rotation={[-0.45, 0, 0]}>
        <cylinderGeometry args={[0.004, 0.009, 0.21, 8]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * High-Detail Glossy Metallic Red Mahindra XUV300 Sub-4m Compact SUV
 * Matching the 12-Page Hum3D Reference (MAHINDRA #025).
 * Preserves exact wheelbase (2.60m), wheel track (0.84m), tire radius (0.34m),
 * and openCabinShell / transparentCabin / hideWheels compatibility with ArrivingCoupleCar.
 */
export function MahindraXUV300({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  transparentCabin = false,
  hideWheels = false,
  openCabinShell = false
}) {
  const halfWb = 1.3;
  const trackX = 0.84;
  const geoms = useMemo(() => getXUV300Geoms(), []);
  const grilleTex = useMemo(() => getXUV300GrilleTexture(), []);
  const lowerGrilleTex = useMemo(() => getXUV300LowerGrilleTexture(), []);
  const plateTex = useMemo(() => getXUV300PlateTexture('HUM3D'), []);
  const tailLeftTex = useMemo(() => getXUV300TaillightTexture(-1), []);
  const tailRightTex = useMemo(() => getXUV300TaillightTexture(1), []);
  const emblemTex = useMemo(() => getXUV300EmblemTexture(), []);
  const w8Tex = useMemo(() => getXUV300BadgeTexture('W8'), []);
  const xuvTex = useMemo(() => getXUV300BadgeTexture('XUV300'), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Underbody Chassis & Ground-Clearance Sill Plinth */}
      <mesh position={[0, 0.245, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.64, 0.11, 3.82]} />
        <meshStandardMaterial color="#14161b" roughness={0.88} />
      </mesh>

      {/* Center Floor Pan & Door Entry Sills (always present cleanly below cabin doorway) */}
      <mesh position={[0, 0.305, -0.06]} receiveShadow>
        <boxGeometry args={[1.66, 0.08, 1.66]} />
        <meshStandardMaterial color="#1c212b" roughness={0.85} />
      </mesh>
      {openCabinShell &&
        [-0.76, 0.76].map((sx, idx) => (
          <mesh key={`sill_${idx}`} position={[sx, 0.315, 0.21]} receiveShadow>
            <boxGeometry args={[0.12, 0.075, 1.08]} />
            <CarBodyMaterial />
          </mesh>
        ))}

      {/* Sculpted Exterior Panels, Cladding & Greenhouse */}
      <XUV300ExteriorAndGreenhouse
        geoms={geoms}
        openCabinShell={openCabinShell}
        transparentCabin={transparentCabin}
      />

      {/* Front Fascia, Grille, Projectors, Cheetah-Fang DRLs & Skid Plate */}
      <XUV300FrontFascia
        grilleTex={grilleTex}
        lowerGrilleTex={lowerGrilleTex}
        plateTex={plateTex}
      />

      {/* Rear Fascia, Spoiler, C-Tail Lamps, Badges & Diffuser */}
      <XUV300RearFascia
        tailLeftTex={tailLeftTex}
        tailRightTex={tailRightTex}
        plateTex={plateTex}
        emblemTex={emblemTex}
        w8Tex={w8Tex}
        xuvTex={xuvTex}
        transparentCabin={transparentCabin}
      />

      {/* Four 17-Inch Dark Metallic Grey 5-Twin-Spoke Alloy Wheels */}
      {!hideWheels && (
        <>
          <AlloyWheel position={[-trackX, 0.34, halfWb]} side={-1} />
          <AlloyWheel position={[trackX, 0.34, halfWb]} side={1} />
          <AlloyWheel position={[-trackX, 0.34, -halfWb]} side={-1} />
          <AlloyWheel position={[trackX, 0.34, -halfWb]} side={1} />
        </>
      )}
    </group>
  );
}
