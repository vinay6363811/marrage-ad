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

/**
 * Shared Sculpted 3D Facial Features (Eyebrows, Almond Eyes with Iris & Specular Glint,
 * Opaque Sculpted Nose Bridge/Nostrils, Natural Lips) mounted in Head Local Space (+Z forward).
 */
export function SculptedFacialFeatures({
  skinTone = '#ab7654',
  eyebrowColor = '#141418',
  lipColor = '#7d453b',
  isFemale = false,
  dreamyEyes = false
}) {
  return (
    <group>
      {/* Expressive Eyebrows, Upper Eyelids & Detailed Dark Brown Almond Eyes */}
      {[-0.034, 0.034].map((ex, i) => {
        const s = i === 0 ? -1 : 1;
        return (
          <group key={i} position={[ex, 0.014, 0.092]}>
            {/* Contoured Multi-Segment Eyebrow (Inner Arch + Tapered Outer Tail) */}
            <mesh
              position={[s * -0.004, isFemale ? 0.021 : 0.022, 0.003]}
              rotation={[0, s * 0.14, s * -0.04]}
            >
              <capsuleGeometry args={[isFemale ? 0.0028 : 0.0038, 0.014, 4, 6]} />
              <meshStandardMaterial color={eyebrowColor} roughness={0.92} />
            </mesh>
            <mesh
              position={[s * 0.009, isFemale ? 0.019 : 0.02, 0.0]}
              rotation={[0, s * 0.25, s * 0.28 + Math.PI / 2]}
            >
              <capsuleGeometry args={[isFemale ? 0.0024 : 0.0032, 0.01, 4, 6]} />
              <meshStandardMaterial color={eyebrowColor} roughness={0.92} />
            </mesh>

            {/* Almond Sclera */}
            <mesh scale={[1.18, dreamyEyes ? 0.34 : isFemale ? 0.76 : 0.68, 0.56]}>
              <sphereGeometry args={[0.0105, 12, 12]} />
              <meshStandardMaterial color="#f5f3ef" roughness={0.28} />
            </mesh>
            {/* Rich Dark Brown Iris */}
            <mesh position={[0, dreamyEyes ? -0.001 : 0, 0.0046]} scale={[0.92, dreamyEyes ? 0.44 : 0.92, 0.58]}>
              <sphereGeometry args={[0.0062, 12, 12]} />
              <meshStandardMaterial color="#2a1911" roughness={0.18} />
            </mesh>
            {/* Dark Pupil + Crisp Corneal Highlight */}
            <mesh position={[0, dreamyEyes ? -0.001 : 0, 0.0074]}>
              <sphereGeometry args={[0.0031, 8, 8]} />
              <meshStandardMaterial color="#090706" roughness={0.1} metalness={0.2} />
            </mesh>
            {!dreamyEyes && (
              <mesh position={[0.002, 0.002, 0.0092]}>
                <sphereGeometry args={[0.0012, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}
            {/* Upper Eyelid Lash Line */}
            <mesh
              position={[0, dreamyEyes ? 0.002 : 0.0052, 0.0045]}
              rotation={[0, 0, s * -0.06]}
            >
              <boxGeometry args={[0.022, dreamyEyes ? 0.005 : 0.0028, 0.005]} />
              <meshStandardMaterial color="#181210" roughness={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* Opaque Anatomically Sculpted Nose Bridge, Tip & Subtle Nostrils */}
      <group>
        <mesh position={[0, 0.002, 0.097]} rotation={[0.24, 0, 0]}>
          <capsuleGeometry args={[isFemale ? 0.0058 : 0.007, 0.022, 6, 10]} />
          <meshStandardMaterial color={skinTone} roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.011, 0.104]} scale={[1.05, 0.92, 1.0]}>
          <sphereGeometry args={[isFemale ? 0.0078 : 0.0092, 12, 12]} />
          <meshStandardMaterial color={skinTone} roughness={0.72} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`nostril_${side}`} position={[side * (isFemale ? 0.0068 : 0.008), -0.014, 0.098]}>
            <sphereGeometry args={[isFemale ? 0.0048 : 0.0056, 8, 8]} />
            <meshStandardMaterial color={skinTone} roughness={0.76} />
          </mesh>
        ))}
      </group>

      {/* Natural Sculpted Upper & Lower Lips */}
      <group position={[0, -0.043, 0.096]}>
        <mesh position={[0, 0.0022, 0.001]} scale={[1.38, 0.36, 0.62]}>
          <sphereGeometry args={[0.011, 12, 10]} />
          <meshStandardMaterial color={lipColor} roughness={0.58} />
        </mesh>
        <mesh position={[0, -0.0032, 0.0015]} scale={[1.22, 0.44, 0.65]}>
          <sphereGeometry args={[0.011, 12, 10]} />
          <meshStandardMaterial color={lipColor} roughness={0.5} />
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
export function SculptedMaleHead({ manAvatar }) {
  const faceMap = useMemo(
    () => getMaleFaceTexture(manAvatar.skinTone, manAvatar.hairColor, manAvatar.hasBeard),
    [manAvatar.skinTone, manAvatar.hairColor, manAvatar.hasBeard]
  );
  const hairTex = useMemo(() => getHairBraidTexture(manAvatar.hairColor), [manAvatar.hairColor]);

  return (
    <group>
      {/* Textured Cranium & Oval-Square Face (rotated -PI/2 so u=0.5 faces +Z) */}
      <mesh rotation={[0, -Math.PI / 2, 0]} scale={[0.98, 1.07, 0.96]} castShadow>
        <sphereGeometry args={[0.104, 28, 28]} />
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
      />

      {/* Sculpted Short Full Beard & Connected Mustache Relief over Stubble Texture */}
      {manAvatar.hasBeard && (
        <group>
          {[-1, 1].map((side) => (
            <group key={`m_beard_conn_${side}`}>
              {/* Main Mustache Wing angled naturally above upper lip */}
              <mesh
                position={[side * 0.014, -0.029, 0.097]}
                rotation={[0, side * -0.12, side * -0.2]}
                scale={[1.48, 0.42, 0.56]}
              >
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
              {/* Descending Corner Mustache-to-Beard Connector framing natural lips */}
              <mesh
                position={[side * 0.032, -0.049, 0.086]}
                rotation={[0.28, side * 0.34, side * 0.16]}
                scale={[0.46, 1.75, 0.5]}
              >
                <sphereGeometry args={[0.011, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
              {/* Cheek & Jawline Beard Contour bridging Sideburns into Chin */}
              <mesh
                position={[side * 0.064, -0.059, 0.041]}
                rotation={[0.38, side * 0.6, side * 0.25]}
                scale={[0.46, 0.85, 2.2]}
              >
                <sphereGeometry args={[0.018, 10, 10]} />
                <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.081, 0.018]} scale={[0.96, 0.34, 0.9]}>
            <sphereGeometry args={[0.092, 16, 16]} />
            <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
          </mesh>
          <mesh position={[0, -0.079, 0.054]} scale={[1.02, 0.42, 0.76]}>
            <sphereGeometry args={[0.048, 14, 14]} />
            <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
          </mesh>
          {[-0.088, 0.088].map((sx, idx) => (
            <mesh key={`m_sb_${idx}`} position={[sx, -0.034, -0.008]}>
              <boxGeometry args={[0.014, 0.064, 0.026]} />
              <meshStandardMaterial color={manAvatar.hairColor} roughness={0.94} />
            </mesh>
          ))}
        </group>
      )}

      {/* Thick Neat Tapered Black Hair Crown, Swept Top & Full Nape Volume (Views #1-#5) */}
      <mesh position={[0, 0.054, -0.014]} scale={[1.0, 0.88, 1.03]} castShadow>
        <sphereGeometry args={[0.107, 18, 18]} />
        <meshStandardMaterial map={hairTex} color="#ffffff" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.094, 0.024]} rotation={[-0.12, 0, 0]} scale={[1.14, 0.56, 0.92]} castShadow>
        <sphereGeometry args={[0.082, 16, 16]} />
        <meshStandardMaterial map={hairTex} color="#ffffff" roughness={0.88} />
      </mesh>
      {/* Side & Rear Tapered Temporal / Nape Hair Volume */}
      <mesh position={[0, 0.008, -0.058]} scale={[0.94, 0.9, 0.58]}>
        <sphereGeometry args={[0.098, 14, 14]} />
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
export function SculptedFemaleHead({ womanAvatar, dreamyEyes = false }) {
  const faceMap = useMemo(
    () => getFemaleFaceTexture(womanAvatar.skinTone, womanAvatar.hairColor),
    [womanAvatar.skinTone, womanAvatar.hairColor]
  );
  const braidTex = useMemo(() => getHairBraidTexture(womanAvatar.hairColor), [womanAvatar.hairColor]);

  // 7 tapering braided plait links descending down the back matching View #5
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
      {/* Textured Rounded Oval Female Face & Skull */}
      <mesh rotation={[0, -Math.PI / 2, 0]} scale={[0.97, 1.04, 0.95]} castShadow>
        <sphereGeometry args={[0.098, 28, 28]} />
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
      />

      {/* Center-Parted Sleek Front Hair Arches Swept Back Behind Ears */}
      {[-1, 1].map((side) => (
        <mesh
          key={`f_hair_arch_${side}`}
          position={[side * 0.043, 0.056, 0.012]}
          rotation={[0.06, side * 0.14, side * -0.35]}
          scale={[0.96, 0.68, 1.04]}
        >
          <sphereGeometry args={[0.067, 16, 16]} />
          <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.84} />
        </mesh>
      ))}
      {/* Back Head Hair Volume + Low Twisted Crown Knot (Views #4 & #5) */}
      <mesh position={[0, 0.036, -0.028]} castShadow>
        <sphereGeometry args={[0.103, 18, 18]} />
        <meshStandardMaterial color={womanAvatar.hairColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.004, -0.092]} scale={[1.18, 0.92, 0.85]}>
        <sphereGeometry args={[0.046, 14, 14]} />
        <meshStandardMaterial map={braidTex} color="#ffffff" roughness={0.84} />
      </mesh>

      {/* Delicate Ornate Antique-Gold Crown Clasp at Top of Back Braid (View #5) */}
      <mesh position={[0, 0.022, -0.118]} rotation={[0.45, 0, 0]}>
        <torusGeometry args={[0.028, 0.0045, 8, 18, Math.PI]} />
        <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.03, -0.125]}>
        <sphereGeometry args={[0.0085, 8, 8]} />
        <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.94} roughness={0.18} />
      </mesh>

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
  const { map, bumpMap } = useMemo(
    () => getCottonShirtTextures(manAvatar.shirtColor),
    [manAvatar.shirtColor]
  );

  return (
    <group>
      {/* Contoured Upper Chest & Shoulders */}
      <mesh position={[0, 0.27, 0]} scale={[1.13, 1, 0.64]} castShadow>
        <cylinderGeometry args={[0.182, 0.162, 0.45, 22]} />
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.008}
          roughness={0.58}
        />
      </mesh>
      {/* Tailored Lower Shirttail Overlap extending smoothly over Veshti waistband */}
      <mesh position={[0, 0.01, 0]} scale={[1.1, 1, 0.68]} castShadow>
        <cylinderGeometry args={[0.162, 0.168, 0.17, 22]} />
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.007}
          roughness={0.6}
        />
      </mesh>

      {/* Wearer's LEFT Chest Patch Pocket (matches Reference View #1 & #2) */}
      <mesh position={[0.086, 0.36, 0.114]}>
        <boxGeometry args={[0.07, 0.08, 0.01]} />
        <meshStandardMaterial map={map} roughness={0.56} />
      </mesh>

      {/* Center Stitched Button Placket & 5 Mother-of-Pearl Buttons */}
      <mesh position={[0, 0.22, 0.114]}>
        <boxGeometry args={[0.024, 0.44, 0.01]} />
        <meshStandardMaterial map={map} roughness={0.5} />
      </mesh>
      {[0.41, 0.33, 0.25, 0.17, 0.09].map((by, idx) => (
        <mesh key={`btn_${idx}`} position={[0, by, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0058, 0.0058, 0.004, 8]} />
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
 * Shared Female Blouse, Diagonal Pleated Saree Pallu (Wearer's Right Hip -> Left Shoulder),
 * Back-Left Checkered Gold-Zari Hanging Pallu Sheet (View #5), & Ornate V Gold Haram Necklace.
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
      {/* Warm Natural Skin Waist & Subtle Side-Right Midriff Peek between Cropped Blouse & Saree */}
      <mesh position={[0, 0.085, 0]} scale={[1.04, 1, 0.74]}>
        <cylinderGeometry args={[0.112, 0.118, 0.12, 18]} />
        <meshStandardMaterial color={womanAvatar.skinTone} roughness={0.74} />
      </mesh>

      {/* Tailored Cropped Maroon Silk Blouse (Chest & Back above Midriff) */}
      <mesh position={[0, 0.215, 0]} scale={[1.08, 1, 0.78]} castShadow>
        <cylinderGeometry args={[0.124, 0.112, 0.22, 20]} />
        <meshStandardMaterial
          color={womanAvatar.blouseColor}
          bumpMap={sareeBump}
          bumpScale={0.005}
          roughness={0.48}
        />
      </mesh>

      {/* Diagonal Pleated Maroon Silk Pallu Sweeping from Wearer's RIGHT Hip (-X) over LEFT Shoulder (+X) */}
      <group position={[0.015, 0.17, 0.014]} rotation={[0.04, 0, -0.56]}>
        <mesh castShadow>
          <boxGeometry args={[0.132, 0.42, 0.158]} />
          <meshStandardMaterial map={sareeMap} bumpMap={sareeBump} bumpScale={0.006} roughness={0.46} />
        </mesh>
        {/* Inner & Outer Antique Gold Zari Borders along Both Edges of Diagonal Chest Pallu */}
        <mesh position={[-0.06, 0, 0.004]}>
          <boxGeometry args={[0.02, 0.425, 0.165]} />
          <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
        </mesh>
        <mesh position={[0.06, 0, 0.004]}>
          <boxGeometry args={[0.018, 0.425, 0.165]} />
          <meshStandardMaterial color={womanAvatar.zariColor} metalness={0.58} roughness={0.3} />
        </mesh>
      </group>

      {/* Hanging Back-Left Pleated Saree Pallu with Woven Checkered Gold Zari Pattern (Views #4 & #5) */}
      <mesh position={[0.095, -0.1, -0.108]} rotation={[-0.06, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.16, 0.74, 0.022]} />
        <meshStandardMaterial map={palluMap} bumpMap={sareeBump} bumpScale={0.005} roughness={0.46} />
      </mesh>

      {/* Ornate V-Shaped Gold Temple Haram / Mango Mala Necklace flush on Upper Chest (Views #1 & #2) */}
      <group position={[0, 0.295, 0.048]} rotation={[0.68, 0, 0]}>
        <mesh scale={[0.92, 1.15, 1.0]}>
          <torusGeometry args={[0.068, 0.0062, 8, 22]} />
          <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
      {/* Ornate Temple Pendant Crest at V-Point Center */}
      <mesh position={[0, 0.205, 0.099]} rotation={[0.14, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.024, 0.028, 8]} />
        <meshStandardMaterial color={womanAvatar.jewelryColor} metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}
