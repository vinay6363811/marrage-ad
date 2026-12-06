import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getMaleFaceTexture,
  getFemaleFaceTexture,
  getCottonShirtTextures,
  getMaroonSareeTextures,
  getPalluPanelTexture,
  getHairBraidTexture
} from '../../utils/avatarTextures';

let maleHeadGeomCache = null;
let femaleHeadGeomCache = null;
let mattiTubeGeomsCache = null;
let haramTubeGeomsCache = null;
let eyelidArcGeomCache = null;
let lipGeomsCache = null;
let maleTorsoGeomCache = null;

/**
 * Builds anatomically contoured cranium + cheekbone + tapered jaw/chin head geometry
 * while preserving SphereGeometry UV coordinates (u=0.5 center face) for zero seams.
 */
function getSculptedHeadGeometry(isFemale = false) {
  if (isFemale && femaleHeadGeomCache) return femaleHeadGeomCache;
  if (!isFemale && maleHeadGeomCache) return maleHeadGeomCache;

  const baseR = isFemale ? 0.098 : 0.104;
  const geom = new THREE.SphereGeometry(baseR, 36, 32);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    // Before mesh rotation (-PI/2 around Y), local +X maps to +Z face forward, +Z maps to -X left
    const fx = pos.getX(i);
    const fy = pos.getY(i);
    const fz = pos.getZ(i);
    const nx = fx / baseR; // +1 forward face before rotation
    const ny = fy / baseR;
    const nz = fz / baseR; // +/- sides before rotation

    let sx = fx;
    let sy = fy;
    let sz = fz;

    // Gentle temple flattening & cheek fullness on front face
    if (nx > 0.15) {
      if (ny > 0.18 && Math.abs(nz) > 0.45) {
        sz *= 0.94;
      }
      if (ny < 0.02 && ny > -0.35 && Math.abs(nz) > 0.3 && Math.abs(nz) < 0.72) {
        sx += baseR * 0.022 * Math.min(1, nx);
      }
    }

    // Taper lower mandible toward oval chin (keeps back skull unaffected)
    if (ny < -0.15 && nx > -0.25) {
      const jawT = Math.min(1, (-ny - 0.15) / 0.75);
      const sideTaper = isFemale ? 0.18 : 0.13;
      sz *= 1 - sideTaper * jawT * (0.45 + 0.55 * Math.max(0, nx));
      if (nx > 0.45 && Math.abs(nz) < 0.42) {
        sx += baseR * (isFemale ? 0.032 : 0.042) * jawT;
      }
    }

    pos.setXYZ(i, sx, sy, sz);
  }

  geom.computeVertexNormals();
  if (isFemale) femaleHeadGeomCache = geom;
  else maleHeadGeomCache = geom;
  return geom;
}

/**
 * Shared Draped Curved Hair Chains ("Matti" Swags) connecting crown medallion to ears (ref Views #3 & #4).
 */
function getFemaleMattiTubeGeometries() {
  if (mattiTubeGeomsCache) return mattiTubeGeomsCache;
  const tiers = [
    { startY: 0.024, midY: -0.008, endY: -0.012 },
    { startY: 0.016, midY: -0.02, endY: -0.016 },
    { startY: 0.008, midY: -0.03, endY: -0.02 }
  ];
  mattiTubeGeomsCache = [];
  [-1, 1].forEach((side) => {
    tiers.forEach((t) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.008, t.startY, -0.104),
        new THREE.Vector3(side * 0.056, t.midY, -0.092),
        new THREE.Vector3(side * 0.088, t.midY + 0.003, -0.052),
        new THREE.Vector3(side * 0.096, t.endY, -0.006)
      ]);
      mattiTubeGeomsCache.push(new THREE.TubeGeometry(curve, 14, 0.0019, 6, false));
    });
  });
  return mattiTubeGeomsCache;
}

/**
 * Shared U/V-Draped Double-Strand Temple Haram Neck Chains resting naturally down upper sternum (ref Views #1 & #2).
 */
function getFemaleHaramTubeGeometries() {
  if (haramTubeGeomsCache) return haramTubeGeomsCache;
  const outer = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.046, 0.34, 0.028),
    new THREE.Vector3(-0.04, 0.282, 0.086),
    new THREE.Vector3(-0.016, 0.215, 0.105),
    new THREE.Vector3(0, 0.204, 0.107),
    new THREE.Vector3(0.016, 0.215, 0.105),
    new THREE.Vector3(0.04, 0.282, 0.086),
    new THREE.Vector3(0.046, 0.34, 0.028)
  ]);
  const inner = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.041, 0.34, 0.03),
    new THREE.Vector3(-0.033, 0.29, 0.088),
    new THREE.Vector3(-0.012, 0.228, 0.104),
    new THREE.Vector3(0, 0.218, 0.106),
    new THREE.Vector3(0.012, 0.228, 0.104),
    new THREE.Vector3(0.033, 0.29, 0.088),
    new THREE.Vector3(0.041, 0.34, 0.03)
  ]);
  haramTubeGeomsCache = {
    outer: new THREE.TubeGeometry(outer, 24, 0.0038, 7, false),
    inner: new THREE.TubeGeometry(inner, 24, 0.0028, 6, false)
  };
  return haramTubeGeomsCache;
}

