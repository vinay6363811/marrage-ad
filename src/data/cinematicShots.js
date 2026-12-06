/**
 * Continuous Night-Show Cinema Camera Director Script for "Our Love Story – A Home Full of Memories".
 * - Stays strictly in Night Show mode throughout (no day/night lighting switches).
 * - Animates the couple actually walking into the Hall and sitting down on the sofa before TV plays.
 * - Keeps TV OFF outside and while walking in; powers ON when seated on sofa and plays full TV video.
 * - Stops smoothly 1.0s at every individual PhotoFrame (all 33 frames) and 2.5s at Top Village & Room Corner views.
 */
import { GALLERY_FRAME_SLOTS, GALLERY_GROUP_OFFSET } from './galleryFrames.js';
import {
  ANGLE_1_END,
  ANGLE_2_END,
  ANGLE_3_END,
  ANGLE_4_END,
  ANGLE_5_END,
  ANGLE_6_END,
  CAR_ARRIVAL_DRIVE_END,
  EXIT_MALE_END,
  WALK_MALE_TO_DOOR_END,
  OPEN_FEMALE_DOOR_END,
  EXIT_FEMALE_END,
  CAR_ARRIVAL_TOTAL_SEC,
  evaluateCarArrivalAtTime
} from './carArrivalPath.js';
import {
  evaluateBikeRideAtTime,
  getBikeRideShotSpecs
} from './bikeRidePath.js';

export const CINEMATIC_COUPLE_WALK = {
  active: false,
  progress: 0
};

export const CINEMATIC_TRANSITION_FX = {
  intensity: 0,
  bankDir: 1
};

export const CINEMATIC_TIMELINE_STATE = {
  elapsedSec: 0,
  shotLocalSec: 0,
  shotId: null,
  songSec: 0
};

const CLOSED_DOORS = {
  mainDoor: false,
  bedroomDoor: false,
  galleryDoor: false,
  celebrationDoor: false,
  dreamsDoor: false
};

function getGalleryWorldCamAndTarget(slot, distOverride = null) {
  const fx = slot.pos[0] + GALLERY_GROUP_OFFSET[0];
  const fy = slot.pos[1] + GALLERY_GROUP_OFFSET[1];
  const fz = slot.pos[2] + GALLERY_GROUP_OFFSET[2];
  const ry = slot.rot[1] || 0;
  const nx = Math.round(Math.sin(ry));
  const nz = Math.round(Math.cos(ry));
  const archExtra = slot.variant === 'arched' ? 0.22 : 0;
  const dist =
    distOverride ?? Number(Math.max(1.70, ((slot.h || 1.5) + archExtra) * 1.15).toFixed(2));
  return {
    framePos: [fx, fy, fz],
    camPos: [Number((fx + nx * dist).toFixed(2)), Number(fy.toFixed(2)), Number((fz + nz * dist).toFixed(2))]
  };
}

