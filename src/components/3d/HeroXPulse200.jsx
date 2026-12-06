import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getXPulseShroudDecalTexture,
  getXPulseSpeedoTexture,
  getXPulseTireBumpTexture
} from '../../utils/vehicleTextures';

/**
 * Detailed 21-inch (front) / 18-inch (rear) Dual-Sport Wire-Spoked Wheel
 * with knobby tread blocks, black alloy rim, dished steel spokes, petal brake disc & sprocket.
 */
export function XPulseSpokeWheel({
  position = [0, 0, 0],
  radius = 0.34,
  tireWidth = 0.1,
  wheelSpin = 0,
  isRear = false
}) {
  const tireBump = useMemo(() => getXPulseTireBumpTexture(), []);
  const tubeRad = tireWidth * 0.44;
  const lugHeight = 0.007;
  const torusMajor = radius - tubeRad - lugHeight;
  const rimRadius = radius - tireWidth * 0.8;
  const hubRadius = isRear ? 0.068 : 0.062;
  const numSpokes = 16;
  const numLugs = 24;

  return (
    <group position={position}>
      <group rotation={[wheelSpin, 0, 0]}>
        {/* Dual-Sport Knobby Tire Carcass (bottom tread peaks at exact -radius) */}
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[torusMajor, tubeRad, 12, 32]} />
          <meshStandardMaterial
            color="#18181b"
            bumpMap={tireBump}
            bumpScale={0.012}
            roughness={0.88}
          />
        </mesh>

        {/* Circumferential Adventure Knobby Tread Blocks */}
        {Array.from({ length: numLugs }).map((_, li) => {
          const ang = (li * Math.PI * 2) / numLugs;
          const rLug = radius - lugHeight * 0.5;
          return (
            <mesh
              key={`lug_${li}`}
              position={[li % 2 === 0 ? 0.012 : -0.012, Math.cos(ang) * rLug, Math.sin(ang) * rLug]}
              rotation={[-ang, 0, 0]}
            >
              <boxGeometry args={[tireWidth * 0.48, lugHeight, 0.024]} />
              <meshStandardMaterial color="#141417" roughness={0.92} />
            </mesh>
          );
        })}

        {/* Gloss Black Anodized Aluminum Rim */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[rimRadius, 0.017, 8, 28]} />
          <meshStandardMaterial color="#111827" metalness={0.55} roughness={0.28} />
        </mesh>

        {/* Precision Dished Tangential Criss-Cross Wire Spokes (2-cross pattern) */}
        {Array.from({ length: numSpokes }).map((_, si) => {
          const theta = (si * Math.PI * 2) / numSpokes;
          const flangeSide = si % 2 === 0 ? 1 : -1;
          const crossDir = si % 4 < 2 ? 1 : -1;
          const midR = (hubRadius + rimRadius) * 0.5;
          const spokeLen = (rimRadius - hubRadius) * 1.08;
          return (
            <group
              key={`sp_${si}`}
              rotation={[theta + flangeSide * 0.12, 0, 0]}
            >
              <mesh
                position={[flangeSide * 0.014, midR, crossDir * 0.02]}
                rotation={[crossDir * 0.24, 0, flangeSide * -0.085]}
              >
                <cylinderGeometry args={[0.0028, 0.0028, spokeLen, 5]} />
                <meshStandardMaterial color="#e4e4e7" metalness={0.88} roughness={0.2} />
              </mesh>
            </group>
          );
        })}

        {/* Machined Charcoal Wheel Hub & Silver Bearing Cap */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[hubRadius, hubRadius, tireWidth * 0.92, 16]} />
          <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, tireWidth * 1.15, 12]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Perforated Steel Petal Brake Disc Rotor on Rider's Right (-X side per Pages 4-8) */}
        <mesh position={[-tireWidth * 0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[isRear ? 0.105 : 0.128, isRear ? 0.105 : 0.128, 0.007, 20]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.24} />
        </mesh>
        <mesh position={[-tireWidth * 0.565, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[isRear ? 0.068 : 0.082, isRear ? 0.068 : 0.082, 0.009, 16]} />
          <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.45} />
        </mesh>

        {/* Rear Drive Sprocket Wheel on Rider's Left (+X side per Pages 1, 10, 11) */}
        {isRear && (
          <mesh position={[tireWidth * 0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.108, 0.108, 0.009, 20]} />
            <meshStandardMaterial color="#71717a" metalness={0.78} roughness={0.3} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * Upgraded Hero XPulse 200 4V Adventure / Dual-Sport Motorcycle
 * Matched to existing project's Nexus Blue & White livery + full 12-page PDF architecture:
 * - Matte Nexus Blue (#1d4ed8) & Crisp White sculpted 13L tank + XPulse 200 decals + tall front beak
 * - Correctly forward-raked (~24 deg) telescopic forks with ribbed rubber bellows & red reflectors
 * - Tubular black perimeter crash guard, finned 200cc oil-cooled engine & aluminum bash plate
 * - Red helical rear monoshock, silver swingarm, left-side chain drive, right-side upswept exhaust
 * - Rally windscreen, Class-D LED projector headlamp, orange indicators, green LCD console & handguards
 * - Exact wheel hubs [0, 0.35, +0.72] and [0, 0.31, -0.69] flush at Y = 0.000
 */
export default React.memo(function HeroXPulse200({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  steerAngle = 0,
  wheelSpin = 0,
  kickstandUp = 0
}) {
  const leftShroudTex = useMemo(() => getXPulseShroudDecalTexture(1), []);
  const rightShroudTex = useMemo(() => getXPulseShroudDecalTexture(-1), []);
  const speedoTex = useMemo(() => getXPulseSpeedoTexture(), []);

  // Colors preserving exact existing project palette + PDF mechanical fidelity
  const nexusBlue = '#1d4ed8';
  const nexusWhite = '#f8fafc';
  const frameBlack = '#18181b';
  const satinSilver = '#d4d4d8';
  const swingarmGrey = '#94a3b8';

  return (
    <group position={position} rotation={rotation}>
      {/* ================================================================= */}
      {/* 1. REAR 18-INCH SPOKED WHEEL (Y = 0.31, Z = -0.69 -> bottom = 0)  */}
      {/* ================================================================= */}
      <XPulseSpokeWheel
        position={[0, 0.31, -0.69]}
        radius={0.31}
        tireWidth={0.12}
        wheelSpin={wheelSpin}
        isRear={true}
      />

      {/* Rear Brake Caliper & Bracket (-X side on swingarm) */}
      <mesh position={[-0.072, 0.37, -0.64]} castShadow>
        <boxGeometry args={[0.036, 0.068, 0.058]} />
        <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* ================================================================= */}
      {/* 2. SILVER BOX-SECTION SWINGARM, CHAIN DRIVE & RED MONOSHOCK       */}
      {/* ================================================================= */}
      {/* Brushed Aluminum Left & Right Swingarm Beams (pivot Z=-0.10, Y=0.39 -> axle Z=-0.69, Y=0.31) */}
      {[-0.098, 0.098].map((sx, idx) => (
        <mesh
          key={`sw_${idx}`}
          position={[sx, 0.35, -0.395]}
          rotation={[-0.135, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.034, 0.056, 0.62]} />
          <meshStandardMaterial color={swingarmGrey} metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      {/* Swingarm Pivot Cross-Bridge */}
      <mesh position={[0, 0.385, -0.14]} castShadow>
        <boxGeometry args={[0.21, 0.06, 0.09]} />
        <meshStandardMaterial color={swingarmGrey} metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Rider's Left (+X) Drive Chain Run & Matte Black Chain Case Guard (Pages 1, 10, 11) */}
      <mesh position={[0.074, 0.385, -0.395]} rotation={[-0.17, 0, 0]}>
        <boxGeometry args={[0.014, 0.016, 0.6]} />
        <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0.074, 0.28, -0.395]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.014, 0.014, 0.59]} />
        <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0.078, 0.385, -0.44]} rotation={[-0.135, 0, 0]} castShadow>
        <boxGeometry args={[0.034, 0.036, 0.38]} />
        <meshStandardMaterial color="#18181b" roughness={0.62} />
      </mesh>

      {/* Diagonal Crimson-Red Helical Rear Monoshock (Pages 1, 6, 10, 11) */}
      <group position={[0, 0.54, -0.22]} rotation={[-0.74, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.018, 0.25, 10]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
        </mesh>
        {[-0.08, -0.048, -0.016, 0.016, 0.048, 0.08].map((cy, ci) => (
          <mesh key={`coil_${ci}`} position={[0, cy, 0]} rotation={[Math.PI / 2, 0.14, 0]}>
            <torusGeometry args={[0.032, 0.0085, 8, 16]} />
            <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.3} />
          </mesh>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 3. CHASSIS CRADLE, FINNED 200CC ENGINE, BASH PLATE & CRASH GUARD  */}
      {/* ================================================================= */}
      {/* Main Frame Twin Spars & Downtube */}
      <mesh position={[0, 0.72, 0.31]} rotation={[-0.48, 0, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.44, 10]} />
        <meshStandardMaterial color={frameBlack} roughness={0.45} metalness={0.5} />
      </mesh>
      {[-0.082, 0.082].map((fx, fi) => (
        <mesh key={`subframe_${fi}`} position={[fx, 0.72, -0.26]} rotation={[-0.3, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.62, 8]} />
          <meshStandardMaterial color={frameBlack} roughness={0.45} metalness={0.5} />
        </mesh>
      ))}

      {/* Lower Engine Crankcase + Dual Sculpted Stator & Clutch Side Covers */}
      <mesh position={[0, 0.41, 0.03]} castShadow>
        <boxGeometry args={[0.23, 0.19, 0.29]} />
        <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.42} />
      </mesh>
      {[-0.125, 0.125].map((cx, ci) => (
        <mesh
          key={`eng_cov_${ci}`}
          position={[cx, 0.405, 0.01]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[1.0, 1, 1.35]}
          castShadow
        >
          <cylinderGeometry args={[0.072, 0.072, 0.035, 16]} />
          <meshStandardMaterial color="#18181b" metalness={0.48} roughness={0.38} />
        </mesh>
      ))}

      {/* Tilted Cylinder Barrel with 7 Silver Machined Cooling Fins + Head */}
      <group position={[0, 0.565, 0.11]} rotation={[0.3, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.16, 0.15]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} metalness={0.4} />
        </mesh>
        {[-0.054, -0.036, -0.018, 0, 0.018, 0.036, 0.054].map((fy, fi) => (
          <mesh key={`fin_${fi}`} position={[0, fy, 0]}>
            <boxGeometry args={[0.178, 0.0055, 0.168]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.25} />
          </mesh>
        ))}
        {/* Aluminum Rocker Head Cover */}
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.168, 0.032, 0.16]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.28} />
        </mesh>
      </group>

      {/* Upper Front Oil-Cooler Radiator Fin Pack */}
      <mesh position={[0, 0.675, 0.265]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.145, 0.095, 0.032]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Multi-Segment Brushed Aluminum Bash / Skid Plate Guard (220mm ground clearance) */}
      <group>
        <mesh position={[0, 0.25, 0.07]} castShadow>
          <boxGeometry args={[0.19, 0.024, 0.28]} />
          <meshStandardMaterial color={satinSilver} metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.34, 0.24]} rotation={[-0.78, 0, 0]} castShadow>
          <boxGeometry args={[0.185, 0.024, 0.22]} />
          <meshStandardMaterial color={satinSilver} metalness={0.8} roughness={0.28} />
        </mesh>
        {[-0.1, 0.1].map((bx, bi) => (
          <mesh key={`bash_wing_${bi}`} position={[bx, 0.305, 0.15]} rotation={[0, 0, bi === 0 ? 0.25 : -0.25]}>
            <boxGeometry args={[0.018, 0.1, 0.24]} />
            <meshStandardMaterial color={satinSilver} metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Tubular Matte-Black Perimeter Crash Guard Bars (unmistakable in Pages 2, 3, 4, 5, 9) */}
      {[-1, 1].map((side) => (
        <group key={`crash_${side}`}>
          {/* Top Forward Outrigger Bar */}
          <mesh position={[side * 0.125, 0.68, 0.27]} rotation={[0.12, side * -0.45, side * -0.3]}>
            <cylinderGeometry args={[0.014, 0.014, 0.24, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Outer Impact Vertical Hoop Bar */}
          <mesh position={[side * 0.225, 0.56, 0.19]} rotation={[-0.25, 0, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.24, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Bottom Frame Return Bar */}
          <mesh position={[side * 0.155, 0.44, 0.13]} rotation={[0, side * 0.28, side * 0.32]}>
            <cylinderGeometry args={[0.014, 0.014, 0.18, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Rider & Pillion Knurled Footpegs + Left Side Kickstand (touching pavement Y=0) */}
      {[-0.175, 0.175].map((px, pi) => (
        <mesh key={`peg_front_${pi}`} position={[px, 0.325, -0.03]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.011, 0.011, 0.09, 8]} />
          <meshStandardMaterial color={satinSilver} metalness={0.8} />
        </mesh>
      ))}
      {[-0.185, 0.185].map((px, pi) => (
        <mesh key={`peg_rear_${pi}`} position={[px, 0.5, -0.35]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.08, 8]} />
          <meshStandardMaterial color={satinSilver} metalness={0.8} />
        </mesh>
      ))}
      {/* Left Side Kickstand (folds neatly back under swingarm when kickstandUp = 1 while riding) */}
      <group
        position={[0.102, 0.31, -0.1]}
        rotation={[kickstandUp * 1.48, 0, (1 - kickstandUp) * 0.38]}
      >
        <mesh position={[0, -0.155, 0]}>
          <cylinderGeometry args={[0.012, 0.011, 0.36, 8]} />
          <meshStandardMaterial color="#27272a" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.325, 0]}>
          <boxGeometry args={[0.055, 0.014, 0.065]} />
          <meshStandardMaterial color="#18181b" roughness={0.7} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 4. UPSWEPT HIGH-MOUNT EXHAUST PIPE & SILVER HEAT SHIELD (-X side) */}
      {/* ================================================================= */}
      {/* Exhaust Header from Front Cylinder Port curving smoothly behind bash plate */}
      <mesh position={[-0.08, 0.45, 0.25]} rotation={[-0.7, 0, 0.25]} castShadow>
        <cylinderGeometry args={[0.021, 0.021, 0.28, 10]} />
        <meshStandardMaterial color="#71717a" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[-0.125, 0.34, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.34, 10]} />
        <meshStandardMaterial color="#71717a" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[-0.145, 0.47, -0.22]} rotation={[-0.82, 0, -0.06]} castShadow>
        <cylinderGeometry args={[0.025, 0.022, 0.3, 10]} />
        <meshStandardMaterial color="#52525b" metalness={0.7} roughness={0.38} />
      </mesh>
      {/* Angled High-Mount Oval Matte-Black Muffler + Slotted Silver Heat Shield (Pages 4-8) */}
      <group position={[-0.165, 0.675, -0.49]} rotation={[-0.5, 0.04, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.78, 1.15, 1.0]} castShadow>
          <cylinderGeometry args={[0.054, 0.044, 0.48, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.55} metalness={0.4} />
        </mesh>
        {/* Exhaust Tip Outlet Cone */}
        <mesh position={[0, 0, -0.255]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.038, 0.05, 12]} />
          <meshStandardMaterial color="#09090b" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Brushed Metallic Outer Heat Shield */}
        <mesh position={[-0.046, 0.008, 0.01]} castShadow>
          <boxGeometry args={[0.014, 0.072, 0.36]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.26} />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 5. NEXUS BLUE & WHITE FUEL TANK, SHROUDS, RALLY SEAT & TAIL TIDY  */}
      {/* ================================================================= */}
      {/* Multi-Segment Sculpted 13L Fuel Tank (Matte Nexus Blue + Matte Black Center Spine) */}
      <group position={[0, 0.9, 0.16]} rotation={[0.14, 0, 0]}>
        <mesh scale={[1.0, 0.85, 1.25]} castShadow>
          <boxGeometry args={[0.25, 0.23, 0.38]} />
          <meshStandardMaterial color={nexusBlue} roughness={0.3} metalness={0.28} />
        </mesh>
        {/* Rounded Tank Crown & Shoulder Contour */}
        <mesh position={[0, 0.075, 0.04]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 1.0, 0.72]} castShadow>
          <cylinderGeometry args={[0.108, 0.122, 0.36, 16]} />
          <meshStandardMaterial color={nexusBlue} roughness={0.28} metalness={0.28} />
        </mesh>
        {/* Matte Black Central Fuel-Spine Trim Pad & Aircraft Alloy Cap */}
        <mesh position={[0, 0.138, 0.03]}>
          <boxGeometry args={[0.078, 0.018, 0.36]} />
          <meshStandardMaterial color="#18181b" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.15, 0.08]}>
          <cylinderGeometry args={[0.036, 0.038, 0.014, 14]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Left & Right Sculpted Tank Shrouds with Upright "XPULSE 200" Decals (Nexus Blue + White) */}
      <group position={[0.146, 0.855, 0.21]} rotation={[0.14, 0.08, -0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.022, 0.16, 0.35]} />
          <meshStandardMaterial map={leftShroudTex} roughness={0.32} metalness={0.2} />
        </mesh>
      </group>
      <group position={[-0.146, 0.855, 0.21]} rotation={[0.14, -0.08, 0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.022, 0.16, 0.35]} />
          <meshStandardMaterial map={rightShroudTex} roughness={0.32} metalness={0.2} />
        </mesh>
      </group>

      {/* Matte Black Mid Side Panels under Seat (Pages 1, 6, 7, 10) */}
      {[-0.108, 0.108].map((sx, idx) => (
        <mesh key={`side_cowl_${idx}`} position={[sx, 0.735, -0.26]} rotation={[0.16, 0, 0]} castShadow>
          <boxGeometry args={[0.028, 0.15, 0.42]} />
          <meshStandardMaterial color="#18181b" roughness={0.62} />
        </mesh>
      ))}

      {/* Narrow Adventure Two-Step Saddle (825mm seat height = 0.825m) */}
      <mesh position={[0, 0.82, -0.14]} rotation={[0.06, 0, 0]} castShadow>
        <boxGeometry args={[0.21, 0.095, 0.32]} />
        <meshStandardMaterial color="#18181b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.865, -0.42]} rotation={[-0.16, 0, 0]} castShadow>
        <boxGeometry args={[0.22, 0.095, 0.34]} />
        <meshStandardMaterial color="#1f2937" roughness={0.82} />
      </mesh>

      {/* Sculpted Cast-Aluminum Split Rear Grab Rails (Pages 1, 7, 8, 9, 10, 11) */}
      {[-0.125, 0.125].map((gx, gi) => (
        <mesh
          key={`grab_${gi}`}
          position={[gx, 0.885, -0.58]}
          rotation={[-0.18, gi === 0 ? -0.18 : 0.18, 0]}
          castShadow
        >
          <boxGeometry args={[0.028, 0.032, 0.28]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0.865, -0.71]}>
        <boxGeometry args={[0.21, 0.028, 0.035]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Tail Cowl, Wide Red LED Tail Lamp, Amber Indicators, High Mudguard & White Number Plate */}
      <mesh position={[0, 0.84, -0.735]}>
        <boxGeometry args={[0.145, 0.044, 0.03]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={1.1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.78, -0.75]} rotation={[-0.38, 0, 0]} castShadow>
        <boxGeometry args={[0.18, 0.045, 0.24]} />
        <meshStandardMaterial color="#18181b" roughness={0.62} />
      </mesh>
      {/* Rear Number Plate & Steep Rear Splash Guard (Pages 8, 9, 10, 11) */}
      <mesh position={[0, 0.665, -0.845]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.135, 0.21, 0.018]} />
        <meshStandardMaterial color="#18181b" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.675, -0.858]} rotation={[0.22, 0, 0]}>
        <boxGeometry args={[0.185, 0.1, 0.012]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.755, -0.842]}>
        <boxGeometry args={[0.045, 0.022, 0.015]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.6} />
      </mesh>
      {[-0.145, 0.145].map((ix, ii) => (
        <mesh key={`rear_ind_${ii}`} position={[ix, 0.76, -0.77]} rotation={[0, 0, ii === 0 ? 0.15 : -0.15]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.65} roughness={0.25} />
        </mesh>
      ))}

      {/* ================================================================= */}
      {/* 6. STEERABLE FRONT ASSEMBLY (Headstock [0, 1.00, 0.43], -0.415r)  */}
      {/* ================================================================= */}
      <group position={[0, 1.0, 0.43]} rotation={[-0.415, steerAngle, 0]}>
        {/* Upper & Lower Brushed Aluminum Triple-Tree Clamps */}
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.23, 0.03, 0.085]} />
          <meshStandardMaterial color={satinSilver} metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.17, 0]} castShadow>
          <boxGeometry args={[0.23, 0.032, 0.085]} />
          <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.4} />
        </mesh>

        {/* Left & Right Telescopic Front Forks + Ribbed Rubber Gaiters + Reflectors */}
        {[-0.095, 0.095].map((fx, fi) => (
          <group key={`fork_${fi}`} position={[fx, 0, 0]}>
            {/* Silver Upper Stanchion */}
            <mesh position={[0, -0.08, 0]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 0.2, 12]} />
              <meshStandardMaterial color={satinSilver} metalness={0.88} roughness={0.2} />
            </mesh>
            {/* Ribbed Black Rubber Fork Gaiter Boots (9 bellow rings, Pages 1-6) */}
            <group position={[0, -0.3, 0]}>
              <mesh>
                <cylinderGeometry args={[0.026, 0.026, 0.24, 12]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
              {Array.from({ length: 8 }).map((_, gi) => (
                <mesh
                  key={`gaiter_${gi}`}
                  position={[0, -0.105 + gi * 0.03, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <torusGeometry args={[0.027, 0.007, 6, 14]} />
                  <meshStandardMaterial color="#09090b" roughness={0.88} />
                </mesh>
              ))}
            </group>
            {/* Satin Aluminum Lower Fork Slider terminating squarely on Front Axle (y=-0.712) */}
            <mesh position={[0, -0.575, 0]} castShadow>
              <cylinderGeometry args={[0.024, 0.022, 0.31, 12]} />
              <meshStandardMaterial color={satinSilver} metalness={0.78} roughness={0.28} />
            </mesh>
            {/* Red Vertical Fork Side Reflector (Pages 1, 2, 4, 5, 6) */}
            <mesh position={[fi === 0 ? -0.024 : 0.024, -0.53, 0.012]}>
              <boxGeometry args={[0.008, 0.056, 0.02]} />
              <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.45} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* Front Brake Caliper (-X slider behind rotor) */}
        <mesh position={[-0.072, -0.66, -0.06]} castShadow>
          <boxGeometry args={[0.036, 0.075, 0.058]} />
          <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.45} />
        </mesh>

        {/* Tall Front Nexus Blue Adventure Beak Fender + Crisp White Tip Accent (Pages 1-6) */}
        <group position={[0, -0.19, 0.14]} rotation={[0.42, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.165, 0.028, 0.24]} />
            <meshStandardMaterial color={nexusBlue} roughness={0.28} metalness={0.25} />
          </mesh>
          <mesh position={[0, -0.022, 0.18]} rotation={[0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.135, 0.024, 0.19]} />
            <meshStandardMaterial color={nexusBlue} roughness={0.28} metalness={0.25} />
          </mesh>
          <mesh position={[0, -0.036, 0.265]} rotation={[0.24, 0, 0]}>
            <boxGeometry args={[0.095, 0.018, 0.06]} />
            <meshStandardMaterial color={nexusWhite} roughness={0.32} />
          </mesh>
        </group>

        {/* Lower Matte Black Tire-Hugger Splash Guard curved concentric over front tire */}
        <group position={[0, -0.71, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[0.378, 0.378, 0.145, 20, 1, true, Math.PI * 0.72, Math.PI * 0.56]}
            />
            <meshStandardMaterial
              color="#18181b"
              roughness={0.75}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* 21-inch Front Spoked Wheel mounted cleanly at Lower Fork Axle (y = -0.710 -> world [0, 0.35, 0.72]) */}
        <XPulseSpokeWheel
          position={[0, -0.71, 0]}
          radius={0.35}
          tireWidth={0.09}
          wheelSpin={wheelSpin}
          isRear={false}
        />

        {/* Headlight Stay, Class-D LED Projector Lamp, Number Plate & Tinted Rally Windscreen */}
        <group position={[0, -0.02, 0.145]}>
          {/* Round Chrome Bezel & Multi-Element LED Projector Headlight (Pages 2-5) */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.092, 0.088, 0.075, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.35} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.034]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.094, 0.094, 0.016, 20]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.044]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.008, 18]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#e0f2fe"
              emissiveIntensity={1.15}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.135, 0.014, 0.01]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={1.4} />
          </mesh>

          {/* Front Amber Turn Indicators Left & Right */}
          {[-0.135, 0.135].map((ix, ii) => (
            <mesh key={`front_ind_${ii}`} position={[ix, -0.015, 0.01]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.6} roughness={0.25} />
            </mesh>
          ))}

          {/* Front HSRP Plate Bracket & White Number Plate (Pages 2-5) */}
          <mesh position={[0, 0.09, 0.038]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.17, 0.055, 0.014]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
          </mesh>

          {/* Tall Tinted Smoke Rally Windscreen */}
          <mesh position={[0, 0.215, -0.015]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.19, 0.29, 0.014]} />
            <meshPhysicalMaterial
              color="#94a3b8"
              metalness={0.12}
              roughness={0.08}
              clearcoat={1}
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Rider-Facing Digital Green LCD Speedometer Binnacle (Pages 7-11) */}
          <group position={[0, 0.145, -0.065]} rotation={[-0.35, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.135, 0.072, 0.035]} />
              <meshStandardMaterial color="#18181b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, -0.019]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.116, 0.056]} />
              <meshStandardMaterial
                map={speedoTex}
                emissive="#10b981"
                emissiveIntensity={0.35}
                roughness={0.3}
              />
            </mesh>
          </group>
        </group>

        {/* Handlebar Clamps, Brushed Aluminum Wide Rally Handlebar, Knuckle Guards & Angular Mirrors */}
        <group position={[0, 0.115, -0.01]} rotation={[0.415, 0, 0]}>
          <mesh position={[0, -0.03, 0]}>
            <boxGeometry args={[0.095, 0.06, 0.05]} />
            <meshStandardMaterial color={satinSilver} metalness={0.78} roughness={0.28} />
          </mesh>
          {/* Tapered Wide Dirt-Bike Handlebar */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.72, 10]} />
            <meshStandardMaterial color={satinSilver} metalness={0.82} roughness={0.24} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={`bar_side_${side}`} position={[side * 0.295, 0, 0]}>
              {/* Black Knurled Handgrip */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 0.125, 10]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
              {/* Silver Brake/Clutch Lever */}
              <mesh position={[side * 0.01, -0.008, 0.04]} rotation={[0, side * -0.18, 0]}>
                <boxGeometry args={[0.11, 0.012, 0.016]} />
                <meshStandardMaterial color={satinSilver} metalness={0.85} roughness={0.2} />
              </mesh>
              {/* Sculpted Wraparound White Hero Knuckle Guard (Pages 2-11) */}
              <group position={[side * 0.02, 0.005, 0.068]}>
                <mesh rotation={[0.18, side * 0.24, 0]} castShadow>
                  <boxGeometry args={[0.145, 0.075, 0.024]} />
                  <meshStandardMaterial color={nexusWhite} roughness={0.34} />
                </mesh>
                <mesh position={[side * 0.068, 0, -0.032]} rotation={[0, side * 0.6, 0]}>
                  <boxGeometry args={[0.02, 0.06, 0.07]} />
                  <meshStandardMaterial color={nexusWhite} roughness={0.34} />
                </mesh>
              </group>
              {/* Angled Stalk + Hexagonal Matte-Black Rearview Mirror + Tinted Mirror Glass (Pages 2-12) */}
              <mesh position={[side * -0.055, 0.085, 0.005]} rotation={[0, 0, side * 0.28]}>
                <cylinderGeometry args={[0.006, 0.006, 0.17, 6]} />
                <meshStandardMaterial color="#18181b" roughness={0.45} />
              </mesh>
              <group position={[side * -0.01, 0.185, 0.005]} rotation={[0, side * 0.14, side * -0.08]}>
                <mesh castShadow>
                  <boxGeometry args={[0.115, 0.066, 0.02]} />
                  <meshStandardMaterial color="#18181b" roughness={0.48} />
                </mesh>
                <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[0.098, 0.052]} />
                  <meshStandardMaterial color="#335e4f" metalness={0.88} roughness={0.12} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
});