/**
 * Curved Natural Upper Eyelid Lash Arc replacing sharp rectangular lash boxes.
 */
function getEyelidArcGeometry() {
  if (eyelidArcGeomCache) return eyelidArcGeomCache;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.0112, -0.0012, -0.0022),
    new THREE.Vector3(-0.0055, 0.0024, 0.0018),
    new THREE.Vector3(0, 0.0036, 0.0028),
    new THREE.Vector3(0.0055, 0.0024, 0.0018),
    new THREE.Vector3(0.0112, -0.0012, -0.0022)
  ]);
  eyelidArcGeomCache = new THREE.TubeGeometry(curve, 16, 0.00145, 6, false);
  return eyelidArcGeomCache;
}

/**
 * Curved Gentle-Smile Upper Cupid's Bow, Lower Lip & Warm Smile Seam Line.
 */
function getLipGeoms() {
  if (lipGeomsCache) return lipGeomsCache;
  const upperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.0145, 0.0014, -0.0042),
    new THREE.Vector3(-0.0065, 0.0024, 0.0008),
    new THREE.Vector3(0, 0.0016, 0.0022),
    new THREE.Vector3(0.0065, 0.0024, 0.0008),
    new THREE.Vector3(0.0145, 0.0014, -0.0042)
  ]);
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.013, 0.0004, -0.0036),
    new THREE.Vector3(-0.0055, -0.0034, 0.0012),
    new THREE.Vector3(0, -0.0044, 0.0022),
    new THREE.Vector3(0.0055, -0.0034, 0.0012),
    new THREE.Vector3(0.013, 0.0004, -0.0036)
  ]);
  const seamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.0148, 0.0018, -0.0038),
    new THREE.Vector3(-0.006, -0.0004, 0.0016),
    new THREE.Vector3(0, -0.0008, 0.0026),
    new THREE.Vector3(0.006, -0.0004, 0.0016),
    new THREE.Vector3(0.0148, 0.0018, -0.0038)
  ]);
  lipGeomsCache = {
    upper: new THREE.TubeGeometry(upperCurve, 18, 0.0026, 7, false),
    lower: new THREE.TubeGeometry(lowerCurve, 18, 0.003, 7, false),
    seam: new THREE.TubeGeometry(seamCurve, 18, 0.0009, 5, false)
  };
  return lipGeomsCache;
}

/**
 * Continuous Anatomical Male Shirt Torso (Curved Trapezius -> Rounded Deltoids -> Tapered Waist -> Shirttail Hem)
 * replacing flat sharp-topped cylinders so the boy's shoulders slope naturally with zero box edges.
 */
function getMaleShirtTorsoGeometry() {
  if (maleTorsoGeomCache) return maleTorsoGeomCache;
  const spline = new THREE.SplineCurve([
    new THREE.Vector2(0.068, 0.525), // Neck collar base
    new THREE.Vector2(0.106, 0.504), // Smooth trapezius slope
    new THREE.Vector2(0.148, 0.476), // Rounded upper shoulder bevel
    new THREE.Vector2(0.172, 0.442), // Deltoid cap transition
    new THREE.Vector2(0.18, 0.375),  // Broad upper chest / pectoral swell
    new THREE.Vector2(0.168, 0.24),  // Ribcage taper
    new THREE.Vector2(0.156, 0.1),   // Tailored waist curve
    new THREE.Vector2(0.164, -0.025), // Hip drape above veshti
    new THREE.Vector2(0.167, -0.08)   // Soft shirttail hem
  ]);
  const profile = spline.getPoints(26).reverse(); // bottom-to-top (-0.08 -> +0.525) for outward lathe normals
  const geom = new THREE.LatheGeometry(profile, 32);

  // Vertex polish: subtle natural curved shirttail hem dip at front/back & rounded chest depth
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);
    // Curve bottom hem slightly higher along side slits (+Z before rotation, or sides after mesh scaling)
    if (y < 0.02) {
      const hemWeight = Math.max(0, (0.02 - y) / 0.1);
      const rHoriz = Math.hypot(x, z);
      const sideRatio = rHoriz > 0.001 ? Math.abs(x) / rHoriz : 0;
      y += hemWeight * 0.022 * sideRatio * sideRatio;
      pos.setY(i, y);
    }
  }
  geom.computeVertexNormals();
  maleTorsoGeomCache = geom;
  return geom;
}

/**
 * Shared Sculpted 3D Facial Features (Curved Eyebrows, Almond Eyes with Curved Lash Arcs,
 * Anatomically Flush Nose & Subtle Warm Smiling Lips) mounted in Head Local Space (+Z forward).
 */