export function buildCinematicShots(profile = {}) {
  const manName = profile.manName || 'Manjunath Gouda';
  const womanName = profile.womanName || 'Kavya';
  const anniversaryDate = profile.anniversaryDate || 'Feb 08';

  const evalShotBounds = (tStart, tEnd, cfg) => {
    const a = evaluateCarArrivalAtTime(tStart);
    const b = evaluateCarArrivalAtTime(tEnd);
    pushShot({
      isCarArrival: true,
      useCarArrivalCamera: true,
      fireworks: true,
      insideHouse: false,
      showOutsideCouple: false,
      duration: Number((tEnd - tStart).toFixed(2)),
      camStart: [...a.camPos],
      camEnd: [...b.camPos],
      lookStart: [...a.camLook],
      lookEnd: [...b.camLook],
      fov: b.fov || 54,
      ...cfg
    });
  };

  const arrivalInit = evaluateCarArrivalAtTime(0);

  const rawShots = [];
  let prevCam = [...arrivalInit.camPos];
  let prevLook = [...arrivalInit.camLook];

  const pushShot = (cfg) => {
    const camStart = cfg.camStart || prevCam;
    const lookStart = cfg.lookStart || prevLook;
    rawShots.push({
      atmosphere: 'night',
      fireworks: false,
      canRevealWish: true,
      insideHouse: true,
      tvOn: false,
      showOutsideCouple: false,
      showSeatedCouple: false,
      coupleWalkRange: null,
      cameraPaused: false,
      showQuotation: false,
      doors: { ...CLOSED_DOORS },
      holdStart: 0,
      holdEnd: 0,
      fov: 58,
      ...cfg,
      camStart,
      lookStart
    });
    prevCam = cfg.camEnd;
    prevLook = cfg.lookEnd;
  };

  // =========================================================================
  // SCENE 1: 7-ANGLE CAR ARRIVAL + EXIT + DOOR COURTESY + ENTRANCE FINALE
  // =========================================================================
  evalShotBounds(0, ANGLE_1_END, {
    id: 'car-arrival-1-front-wide',
    title: 'Angle 1 – Front Wide Shot',
    subtitleTitle: `${manName.toUpperCase()} ♥ ${womanName.toUpperCase()}`,
    subtitleLine: `Arriving Together — Front Wide View Along Village Entrance Road`
  });

  evalShotBounds(ANGLE_1_END, ANGLE_2_END, {
    id: 'car-arrival-2-front-three-quarter',
    title: 'Angle 2 – Front Three-Quarter Shot',
    subtitleTitle: 'ARRIVING AT DUSK',
    subtitleLine: `Diagonal Front-Left View Along Main Village Avenue`
  });

  evalShotBounds(ANGLE_2_END, ANGLE_3_END, {
    id: 'car-arrival-3-side-tracking',
    title: 'Angle 3 – Side Tracking Shot',
    subtitleTitle: 'DRIVING BESIDE EACH OTHER',
    subtitleLine: `${manName} Steering & ${womanName} in Front Passenger Seat`
  });

  evalShotBounds(ANGLE_3_END, ANGLE_4_END, {
    id: 'car-arrival-4-interior-dash',
    title: 'Angle 4 – Interior Dashboard View',
    subtitleTitle: 'INSIDE THE DRIVE',
    subtitleLine: `Dashboard Camera — Natural Expressions & Hands Guiding the Wheel`
  });

  evalShotBounds(ANGLE_4_END, ANGLE_5_END, {
    id: 'car-arrival-5-interior-passenger',
    title: 'Angle 5 – Passenger-Side Interior View',
    subtitleTitle: 'QUIET SMILES TOGETHER',
    subtitleLine: `Passenger-Side Interior View Across the Cabin`
  });

  evalShotBounds(ANGLE_5_END, ANGLE_6_END, {
    id: 'car-arrival-6-top-aerial',
    title: 'Angle 6 – Top-Down Aerial View',
    subtitleTitle: 'TURNING TOWARD HOME',
    subtitleLine: `Overhead Aerial View Turning Into the Illuminated Driveway`
  });

  evalShotBounds(ANGLE_6_END, CAR_ARRIVAL_DRIVE_END, {
    id: 'car-arrival-7-rear-park',
    title: 'Angle 7 – Rear Follow & Parking',
    subtitleTitle: 'PARKING AT HOME',
    subtitleLine: `Rear Follow Camera — Entering the Designated Parking Slot • ${anniversaryDate}`
  });

  evalShotBounds(CAR_ARRIVAL_DRIVE_END, EXIT_MALE_END, {
    id: 'car-exit-male',
    title: 'Step 1 – Male Exits the Car',
    subtitleTitle: `${manName.toUpperCase()} STEPS OUT`,
    subtitleLine: `Releasing the Wheel, Opening Driver Door, Stepping Out & Closing Door`
  });

  evalShotBounds(EXIT_MALE_END, WALK_MALE_TO_DOOR_END, {
    id: 'car-walk-male-to-door',
    title: 'Step 2 – Walking to Her Door',
    subtitleTitle: 'CHIVALROUS MOMENT',
    subtitleLine: `${manName} Walking Around the Front to ${womanName}'s Passenger Door`
  });

  evalShotBounds(WALK_MALE_TO_DOOR_END, OPEN_FEMALE_DOOR_END, {
    id: 'car-open-female-door',
    title: 'Step 3 – Opening Her Door',
    subtitleTitle: 'LADIES FIRST',
    subtitleLine: `${manName} Reaching the Handle & Opening ${womanName}'s Door`
  });

  evalShotBounds(OPEN_FEMALE_DOOR_END, EXIT_FEMALE_END, {
    id: 'car-exit-female',
    title: 'Step 4 – Female Exits the Car',
    subtitleTitle: `${womanName.toUpperCase()} STEPS OUT`,
    subtitleLine: `${womanName} Stepping Out Beside ${manName}`
  });

  evalShotBounds(EXIT_FEMALE_END, CAR_ARRIVAL_TOTAL_SEC, {
    id: 'couple-walk-toward-house',
    title: 'Step 5 – Walking Toward the House',
    subtitleTitle: 'WALKING TOGETHER',
    subtitleLine: `Taking 4 Synchronized Steps Together Toward the House • ${anniversaryDate}`
  });

  // 2. Scene 2 – Slow Elevated Village Overview (Cottages, Roads, Greenery & Night Fireworks)
  pushShot({
    id: 'village-overview-night',
    title: 'Night Village Overview',
    subtitleTitle: 'VILLAGE NIGHT PANORAMA',
    subtitleLine: 'Elevated slow aerial view across cottages, avenues, trees, garden & night sky',
    duration: 9.5,
    holdEnd: 2.5,
    fireworks: true,
    insideHouse: false,
    showOutsideCouple: true,
    camEnd: [11.0, 29.0, 44.0],
    lookEnd: [0.0, 2.8, 10.0],
    fov: 64
  });

  // 3. Scene 3 – House Entrance Approach from Driveway up to Open Front Porch
  pushShot({
    id: 'driveway-and-porch-night',
    title: 'House Entrance Approach',
    subtitleTitle: 'ARRIVING HOME AT NIGHT',
    subtitleLine: `Descending smoothly toward the entrance walkway where ${manName} & ${womanName} await`,
    duration: 6.0,
    fireworks: true,
    insideHouse: false,
    showOutsideCouple: true,
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [0, 1.9, 10.6],
    lookEnd: [0, 1.45, 7.2],
    fov: 58
  });

  // 3a. Fly straight down center of open Entrance Doors right behind Couple (TV still OFF)
  pushShot({
    id: 'couple-enter-main-doorway',
    title: 'Couple Entering Main Doors',
    subtitleTitle: 'STEPPING INSIDE TOGETHER',
    subtitleLine: `${manName} & ${womanName} stepping through the centered open double doors into the Hall`,
    duration: 2.8,
    insideHouse: true,
    coupleWalkRange: [0, 0.24],
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [0.0, 1.85, 3.6],
    lookEnd: [0.15, 1.28, 1.6],
    fov: 56
  });

  // 3b. Pan Inside Open Hall Watching Couple Walk Along Sofa Aisle (TV still OFF)
  pushShot({
    id: 'couple-walking-inside-hall',
    title: 'Couple Walking Into Hall',
    subtitleTitle: 'WALKING INTO THE LIVING HALL',
    subtitleLine: `${manName} & ${womanName} walking together inside the grand living hall toward the sofa`,
    duration: 3.0,
    insideHouse: true,
    coupleWalkRange: [0.24, 0.46],
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [2.35, 1.85, 2.5],
    lookEnd: [0.45, 1.18, 0.85],
    fov: 56
  });

  // 4. Couple Walking Across Hall to Sofa & Sitting Down Together (TV stays OFF until seated)
  pushShot({
    id: 'couple-walking-to-sofa-and-sit',
    title: 'Couple Walking & Sitting on Sofa',
    subtitleTitle: 'SITTING TOGETHER ON SOFA',
    subtitleLine: 'Walking across the living hall to sit closely together on the sofa before TV begins',
    duration: 5.8,
    insideHouse: true,
    coupleWalkRange: [0.46, 1.0],
    doors: { ...CLOSED_DOORS },
    camEnd: [0.65, 1.75, -1.95],
    lookEnd: [-1.75, 1.12, 1.15],
    fov: 56
  });

  // 5. Couple Seated in Embrace -> TV Powers ON & Plays!
  pushShot({
    id: 'couple-sofa-tv-starts',
    title: 'Seated Together — TV Turns On',
    subtitleTitle: 'COZY SOFA CUDDLE & TV ON',
    subtitleLine: 'Now comfortably seated together — turning on the TV for their celebration video',
    duration: 4.5,
    insideHouse: true,
    tvOn: true,
    showSeatedCouple: true,
    camEnd: [-1.85, 2.22, 2.8],
    lookEnd: [-1.85, 2.45, -4.82],
    fov: 56
  });

  // 6. Full Video Playback on Giant Living Hall TV
  pushShot({
    id: 'tv-full-video-playback',
    title: 'Watching Full Video on TV',
    subtitleTitle: 'FULL VIDEO PLAYING ON TV',
    subtitleLine: 'Watching the full love-story video cleanly on the big living hall television',
    duration: 13.5,
    waitForFullTvVideo: true,
    insideHouse: true,
    tvOn: true,
    showSeatedCouple: true,
    camEnd: [-1.85, 2.44, -0.75],
    lookEnd: [-1.85, 2.5, -4.82]
  });

  // 7. Living Hall PhotoFrames (1.0s transition + 1.0s close clear hold) + Hall Corner POP Ceiling (0.5s hold)
  const hallFrames = [
    { id: 'lr-frame-3', title: 'Hall West Frame (3)', subtitleLine: 'Living Hall West Wall Couple Portrait', camEnd: [-3.1, 2.2, -2.5], lookEnd: [-5.05, 2.2, -2.5], move: 1.0 },
    { id: 'lr-frame-1', title: 'Hall Entrance Frame (1)', subtitleLine: 'Living Hall Entrance Frame 1', camEnd: [-2.15, 2.2, 2.9], lookEnd: [-2.15, 2.2, 4.85], move: 1.0 },
    { id: 'lr-frame-2', title: 'Hall Entrance Frame (2)', subtitleLine: 'Living Hall Entrance Frame 2', camEnd: [2.15, 2.2, 2.9], lookEnd: [2.15, 2.2, 4.85], move: 1.0 }
  ];
  hallFrames.forEach((f) => {
    pushShot({
      id: f.id,
      title: f.title,
      subtitleTitle: 'LIVING HALL PORTRAITS',
      subtitleLine: f.subtitleLine,
      duration: f.move + 1.0,
      holdEnd: 1.0,
      frameTransitionFx: true,
      tvOn: true,
      showSeatedCouple: true,
      camEnd: f.camEnd,
      lookEnd: f.lookEnd,
      fov: 52
    });
  });

  pushShot({
    id: 'hall-corner-pop-ceiling',
    title: 'Hall Corner & POP Ceiling View',
    subtitleTitle: 'HALL CORNER OVERVIEW',
    subtitleLine: 'High corner perspective across POP ceiling cove, sofa & living hall',
    duration: 1.5,
    holdEnd: 0.5,
    tvOn: true,
    showSeatedCouple: true,
    camEnd: [4.15, 3.6, 3.75],
    lookEnd: [-1.2, 2.35, -1.5],
    fov: 62
  });

  pushShot({
    id: 'lr-frame-4',
    title: 'Hall East Frame (4)',
    subtitleTitle: 'LIVING HALL EAST PORTRAIT',
    subtitleLine: 'Viewing Living Hall East Wall couple frame clearly',
    duration: 2.0,
    holdEnd: 1.0,
    frameTransitionFx: true,
    tvOn: true,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [3.1, 2.2, 0.25],
    lookEnd: [5.05, 2.2, 0.25],
    fov: 52
  });

  // 8. Entering Memory Gallery Doorway -> ALL 20 Gallery PhotoFrames (1.0s frame-to-frame move + 1.0s close hold) + Corner View (2.5s delay)
  pushShot({
    id: 'hall-approach-gallery-door',
    title: 'Aligning With Memory Gallery Door',
    subtitleTitle: 'APPROACHING MEMORY GALLERY',
    subtitleLine: 'Stepping centered into the Hall vestibule before the open Gallery doorway',
    duration: 2.0,
    tvOn: true,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [3.3, 1.85, -2.5],
    lookEnd: [3.3, 1.9, -6.8]
  });

  pushShot({
    id: 'hall-to-gallery-door',
    title: 'Entering Memory Gallery Doorway',
    subtitleTitle: 'ENTERING MEMORY GALLERY',
    subtitleLine: 'Moving straight past the wall clock through the centered Memory Gallery doorway',
    duration: 2.6,
    tvOn: false,
    showSeatedCouple: false,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [3.3, 1.9, -7.8],
    lookEnd: [0.85, 2.14, -5.15]
  });

  const slotsMap = Object.fromEntries(GALLERY_FRAME_SLOTS.map((s) => [s.id, s]));
  const addGallerySegment = (slotId, tourNum, moveSec = 1.0) => {
    const slot = slotsMap[slotId];
    if (!slot) return;
    const { framePos, camPos } = getGalleryWorldCamAndTarget(slot);
    pushShot({
      id: `gallery-${slotId.toLowerCase()}`,
      title: `Memory Gallery Frame ${tourNum} / 20`,
      subtitleTitle: `MEMORY GALLERY • FRAME ${tourNum} OF 20`,
      subtitleLine: 'Close perpendicular 4K portrait view',
      duration: moveSec + 1.0,
      holdEnd: 1.0,
      frameTransitionFx: true,
      doors: { ...CLOSED_DOORS, galleryDoor: true },
      camEnd: camPos,
      lookEnd: framePos,
      fov: 52
    });
  };

  // South Wall right-to-left upon entering (MG_FRAME_20 -> 19 -> 18)
  addGallerySegment('MG_FRAME_20', 1, 1.0);
  addGallerySegment('MG_FRAME_19', 2, 1.0);
  addGallerySegment('MG_FRAME_18', 3, 1.0);

  // West Wall bottom-to-top (MG_FRAME_6 -> 5 -> 4 -> 3 -> 2 -> 1)
  addGallerySegment('MG_FRAME_6', 4, 1.0);
  addGallerySegment('MG_FRAME_5', 5, 1.0);
  addGallerySegment('MG_FRAME_4', 6, 1.0);
  addGallerySegment('MG_FRAME_3', 7, 1.0);
  addGallerySegment('MG_FRAME_2', 8, 1.0);
  addGallerySegment('MG_FRAME_1', 9, 1.0);

  // North Hero Wall left-to-right (MG_FRAME_7 -> 8 -> 9 -> 10 -> 11)
  addGallerySegment('MG_FRAME_7', 10, 1.0);
  addGallerySegment('MG_FRAME_8', 11, 1.0);
  addGallerySegment('MG_FRAME_9', 12, 1.0);
  addGallerySegment('MG_FRAME_10', 13, 1.0);
  addGallerySegment('MG_FRAME_11', 14, 1.0);

  // High Gallery Corner & Mysterious Celestial Relic View (2.5s hold!)
  pushShot({
    id: 'gallery-corner-and-crystal-heart',
    title: 'Gallery Corner & Mystery Relic View',
    subtitleTitle: 'MYSTERY RELIC & GALLERY OVERVIEW',
    subtitleLine: 'High corner overview framing the levitating Astral Mystery Relic & 20-frame Memory Gallery (2.5s hold)',
    duration: 4.8,
    holdEnd: 2.5,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [4.05, 3.45, -19.1],
    lookEnd: [0, 1.75, -12.8],
    fov: 62
  });

  // East Wall top-to-bottom returning to exit (MG_FRAME_12 -> 13 -> 14 -> 15 -> 16 -> 17)
  addGallerySegment('MG_FRAME_12', 15, 1.0);
  addGallerySegment('MG_FRAME_13', 16, 1.0);
  addGallerySegment('MG_FRAME_14', 17, 1.0);
  addGallerySegment('MG_FRAME_15', 18, 1.0);
  addGallerySegment('MG_FRAME_16', 19, 1.0);
  addGallerySegment('MG_FRAME_17', 20, 1.0);

  // 9. Exit Memory Gallery Straight Out Doorway -> Align & Enter Master Bedroom -> Clean Exit + Frame Rotation
  pushShot({
    id: 'gallery-exit-align',
    title: 'Aligning at Gallery Exit Door',
    subtitleTitle: 'EXITING MEMORY GALLERY',
    subtitleLine: 'Aligning dead-center behind the open Memory Gallery doorway',
    duration: 1.8,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [3.3, 1.85, -7.2],
    lookEnd: [3.3, 1.85, -2.0]
  });

  pushShot({
    id: 'exit-gallery-doorway',
    title: 'Exiting Memory Gallery -> Hall',
    subtitleTitle: 'RETURNING TO LIVING HALL',
    subtitleLine: 'Passing straight through the centered Memory Gallery doorway into the Hall',
    duration: 2.4,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, galleryDoor: true },
    camEnd: [3.3, 1.85, -2.4],
    lookEnd: [-2.8, 1.85, 0]
  });

  pushShot({
    id: 'hall-approach-bedroom-door',
    title: 'Approaching Master Bedroom Door',
    subtitleTitle: 'APPROACHING MASTER BEDROOM',
    subtitleLine: 'Crossing the Living Hall toward the closed Master Bedroom doorway',
    duration: 2.0,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS },
    camEnd: [-2.6, 1.85, 0],
    lookEnd: [-5.4, 1.75, 0],
    fov: 54
  });

  pushShot({
    id: 'bedroom-door-open-near',
    title: 'Opening Master Bedroom Door',
    subtitleTitle: 'ENTERING MASTER BEDROOM',
    subtitleLine: 'Stepping close as the Master Bedroom door swings cleanly open',
    duration: 1.0,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-3.4, 1.85, 0],
    lookEnd: [-8.4, 1.85, 0],
    fov: 54
  });

  pushShot({
    id: 'hall-to-bedroom-door',
    title: 'Entering Master Bedroom Doorway',
    subtitleTitle: 'WALKING INTO MASTER BEDROOM',
    subtitleLine: 'Gliding straight through the open Master Bedroom doorway into the room',
    duration: 2.3,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-7.3, 1.85, 0],
    lookEnd: [-10.8, 1.85, 0],
    fov: 54
  });

  pushShot({
    id: 'bedroom-wardrobe-clothes',
    title: 'Bedroom Stocked Glass Wardrobe',
    subtitleTitle: 'MASTER BEDROOM WARDROBE',
    subtitleLine: 'Full showcase view of the solid wooden cupboard with sarees, formal shirts & drawers',
    duration: 2.8,
    holdEnd: 1.4,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-7.35, 1.45, 0.6],
    lookEnd: [-7.35, 1.36, -2.95],
    fov: 58
  });

  [
    { id: 'br-frame-1', title: 'Bedroom North Frame (1)', line: 'Master Bedroom North Wall portrait', cam: [-10.3, 2.25, -1.4], look: [-10.3, 2.25, -3.35], fov: 52 },
    { id: 'br-frame-3', title: 'Bedroom Headboard Hero Frame (3)', line: 'Master Bedroom Hero Portrait above super-king bed', cam: [-10.15, 2.68, 0], look: [-12.05, 2.68, 0], fov: 50 },
    { id: 'br-frame-2', title: 'Bedroom South Frame (2) & Vanity', line: 'Master Bedroom South Portrait & Dressing Vanity', cam: [-11.1, 2.25, 1.4], look: [-11.1, 2.25, 3.35], fov: 52 }
  ].forEach((f) => {
    pushShot({
      id: f.id,
      title: f.title,
      subtitleTitle: 'MASTER BEDROOM PORTRAITS',
      subtitleLine: f.line,
      duration: 2.0,
      holdEnd: 1.0,
      frameTransitionFx: true,
      doors: { ...CLOSED_DOORS, bedroomDoor: true },
      camEnd: f.cam,
      lookEnd: f.look,
      fov: f.fov
    });
  });

  pushShot({
    id: 'bedroom-corner-overview',
    title: 'Master Bedroom Corner View',
    subtitleTitle: 'BEDROOM CORNER OVERVIEW',
    subtitleLine: 'High North-East corner overview framing the king bed, lamps, vanity & frames (2.5s hold)',
    duration: 4.5,
    holdEnd: 2.5,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-5.95, 3.35, -2.65],
    lookEnd: [-10.2, 1.3, 0.7],
    fov: 62
  });

  pushShot({
    id: 'bedroom-exit-align',
    title: 'Aligning at Bedroom Exit Door',
    subtitleTitle: 'PREPARING TO EXIT BEDROOM',
    subtitleLine: 'Aligning squarely with the open Master Bedroom doorway before stepping out',
    duration: 2.3,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-7.4, 1.85, 0],
    lookEnd: [-2.0, 1.85, 0],
    fov: 52
  });

  pushShot({
    id: 'bedroom-exit-doorway',
    title: 'Exiting Bedroom Straight Through Doorway',
    subtitleTitle: 'EXITING MASTER BEDROOM',
    subtitleLine: 'Moving cleanly straight through the open Bedroom doorway into the Living Hall',
    duration: 2.5,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, bedroomDoor: true },
    camEnd: [-2.2, 1.85, 0],
    lookEnd: [3.4, 1.85, 0],
    fov: 54
  });

  pushShot({
    id: 'hall-approach-celebration-door',
    title: 'Closing Bedroom Door -> Celebration Hall',
    subtitleTitle: 'APPROACHING CELEBRATION ROOM',
    subtitleLine: 'Bedroom door closes cleanly behind as camera crosses the Hall toward Celebration Room',
    duration: 2.6,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [3.2, 1.85, -1.7],
    lookEnd: [8.0, 1.85, -1.7],
    fov: 54
  });

  pushShot({
    id: 'hall-crossing-to-celebration-door',
    title: 'Entering Celebration Room Doorway',
    subtitleTitle: 'ENTERING CELEBRATION ROOM',
    subtitleLine: 'Gliding straight through the open Celebration doorway into the Celebration Hall',
    duration: 2.4,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [7.2, 1.85, -1.7],
    lookEnd: [10.5, 1.85, -1.7],
    fov: 56
  });

  pushShot({
    id: 'celebration-north-aisle-glide',
    title: 'Entering Celebration Room Gallery',
    subtitleTitle: 'CELEBRATION PORTRAITS',
    subtitleLine: 'Sweeping cleanly past the celebration centerpiece toward the portrait wall',
    duration: 1.6,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [8.4, 2.05, -3.75],
    lookEnd: [10.5, 2.1, -5.55],
    fov: 56
  });

  // 10. Celebration Room: 3 Frames (@ 1.0s travel + 1.0s close hold) + Full Festive Wardrobe + Corner (@ 2.5s)
  [
    { id: 'cel-frame-1', title: 'Celebration North Frame (1)', line: 'Celebration North Wall portrait beside window', cam: [10.5, 2.1, -3.6], look: [10.5, 2.1, -5.55] },
    { id: 'cel-frame-2', title: 'Celebration East Frame (2)', line: 'Celebration East Wall portrait 2', cam: [11.5, 2.1, -3.3], look: [13.45, 2.1, -3.3] },
    { id: 'cel-frame-3', title: 'Celebration East Frame (3)', line: 'Celebration East Wall portrait 3', cam: [11.5, 2.1, -0.9], look: [13.45, 2.1, -0.9] }
  ].forEach((f) => {
    pushShot({
      id: f.id,
      title: f.title,
      subtitleTitle: 'CELEBRATION PORTRAITS',
      subtitleLine: f.line,
      duration: 2.0,
      holdEnd: 1.0,
      frameTransitionFx: true,
      doors: { ...CLOSED_DOORS, celebrationDoor: true },
      camEnd: f.cam,
      lookEnd: f.look,
      fov: 52
    });
  });

  pushShot({
    id: 'celebration-wardrobe-clothes',
    title: 'Celebration Wardrobe With Clothes',
    subtitleTitle: 'CELEBRATION WARDROBE',
    subtitleLine: 'Full showcase view of the festive stocked wooden cupboard along the South Celebration wall',
    duration: 2.8,
    holdEnd: 1.4,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [7.1, 1.45, -2.55],
    lookEnd: [7.3, 1.36, 0.95],
    fov: 62
  });

  pushShot({
    id: 'celebration-corner-overview',
    title: 'Celebration Room Corner View',
    subtitleTitle: 'CELEBRATION CORNER OVERVIEW',
    subtitleLine: 'High South-West corner overview framing the cake table, balloons & portrait walls (2.5s hold)',
    duration: 4.8,
    holdEnd: 2.5,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [6.05, 3.45, 0.55],
    lookEnd: [10.6, 1.35, -3.0],
    fov: 62
  });

  pushShot({
    id: 'celebration-door-align',
    title: 'Aligning at Celebration Exit Door',
    subtitleTitle: 'PREPARING TO EXIT CELEBRATION',
    subtitleLine: 'Stepping smoothly behind the open Celebration doorway before exiting',
    duration: 2.2,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [7.2, 1.85, -1.7],
    lookEnd: [3.2, 1.85, -1.7],
    fov: 54
  });

  pushShot({
    id: 'celebration-exit-to-hall',
    title: 'Exiting Celebration Through Doorway',
    subtitleTitle: 'EXITING CELEBRATION ROOM',
    subtitleLine: 'Passing straight through the open Celebration doorway into the Living Hall',
    duration: 2.3,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, celebrationDoor: true },
    camEnd: [2.2, 1.85, -1.7],
    lookEnd: [2.2, 1.85, 0.5],
    fov: 56
  });

  pushShot({
    id: 'hall-corridor-into-musical-door',
    title: 'Showing Closed Musical Room Door',
    subtitleTitle: 'MUSICAL ROOM ENTRANCE',
    subtitleLine: 'Framing the closed Musical Room door & gold nameplate clearly from the Living Hall',
    duration: 2.4,
    holdEnd: 0.7,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS },
    camEnd: [1.6, 1.85, 2.2],
    lookEnd: [5.2, 1.9, 2.2],
    fov: 58
  });

  pushShot({
    id: 'musical-door-open-near',
    title: 'Opening Musical Room Door',
    subtitleTitle: 'ENTERING MUSICAL SANCTUARY',
    subtitleLine: 'Stepping closer as the Musical Room door swings wide open before entering',
    duration: 1.4,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [3.4, 1.85, 2.2],
    lookEnd: [6.4, 1.85, 2.2],
    fov: 56
  });

  pushShot({
    id: 'enter-musical-doorway',
    title: 'Passing Through Musical Doorway',
    subtitleTitle: 'MUSICAL SANCTUARY',
    subtitleLine: 'Gliding straight through the open Musical Room doorway into the sanctuary',
    duration: 2.5,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [7.2, 1.85, 2.2],
    lookEnd: [9.0, 1.85, 4.5],
    fov: 56
  });

  // 11. Musical Room: Move closer & hold 10 seconds steadily on the Kannada Quotation Wall
  pushShot({
    id: 'musical-kannada-wall',
    title: 'Musical Room Kannada Dedication Wall (10s)',
    subtitleTitle: 'KANNADA LOVE DEDICATION',
    subtitleLine: 'Moving closer and pausing 10 seconds so every line of the Kannada love quotation reads clearly',
    duration: 12.4,
    holdEnd: 10.0,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [8.2, 2.62, 5.35],
    lookEnd: [8.2, 2.66, 1.66],
    fov: 54
  });

  [
    { id: 'fd-frame-2', title: 'Musical East Frame (2)', line: 'Musical Room East Wall portrait 2 beside piano', cam: [9.1, 2.1, 4.0], look: [11.05, 2.1, 4.0] },
    { id: 'fd-frame-3', title: 'Musical East Frame (3)', line: 'Musical Room East Wall portrait 3', cam: [9.1, 2.1, 6.0], look: [11.05, 2.1, 6.0] },
    { id: 'fd-frame-1', title: 'Musical South Frame (1)', line: 'Musical Room South Wall portrait 1', cam: [9.0, 2.1, 5.9], look: [9.0, 2.1, 7.85] }
  ].forEach((f) => {
    pushShot({
      id: f.id,
      title: f.title,
      subtitleTitle: 'MUSICAL ROOM PORTRAITS',
      subtitleLine: f.line,
      duration: 2.0,
      holdEnd: 1.0,
      frameTransitionFx: true,
      doors: { ...CLOSED_DOORS, dreamsDoor: true },
      camEnd: f.cam,
      lookEnd: f.look,
      fov: 52
    });
  });

  pushShot({
    id: 'musical-corner-view',
    title: 'Musical Room Corner Overview',
    subtitleTitle: 'MUSICAL CORNER VIEW',
    subtitleLine: 'High North-West corner overview framing piano, drums, violin & skylight (2.5s hold)',
    duration: 4.8,
    holdEnd: 2.5,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [5.95, 3.35, 2.25],
    lookEnd: [9.1, 1.25, 5.75],
    fov: 62
  });

  // 12. Return Through Open Doorways to Night Village Top View Fireworks Finale (unobstructed straight-out doorway vista)
  pushShot({
    id: 'musical-door-exit-approach',
    title: 'Returning to Musical Door',
    subtitleTitle: 'RETURNING TO MAIN ENTRANCE',
    subtitleLine: 'Turning cleanly back toward the open Musical Room exit door',
    duration: 2.5,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [6.8, 1.85, 2.2],
    lookEnd: [3.2, 1.85, 2.2]
  });

  pushShot({
    id: 'exit-dreams-door-to-hall',
    title: 'Exiting Musical Door -> Hall Center',
    subtitleTitle: 'RETURNING TO HALL CENTER',
    subtitleLine: 'Passing straight through the open Musical doorway back into the Hall',
    duration: 2.6,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, dreamsDoor: true },
    camEnd: [3.2, 1.85, 2.2],
    lookEnd: [0, 1.85, 0.8]
  });

  pushShot({
    id: 'hall-center-bottom-pop-ceiling',
    title: 'Hall Center POP Ceiling View (2s)',
    subtitleTitle: 'HALL CENTER POP ARCHITECTURE',
    subtitleLine: 'Bottom-up 2-second showcase of the octagonal star-lotus & walnut-gold POP ceiling from Hall center',
    duration: 2.0,
    holdEnd: 0.9,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS },
    camEnd: [0, 0.55, -0.05],
    lookEnd: [0, 4.64, 0.32],
    fov: 74
  });

  pushShot({
    id: 'hall-center-to-front-door',
    title: 'Crossing Hall to Front Doors',
    subtitleTitle: 'MAIN ENTRANCE DOORS',
    subtitleLine: 'Gliding across the Hall facing straight out through the open front entrance doors',
    duration: 2.6,
    showSeatedCouple: true,
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [0, 1.85, 3.4],
    lookEnd: [0, 1.85, 16.0],
    fov: 58
  });

  pushShot({
    id: 'exit-main-doors-to-porch',
    title: 'Exiting Home -> Night Garden',
    subtitleTitle: 'STEPPING BACK OUTSIDE',
    subtitleLine: 'Gliding unobstructed through the open double doors out onto the illuminated night walkway',
    duration: 2.8,
    fireworks: true,
    insideHouse: false,
    showOutsideCouple: false,
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [0, 1.9, 11.4],
    lookEnd: [0, 2.2, 20.0],
    fov: 60
  });

  pushShot({
    id: 'porch-outside-turn-and-rise',
    title: 'Front Porch Farewell Panorama',
    subtitleTitle: 'OUR HOME UNDER THE STARS',
    subtitleLine: `Sweeping smoothly into the garden to frame ${manName} & ${womanName} at the illuminated home`,
    duration: 2.8,
    fireworks: true,
    insideHouse: false,
    showOutsideCouple: true,
    doors: { ...CLOSED_DOORS, mainDoor: true },
    camEnd: [4.6, 3.8, 14.8],
    lookEnd: [0, 2.4, 5.5],
    fov: 62
  });

  pushShot({
    id: 'night-village-top-fireworks-finale',
    title: 'Night Village Top View Finale',
    subtitleTitle: `HAPPY ANNIVERSARY • ${anniversaryDate.toUpperCase()}`,
    subtitleLine: `Rising back up to Top View over Night Fireworks — ${manName} & ${womanName} (2.5s hold)`,
    duration: 6.5,
    holdEnd: 2.5,
    fireworks: true,
    insideHouse: false,
    showOutsideCouple: true,
    camEnd: [0, 74, 14],
    lookEnd: [0, 6.0, 2.0],
    fov: 64
  });

  // Independent Appended Finale Sequence: Couple walks -> mounts Hero XPulse 200 ->
  // 13-angle perimeter village ride -> ordered dismount -> wide closing shot (preserves 0..258s 100%)
  const bikeStartSec = rawShots.reduce((sum, s) => sum + s.duration, 0);
  const bikeShotSpecs = getBikeRideShotSpecs(manName, womanName);
  bikeShotSpecs.forEach((spec) => {
    const startSt = evaluateBikeRideAtTime(spec.startOffset);
    const endSt = evaluateBikeRideAtTime(spec.endOffset);
    pushShot({
      id: spec.id,
      title: spec.title,
      subtitleTitle: spec.subtitleTitle,
      subtitleLine: spec.subtitleLine,
      duration: Number((spec.endOffset - spec.startOffset).toFixed(4)),
      holdEnd: spec.holdEnd || 0,
      fireworks: true,
      insideHouse: false,
      showOutsideCouple: false,
      isBikeRide: true,
      useBikeRideCamera: true,
      bikeStartSec,
      camStart: startSt.camPos,
      camEnd: endSt.camPos,
      lookStart: startSt.camLook,
      lookEnd: endSt.camLook,
      fov: endSt.fov
    });
  });

  let cursor = 0;
  return rawShots.map((shot, idx) => {
    const startSec = cursor;
    cursor += shot.duration;
    return {
      ...shot,
      index: idx,
      startSec,
      endSec: cursor
    };
  });
}

export function getCinematicTotalDuration(shots) {
  if (!shots || shots.length === 0) return 180;
  return shots[shots.length - 1].endSec;
}

export function findCinematicShotAtTime(shots, sec) {
  if (!shots || shots.length === 0) return null;
  for (let i = 0; i < shots.length; i += 1) {
    if (sec < shots[i].endSec) return shots[i];
  }
  return shots[shots.length - 1];
}
