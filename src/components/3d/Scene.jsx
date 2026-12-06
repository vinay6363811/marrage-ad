import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import House from './House';
import Garden from './Garden';
import Village from './Village';
import Couple3D from './Couple3D';
import ArrivingCoupleCar from './ArrivingCoupleCar';
import RidingCoupleBike from './RidingCoupleBike';
import FirstPersonControls from './FirstPersonControls';
import RealWorldSky from './RealWorldSky';
import VillageFireworks from './VillageFireworks';
import { resolveQualityPreset } from '../../utils/deviceTier';

// Silent low-end performance guard: automatically steps quality down if sustained frame times stay heavy
function PerformanceWatchdog({ qualityTier, onAutoDowngrade }) {
  const trackerRef = useRef({ accDt: 0, frames: 0, warmupMs: performance.now() });

  useEffect(() => {
    trackerRef.current = { accDt: 0, frames: 0, warmupMs: performance.now() };
  }, [qualityTier]);

  useFrame((_, delta) => {
    if (qualityTier === 'low' || !onAutoDowngrade) return;
    if (performance.now() - trackerRef.current.warmupMs < 2200) return;

    trackerRef.current.accDt += Math.min(delta, 0.2);
    trackerRef.current.frames += 1;
    if (trackerRef.current.frames >= 45) {
      const avgDt = trackerRef.current.accDt / trackerRef.current.frames;
      trackerRef.current.accDt = 0;
      trackerRef.current.frames = 0;
      if (avgDt > 0.085) {
        onAutoDowngrade();
      }
    }
  });

  return null;
}

