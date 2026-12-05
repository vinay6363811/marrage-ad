import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getStonePavingTexture } from '../../utils/textures';

// Live coordinates of animated village road vehicles for camera tracking on click
export const ROAD_VEHICLE_POSITIONS = {
  'road-car-east-1': [-16, -0.075, 32.55],
  'road-bike-east-1': [69, -0.075, 32.3],
  'road-car-west-1': [22, -0.075, 29.45],
  'road-car-west-2': [-63, -0.075, 29.45],
  'road-car-north-1': [-20, -0.075, -40.4],
  'road-bike-north-1': [26, -0.075, -42.6]
};

function setPointerCursor(active) {
  if (typeof document !== 'undefined') {
    document.body.style.cursor = active ? 'pointer' : 'auto';
  }
}

function ClickableVehicleWrapper({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  hitboxArgs = [2.4, 1.8, 4.4],
  hitboxPos = [0, 0.85, 0],
  prompt = 'Inspect Vehicle',
  onSelect,
  children
}) {
  const handleTrigger = (e) => {
    if (e && typeof e.delta === 'number' && e.delta > 6) return;
    e?.stopPropagation?.();
    setPointerCursor(false);
    onSelect?.();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleTrigger}
      onPointerOver={(e) => {
        e.stopPropagation();
        setPointerCursor(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setPointerCursor(false);
      }}
    >
      {children}
      <mesh
        position={hitboxPos}
        userData={{
          interactive: true,
          longRange: true,
          prompt,
          onInteract: () => onSelect?.()
        }}
      >
        <boxGeometry args={hitboxArgs} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Reusable 16-inch Diamond-Cut Alloy Wheel for SUV
 */
export function AlloyWheel({ position = [0, 0, 0] }) {
  const radius = 0.34;
  return (
    <group position={position}>
      {/* Tire Tread */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, 0.22, 24]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      {/* Inner Charcoal Alloy Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.66, radius * 0.66, 0.23, 20]} />
        <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* 5 Dual-Tone Machine-Cut Silver Alloy Spokes */}
      {[0, 1, 2, 3, 4].map((si) => (
        <mesh key={si} rotation={[(si * Math.PI * 2) / 5, 0, 0]}>
          <boxGeometry args={[0.24, radius * 1.24, 0.045]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.88} roughness={0.18} />
        </mesh>
      ))}
      {/* Center Hub Cap */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.25, 14]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Reusable Wire-Spoked Off-Road Motorcycle Wheel (21" front / 18" rear)
 */
function SpokeWheel({ position = [0, 0, 0], radius = 0.34, tireWidth = 0.11 }) {
  return (
    <group position={position}>
      {/* Knobby Dual-Purpose Off-Road Tire */}
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[radius - 0.055, 0.058, 10, 26]} />
        <meshStandardMaterial color="#18181b" roughness={0.9} />
      </mesh>
      {/* Metallic Rim Band */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[radius - 0.11, 0.016, 8, 24]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Radial Wire Spokes */}
      {Array.from({ length: 10 }).map((_, si) => (
        <mesh key={si} rotation={[(si * Math.PI) / 10, 0, 0]}>
          <boxGeometry args={[0.014, (radius - 0.11) * 2, 0.01]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {/* Petal Disc Brake Rotor & Hub */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, tireWidth + 0.03, 12]} />
        <meshStandardMaterial color="#52525b" metalness={0.7} />
      </mesh>
    </group>
  );
}

/**
 * Mahindra XUV300 Sub-4m Compact SUV (3.99m L x 1.82m W x 1.63m H, 2.60m wheelbase)
 * Dual-tone Pearl White & Napoli Black floating roof, fang LED DRLs, chrome grille & alloy wheels
 */
export function MahindraXUV300({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  transparentCabin = false,
  hideWheels = false,
  openCabinShell = false
}) {
  const halfWb = 1.3; // 2,600 mm wheelbase
  const trackX = 0.84;

  return (
    <group position={position} rotation={rotation}>
      {/* Underbody Chassis & Ground Clearance Plinth */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.66, 0.12, 3.85]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>

      {/* Main Lower Sculpted SUV Body (Pearl White) — Split around front cabin doorway when hinged doors are active */}
      {!openCabinShell ? (
        <mesh position={[0, 0.62, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.66, 3.88]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
        </mesh>
      ) : (
        <>
          {/* Solid Front Engine Bay / Bulkhead */}
          <mesh position={[0, 0.62, 1.35]} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.66, 1.22]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
          </mesh>
          {/* Solid Rear Cargo & Quarter Body */}
          <mesh position={[0, 0.62, -1.37]} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.66, 1.1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
          </mesh>
          {/* Rear Passenger Fixed Side Doors (Z: -0.82 to -0.32) */}
          {[-0.82, 0.82].map((sx, idx) => (
            <group key={`rear_door_${idx}`}>
              <mesh position={[sx, 0.62, -0.57]} castShadow receiveShadow>
                <boxGeometry args={[0.12, 0.66, 0.5]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
              </mesh>
              {/* Crisp Vertical Door Shut-Line & Beltline Weatherstrip */}
              <mesh position={[sx + (sx > 0 ? 0.062 : -0.062), 0.64, -0.82]}>
                <boxGeometry args={[0.008, 0.56, 0.012]} />
                <meshStandardMaterial color="#334155" roughness={0.6} />
              </mesh>
              <mesh position={[sx + (sx > 0 ? 0.055 : -0.055), 0.945, -0.57]}>
                <boxGeometry args={[0.025, 0.028, 0.51]} />
                <meshStandardMaterial color="#111827" roughness={0.35} />
              </mesh>
            </group>
          ))}
          {/* Cabin Floor Pan & Door Entry Sills */}
          <mesh position={[0, 0.31, -0.04]} receiveShadow>
            <boxGeometry args={[1.68, 0.08, 1.62]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          {[-0.81, 0.81].map((sx, idx) => (
            <mesh key={`sill_${idx}`} position={[sx, 0.36, 0.21]} receiveShadow>
              <boxGeometry args={[0.14, 0.09, 1.08]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.15} />
            </mesh>
          ))}
        </>
      )}

      {/* Muscular Tapered Hood / Bonnet & Cowl Scuttle Trim */}
      <mesh position={[0, 0.88, 1.36]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.68, 0.26, 1.15]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.96, 0.92]}>
        <boxGeometry args={[1.56, 0.055, 0.14]} />
        <meshStandardMaterial color="#18181b" roughness={0.7} />
      </mesh>

      {!transparentCabin && (
        <>
          {/* Green-house Gloss Black Cabin Frame + Flush Window Glass */}
          <mesh position={[0, 1.24, -0.4]} castShadow>
            <boxGeometry args={[1.44, 0.56, 2.02]} />
            <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.4} />
          </mesh>
          {/* Front Sloped Windshield Glass + Perimeter Seal */}
          <mesh position={[0, 1.255, 0.75]} rotation={[-0.588, 0, 0]}>
            <boxGeometry args={[1.44, 0.69, 0.036]} />
            <meshPhysicalMaterial color="#1e293b" metalness={0.75} roughness={0.08} clearcoat={1} />
          </mesh>
          {/* Rear Sloped Backglass */}
          <mesh position={[0, 1.245, -1.525]} rotation={[0.442, 0, 0]}>
            <boxGeometry args={[1.38, 0.63, 0.036]} />
            <meshPhysicalMaterial color="#1e293b" metalness={0.75} roughness={0.08} clearcoat={1} />
          </mesh>
          {/* Side Window Tint Strip */}
          {[-0.73, 0.73].map((sx, idx) => (
            <mesh key={idx} position={[sx, 1.25, -0.38]}>
              <boxGeometry args={[0.02, 0.42, 1.78]} />
              <meshPhysicalMaterial color="#0f172a" metalness={0.65} roughness={0.1} clearcoat={1} />
            </mesh>
          ))}
        </>
      )}

      {/* Contrasting Napoli Black Floating Roof + Panoramic Sunroof Glass + Silver Roof Rails */}
      <mesh position={[0, 1.56, -0.43]} castShadow>
        <boxGeometry args={[1.49, 0.07, 2.06]} />
        <meshStandardMaterial color="#111827" roughness={0.22} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.6, 0.02]}>
        <boxGeometry args={[1.05, 0.02, 0.72]} />
        <meshPhysicalMaterial color="#090d16" metalness={0.85} roughness={0.05} />
      </mesh>
      {[-0.64, 0.64].map((rx, idx) => (
        <mesh key={idx} position={[rx, 1.63, -0.45]}>
          <boxGeometry args={[0.05, 0.05, 1.65]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.82} roughness={0.25} />
        </mesh>
      ))}
      {/* Rear Spoiler & Shark-Fin Antenna */}
      <mesh position={[0, 1.55, -1.55]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.38, 0.07, 0.24]} />
        <meshStandardMaterial color="#111827" roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.64, -1.2]}>
        <boxGeometry args={[0.04, 0.09, 0.14]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Chrome Upper Grille + Mesh Air Dam + Front Silver Skid Plate */}
      <mesh position={[0, 0.72, 1.97]}>
        <boxGeometry args={[1.05, 0.18, 0.04]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.76, 1.99]}>
        <boxGeometry args={[1.1, 0.04, 0.02]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.92} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.43, 1.97]}>
        <boxGeometry args={[1.18, 0.22, 0.05]} />
        <meshStandardMaterial color="#1c1917" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.28, 1.98]}>
        <boxGeometry args={[1.08, 0.1, 0.06]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Signature Projector Headlamps & Cheetah Fang LED DRL Strips */}
      {[-0.66, 0.66].map((hx, idx) => (
        <group key={idx}>
          {/* Headlamp Housing */}
          <mesh position={[hx, 0.76, 1.95]}>
            <boxGeometry args={[0.32, 0.15, 0.08]} />
            <meshStandardMaterial color="#f8fafc" emissive="#fef08a" emissiveIntensity={0.65} />
          </mesh>
          {/* Vertical Fang-Style LED DRL running down bumper */}
          <mesh position={[hx + (hx < 0 ? -0.06 : 0.06), 0.56, 1.98]}>
            <boxGeometry args={[0.045, 0.28, 0.03]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* Front & Rear Number Plates */}
      <mesh position={[0, 0.44, 2.0]}>
        <boxGeometry args={[0.42, 0.1, 0.015]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.52, -1.96]}>
        <boxGeometry args={[0.42, 0.1, 0.015]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* Rear Wrap-Around LED Tail-Lamps & Rear Skid Plate */}
      {[-0.68, 0.68].map((tx, idx) => (
        <mesh key={idx} position={[tx, 0.8, -1.93]}>
          <boxGeometry args={[0.36, 0.16, 0.06]} />
          <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 0.28, -1.94]}>
        <boxGeometry args={[1.15, 0.12, 0.06]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Bold Matte Black Wheel Arch Claddings, Inner Wheel Wells & Side Rocker Mouldings */}
      {[-1.3, 1.3].map((az, ai) =>
        [-0.88, 0.88].map((ax, xi) => (
          <group key={`arch_${ai}_${xi}`}>
            <mesh position={[ax, 0.64, az]}>
              <boxGeometry args={[0.08, 0.14, 0.78]} />
              <meshStandardMaterial color="#18181b" roughness={0.85} />
            </mesh>
            <mesh position={[ax, 0.45, az + 0.35]}>
              <boxGeometry args={[0.08, 0.3, 0.1]} />
              <meshStandardMaterial color="#18181b" roughness={0.85} />
            </mesh>
            <mesh position={[ax, 0.45, az - 0.35]}>
              <boxGeometry args={[0.08, 0.3, 0.1]} />
              <meshStandardMaterial color="#18181b" roughness={0.85} />
            </mesh>
            {/* Dark Inner Wheel-Well Liner preventing light leak behind tires */}
            <mesh position={[ax * 0.82, 0.44, az]}>
              <boxGeometry args={[0.26, 0.48, 0.72]} />
              <meshStandardMaterial color="#09090b" roughness={0.95} />
            </mesh>
          </group>
        ))
      )}
      {[-0.87, 0.87].map((sx, idx) => (
        <group key={`side_${idx}`}>
          {/* Side Skirt */}
          <mesh position={[sx, 0.24, 0]}>
            <boxGeometry args={[0.06, 0.12, 1.82]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
          {/* Wing Mirror with Indicator Strip (omitted when hinged front doors render them) */}
          {!openCabinShell && (
            <mesh position={[sx + (sx > 0 ? 0.1 : -0.1), 1.0, 0.75]}>
              <boxGeometry args={[0.16, 0.11, 0.12]} />
              <meshStandardMaterial color="#111827" roughness={0.3} />
            </mesh>
          )}
          {/* Chrome-trimmed Door Handles */}
          {(openCabinShell ? [-0.52] : [0.25, -0.52]).map((dz, di) => (
            <mesh key={di} position={[sx + (sx > 0 ? 0.02 : -0.02), 0.84, dz]}>
              <boxGeometry args={[0.03, 0.035, 0.14]} />
              <meshStandardMaterial color="#e4e4e7" metalness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Four 16-inch Diamond-Cut Alloy Wheels (Front Z:+1.3, Rear Z:-1.3) */}
      {!hideWheels && (
        <>
          <AlloyWheel position={[-trackX, 0.34, halfWb]} />
          <AlloyWheel position={[trackX, 0.34, halfWb]} />
          <AlloyWheel position={[-trackX, 0.34, -halfWb]} />
          <AlloyWheel position={[trackX, 0.34, -halfWb]} />
        </>
      )}
    </group>
  );
}

/**
 * Hero XPulse 200 4V Adventure / Dual-Sport Motorcycle
 * 21" front + 18" rear wire-spoke wheels, tall front beak, Matte Nexus Blue tank,
 * LED projector + rally windscreen, knuckle guards, aluminum bash plate & upswept exhaust
 */
export function HeroXPulse200({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Upright Straight Stance Inside Parking Bay */}
      <group rotation={[0, 0, 0]}>
        {/* 21-inch Front Spoked Wheel (Z: +0.72) */}
        <SpokeWheel position={[0, 0.35, 0.72]} radius={0.35} tireWidth={0.09} />
        {/* 18-inch Rear Spoked Wheel (Z: -0.69) -> 1,410mm wheelbase */}
        <SpokeWheel position={[0, 0.31, -0.69]} radius={0.31} tireWidth={0.12} />

        {/* Swingarm & Monoshock Rear Suspension */}
        <mesh position={[0, 0.38, -0.35]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.07, 0.72]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Oil-Cooled 200cc 4V Engine Block & Aluminum Bash Plate */}
        <mesh position={[0, 0.44, 0.05]} castShadow>
          <boxGeometry args={[0.26, 0.32, 0.34]} />
          <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.27, 0.1]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.05, 0.4]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.82} roughness={0.28} />
        </mesh>

        {/* Sculpted 13L Matte Nexus Blue + White Fuel Tank & Side Shrouds */}
        <mesh position={[0, 0.88, 0.18]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.32, 0.24, 0.56]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.89, 0.22]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.33, 0.08, 0.44]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.01, 0.26]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
        </mesh>

        {/* Narrow Adventure Dual-Sport Saddle (825mm seat height) & Rear Luggage Rack */}
        <mesh position={[0, 0.82, -0.32]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.11, 0.62]} />
          <meshStandardMaterial color="#18181b" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.86, -0.68]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.04, 0.28]} />
          <meshStandardMaterial color="#52525b" metalness={0.65} roughness={0.4} />
        </mesh>
        {/* High-Tail Rear Fender + Tail Light */}
        <mesh position={[0, 0.78, -0.78]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.34]} />
          <meshStandardMaterial color="#18181b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.82, -0.84]}>
          <boxGeometry args={[0.1, 0.05, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
        </mesh>

        {/* Upswept High-Mount Exhaust Pipe + Silver Heat Shield along Right Side */}
        <mesh position={[-0.16, 0.48, -0.08]} rotation={[-0.22, 0, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.56, 10]} />
          <meshStandardMaterial color="#52525b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[-0.17, 0.68, -0.52]} rotation={[-0.42, 0, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.042, 0.58, 12]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[-0.2, 0.69, -0.52]} rotation={[-0.42, 0, 0]}>
          <boxGeometry args={[0.02, 0.06, 0.44]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Front Telescopic Forks + High-Mounted Adventure Beak Mudguard */}
        {[-0.09, 0.09].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0.72, 0.58]} rotation={[0.42, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.02, 0.86, 10]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* Signature Tall Front Beak Fender */}
        <mesh position={[0, 0.77, 0.74]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.16, 0.04, 0.42]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
        </mesh>

        {/* Round Class-D LED Projector Headlamp & Tall Rally Windscreen */}
        <group position={[0, 1.0, 0.58]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.095, 0.095, 0.08, 16]} />
            <meshStandardMaterial color="#18181b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.01, 16]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.1} />
          </mesh>
          {/* Tall Transparent Rally Windscreen */}
          <mesh position={[0, 0.2, -0.02]} rotation={[-0.38, 0, 0]}>
            <boxGeometry args={[0.24, 0.34, 0.015]} />
            <meshPhysicalMaterial
              color="#dbeafe"
              opacity={0.5}
              transparent
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
        </group>

        {/* Wide Dirt-Bike Handlebar & White Knuckle Guards */}
        <mesh position={[0, 1.11, 0.44]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.74, 10]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.8} roughness={0.25} />
        </mesh>
        {[-0.35, 0.35].map((kx, idx) => (
          <group key={idx} position={[kx, 1.11, 0.49]}>
            <mesh>
              <boxGeometry args={[0.14, 0.08, 0.05]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
            {/* Rearview Mirrors */}
            <mesh position={[kx > 0 ? -0.1 : 0.1, 0.14, -0.02]}>
              <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
            <mesh position={[kx > 0 ? -0.1 : 0.1, 0.24, -0.03]}>
              <boxGeometry args={[0.11, 0.06, 0.02]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
          </group>
        ))}

        {/* Angled Side Kickstand resting on pavement */}
        <mesh position={[0.16, 0.18, -0.12]} rotation={[0, 0, 0.38]}>
          <cylinderGeometry args={[0.014, 0.014, 0.38, 8]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Paved Concrete Car & Bike Parking Slot outside the house,
 * connected to the Village Main Avenue with wheel stops, stall stripes & vehicles.
 */
export function ParkingBay({
  position = [18.6, -0.09, 21.8],
  atmosphereMode = 'day',
  onSelectVehicle,
  hideStaticCar = false
}) {
  const paveTex = useMemo(() => getStonePavingTexture(3, 5), []);
  const lampIntensity = atmosphereMode === 'day' ? 0.15 : atmosphereMode === 'sunset' ? 1.1 : 1.6;

  return (
    <group position={position}>
      {/* Main Textured Stone-Paved Parking Pad + Driveway Apron out to Avenue (Z: +6.5) */}
      <mesh position={[0, 0, 0.6]} receiveShadow>
        <boxGeometry args={[7.0, 0.05, 11.4]} />
        <meshStandardMaterial map={paveTex} color="#a8a29e" roughness={0.86} />
      </mesh>

      {/* Raised Stone Kerb Borders (West, East & North ends) */}
      <mesh position={[-3.55, 0.06, 0.6]} receiveShadow>
        <boxGeometry args={[0.18, 0.14, 11.4]} />
        <meshStandardMaterial color="#a8a29e" roughness={0.85} />
      </mesh>
      <mesh position={[3.55, 0.06, 0.6]} receiveShadow>
        <boxGeometry args={[0.18, 0.14, 11.4]} />
        <meshStandardMaterial color="#a8a29e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.06, -5.05]} receiveShadow>
        <boxGeometry args={[7.2, 0.14, 0.2]} />
        <meshStandardMaterial color="#a8a29e" roughness={0.85} />
      </mesh>

      {/* Painted Yellow Parking Bay Striping Lines */}
      {[-3.0, 0.85, 3.0].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.03, -0.8]}>
          <boxGeometry args={[0.09, 0.01, 5.8]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.03, -3.7]}>
        <boxGeometry args={[6.09, 0.01, 0.09]} />
        <meshStandardMaterial color="#facc15" roughness={0.5} />
      </mesh>

      {/* Wheel Stop Blocks for Car & Bike */}
      <mesh position={[-1.08, 0.07, -3.15]} castShadow>
        <boxGeometry args={[1.65, 0.1, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[1.92, 0.07, -2.35]} castShadow>
        <boxGeometry args={[0.95, 0.09, 0.14]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>

      {/* Warm Glowing Corner Driveway Bollards */}
      {[-3.45, 3.45].map((bx, idx) => (
        <group key={idx} position={[bx, 0.35, 3.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.72, 10]} />
            <meshStandardMaterial color="#292524" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={lampIntensity} />
          </mesh>
        </group>
      ))}

      {/* Mahindra XUV300 Parked Straightly in Car Slot (Clickable Camera Focus) */}
      {!hideStaticCar && (
        <ClickableVehicleWrapper
          position={[-1.08, 0.025, -0.8]}
          rotation={[0, 0, 0]}
          hitboxArgs={[2.6, 2.1, 4.6]}
          hitboxPos={[0, 0.9, 0]}
          prompt="View Mahindra XUV300"
          onSelect={() => onSelectVehicle?.('vehicle-car')}
        >
          <MahindraXUV300 position={[0, 0, 0]} rotation={[0, 0, 0]} />
        </ClickableVehicleWrapper>
      )}

      {/* Hero XPulse 200 4V Parked Straightly in Bike Slot (Clickable Camera Focus) */}
      <ClickableVehicleWrapper
        position={[1.92, 0.025, -0.8]}
        rotation={[0, 0, 0]}
        hitboxArgs={[1.5, 1.8, 2.7]}
        hitboxPos={[0, 0.78, 0]}
        prompt="View Hero XPulse 200"
        onSelect={() => onSelectVehicle?.('vehicle-bike')}
      >
        <HeroXPulse200 position={[0, 0, 0]} rotation={[0, 0, 0]} />
      </ClickableVehicleWrapper>
    </group>
  );
}

const ROAD_TRAFFIC_FLEET = [
  {
    id: 'road-car-east-1',
    type: 'suv',
    label: 'Follow Village White SUV',
    color: '#f1f5f9',
    roofColor: '#1e293b',
    z: 32.55,
    startX: -16,
    speed: 8.4,
    minX: -85,
    maxX: 85
  },
  {
    id: 'road-bike-east-1',
    type: 'bike',
    label: 'Follow Village Commuter Bike',
    color: '#dc2626',
    helmetColor: '#f8fafc',
    z: 32.3,
    startX: 69,
    speed: 8.4,
    minX: -85,
    maxX: 85
  },
  {
    id: 'road-car-west-1',
    type: 'sedan',
    label: 'Follow Village Royal Blue Sedan',
    color: '#2563eb',
    roofColor: '#1d4ed8',
    z: 29.45,
    startX: 22,
    speed: -9.2,
    minX: -85,
    maxX: 85
  },
  {
    id: 'road-car-west-2',
    type: 'hatchback',
    label: 'Follow Village Emerald Car',
    color: '#0f766e',
    roofColor: '#115e59',
    z: 29.45,
    startX: -63,
    speed: -9.2,
    minX: -85,
    maxX: 85
  },
  {
    id: 'road-car-north-1',
    type: 'suv',
    label: 'Follow North Lane Amber Car',
    color: '#d97706',
    roofColor: '#292524',
    z: -40.4,
    startX: -20,
    speed: 7.4,
    minX: -74,
    maxX: 74
  },
  {
    id: 'road-bike-north-1',
    type: 'bike',
    label: 'Follow North Lane Scooter',
    color: '#0284c7',
    helmetColor: '#fef08a',
    z: -42.6,
    startX: 26,
    speed: -7.8,
    minX: -74,
    maxX: 74
  }
];

function MovingRoadCarMesh({ color = '#f1f5f9', roofColor = '#1e293b', type = 'sedan', isLit = false }) {
  const isSuv = type === 'suv';
  const isHatch = type === 'hatchback';
  const bodyLen = isSuv ? 3.9 : isHatch ? 3.35 : 3.75;
  const cabinLen = isSuv ? 2.15 : isHatch ? 1.85 : 1.78;
  const cabinZ = isSuv ? -0.25 : isHatch ? -0.35 : -0.15;
  const wheelZ = bodyLen * 0.31;
  const lightIntensity = isLit ? 2.2 : 0.35;

  return (
    <group>
      {/* Lower Sculpted Chassis */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[1.76, 0.56, bodyLen]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.32} />
      </mesh>
      {/* Cabin Roof & Glasshouse */}
      <mesh position={[0, isSuv ? 1.05 : 0.98, cabinZ]} castShadow>
        <boxGeometry args={[1.5, isSuv ? 0.56 : 0.46, cabinLen]} />
        <meshStandardMaterial color={roofColor} metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, isSuv ? 1.02 : 0.96, cabinZ + cabinLen * 0.502]} rotation={[-0.36, 0, 0]}>
        <planeGeometry args={[1.38, 0.42]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.12} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.84, 0.3, wheelZ],
        [0.84, 0.3, wheelZ],
        [-0.84, 0.3, -wheelZ],
        [0.84, 0.3, -wheelZ]
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.2, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
      ))}
      {/* Glowing Headlights (+Z front) & Ruby Taillights (-Z rear) */}
      {[-0.58, 0.58].map((lx, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[lx, 0.54, bodyLen * 0.5 + 0.01]}>
            <boxGeometry args={[0.26, 0.14, 0.04]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={lightIntensity} />
          </mesh>
          <mesh position={[lx, 0.56, -bodyLen * 0.5 - 0.01]}>
            <boxGeometry args={[0.28, 0.12, 0.04]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={isLit ? 1.8 : 0.35} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

function MovingRoadBikeMesh({ color = '#dc2626', helmetColor = '#f8fafc', isLit = false }) {
  const lightIntensity = isLit ? 2.2 : 0.35;
  return (
    <group>
      {/* Front & Rear Tires */}
      {[0.58, -0.58].map((wz, idx) => (
        <mesh key={idx} position={[0, 0.28, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.28, 0.1, 14]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
      ))}
      {/* Bike Frame, Tank & Seat */}
      <mesh position={[0, 0.55, 0.05]} castShadow>
        <boxGeometry args={[0.32, 0.28, 1.08]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} />
      </mesh>
      {/* Handlebar & Glowing Headlight */}
      <mesh position={[0, 0.88, 0.44]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.56, 0.05, 0.08]} />
        <meshStandardMaterial color="#27272a" metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.82, 0.58]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={lightIntensity} />
      </mesh>
      <mesh position={[0, 0.62, -0.58]}>
        <boxGeometry args={[0.12, 0.08, 0.04]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={isLit ? 1.8 : 0.35} />
      </mesh>
      {/* Stylized Rider Silhouette + Helmet */}
      <mesh position={[0, 0.96, -0.05]} rotation={[0.18, 0, 0]}>
        <capsuleGeometry args={[0.14, 0.36, 4, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.32, 0.04]}>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color={helmetColor} roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Animated moving road vehicles driving smoothly along Village roads.
 * Clicking any moving vehicle switches the camera to follow/view it closely.
 */
export function MovingRoadTraffic({
  atmosphereMode = 'day',
  animate = true,
  onSelectVehicle,
  hideFrontRoadTraffic = false
}) {
  const refs = useRef({});
  const stateRef = useRef(ROAD_TRAFFIC_FLEET.map((v) => v.startX));
  const isLit = atmosphereMode !== 'day';

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ROAD_TRAFFIC_FLEET.forEach((v, idx) => {
      if (animate) {
        let nextX = stateRef.current[idx] + v.speed * dt;
        const span = v.maxX - v.minX;
        if (nextX > v.maxX) nextX -= span;
        else if (nextX < v.minX) nextX += span;
        stateRef.current[idx] = nextX;
      }
      const x = stateRef.current[idx];
      ROAD_VEHICLE_POSITIONS[v.id] = [x, -0.075, v.z];
      const grp = refs.current[v.id];
      if (grp) {
        grp.position.x = x;
      }
    });
  });

  return (
    <group>
      {ROAD_TRAFFIC_FLEET.map((v) => {
        const rotY = v.speed >= 0 ? Math.PI / 2 : -Math.PI / 2;
        const isBike = v.type === 'bike';
        return (
          <group
            key={v.id}
            ref={(el) => {
              refs.current[v.id] = el;
            }}
            position={[v.startX, -0.075, v.z]}
            rotation={[0, rotY, 0]}
            visible={!(hideFrontRoadTraffic && v.z > 20)}
          >
            <ClickableVehicleWrapper
              hitboxArgs={isBike ? [1.2, 1.7, 2.2] : [2.2, 1.7, 4.3]}
              hitboxPos={isBike ? [0, 0.78, 0] : [0, 0.8, 0]}
              prompt={v.label}
              onSelect={() => onSelectVehicle?.('vehicle-road', v.id)}
            >
              {isBike ? (
                <MovingRoadBikeMesh color={v.color} helmetColor={v.helmetColor} isLit={isLit} />
              ) : (
                <MovingRoadCarMesh color={v.color} roofColor={v.roofColor} type={v.type} isLit={isLit} />
              )}
            </ClickableVehicleWrapper>
          </group>
        );
      })}
    </group>
  );
}
