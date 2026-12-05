import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AlloyWheel, MahindraXUV300 } from './Vehicles';
import { CoupleEyesAndFeatures } from './Couple3D';
import { CINEMATIC_TIMELINE_STATE } from '../../data/cinematicShots';
import { evaluateCarArrivalAtTime } from '../../data/carArrivalPath';

function SteeringWheelAssembly() {
  return (
    <group>
      {/* Outer Grip Rim */}
      <mesh>
        <torusGeometry args={[0.142, 0.017, 10, 24]} />
        <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.2} />
      </mesh>
      {/* Brushed Satin 3-Spoke Core */}
      <mesh position={[0, -0.055, 0]}>
        <boxGeometry args={[0.032, 0.11, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[-0.068, 0.01, 0]} rotation={[0, 0, -0.15]}>
        <boxGeometry args={[0.135, 0.028, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0.068, 0.01, 0]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[0.135, 0.028, 0.018]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.78} roughness={0.25} />
      </mesh>
      {/* Center Horn Pad */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.048, 0.028, 16]} />
        <meshStandardMaterial color="#27272a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.016]}>
        <boxGeometry args={[0.024, 0.012, 0.005]} />
        <meshStandardMaterial color="#e4e4e7" metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
}

/**
 * Animated Couple's Mahindra XUV300 for Cinema Scene 1 (Road Entrance -> Parking Slot).
 * Uses the exact same SUV styling & personalized Manjunath/Kavya avatars with open transparent
 * cabin glass so both driver (male, right-hand RHD seat) and front passenger (female, left seat)
 * are clearly visible through front windshield and side windows.
 */
