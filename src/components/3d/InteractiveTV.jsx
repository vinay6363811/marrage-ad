import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../utils/audio';

function createTvIconTexture(bgColor, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 96, 96);
  ctx.save();
  ctx.scale(0.75, 0.75);
  drawFn(ctx);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Interactive 3D Television (Video-Only Playback with On-Screen Touch Controls)
 * - No video loaded: clicking screen prompts to upload/select a video.
 * - Video loaded: clicking the screen directly toggles Play/Pause (or turns On if Off).
 * - Dedicated touch buttons on the lower TV console bezel toggle Power On/Off, Play/Pause, Sound & Video Picker.
 */
function InteractiveTV({
  position = [-1.35, 2.52, -4.82],
  rotation = [0, 0, 0],
  width = 5.6,
  height = 3.05,
  tvVideo = null,
  isTvOn = true,
  isCinematicFilm = false,
  isCinematicPaused = false,
  forceMuteAudio = false,
  onCinematicTvFinished,
  enableExtraLights = false,
  animateReel = true,
  qualityPreset = null,
  onTogglePower,
  onTogglePlay,
  onToggleMute,
  onOpenTvModal
}) {
  const [activeTexture, setActiveTexture] = useState(null);
  const [defaultPaused, setDefaultPaused] = useState(false);
  const videoRef = useRef(null);
  const videoTexRef = useRef(null);
  const videoReadyRef = useRef(false);
  const onCinematicTvFinishedRef = useRef(onCinematicTvFinished);
  onCinematicTvFinishedRef.current = onCinematicTvFinished;
  const reelStateRef = useRef({
    canvas: null,
    ctx: null,
    tex: null,
    img: null,
    imgLoaded: false,
    accDt: 0,
    phase: 0
  });

  const hasVideo = Boolean(tvVideo?.url);
  const isPaused = hasVideo ? Boolean(tvVideo?.paused) : defaultPaused;
  const isMuted = Boolean(tvVideo?.muted ?? true);
  const tvStateSnapshotRef = useRef({ isTvOn, isPaused, isCinematicPaused, isCinematicFilm, forceMuteAudio, isMuted });
  tvStateSnapshotRef.current = { isTvOn, isPaused, isCinematicPaused, isCinematicFilm, forceMuteAudio, isMuted };

  // Small crisp 2D button icon textures on the lower TV bezel / soundbar bar
  const icons = useMemo(() => {
    const powerTex = createTvIconTexture('#1c1917', (ctx) => {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(64, 68, 34, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(64, 24);
      ctx.lineTo(64, 62);
      ctx.stroke();
    });

    const playPauseTex = createTvIconTexture('#1c1917', (ctx) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(28, 34);
      ctx.lineTo(28, 94);
      ctx.lineTo(64, 64);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(76, 36, 12, 56);
      ctx.fillRect(96, 36, 12, 56);
    });

    const soundTex = createTvIconTexture('#1c1917', (ctx) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(24, 52);
      ctx.lineTo(44, 52);
      ctx.lineTo(68, 32);
      ctx.lineTo(68, 96);
      ctx.lineTo(44, 76);
      ctx.lineTo(24, 76);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(70, 64, 22, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(70, 64, 38, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
    });

    const videoUploadTex = createTvIconTexture('#1c1917', (ctx) => {
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 34, 62, 60);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(86, 52);
      ctx.lineTo(110, 38);
      ctx.lineTo(110, 90);
      ctx.lineTo(86, 76);
      ctx.closePath();
      ctx.fill();
    });

    return { powerTex, playPauseTex, soundTex, videoUploadTex };
  }, []);

  const tvW = qualityPreset?.tvWidth ?? 448;
  const tvH = qualityPreset?.tvHeight ?? 252;
  const tvFpsInterval = qualityPreset?.tvFpsInterval ?? 0.125;
  const isLowEnd = qualityPreset?.lowEndMode ?? true;

  // Build built-in animated romantic cinema reel canvas texture (auto-plays whenever no custom MP4 is loaded)
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = tvW;
    canvas.height = tvH;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(16, qualityPreset?.anisotropy ?? 8);

    const bgGrad = ctx.createLinearGradient(0, 0, tvW, tvH);
    bgGrad.addColorStop(0, '#160712');
    bgGrad.addColorStop(0.55, '#2b0d20');
    bgGrad.addColorStop(1, '#0c0814');

    const vigGrad = ctx.createLinearGradient(0, tvH * 0.42, 0, tvH);
    vigGrad.addColorStop(0, 'rgba(10, 4, 12, 0)');
    vigGrad.addColorStop(0.65, 'rgba(14, 5, 16, 0.72)');
    vigGrad.addColorStop(1, 'rgba(8, 3, 10, 0.94)');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/couple_photo.jpg';

    reelStateRef.current = {
      canvas,
      ctx,
      tex,
      img,
      imgLoaded: false,
      accDt: 1,
      phase: 0
    };

    const drawReelFrame = (phaseSec) => {
      const w = canvas.width;
      const h = canvas.height;
      const sx = w / 768;
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (reelStateRef.current.imgLoaded && img.naturalWidth > 0) {
        const zoom = 1.04 + Math.sin(phaseSec * 0.45) * 0.06;
        const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
        const dw = img.naturalWidth * baseScale;
        const dh = img.naturalHeight * baseScale;
        const panX = Math.sin(phaseSec * 0.32) * 18 * sx;
        const panY = Math.cos(phaseSec * 0.28) * 10 * sx;
        ctx.save();
        ctx.globalAlpha = 0.86;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, (w - dw) / 2 + panX, (h - dh) / 2 + panY, dw, dh);
        ctx.restore();
      }

      // Soft cinema vignette + lower caption scrim for crisp legibility
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, h * 0.42, w, h * 0.58);

      // Gentle glowing bokeh sparkles (fewer on low-end devices)
      const bokehCount = isLowEnd ? 6 : 12;
      for (let i = 0; i < bokehCount; i++) {
        const bx = ((i * 97 * sx + phaseSec * (14 + (i % 4) * 5) * sx) % (w + 30)) - 15;
        const by = 45 * sx + ((i * 61 * sx) % Math.max(10, h - 100 * sx)) + Math.sin(phaseSec * 1.4 + i) * 10 * sx;
        const br = (3 + (i % 3) * 2) * sx;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(251, 113, 133, 0.32)';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.font = `bold ${Math.round(26 * sx)}px Georgia, serif`;
      ctx.fillText('MANJU & KAVYA — OUR LOVE STORY', w / 2, h - 64 * sx);

      ctx.fillStyle = '#fda4af';
      ctx.font = `600 ${Math.round(15 * sx)}px sans-serif`;
      ctx.fillText('Forever & Always Together ❤️', w / 2, h - 38 * sx);

      // Sleek progress bar
      const prog = (phaseSec % 16) / 16;
      const padX = 48 * sx;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(padX, h - 20 * sx, w - padX * 2, Math.max(2, 4 * sx));
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(padX, h - 20 * sx, (w - padX * 2) * prog, Math.max(2, 4 * sx));

      tex.needsUpdate = true;
    };

    reelStateRef.current.drawFrame = drawReelFrame;

    img.onload = () => {
      reelStateRef.current.imgLoaded = true;
      drawReelFrame(reelStateRef.current.phase);
    };

    drawReelFrame(0);

    if (!tvVideo?.url && isTvOn) {
      setActiveTexture(tex);
    }

    return () => {
      tex.dispose();
    };
  }, [tvW, tvH, isLowEnd]);

  // Update live VideoTexture or throttle built-in romantic reel animation for smooth CPU/GPU performance
  useFrame((_, delta) => {
    if (isTvOn && hasVideo) {
      const vid = videoRef.current;
      const vidTex = videoTexRef.current;
      if (vid && vidTex && vid.readyState >= 2) {
        vidTex.needsUpdate = true;
      }
      return;
    }
    if (!isTvOn || hasVideo || defaultPaused || !animateReel) return;
    const st = reelStateRef.current;
    if (!st.drawFrame) return;
    const dt = Math.min(delta, 0.08);
    st.phase += dt;
    st.accDt += dt;
    if (st.accDt >= tvFpsInterval) {
      st.accDt = 0;
      st.drawFrame(st.phase);
    }
  });

  // Restart built-in cinema reel cleanly from 0:00 whenever TV powers ON
  useEffect(() => {
    if (isTvOn && !hasVideo) {
      setDefaultPaused(false);
      reelStateRef.current.phase = 0;
      reelStateRef.current.accDt = 1;
      reelStateRef.current.drawFrame?.(0);
    }
  }, [isTvOn, hasVideo]);

  // Preload & persist HTMLVideoElement + THREE.VideoTexture on url change so turning TV On is instant without aborted fetches
  useEffect(() => {
    if (!tvVideo?.url) {
      videoReadyRef.current = false;
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
        videoRef.current = null;
      }
      if (videoTexRef.current) {
        videoTexRef.current.dispose();
        videoTexRef.current = null;
      }
      setActiveTexture(isTvOn ? reelStateRef.current.tex : null);
      return;
    }

    const video = document.createElement('video');
    video.preload = 'auto';
    video.src = tvVideo.url;
    if (/^https?:\/\//i.test(tvVideo.url) && !tvVideo.url.startsWith(window.location.origin)) {
      video.crossOrigin = 'anonymous';
    }
    video.loop = !tvStateSnapshotRef.current.isCinematicFilm;
    video.playsInline = true;
    video.muted = true;
    // Attach invisibly to DOM so Chromium always keeps hardware video decoder & frame callbacks active
    video.setAttribute('aria-hidden', 'true');
    video.style.position = 'fixed';
    video.style.width = '2px';
    video.style.height = '2px';
    video.style.bottom = '0';
    video.style.left = '0';
    video.style.opacity = '0.001';
    video.style.pointerEvents = 'none';
    document.body.appendChild(video);
    videoRef.current = video;
    videoReadyRef.current = false;

    const vidTex = new THREE.VideoTexture(video);
    vidTex.minFilter = THREE.LinearFilter;
    vidTex.magFilter = THREE.LinearFilter;
    vidTex.colorSpace = THREE.SRGBColorSpace;
    vidTex.anisotropy = Math.min(16, qualityPreset?.anisotropy ?? 8);
    videoTexRef.current = vidTex;

    const syncTextureAndPlayback = () => {
      const snap = tvStateSnapshotRef.current;
      if (!snap.isTvOn) return;
      if (video.readyState >= 2) {
        videoReadyRef.current = true;
        vidTex.needsUpdate = true;
        setActiveTexture(vidTex);
      }
      video.muted = Boolean(snap.forceMuteAudio || snap.isMuted);
      if (!snap.isPaused && !snap.isCinematicPaused) {
        video.play().catch(() => {
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    };

    if (video.readyState >= 2) {
      syncTextureAndPlayback();
    } else if (tvStateSnapshotRef.current.isTvOn) {
      // Hold crisp reel texture for any initial buffering milliseconds, then swap instantly on first decoded frame
      setActiveTexture(reelStateRef.current.tex);
    }

    const handleCanPlay = () => {
      videoReadyRef.current = true;
      if (tvStateSnapshotRef.current.isTvOn) {
        vidTex.needsUpdate = true;
        setActiveTexture(vidTex);
        const snap = tvStateSnapshotRef.current;
        video.muted = Boolean(snap.forceMuteAudio || snap.isMuted);
        if (!snap.isPaused && !snap.isCinematicPaused) {
          video.play().catch(() => {
            video.muted = true;
            video.play().catch(() => {});
          });
        }
      }
    };
    const handleEnded = () => {
      onCinematicTvFinishedRef.current?.();
    };
    const handleError = () => {
      videoReadyRef.current = false;
      setActiveTexture(reelStateRef.current.tex);
      onCinematicTvFinishedRef.current?.();
    };

    video.addEventListener('loadeddata', handleCanPlay);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handleCanPlay);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadeddata', handleCanPlay);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (video.parentNode) {
        video.parentNode.removeChild(video);
      }
      vidTex.dispose();
      videoRef.current = null;
      videoTexRef.current = null;
      videoReadyRef.current = false;
    };
  }, [tvVideo?.url]);

  // Sync TV Power On/Off, Loop, Mute & Play/Pause without recreating or aborting the video stream
  useEffect(() => {
    const video = videoRef.current;
    const vidTex = videoTexRef.current;
    if (!tvVideo?.url || !video) {
      setActiveTexture(isTvOn ? reelStateRef.current.tex : null);
      return;
    }

    video.loop = !isCinematicFilm;
    if (!isTvOn) {
      video.pause();
      if (video.readyState >= 1 && video.currentTime > 0.25) {
        video.currentTime = 0;
      }
      video.muted = true;
      setActiveTexture(null);
      return;
    }

    if (videoReadyRef.current || video.readyState >= 2) {
      vidTex.needsUpdate = true;
      setActiveTexture(vidTex);
    } else {
      setActiveTexture(reelStateRef.current.tex);
    }

    video.muted = Boolean(forceMuteAudio || tvVideo?.muted);
    if (tvVideo?.paused || isCinematicPaused) {
      video.pause();
    } else {
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }, [tvVideo?.url, tvVideo?.muted, tvVideo?.paused, isTvOn, isCinematicFilm, forceMuteAudio, isCinematicPaused]);

  // Direct screen touch handler: turns TV On if Off, or toggles Play/Pause (supports both uploaded video & built-in reel)
  const handleScreenTouch = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    if (!isTvOn) {
      if (onTogglePower) onTogglePower();
      if (hasVideo && isPaused && onTogglePlay) onTogglePlay();
      if (!hasVideo) setDefaultPaused(false);
      return;
    }
    if (!hasVideo) {
      setDefaultPaused((prev) => !prev);
      return;
    }
    if (onTogglePlay) onTogglePlay();
  };

  const handlePowerTouch = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    if (onTogglePower) onTogglePower();
  };

  const handlePlayPauseTouch = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    if (!isTvOn && onTogglePower) {
      onTogglePower();
      if (hasVideo && isPaused && onTogglePlay) onTogglePlay();
      if (!hasVideo) setDefaultPaused(false);
      return;
    }
    if (!hasVideo) {
      setDefaultPaused((prev) => !prev);
      return;
    }
    if (onTogglePlay) onTogglePlay();
  };

  const handleMuteTouch = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    if (hasVideo && onToggleMute) onToggleMute();
  };

  const handleChangeVideoTouch = (e) => {
    if (e) e.stopPropagation();
    soundManager.playSwitchSound();
    if (onOpenTvModal) onOpenTvModal();
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Wall Bracket */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[0.9, 0.7, 0.04]} />
        <meshStandardMaterial color="#262626" />
      </mesh>

      {/* Sleek Warm Gold Ambilight Perimeter Rim Strips highlighting TV cleanly at zero shader light cost */}
      {isTvOn && (
        <group position={[0, 0, -0.025]}>
          <mesh position={[0, height / 2 + 0.06, 0]}>
            <planeGeometry args={[width + 0.16, 0.045]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.78} />
          </mesh>
          <mesh position={[0, -height / 2 - 0.06, 0]}>
            <planeGeometry args={[width + 0.16, 0.045]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.62} />
          </mesh>
          <mesh position={[-width / 2 - 0.06, 0, 0]}>
            <planeGeometry args={[0.045, height + 0.16]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.72} />
          </mesh>
          <mesh position={[width / 2 + 0.06, 0, 0]}>
            <planeGeometry args={[0.045, height + 0.16]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.72} />
          </mesh>
        </group>
      )}

      {/* Subtle Rose-Gold Outer Trim Frame accentuating TV on the Feature Wall */}
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[width + 0.09, height + 0.09, 0.03]} />
        <meshStandardMaterial color="#d9b36c" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Main TV Bezel */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.05]} />
        <meshStandardMaterial color="#0a0a0d" roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Video-Only Display Screen: Directly Touch to Play / Pause / Power On (No [E] prompt) */}
      <mesh
        position={[0, 0, 0.028]}
        onClick={handleScreenTouch}
        userData={{
          interactive: true,
          longRange: true,
          hidePrompt: true,
          disableEKey: true,
          onInteract: handleScreenTouch
        }}
      >
        <planeGeometry args={[width - 0.06, height - 0.06]} />
        {isTvOn && activeTexture ? (
          <meshBasicMaterial map={activeTexture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#070709" />
        )}
      </mesh>

      {/* Subtle Crisp 3D Pause Overlay Emblem directly on screen center when video is paused */}
      {isTvOn && isPaused && (
        <group position={[0, 0, 0.04]}>
          <mesh position={[-0.14, 0, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.015]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.14, 0, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.015]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
        </group>
      )}

      {/* Optional Soft Screen Ambient Light (high tier only; zero GPU penalty on low-end) */}
      {isTvOn && enableExtraLights && (
        <pointLight
          position={[0, 0, 0.85]}
          intensity={hasVideo ? (isPaused ? 0.9 : 1.6) : 1.1}
          distance={7}
          color={hasVideo ? '#e0f2fe' : '#fde68a'}
          decay={2}
        />
      )}

      {/* Lower Soundbar & Direct On-TV Mode Touch Buttons (Power On/Off, Play/Pause, Sound, Choose Video) */}
      <group position={[0, -height / 2 - 0.16, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width * 0.72, 0.12, 0.12]} />
          <meshStandardMaterial color="#262626" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.062]}>
          <planeGeometry args={[width * 0.7, 0.09]} />
          <meshStandardMaterial color="#404040" roughness={0.8} />
        </mesh>

        {/* On-TV Direct Touch Button Strip (Center Front of Soundbar) */}
        {/* 1. Power On / Off */}
        <group
          position={[-0.75, 0.01, 0.072]}
          onClick={handlePowerTouch}
          userData={{
            interactive: true,
            longRange: true,
            hidePrompt: true,
            disableEKey: true,
            onInteract: handlePowerTouch
          }}
        >
          <mesh>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial
              color={isTvOn ? '#16a34a' : '#dc2626'}
              emissive={isTvOn ? '#15803d' : '#b91c1c'}
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.24, 0.18]} />
            <meshBasicMaterial map={icons.powerTex} transparent />
          </mesh>
        </group>

        {/* 2. Play / Pause */}
        <group
          position={[-0.25, 0.01, 0.072]}
          onClick={handlePlayPauseTouch}
          userData={{
            interactive: true,
            longRange: true,
            hidePrompt: true,
            disableEKey: true,
            onInteract: handlePlayPauseTouch
          }}
        >
          <mesh>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial
              color={isTvOn && !isPaused ? '#0284c7' : '#d97706'}
              emissive={isTvOn && !isPaused ? '#0369a1' : '#b45309'}
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.24, 0.18]} />
            <meshBasicMaterial map={icons.playPauseTex} transparent />
          </mesh>
        </group>

        {/* 3. Audio Mute / Unmute */}
        <group
          position={[0.25, 0.01, 0.072]}
          onClick={handleMuteTouch}
          userData={{
            interactive: true,
            longRange: true,
            hidePrompt: true,
            disableEKey: true,
            onInteract: handleMuteTouch
          }}
        >
          <mesh>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial
              color={!isMuted && hasVideo ? '#059669' : '#57534e'}
              emissive={!isMuted && hasVideo ? '#047857' : '#292524'}
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.24, 0.18]} />
            <meshBasicMaterial map={icons.soundTex} transparent />
          </mesh>
        </group>

        {/* 4. Select / Upload Video */}
        <group
          position={[0.75, 0.01, 0.072]}
          onClick={handleChangeVideoTouch}
          userData={{
            interactive: true,
            longRange: true,
            hidePrompt: true,
            disableEKey: true,
            onInteract: handleChangeVideoTouch
          }}
        >
          <mesh>
            <boxGeometry args={[0.32, 0.22, 0.03]} />
            <meshStandardMaterial color="#be123c" emissive="#9f1239" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.24, 0.18]} />
            <meshBasicMaterial map={icons.videoUploadTex} transparent />
          </mesh>
        </group>
      </group>

      {/* Power Status LED Indicator */}
      <mesh position={[width / 2 - 0.1, -height / 2 + 0.04, 0.03]}>
        <sphereGeometry args={[0.014, 8, 8]} />
        <meshBasicMaterial color={isTvOn ? (isPaused ? '#f59e0b' : '#22c55e') : '#ef4444'} />
      </mesh>
    </group>
  );
}

export default React.memo(InteractiveTV);