export function SculptedFacialFeatures({
  skinTone = '#ab7654',
  eyebrowColor = '#141418',
  lipColor = '#7d453b',
  isFemale = false,
  dreamyEyes = false,
  eyeGroupRef = null
}) {
  const lashGeom = useMemo(() => getEyelidArcGeometry(), []);
  const lipGeoms = useMemo(() => getLipGeoms(), []);
  // Seat features flush onto exact sculpted head depth (female skull is smaller radius 0.098 vs male 0.104)
  const eyeZ = isFemale ? 0.0865 : 0.0925;
  const eyeX = isFemale ? 0.032 : 0.034;
  const noseBridgeZ = isFemale ? 0.0925 : 0.0975;
  const noseTipZ = isFemale ? 0.0985 : 0.104;
  const lipZ = isFemale ? 0.0878 : 0.0945;

  return (
    <group>
      {/* Dainty Traditional Small Maroon Forehead Bindi flush on forehead surface (Female ref Views #1-#3) */}
      {isFemale && (
        <mesh position={[0, 0.034, 0.0902]} scale={[1, 1, 0.5]}>
          <sphereGeometry args={[0.0022, 8, 8]} />
          <meshStandardMaterial color="#4a0912" roughness={0.4} />
        </mesh>
      )}
      {/* Expressive Arched Eyebrows & Almond Eyes with Curved Eyelash Arcs */}
      {[-eyeX, eyeX].map((ex, i) => {
        const s = i === 0 ? -1 : 1;
        return (
          <group key={i} position={[ex, 0.014, eyeZ]}>
            {/* Contoured Multi-Segment Eyebrow (Inner Arch + Tapered Outer Tail) */}
            <mesh
              position={[s * -0.004, isFemale ? 0.021 : 0.022, 0.002]}
              rotation={[0, s * 0.14, s * -0.05]}
            >
              <capsuleGeometry args={[isFemale ? 0.0025 : 0.0036, 0.013, 4, 6]} />
              <meshStandardMaterial color={eyebrowColor} roughness={0.92} />
            </mesh>
            <mesh
              position={[s * 0.009, isFemale ? 0.019 : 0.02, -0.001]}
              rotation={[0, s * 0.24, s * 0.26 + Math.PI / 2]}
            >
              <capsuleGeometry args={[isFemale ? 0.0021 : 0.003, 0.0095, 4, 6]} />
              <meshStandardMaterial color={eyebrowColor} roughness={0.92} />
            </mesh>

            {/* Animated Blink Group for Alive Expression (especially clear during driving close-ups) */}
            <group ref={(el) => {
              if (eyeGroupRef && eyeGroupRef.current) eyeGroupRef.current[i] = el;
            }}>
              {/* Almond Sclera */}
              <mesh scale={[1.16, dreamyEyes ? 0.36 : isFemale ? 0.78 : 0.7, 0.54]}>
                <sphereGeometry args={[0.0102, 12, 12]} />
                <meshStandardMaterial color="#f5f3ef" roughness={0.26} />
              </mesh>
              {/* Rich Dark Brown Iris */}
              <mesh position={[0, dreamyEyes ? -0.001 : 0, 0.0044]} scale={[0.92, dreamyEyes ? 0.44 : 0.92, 0.56]}>
                <sphereGeometry args={[0.006, 12, 12]} />
                <meshStandardMaterial color="#2a1911" roughness={0.18} />
              </mesh>
              {/* Dark Pupil + Crisp Bright Catchlight */}
              <mesh position={[0, dreamyEyes ? -0.001 : 0, 0.007]}>
                <sphereGeometry args={[0.003, 8, 8]} />
                <meshStandardMaterial color="#090706" roughness={0.1} metalness={0.2} />
              </mesh>
              {!dreamyEyes && (
                <mesh position={[0.002, 0.002, 0.0088]}>
                  <sphereGeometry args={[0.0013, 6, 6]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              )}
              {/* Curved Natural Upper Eyelid Lash Arc (replaces sharp flat box!) */}
              <mesh
                geometry={lashGeom}
                position={[0, dreamyEyes ? 0.001 : 0.0038, 0.004]}
                scale={[1, dreamyEyes ? 0.6 : 1, 1]}
              >
                <meshStandardMaterial color="#181210" roughness={0.7} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Opaque Anatomically Sculpted Nose Bridge, Tip & Subtle Nostrils */}
      <group>
        <mesh position={[0, 0.002, noseBridgeZ]} rotation={[0.24, 0, 0]}>
          <capsuleGeometry args={[isFemale ? 0.0055 : 0.0068, 0.022, 6, 10]} />
          <meshStandardMaterial color={skinTone} roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.011, noseTipZ]} scale={[1.02, 0.9, 0.96]}>
          <sphereGeometry args={[isFemale ? 0.0074 : 0.0088, 12, 12]} />
          <meshStandardMaterial color={skinTone} roughness={0.72} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`nostril_${side}`} position={[side * (isFemale ? 0.0065 : 0.0078), -0.014, noseBridgeZ + 0.001]}>
            <sphereGeometry args={[isFemale ? 0.0044 : 0.0054, 8, 8]} />
            <meshStandardMaterial color={skinTone} roughness={0.76} />
          </mesh>
        ))}
      </group>

      {/* Curved Gentle-Smile Upper Cupid's Bow, Soft Lower Lip & Subtle Smiling Part Seam */}
      <group position={[0, isFemale ? -0.041 : -0.043, lipZ]} scale={[isFemale ? 0.92 : 1.0, 1, 1]}>
        <mesh geometry={lipGeoms.upper}>
          <meshStandardMaterial color={lipColor} roughness={0.56} />
        </mesh>
        <mesh geometry={lipGeoms.lower}>
          <meshStandardMaterial color={lipColor} roughness={0.48} />
        </mesh>
        <mesh geometry={lipGeoms.seam}>
          <meshStandardMaterial color="#3c1b18" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Shared Sculpted Male Head matching the uploaded turnaround Views #1-#5:
 * Oval-square jawline, UV-mapped skin/hairline/stubble, sculpted ears, thick cropped hair,
 * and seamlessly connected mustache-to-beard contour.
 */
