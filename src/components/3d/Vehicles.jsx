import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getStonePavingTexture } from '../../utils/textures';
import HeroXPulse200 from './HeroXPulse200';
import { AlloyWheel, MahindraXUV300 } from './MahindraXUV300';

export { AlloyWheel, HeroXPulse200, MahindraXUV300 };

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
 * Paved Concrete Car & Bike Parking Slot outside the house,
 * connected to the Village Main Avenue with wheel stops, stall stripes & vehicles.
 */
export function ParkingBay({
  position = [18.6, -0.09, 21.8],
  atmosphereMode = 'day',
  onSelectVehicle,
  hideStaticCar = false,
  hideStaticBike = false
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
      {!hideStaticBike && (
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
      )}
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