export default function Scene({
  viewMode = 'village-aerial',
  atmosphereMode = 'night',
  isFireworksActive = false,
  canRevealWish = true,
  qualityTier = 'medium',
  onAutoDowngradeQuality,
  isInHouse,
  isTransitioning,
  isModalOpen,
  doorsState,
  onToggleDoor,
  onAutoOpenDoor,
  onAutoCloseDoor,
  memories,
  onSelectMemory,
  onOpenLoveLetter,
  profile,
  onHoverInteract,
  onInteract,
  mobileInput,
  activeRoom,
  onRoomChange,
  teleportTarget,
  onTeleportComplete,
  tvVideo = null,
  isTvOn = true,
  onToggleTvPower,
  onToggleTvPlay,
  onToggleTvMute,
  onOpenTvModal,
  frameFocusTarget = null,
  frameZoom = 0,
  onChangeFrameZoom,
  onClearFrameFocus,
  focusedFrameId = null,
  onStepGalleryFrame,
  trackedVehicleId = null,
  onSelectVehicle,
  cinematicShots = [],
  cinematicShot = null,
  isCinematicPlaying = true,
  cinematicSeekReq = null,
  onCinematicShotChange,
  onCinematicComplete,
  isCinematicTvEnded = false,
  onCinematicTvFinished
}) {
  const qualityPreset = resolveQualityPreset(qualityTier);
  const isCinematic = viewMode === 'cinematic-film';
  const showCeilingAndRoof = viewMode !== 'dollhouse' && viewMode !== 'aerial' && viewMode !== 'village-top';
  const isInteriorFocus = isCinematic
    ? Boolean(cinematicShot?.insideHouse)
    : isInHouse &&
      !isTransitioning &&
      (viewMode === 'first-person' || viewMode === 'tv-watch') &&
      activeRoom !== 'Garden' &&
      activeRoom !== 'Front Porch';
  const animateExterior = !isInteriorFocus;
  const isCinematicPaused = isCinematic && !isCinematicPlaying;
  const animateTvReel = isCinematic
    ? Boolean(cinematicShot?.tvOn) && isCinematicPlaying
    : !isTransitioning &&
      (viewMode === 'tv-watch' ||
        viewMode === 'room-living' ||
        viewMode === 'room-corner' ||
        (viewMode === 'first-person' && isInHouse && activeRoom === 'Lovely Living Room'));
  const showOutsideCouple = isCinematic
    ? Boolean(cinematicShot?.showOutsideCouple) && !cinematicShot?.coupleWalkRange
    : viewMode === 'couple-entrance' ||
      viewMode === 'exterior-orbit' ||
      viewMode === 'village-aerial' ||
      isTransitioning;
  const showWalkingCouple = isCinematic && Boolean(cinematicShot?.coupleWalkRange);
  const showSeatedCouple = isCinematic
    ? Boolean(cinematicShot?.showSeatedCouple) && !showWalkingCouple
    : !showOutsideCouple &&
      (isInHouse ||
        viewMode === 'tv-watch' ||
        viewMode === 'room-living' ||
        viewMode === 'dollhouse' ||
        viewMode === 'aerial');

  const isWindowlessGallery = isCinematic
    ? String(cinematicShot?.id || '').startsWith('gallery')
    : viewMode === 'room-gallery' || (isInHouse && viewMode === 'first-person' && activeRoom === 'Memory Gallery');
  const showGarden = !isWindowlessGallery;
  const showVillage = !(qualityPreset.lowEndMode && isInteriorFocus) && !isWindowlessGallery;

  return (
    <Canvas
      dpr={qualityPreset.dpr}
      shadows={qualityPreset.shadows}
      frameloop={isModalOpen && !isCinematic ? 'demand' : 'always'}
      camera={{ fov: 68, near: 0.25, far: 240, position: [22.93, 35.4, 45.54] }}
      className="w-full h-full"
      gl={{
        antialias: qualityPreset.antialias,
        powerPreference: qualityPreset.lowEndMode ? 'default' : 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: atmosphereMode === 'night' ? 0.96 : 1.02
      }}
    >
      <PerformanceWatchdog qualityTier={qualityTier} onAutoDowngrade={onAutoDowngradeQuality} />

      {/* Realistic Atmospheric Sky Dome, Sunlight, Clouds, Birds & IBL Reflections */}
      <RealWorldSky
        atmosphereMode={atmosphereMode}
        qualityPreset={qualityPreset}
        isInteriorFocus={isInteriorFocus}
      />

      {/* 3D Couple Standing Outside Entrance Porch showing the house together */}
      <Couple3D
        position={[0, 0.1, 7.7]}
        pose="standing"
        manName={profile.manName}
        womanName={profile.womanName}
        avatars={profile.avatars}
        isWalking={isTransitioning}
        visible={showOutsideCouple}
        hideFloatingHeart={isCinematic}
      />

      {/* 3D Couple Sitting Together on Living Room Sofa */}
      <Couple3D
        position={[-1.75, 0, 1.25]}
        pose="seated"
        manName={profile.manName}
        womanName={profile.womanName}
        avatars={profile.avatars}
        visible={showSeatedCouple}
      />

      {/* Animated Couple Walking Into Hall & Sitting Together on Sofa */}
      <Couple3D
        position={[0, 0.1, 7.7]}
        pose="walking-to-sofa"
        manName={profile.manName}
        womanName={profile.womanName}
        avatars={profile.avatars}
        visible={showWalkingCouple}
      />

      {/* Complete 3D House Layout & Interior */}
      <House
        memories={memories}
        onSelectMemory={onSelectMemory}
        focusedFrameId={focusedFrameId}
        onStepGalleryFrame={onStepGalleryFrame}
        onOpenLoveLetter={onOpenLoveLetter}
        doorsState={doorsState}
        onToggleDoor={onToggleDoor}
        showCeilingAndRoof={showCeilingAndRoof}
        tvVideo={tvVideo}
        isTvOn={isTvOn}
        onToggleTvPower={onToggleTvPower}
        onToggleTvPlay={onToggleTvPlay}
        onToggleTvMute={onToggleTvMute}
        onOpenTvModal={onOpenTvModal}
        atmosphereMode={atmosphereMode}
        qualityPreset={qualityPreset}
        animateTvReel={animateTvReel}
        isCinematicFilm={isCinematic}
        isCinematicPaused={isCinematicPaused}
        onCinematicTvFinished={onCinematicTvFinished}
      />

      {/* Lush Surrounding Real-Life Garden */}
      <Garden
        atmosphereMode={atmosphereMode}
        qualityPreset={qualityPreset}
        animate={animateExterior}
        onSelectVehicle={onSelectVehicle}
        visible={showGarden}
        hideStaticParkedCar={isCinematic}
        hideStaticParkedBike={isCinematic && Boolean(cinematicShot?.isBikeRide)}
      />

      {/* Cozy Real-Life Village, Farms & Mountain Horizon */}
      <Village
        atmosphereMode={atmosphereMode}
        qualityPreset={qualityPreset}
        animate={animateExterior}
        onSelectVehicle={onSelectVehicle}
        visible={showVillage}
        hideFrontRoadTraffic={
          isCinematic &&
          (Boolean(cinematicShot?.isCarArrival) || Boolean(cinematicShot?.isBikeRide))
        }
      />

      {/* Cinematic Couple Car Arrival (Road to Parking Slot) */}
      <ArrivingCoupleCar
        active={isCinematic && showGarden}
        avatars={profile.avatars}
        atmosphereMode={atmosphereMode}
        enableExtraLights={qualityPreset.enableExtraLights}
      />

      {/* Appended Cinematic Hero XPulse 200 Motorcycle Riding Finale */}
      <RidingCoupleBike
        active={isCinematic && Boolean(cinematicShot?.isBikeRide)}
        bikeStartSec={cinematicShot?.bikeStartSec || 0}
        avatars={profile.avatars}
        atmosphereMode={atmosphereMode}
        enableExtraLights={qualityPreset.enableExtraLights}
      />

      {/* Village Sky Fireworks & Illuminated Anniversary Display */}
      <VillageFireworks
        active={isFireworksActive && (viewMode === 'village-aerial' || (isCinematic && Boolean(cinematicShot?.fireworks)))}
        canRevealWish={canRevealWish}
        qualityPreset={qualityPreset}
      />

      {/* First-Person POV & Orbit Overview Controls Engine */}
      <FirstPersonControls
        viewMode={viewMode}
        isInHouse={isInHouse}
        isTransitioning={isTransitioning}
        isModalOpen={isModalOpen}
        doorsState={doorsState}
        onAutoOpenDoor={onAutoOpenDoor}
        onAutoCloseDoor={onAutoCloseDoor}
        onHoverInteract={onHoverInteract}
        onInteract={onInteract}
        mobileInput={mobileInput}
        activeRoom={activeRoom}
        onRoomChange={onRoomChange}
        teleportTarget={teleportTarget}
        onTeleportComplete={onTeleportComplete}
        frameFocusTarget={frameFocusTarget}
        frameZoom={frameZoom}
        onChangeFrameZoom={onChangeFrameZoom}
        onClearFrameFocus={onClearFrameFocus}
        trackedVehicleId={trackedVehicleId}
        cinematicShots={cinematicShots}
        isCinematicPlaying={isCinematicPlaying}
        cinematicSeekReq={cinematicSeekReq}
        onCinematicShotChange={onCinematicShotChange}
        onCinematicComplete={onCinematicComplete}
        tvVideo={tvVideo}
        isCinematicTvEnded={isCinematicTvEnded}
      />
    </Canvas>
  );
}