export function SculptedMaleHead({ manAvatar, eyeGroupRef = null }) {
  const headGeom = useMemo(() => getSculptedHeadGeometry(false), []);
  const faceMap = useMemo(
    () => getMaleFaceTexture(manAvatar.skinTone, manAvatar.hairColor, manAvatar.hasBeard),
    [manAvatar.skinTone, manAvatar.hairColor, manAvatar.hasBeard]
  );
  const hairTex = useMemo(() => getHairBraidTexture(manAvatar.hairColor), [manAvatar.hairColor]);

  return (
    <group>
      {/* Anatomically Sculpted Cranium & Tapered Jawline (rotated -PI/2 so u=0.5 faces +Z) */}
      <mesh geometry={headGeom} rotation={[0, -Math.PI / 2, 0]} scale={[0.98, 1.07, 0.96]} castShadow>
        <meshStandardMaterial map={faceMap} roughness={0.72} metalness={0.02} />
      </mesh>

      {/* Anatomical Ear Shells (Helix + Antihelix) */}
      {[-1, 1].map((side) => (
        <group
          key={`m_ear_${side}`}
          position={[side * 0.101, -0.006, -0.002]}
          rotation={[0, side * -0.18, 0]}
        >
          <mesh scale={[0.42, 0.92, 0.66]}>
            <sphereGeometry args={[0.023, 10, 10]} />
            <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
          </mesh>
          <mesh position={[side * 0.002, -0.002, 0.003]} scale={[0.25, 0.6, 0.42]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial color="#7b5038" roughness={0.82} />
          </mesh>
        </group>
      ))}

      <SculptedFacialFeatures
        skinTone={manAvatar.skinTone}
        eyebrowColor={manAvatar.hairColor}
        lipColor="#75433a"
        isFemale={false}
        eyeGroupRef={eyeGroupRef}
      />

      {/* Clean Lower-Jaw Full Beard & Mustache Relief (no mid-cheek clipping patches) */}
      {manAvatar.hasBeard && (
        <group>
          {[-1, 1].map((side) => (
            <group key={`m_beard_conn_${side}`}>
              {/* Mustache Wing angled naturally above upper lip */}
              <mesh
                position={[side * 0.014, -0.029, 0.097]}
                rotation={[0, side * -0.12, side * -0.2]}
                scale={[1.45, 0.4, 0.52]}
              >
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
              {/* Descending Corner Mustache-to-Beard Connector framing natural lips */}
              <mesh
                position={[side * 0.029, -0.049, 0.087]}
                rotation={[0.25, side * 0.3, side * 0.14]}
                scale={[0.42, 1.65, 0.45]}
              >
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
              {/* Smooth Jawline Beard Wrap strictly along lower mandible below cheeks */}
              <mesh
                position={[side * 0.056, -0.068, 0.045]}
                rotation={[0.32, side * 0.56, side * 0.22]}
                scale={[0.44, 0.72, 2.05]}
              >
                <sphereGeometry args={[0.017, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.086, 0.02]} scale={[0.92, 0.32, 0.88]}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
          </mesh>
          <mesh position={[0, -0.082, 0.054]} scale={[0.98, 0.38, 0.72]}>
            <sphereGeometry args={[0.046, 14, 14]} />
            <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
          </mesh>
        </group>
      )}

      {/* Thick Neat Tapered Black Hair Crown & Swept Top (sits above forehead Y >= 0.058 cleanly) */}
      <mesh position={[0, 0.068, -0.02]} scale={[0.98, 0.78, 1.0]} castShadow>
        <sphereGeometry args={[0.105, 18, 18]} />
        <meshStandardMaterial map={hairTex} color="#ffffff" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.098, 0.012]} rotation={[-0.1, 0, 0]} scale={[1.04, 0.46, 0.86]} castShadow>
        <sphereGeometry args={[0.078, 16, 16]} />
        <meshStandardMaterial map={hairTex} color="#ffffff" roughness={0.88} />
      </mesh>
      {/* Side & Rear Tapered Nape Hair Volume */}
      <mesh position={[0, 0.008, -0.062]} scale={[0.92, 0.88, 0.56]}>
        <sphereGeometry args={[0.096, 14, 14]} />
        <meshStandardMaterial color={manAvatar.hairColor} roughness={0.9} />
      </mesh>
    </group>
  );
}

/**
 * Shared Sculpted Female Head matching the uploaded turnaround Views #1-#5:
 * Rounded oval face, clean bare forehead, center-parted sleek hair, bell jhumkas,
 * back bun twist with gold crown clasp, and long ornate multi-segment braided plait (jade).
 */
export function SculptedFemaleHead({ womanAvatar, dreamyEyes = false, eyeGroupRef = null }) {
  const headGeom = useMemo(() => getSculptedHeadGeometry(true), []);
  const mattiGeoms = useMemo(() => getFemaleMattiTubeGeometries(), []);
  const faceMap = useMemo(
    () => getFemaleFaceTexture(womanAvatar.skinTone, womanAvatar.hairColor),
    [womanAvatar.skinTone, womanAvatar.hairColor]
  );
  const braidTex = useMemo(() => getHairBraidTexture(womanAvatar.hairColor), [womanAvatar.hairColor]);

  // 7 tapering braided plait links descending down the back matching View #4
  const braidLinks = useMemo(
    () => [
      { y: -0.032, z: -0.098, r: 0.027, goldPin: true },
      { y: -0.085, z: -0.104, r: 0.026, goldPin: true },
      { y: -0.142, z: -0.107, r: 0.025, goldPin: false },
      { y: -0.198, z: -0.109, r: 0.023, goldPin: true },
      { y: -0.254, z: -0.111, r: 0.021, goldPin: false },
      { y: -0.308, z: -0.112, r: 0.018, goldPin: true },
      { y: -0.362, z: -0.112, r: 0.014, goldPin: false }
    ],
    []
  );

  return (
    <group>
      {/* Anatomically Contoured Female Face & Tapered Oval Chin */}
      <mesh geometry={headGeom} rotation={[0, -Math.PI / 2, 0]} scale={[0.97, 1.04, 0.95]} castShadow>
        <meshStandardMaterial map={faceMap} roughness={0.7} metalness={0.02} />
      </mesh>

      {/* Delicate Ears + Hanging Antique-Gold Bell Jhumka Earrings (Views #1, #2, #4) */}
      {[-1, 1].map((side) => (
        <group key={`f_ear_${side}`} position={[side * 0.095, -0.008, 0.0]}>
          <mesh scale={[0.38, 0.84, 0.6]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
          </mesh>
          <group position={[side * 0.004, -0.012, 0.004]}>
            <mesh>
              <sphereGeometry args={[0.007, 8, 8]} />
              <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh position={[0, -0.015, 0]}>
              <coneGeometry args={[0.012, 0.021, 10]} />
              <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.18} />
            </mesh>
          </group>
        </group>
      ))}

      <SculptedFacialFeatures
        skinTone={womanAvatar.skinTone}
        eyebrowColor={womanAvatar.hairColor}
        lipColor="#8d4944"
        isFemale={true}
        dreamyEyes={dreamyEyes}
        eyeGroupRef={eyeGroupRef}
      />

      {/* Center-Parted Sleek Front Hair Arches & Sculpted Side Dutch-Braid Temple Twists (Views #2-#4) */}
      {[-1, 1].map((side) => (
        <group key={`f_hair_side_${side}`}>
          <mesh
            position={[side * 0.048, 0.066, -0.008]}
            rotation={[0.04, side * 0.16, side * -0.3]}
            scale={[0.88, 0.54, 0.94]}
          >
            <sphereGeometry args={[0.062, 16, 16]} />
            <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.84} />
          </mesh>
          {/* Braided Side Hairband Segments Sweeping Over Temple Toward Back Crown */}
          {[0, 1, 2, 3, 4].map((ti) => (
            <mesh
              key={`f_twist_${ti}`}
              position={[
                side * (0.044 + ti * 0.011),
                0.068 - ti * 0.011,
                0.036 - ti * 0.028
              ]}
              scale={[1.0, 0.85, 1.15]}
            >
              <sphereGeometry args={[0.011 - ti * 0.0005, 8, 8]} />
              <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Back Head Hair Volume + Low Twisted Crown Knot (tucked cleanly behind face temples) */}
      <mesh position={[0, 0.04, -0.036]} castShadow>
        <sphereGeometry args={[0.1, 18, 18]} />
        <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.004, -0.092]} scale={[1.18, 0.92, 0.85]}>
        <sphereGeometry args={[0.046, 14, 14]} />
        <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.84} />
      </mesh>

      {/* Center Ornate Antique-Gold Sun Medallion at Back Nape Crown + 3-Strand Draped Matti Chains (Views #3 & #4) */}
      <mesh position={[0, 0.018, -0.114]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.02, 0.009, 14]} />
        <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.018, -0.118]}>
        <sphereGeometry args={[0.007, 8, 8]} />
        <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.95} roughness={0.15} />
      </mesh>
      {mattiGeoms.map((tg, mgi) => (
        <mesh key={`matti_swag_${mgi}`} geometry={tg}>
          <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.2} />
        </mesh>
      ))}

      {/* Long Textured 3D Traditional Back Braid (Jade) with Gold Floral Pins (View #5) */}
      <group>
        {braidLinks.map((seg, bi) => (
          <group key={`braid_seg_${bi}`} position={[0, seg.y, seg.z]}>
            <mesh scale={[1.18, 1.45, 0.88]} castShadow>
              <sphereGeometry args={[seg.r, 12, 12]} />
              <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.86} />
            </mesh>
            {seg.goldPin && (
              <mesh position={[0, 0, -seg.r * 0.86]}>
                <sphereGeometry args={[0.0062, 8, 8]} />
                <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.2} />
              </mesh>
            )}
          </group>
        ))}
        {/* Tapered Silky Hair Tip Tassel */}
        <mesh position={[0, -0.405, -0.112]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.012, 0.055, 8]} />
          <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Anatomically Proportioned 5-Finger Sculpted Hand aligned cleanly down local -Y from wrist origin.
 * Shared across Couple3D & ArrivingCoupleCar for consistent natural hand & finger anatomy.
 */