export default React.memo(function ArrivingCoupleCar({
  active = false,
  avatars = {},
  atmosphereMode = 'night',
  enableExtraLights = true
}) {
  const carRootRef = useRef();
  const suspendedBodyRef = useRef();
  const frontSteerRightRef = useRef();
  const frontSteerLeftRef = useRef();
  const wheelSpinRefs = useRef([]);
  const steeringWheelRef = useRef();
  const interiorCoupleRef = useRef();
  const driverHeadRef = useRef();
  const driverHandsGroupRef = useRef();
  const passengerHeadRef = useRef();
  const interiorLightRef = useRef();

  const manAvatar = useMemo(
    () => ({
      skinTone: avatars?.man?.skinTone || '#b0744c',
      hairColor: avatars?.man?.hairColor || '#141418',
      shirtColor: avatars?.man?.shirtColor || avatars?.man?.suitColor || '#f8f9fa',
      chainColor: avatars?.man?.tieColor || '#d1d5db',
      hasBeard: avatars?.man?.hasBeard !== false
    }),
    [avatars]
  );

  const womanAvatar = useMemo(
    () => ({
      skinTone: avatars?.woman?.skinTone || '#c28960',
      hairColor: avatars?.woman?.hairColor || '#141418',
      sareeColor: avatars?.woman?.dressColor || '#8e1424',
      blouseColor: '#7b1120',
      zariColor: avatars?.woman?.dressAccent || '#d9a456',
      jewelryColor: avatars?.woman?.jewelryColor || '#eab83d'
    }),
    [avatars]
  );

  const isNight = atmosphereMode === 'night';
  const halfWb = 1.3;
  const trackX = 0.84;
  const initialPose = useMemo(
    () => evaluateCarArrivalAtTime(Math.max(0, CINEMATIC_TIMELINE_STATE.elapsedSec || 0)),
    [active]
  );

  useFrame((state) => {
    if (!active || !carRootRef.current) return;

    const elapsed = Math.max(0, CINEMATIC_TIMELINE_STATE.elapsedSec || 0);
    const st = evaluateCarArrivalAtTime(elapsed);
    const t = state.clock.getElapsedTime();

    carRootRef.current.position.set(st.x, st.y, st.z);
    carRootRef.current.rotation.set(0, st.yaw, 0);

    if (suspendedBodyRef.current) {
      suspendedBodyRef.current.rotation.x = st.pitchBounce;
      suspendedBodyRef.current.rotation.z = st.rollLean;
      suspendedBodyRef.current.position.y = -Math.abs(st.rollLean) * 0.14;
    }

    if (frontSteerRightRef.current) frontSteerRightRef.current.rotation.y = st.steerAngle;
    if (frontSteerLeftRef.current) frontSteerLeftRef.current.rotation.y = st.steerAngle;

    for (let i = 0; i < 4; i++) {
      const wRef = wheelSpinRefs.current[i];
      if (wRef) wRef.rotation.x = st.wheelSpin;
    }

    const wheelRotZ = -st.steerAngle * 2.4;
    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = wheelRotZ;
    }

    if (interiorCoupleRef.current) {
      interiorCoupleRef.current.visible = st.showInsideCouple;
    }
    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = st.showInsideCouple
        ? isNight
          ? 1.85
          : 0.9
        : 0.15;
    }

    if (st.showInsideCouple) {
      const idleMicro = Math.sin(t * 2.1) * 0.015;
      if (driverHeadRef.current) {
        driverHeadRef.current.rotation.y = THREE.MathUtils.clamp(st.steerAngle * 0.45, -0.18, 0.18) + idleMicro;
        driverHeadRef.current.rotation.x = 0.04;
      }
      if (driverHandsGroupRef.current) {
        driverHandsGroupRef.current.rotation.z = wheelRotZ * 0.35;
      }
      if (passengerHeadRef.current) {
        passengerHeadRef.current.rotation.y = -0.22 + Math.sin(t * 1.45) * 0.06;
        passengerHeadRef.current.rotation.x = 0.05;
        passengerHeadRef.current.rotation.z = -0.05;
      }
    }
  });

  if (!active) return null;

  return (
    <group
      ref={carRootRef}
      position={[initialPose.x, initialPose.y, initialPose.z]}
      rotation={[0, initialPose.yaw, 0]}
    >
      {/* Four Independent Unsprung Alloy Wheels (Front X = +/-0.84, Z = +1.3 steer; Rear Z = -1.3 fixed) */}
      <group ref={frontSteerRightRef} position={[-trackX, 0.34, halfWb]}>
        <group ref={(el) => { wheelSpinRefs.current[0] = el; }}>
          <AlloyWheel position={[0, 0, 0]} />
        </group>
      </group>
      <group ref={frontSteerLeftRef} position={[trackX, 0.34, halfWb]}>
        <group ref={(el) => { wheelSpinRefs.current[1] = el; }}>
          <AlloyWheel position={[0, 0, 0]} />
        </group>
      </group>
      <group position={[-trackX, 0.34, -halfWb]}>
        <group ref={(el) => { wheelSpinRefs.current[2] = el; }}>
          <AlloyWheel position={[0, 0, 0]} />
        </group>
      </group>
      <group position={[trackX, 0.34, -halfWb]}>
        <group ref={(el) => { wheelSpinRefs.current[3] = el; }}>
          <AlloyWheel position={[0, 0, 0]} />
        </group>
      </group>

      {/* Suspended Chassis, Exterior Shell, Interior Cabin & Couple */}
      <group ref={suspendedBodyRef}>
        <MahindraXUV300 transparentCabin={true} hideWheels={true} />

        {/* Subtle Forward Warm Headlight Illumination Beam Pool */}
        {isNight && enableExtraLights && (
          <pointLight
            position={[0, 0.72, 3.6]}
            color="#fffbeb"
            intensity={2.2}
            distance={8.5}
            decay={2}
          />
        )}

        {/* Warm Interior Dome Fill Light so Both Faces & Outfits Are Clear Through Glass */}
        {enableExtraLights && (
          <pointLight
            ref={interiorLightRef}
            position={[0, 1.43, 0.2]}
            color="#fde68a"
            intensity={isNight ? 1.85 : 0.9}
            distance={3.0}
            decay={2}
          />
        )}

        {/* Open Greenhouse Black A/B/C/D Pillars & Hatch Frame */}
        {[-0.71, 0.71].map((px, idx) => (
          <group key={`pillars_${idx}`}>
            {/* Sloped Front A-Pillar */}
            <mesh position={[px, 1.23, 0.71]} rotation={[-0.68, 0, 0]} castShadow>
              <boxGeometry args={[0.055, 0.67, 0.055]} />
              <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
            </mesh>
            {/* Center B-Pillar */}
            <mesh position={[px * 1.02, 1.24, -0.28]} castShadow>
              <boxGeometry args={[0.05, 0.58, 0.095]} />
              <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
            </mesh>
            {/* Wide Floating C-Pillar & Rear Quarter */}
            <mesh position={[px, 1.24, -1.23]} castShadow>
              <boxGeometry args={[0.055, 0.58, 0.25]} />
              <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
            </mesh>
            {/* Sloped Rear Backglass Frame Post */}
            <mesh position={[px * 0.97, 1.22, -1.49]} rotation={[0.52, 0, 0]} castShadow>
              <boxGeometry args={[0.055, 0.54, 0.055]} />
              <meshStandardMaterial color="#111827" roughness={0.28} metalness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Interior Dark Cabin Floor, Parcel Shelf, Console & Dashboard */}
        <mesh position={[0, 0.965, 0.56]}>
          <boxGeometry args={[1.44, 0.09, 0.34]} />
          <meshStandardMaterial color="#1f2937" roughness={0.75} />
        </mesh>
        {/* Glowing Driver Instrument Cluster Display (Right-Hand Drive X = -0.36) */}
        <mesh position={[-0.36, 1.03, 0.48]}>
          <boxGeometry args={[0.28, 0.09, 0.14]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
        <mesh position={[-0.36, 1.03, 0.405]}>
          <planeGeometry args={[0.23, 0.065]} />
          <meshStandardMaterial color="#0c4a6e" emissive="#38bdf8" emissiveIntensity={0.95} />
        </mesh>
        {/* Center Infotainment Screen */}
        <mesh position={[0, 1.03, 0.42]}>
          <boxGeometry args={[0.21, 0.11, 0.03]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.03, 0.402]}>
          <planeGeometry args={[0.18, 0.085]} />
          <meshStandardMaterial color="#1e293b" emissive="#f59e0b" emissiveIntensity={0.45} />
        </mesh>
        {/* Interior Rear-View Mirror */}
        <mesh position={[0, 1.44, 0.52]}>
          <boxGeometry args={[0.18, 0.048, 0.03]} />
          <meshStandardMaterial color="#18181b" roughness={0.35} />
        </mesh>
        {/* Rear Boot Parcel Shelf & Low Seat Row Backing */}
        <mesh position={[0, 0.95, -1.04]}>
          <boxGeometry args={[1.42, 0.06, 0.72]} />
          <meshStandardMaterial color="#1f2937" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.07, -0.78]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[1.38, 0.24, 0.085]} />
          <meshStandardMaterial color="#27272a" roughness={0.78} />
        </mesh>

        {/* Steering Column & Rotating Steering Wheel (Right Side RHD X = -0.36) */}
        <mesh position={[-0.36, 1.00, 0.39]} rotation={[1.15, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.19, 10]} />
          <meshStandardMaterial color="#18181b" roughness={0.6} />
        </mesh>
        <group ref={steeringWheelRef} position={[-0.36, 1.03, 0.31]} rotation={[-0.4, 0, 0]}>
          <SteeringWheelAssembly />
        </group>

        {/* Front Leatherette Seats with Backrests & Headrests */}
        {[-0.36, 0.36].map((sx, idx) => (
          <group key={`seat_${idx}`} position={[sx, 0.68, -0.02]}>
            <mesh position={[0, 0.06, 0.08]}>
              <boxGeometry args={[0.45, 0.12, 0.44]} />
              <meshStandardMaterial color="#27272a" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.34, -0.14]} rotation={[-0.14, 0, 0]}>
              <boxGeometry args={[0.42, 0.48, 0.095]} />
              <meshStandardMaterial color="#27272a" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.63, -0.18]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[0.21, 0.15, 0.085]} />
              <meshStandardMaterial color="#1f2937" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* ============================================================== */}
        {/* SEATED COUPLE INSIDE CAR (RHD: Male Driver -X, Female Pass +X) */}
        {/* ============================================================== */}
        <group ref={interiorCoupleRef}>
          {/* 1. MALE DRIVER (Manjunath Gouda) on Right Seat (X = -0.36, facing +Z) */}
          <group position={[-0.36, 0.62, 0.01]}>
            {/* White Full-Sleeve Button-Down Shirt Torso */}
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.165, 0.145, 0.40, 14]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
            </mesh>
            {/* Open Shirt Collar V & Silver Pendant Chain */}
            <mesh position={[0, 0.555, 0.02]}>
              <cylinderGeometry args={[0.072, 0.088, 0.04, 12]} />
              <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.51, 0.105]} scale={[0.9, 1.3, 0.4]}>
              <boxGeometry args={[0.052, 0.06, 0.02]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.525, 0.055]} rotation={[0.92, 0, 0]}>
              <torusGeometry args={[0.05, 0.004, 8, 18]} />
              <meshStandardMaterial color={manAvatar.chainColor} metalness={0.92} roughness={0.18} />
            </mesh>

            {/* Driver Arms Extending Smoothly from Seamless Shoulder Pivots to Steering Wheel */}
            <group ref={driverHandsGroupRef} position={[0, 0.41, 0.30]}>
              {[-1, 1].map((side) => (
                <group key={side}>
                  {/* Seamless Shoulder + Upper Sleeve Assembly */}
                  <group position={[side * 0.16, 0.11, -0.282]} rotation={[0.55, 0, side * -0.06]}>
                    <mesh>
                      <sphereGeometry args={[0.049, 10, 10]} />
                      <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
                    </mesh>
                    <mesh position={[0, -0.09, 0.015]}>
                      <cylinderGeometry args={[0.049, 0.043, 0.19, 12]} />
                      <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
                    </mesh>
                  </group>
                  {/* Elbow Joint */}
                  <mesh position={[side * 0.165, 0.005, -0.165]}>
                    <sphereGeometry args={[0.044, 10, 10]} />
                    <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
                  </mesh>
                  {/* Forearm to Wheel Rim */}
                  <mesh position={[side * 0.15, 0.005, -0.085]} rotation={[Math.PI / 2, 0, side * 0.15]}>
                    <cylinderGeometry args={[0.041, 0.035, 0.18, 12]} />
                    <meshStandardMaterial color={manAvatar.shirtColor} roughness={0.48} />
                  </mesh>
                  {/* Hand Gripping 9/3 O'Clock on Wheel Rim */}
                  <mesh position={[side * 0.138, 0.005, 0]}>
                    <sphereGeometry args={[0.036, 10, 10]} />
                    <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
                  </mesh>
                </group>
              ))}
            </group>

            {/* Neck */}
            <mesh position={[0, 0.60, 0.005]}>
              <cylinderGeometry args={[0.052, 0.06, 0.11, 12]} />
              <meshStandardMaterial color={manAvatar.skinTone} roughness={0.78} />
            </mesh>

            {/* Male Head, Facial Features, Beard & Neat Black Hair (Y = 0.715 => car Y = 1.335, well below 1.525 roof) */}
            <group ref={driverHeadRef} position={[0, 0.715, 0.01]}>
              <mesh scale={[0.94, 1.04, 0.98]}>
                <sphereGeometry args={[0.10, 20, 20]} />
                <meshStandardMaterial color={manAvatar.skinTone} roughness={0.74} />
              </mesh>
              {[-0.096, 0.096].map((ex, i) => (
                <mesh key={i} position={[ex, -0.006, 0]} scale={[0.45, 0.9, 0.65]}>
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
                </mesh>
              ))}
              <CoupleEyesAndFeatures
                eyebrowColor={manAvatar.hairColor}
                lipColor="#703d34"
                bindi={false}
                noseRing={false}
              />
              {manAvatar.hasBeard && (
                <group>
                  <mesh position={[0, -0.052, 0.018]} scale={[0.96, 0.72, 1.0]}>
                    <sphereGeometry args={[0.092, 14, 14]} />
                    <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                  </mesh>
                  <mesh position={[0, -0.068, 0.048]} scale={[0.88, 0.78, 0.85]}>
                    <sphereGeometry args={[0.058, 12, 12]} />
                    <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                  </mesh>
                  <mesh position={[0, -0.026, 0.092]} scale={[1.65, 0.45, 0.5]}>
                    <sphereGeometry args={[0.023, 10, 10]} />
                    <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
                  </mesh>
                </group>
              )}
              <mesh position={[0, 0.058, -0.014]} scale={[1.0, 0.86, 1.02]}>
                <sphereGeometry args={[0.104, 16, 16]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.094, 0.022]} scale={[1.12, 0.58, 0.88]}>
                <sphereGeometry args={[0.082, 14, 14]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
              </mesh>
            </group>
          </group>

          {/* 2. FEMALE PASSENGER (Kavya) on Left Front Seat (X = +0.36, facing +Z beside driver) */}
          <group position={[0.36, 0.59, -0.01]}>
            {/* Maroon Silk Saree Blouse & Draped Pallu */}
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.128, 0.115, 0.36, 14]} />
              <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
            </mesh>
            <mesh position={[-0.01, 0.35, 0.015]} rotation={[0.04, 0, 0.56]}>
              <boxGeometry args={[0.15, 0.34, 0.145]} />
              <meshStandardMaterial color={womanAvatar.sareeColor} roughness={0.5} />
            </mesh>
            <mesh position={[0.028, 0.36, 0.02]} rotation={[0.04, 0, 0.56]}>
              <boxGeometry args={[0.022, 0.35, 0.15]} />
              <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
            </mesh>
            {/* Ornate Gold Temple Haram Necklace */}
            <group position={[0, 0.49, 0.05]} rotation={[0.78, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.066, 0.008, 8, 20]} />
                <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.88} roughness={0.22} />
              </mesh>
            </group>
            {/* Graceful Seated Arms & Bangles Resting on Lap */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.145, 0.47, 0]}>
                <mesh position={[0, 0, 0.005]}>
                  <sphereGeometry args={[0.04, 10, 10]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.06, 0.03]} rotation={[-0.45, 0, 0]}>
                  <cylinderGeometry args={[0.038, 0.034, 0.13, 10]} />
                  <meshStandardMaterial color={womanAvatar.blouseColor} roughness={0.5} />
                </mesh>
                <mesh position={[-side * 0.02, -0.15, 0.12]} rotation={[-1.08, 0, side * 0.15]}>
                  <cylinderGeometry args={[0.028, 0.024, 0.18, 10]} />
                  <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
                </mesh>
                {[0, 0.014].map((dy, bi) => (
                  <mesh key={bi} position={[-side * 0.035, -0.185 + dy, 0.19]} rotation={[0.45, 0, 0]}>
                    <torusGeometry args={[0.026, 0.005, 6, 14]} />
                    <meshStandardMaterial
                      color={bi === 1 ? womanAvatar.jewelryColor : '#8e1424'}
                      metalness={bi === 1 ? 0.9 : 0.25}
                      roughness={bi === 1 ? 0.2 : 0.4}
                    />
                  </mesh>
                ))}
                <mesh position={[-side * 0.042, -0.19, 0.215]}>
                  <sphereGeometry args={[0.029, 10, 10]} />
                  <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
                </mesh>
              </group>
            ))}

            {/* Graceful Neck */}
            <mesh position={[0, 0.57, 0]}>
              <cylinderGeometry args={[0.036, 0.042, 0.11, 10]} />
              <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.78} />
            </mesh>

            {/* Female Head, Jhumkas, Bindi, Nose Stud & Flowing Dark Wavy Hair (Y = 0.695 => car Y = 1.285) */}
            <group ref={passengerHeadRef} position={[0, 0.695, 0.005]}>
              <mesh scale={[0.95, 1.02, 0.96]}>
                <sphereGeometry args={[0.095, 20, 20]} />
                <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.72} />
              </mesh>
              <CoupleEyesAndFeatures
                eyebrowColor={womanAvatar.hairColor}
                lipColor="#8e2430"
                bindi={true}
                noseRing={true}
                goldColor={womanAvatar.jewelryColor}
              />
              {[-0.094, 0.094].map((ex, i) => (
                <group key={i} position={[ex, -0.012, 0.004]}>
                  <mesh>
                    <sphereGeometry args={[0.0085, 8, 8]} />
                    <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, -0.016, 0]}>
                    <coneGeometry args={[0.013, 0.022, 10]} />
                    <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
                  </mesh>
                </group>
              ))}
              <mesh position={[-0.04, 0.054, 0.012]} rotation={[0, 0, 0.34]} scale={[0.92, 0.7, 1.0]}>
                <sphereGeometry args={[0.064, 12, 12]} />
                <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
              </mesh>
              <mesh position={[0.04, 0.054, 0.012]} rotation={[0, 0, -0.34]} scale={[0.92, 0.7, 1.0]}>
                <sphereGeometry args={[0.064, 12, 12]} />
                <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.038, -0.026]}>
                <sphereGeometry args={[0.10, 14, 14]} />
                <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.14, -0.072]} rotation={[0.14, 0, 0]} scale={[1.2, 1, 0.62]}>
                <cylinderGeometry args={[0.062, 0.082, 0.28, 12]} />
                <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Transparent Tinted Automotive Glass Panels (rendered after interior geometry) */}
        <mesh position={[0, 1.22, 0.72]} rotation={[-0.68, 0, 0]} renderOrder={4}>
          <boxGeometry args={[1.38, 0.64, 0.018]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            metalness={0.12}
            roughness={0.06}
            clearcoat={1}
            transparent
            opacity={0.17}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 1.22, -1.50]} rotation={[0.52, 0, 0]} renderOrder={4}>
          <boxGeometry args={[1.32, 0.50, 0.018]} />
          <meshPhysicalMaterial
            color="#cbd5e1"
            metalness={0.18}
            roughness={0.08}
            clearcoat={1}
            transparent
            opacity={0.24}
            depthWrite={false}
          />
        </mesh>
        {[-0.735, 0.735].map((sx, idx) => (
          <mesh key={`glass_side_${idx}`} position={[sx, 1.24, -0.38]} renderOrder={4}>
            <boxGeometry args={[0.014, 0.44, 1.62]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              metalness={0.1}
              roughness={0.06}
              clearcoat={1}
              transparent
              opacity={0.16}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
});