export function SculptedHand({
  skinColor = '#ab7654',
  gripCurl = 0.24,
  mirrorSide = 1,
  banglesColor = null,
  goldColor = '#d8ab4e'
}) {
  const curlAngle = -gripCurl;
  const fingerSpecs = [
    { fz: 0.018, len1: 0.02, len2: 0.015, rad: 0.0068 },  // Index
    { fz: 0.006, len1: 0.022, len2: 0.017, rad: 0.007 },  // Middle
    { fz: -0.006, len1: 0.02, len2: 0.015, rad: 0.0066 }, // Ring
    { fz: -0.018, len1: 0.015, len2: 0.012, rad: 0.0058 } // Pinky
  ];

  return (
    <group>
      {/* Female Stacked Crimson & Gold Bangles right above wrist */}
      {banglesColor &&
        [0.02, 0.032, 0.044, 0.056].map((by, i) => (
          <mesh key={i} position={[0, by, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.0295, 0.0046, 6, 16]} />
            <meshStandardMaterial
              color={i === 0 || i === 3 ? goldColor : banglesColor}
              metalness={i === 0 || i === 3 ? 0.9 : 0.28}
              roughness={i === 0 || i === 3 ? 0.2 : 0.42}
            />
          </mesh>
        ))}

      {/* Smooth Wrist Transition Ball */}
      <mesh position={[0, -0.004, 0]} scale={[0.85, 1, 1.05]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color={skinColor} roughness={0.74} />
      </mesh>
      {/* Shaped Anatomical Palm */}
      <mesh position={[0, -0.032, 0]} castShadow>
        <boxGeometry args={[0.021, 0.048, 0.052]} />
        <meshStandardMaterial color={skinColor} roughness={0.74} />
      </mesh>
      {/* Opposing Two-Segment Thumb */}
      <group
        position={[mirrorSide * -0.011, -0.027, 0.028]}
        rotation={[0.38 + gripCurl * 0.38, mirrorSide * 0.22, mirrorSide * -0.24]}
      >
        <mesh position={[0, -0.012, 0]}>
          <capsuleGeometry args={[0.0076, 0.018, 4, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.026, 0.003]} rotation={[0.25, 0, 0]}>
          <capsuleGeometry args={[0.0068, 0.012, 4, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.74} />
        </mesh>
      </group>

      {/* Four Individually Sized Jointed Fingers */}
      {fingerSpecs.map(({ fz, len1, len2, rad }, fi) => (
        <group key={fi} position={[0, -0.054, fz]} rotation={[0, 0, mirrorSide * curlAngle]}>
          <mesh position={[0, -len1 * 0.55, 0]}>
            <capsuleGeometry args={[rad, len1, 4, 6]} />
            <meshStandardMaterial color={skinColor} roughness={0.74} />
          </mesh>
          <group position={[0, -len1 * 1.15, 0]} rotation={[0, 0, mirrorSide * (curlAngle * 0.8)]}>
            <mesh position={[0, -len2 * 0.55, 0]}>
              <capsuleGeometry args={[rad * 0.88, len2, 4, 6]} />
              <meshStandardMaterial color={skinColor} roughness={0.74} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Anatomically Sculpted Bare Foot (Ankle, Heel, Arched Instep & 5 Individual Toes)
 * matching all 5 reference turnaround views. Origin is ankle center, sole bottom at -footHeight.
 */
export function SculptedBareFoot({ skinColor = '#ab7654', side = 1, footScale = 1.0 }) {
  // side: +1 wearer's left (+X), -1 wearer's right (-X); big toe goes toward medial (inner -side*X) edge!
  const toes = [
    { x: side * -0.022, r: 0.0115, l: 0.024, z: 0.088 }, // Big Toe
    { x: side * -0.006, r: 0.0086, l: 0.022, z: 0.087 },
    { x: side * 0.009, r: 0.008, l: 0.019, z: 0.083 },
    { x: side * 0.022, r: 0.0074, l: 0.016, z: 0.077 },
    { x: side * 0.033, r: 0.0066, l: 0.013, z: 0.068 }  // Little Toe
  ];

  return (
    <group scale={[footScale, footScale, footScale]}>
      {/* Ankle Blend */}
      <mesh position={[0, -0.004, -0.028]}>
        <cylinderGeometry args={[0.034, 0.038, 0.042, 12]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Rounded Heel Pad (sole bottom at y = -0.056) */}
      <mesh position={[0, -0.036, -0.042]} scale={[0.92, 0.72, 1.05]} castShadow>
        <sphereGeometry args={[0.032, 12, 10]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Sloped Anatomical Dorsum / Arch & Midfoot */}
      <mesh position={[0, -0.034, 0.016]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.068, 0.034, 0.115]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Flat Contact Forefoot & Ball of Foot (sole cleanly at y = -0.056) */}
      <mesh position={[0, -0.044, 0.035]} castShadow>
        <boxGeometry args={[0.074, 0.024, 0.095]} />
        <meshStandardMaterial color={skinColor} roughness={0.76} />
      </mesh>
      {/* Five Individually Articulated Sculpted Toes */}
      {toes.map((t, ti) => (
        <mesh key={`toe_${ti}`} position={[t.x, -0.046, t.z]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[t.r, t.l, 4, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.74} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Shared Male Full-Sleeve Cotton Shirt Torso Details (Textured Weave + Folds, Spread Collar,
 * Mother-of-Pearl Button Placket, Wearer Left Chest Pocket, Curved Shirttail Hem).
 */
export function MaleShirtTorso({ manAvatar }) {
  const torsoGeom = useMemo(() => getMaleShirtTorsoGeometry(), []);
  const { map, bumpMap } = useMemo(
    () => getCottonShirtTextures(manAvatar.shirtColor),
    [manAvatar.shirtColor]
  );

  return (
    <group>
      {/* Anatomical Curved Trapezius, Rounded Shoulders, Chest & Shirttail Hem (replaces flat boxy cylinders) */}
      <mesh geometry={torsoGeom} scale={[1.08, 1, 0.64]} castShadow receiveShadow>
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.008}
          roughness={0.58}
        />
      </mesh>

      {/* Soft Curved Upper-Shoulder Bevel Caps Bridging Trapezius cleanly into Deltoids */}
      {[-0.142, 0.142].map((sx, idx) => (
        <mesh
          key={`sh_bevel_${idx}`}
          position={[sx, 0.462, 0.002]}
          rotation={[0, 0, sx > 0 ? -0.32 : 0.32]}
          scale={[1.18, 0.62, 0.92]}
        >
          <sphereGeometry args={[0.056, 14, 12]} />
          <meshStandardMaterial map={map} bumpMap={bumpMap} bumpScale={0.007} roughness={0.56} />
        </mesh>
      ))}

      {/* Wearer's LEFT Chest Patch Pocket following curved upper pec slope */}
      <mesh position={[0.084, 0.355, 0.111]} rotation={[-0.04, 0.12, 0]}>
        <boxGeometry args={[0.068, 0.076, 0.009]} />
        <meshStandardMaterial map={map} roughness={0.56} />
      </mesh>

      {/* Center Stitched Button Placket & 5 Mother-of-Pearl Buttons along curved chest contour */}
      <mesh position={[0, 0.215, 0.108]} rotation={[-0.025, 0, 0]}>
        <boxGeometry args={[0.024, 0.43, 0.009]} />
        <meshStandardMaterial map={map} roughness={0.5} />
      </mesh>
      {[
        { y: 0.405, z: 0.116 },
        { y: 0.325, z: 0.114 },
        { y: 0.245, z: 0.111 },
        { y: 0.165, z: 0.107 },
        { y: 0.085, z: 0.105 }
      ].map(({ y, z }, idx) => (
        <mesh key={`btn_${idx}`} position={[0, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0056, 0.0056, 0.004, 8]} />
          <meshStandardMaterial color="#d8d6d0" roughness={0.28} />
        </mesh>
      ))}

      {/* Natural Unbuttoned V-Collar Showing Clean Warm Neck & Clavicle Skin (no necklace) */}
      <mesh position={[0, 0.492, 0.048]} scale={[0.7, 1.0, 0.68]}>
        <sphereGeometry args={[0.052, 12, 12]} />
        <meshStandardMaterial color={manAvatar.skinTone} roughness={0.76} />
      </mesh>
      <mesh position={[-0.045, 0.518, 0.046]} rotation={[0.15, 0.32, -0.34]}>
        <boxGeometry args={[0.04, 0.062, 0.02]} />
        <meshStandardMaterial map={map} roughness={0.48} />
      </mesh>
      <mesh position={[0.045, 0.518, 0.046]} rotation={[0.15, -0.32, 0.34]}>
        <boxGeometry args={[0.04, 0.062, 0.02]} />
        <meshStandardMaterial map={map} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.538, -0.012]}>
        <cylinderGeometry args={[0.064, 0.072, 0.05, 16, 1, false, Math.PI * 0.38, Math.PI * 1.24]} />
        <meshStandardMaterial map={map} roughness={0.48} />
      </mesh>
    </group>
  );
}

/**
 * Shared U/V-Draped Double-Strand Gold Temple Haram & Crescent Pendant (Female Views #1 & #2).
 */
function DrapeTempleHaram({ goldColor = '#dab054' }) {
  const haramGeoms = useMemo(() => getFemaleHaramTubeGeometries(), []);
  return (
    <group>
      <mesh geometry={haramGeoms.outer}>
        <meshStandardMaterial color={goldColor} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh geometry={haramGeoms.inner}>
        <meshStandardMaterial color={goldColor} metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Ornate Crescent-Mango Antique Gold Center Pendant Crest */}
      <mesh position={[0, 0.198, 0.106]} rotation={[0.14, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.023, 0.024, 10]} />
        <meshStandardMaterial color={goldColor} metalness={0.94} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0.183, 0.109]}>
        <sphereGeometry args={[0.0055, 8, 8]} />
        <meshStandardMaterial color={goldColor} metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}

/**
 * Shared Female Blouse, Diagonal Pleated Saree Pallu (Wearer's Right Hip -> Left Shoulder),
 * Back-Left Checkered Gold-Zari Hanging Pallu Sheet (Views #3 & #4), & Ornate Draped Haram Necklace.
 * Mounted relative to Female Upper Torso/Pelvis origin (hipY ~ 0.96).
 */
export function FemaleSareeUpper({ womanAvatar }) {
  const { map: sareeMap, bumpMap: sareeBump } = useMemo(
    () => getMaroonSareeTextures(womanAvatar.sareeColor, womanAvatar.zariColor),
    [womanAvatar.sareeColor, womanAvatar.zariColor]
  );
  const palluMap = useMemo(
    () => getPalluPanelTexture(womanAvatar.sareeColor, womanAvatar.zariColor),
    [womanAvatar.sareeColor, womanAvatar.zariColor]
  );

  return (
    <group>
      {/* Upper Left-Waist Bare Midriff Skin + Slanted Saree Waistband Gold Zari Trim (Views #1 & #3) */}
      <mesh position={[0, 0.078, 0]} scale={[1.03, 1, 0.74]}>
        <cylinderGeometry args={[0.11, 0.116, 0.12, 18]} />
        <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
      </mesh>
      {/* Draped Waistband Zari Border framing Left Waist Peek cleanly above Skirt */}
      <mesh position={[0, 0.016, 0.002]} rotation={[0.04, 0, 0.08]} scale={[1.08, 1, 0.78]}>
        <cylinderGeometry args={[0.12, 0.126, 0.024, 20]} />
        <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
      </mesh>

      {/* Tailored Cropped Maroon Silk Blouse (Raised cleanly to expose Bare Waist Peek) */}
      <mesh position={[0, 0.222, 0]} scale={[1.08, 1, 0.78]} castShadow>
        <cylinderGeometry args={[0.124, 0.112, 0.205, 20]} />
        <meshStandardMaterial
          color={womanAvatar.blouseColor}
          bumpMap={sareeBump}
          bumpScale={0.005}
          roughness={0.48}
        />
      </mesh>

      {/* Diagonal Pleated Maroon Silk Pallu Sweeping from Wearer's RIGHT Hip (-X) over LEFT Shoulder (+X) */}
      <group position={[0.008, 0.19, 0.015]} rotation={[0.04, 0, -0.58]}>
        <mesh castShadow>
          <boxGeometry args={[0.105, 0.42, 0.156]} />
          <meshStandardMaterial map={sareeMap} bumpMap={sareeBump} bumpScale={0.006} roughness={0.46} />
        </mesh>
        {/* Inner & Outer Antique Gold Zari Borders along Both Edges of Diagonal Chest Pallu */}
        <mesh position={[-0.046, 0, 0.004]}>
          <boxGeometry args={[0.018, 0.425, 0.163]} />
          <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
        </mesh>
        <mesh position={[0.046, 0, 0.004]}>
          <boxGeometry args={[0.016, 0.425, 0.163]} />
          <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
        </mesh>
      </group>

      {/* Hanging Back-Left Pleated Saree Pallu with Woven Checkered Gold Zari Pattern (Views #3 & #4) */}
      <mesh position={[0.095, -0.1, -0.108]} rotation={[-0.06, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.16, 0.74, 0.022]} />
        <meshStandardMaterial map={palluMap} bumpMap={sareeBump} bumpScale={0.005} roughness={0.46} />
      </mesh>

      {/* Long U/V-Draped Double-Strand Gold Temple Haram & Ornate Crescent Pendant (Views #1 & #2) */}
      <DrapeTempleHaram goldColor={womanAvatar.jewelryColor} />
    </group>
  );
}
