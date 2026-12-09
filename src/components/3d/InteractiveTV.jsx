import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundManager } from '../../utils/audio';

export const TV_PLAYBACK_STATES = {
  CINEMATIC_PLAYING: 'CINEMATIC_PLAYING',
  CINEMATIC_PAUSED: 'CINEMATIC_PAUSED',
  CINEMATIC_FINISHED: 'CINEMATIC_FINISHED',
  HOUSE_EXPLORATION: 'HOUSE_EXPLORATION'
};

export const TV_PLAYBACK_TELEMETRY = {
  playbackState: TV_PLAYBACK_STATES.HOUSE_EXPLORATION,
  hasVideo: false,
  url: null,
  isTvOn: false,
  paused: true,
  intendedMuted: false,
  effectiveMuted: true,
  readyState: 0,
  currentTime: 0,
  duration: 0,
  ended: false,
  error: false,
  lastProgressMs: 0,
  uploadedFrames: 0
};

let activeTvVideoElement = null;
let activeTvPrimed = false;

/**
 * Synchronously unlocks the persistent TV <video> decoder inside a user tap/click gesture
 * (required by iOS Safari & mobile Chrome when Cinema enters TV shots many seconds later).
 */
export function primeTvVideoPlayback(muteForPrime = true) {
  const vid = activeTvVideoElement;
  if (!vid || activeTvPrimed) return;
  try {
    const prevMuted = vid.muted;
    vid.muted = Boolean(muteForPrime);
    const p = vid.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        activeTvPrimed = true;
        if (!TV_PLAYBACK_TELEMETRY.isTvOn) {
          vid.pause();
        }
        vid.muted = TV_PLAYBACK_TELEMETRY.isTvOn
          ? TV_PLAYBACK_TELEMETRY.effectiveMuted
          : prevMuted;
      }).catch(() => {
        vid.muted = prevMuted;
      });
    }
  } catch {
    // Ignore mobile autoplay priming error
  }
}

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
  playbackState = TV_PLAYBACK_STATES.HOUSE_EXPLORATION,
  cinemaTvResetNonce = 0,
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
  const hasEndedInCinemaCycleRef = useRef(false);
  const lastUploadedVideoTimeRef = useRef(-1);
  const forceNextUploadRef = useRef(true);
  const pendingUnmuteUnlockRef = useRef(false);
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
  const isMuted = Boolean(tvVideo?.muted ?? false);
  const effectiveForceMute = Boolean(
    forceMuteAudio || playbackState === TV_PLAYBACK_STATES.CINEMATIC_PLAYING
  );
  const tvStateSnapshotRef = useRef({
    hasVideo,
    isTvOn,
    isPaused,
    isCinematicPaused,
    isCinematicFilm,
    forceMute: effectiveForceMute,
    playbackState,
    isMuted
  });
  tvStateSnapshotRef.current = {
    hasVideo,
    isTvOn,
    isPaused,
    isCinematicPaused,
    isCinematicFilm,
    forceMute: effectiveForceMute,
    playbackState,
    isMuted
  };

  TV_PLAYBACK_TELEMETRY.playbackState = playbackState;
  TV_PLAYBACK_TELEMETRY.hasVideo = hasVideo;
  TV_PLAYBACK_TELEMETRY.url = tvVideo?.url || null;
  TV_PLAYBACK_TELEMETRY.isTvOn = isTvOn;
  TV_PLAYBACK_TELEMETRY.intendedMuted = isMuted;

  const attemptVideoPlay = useCallback((video) => {
    const snap = tvStateSnapshotRef.current;
    if (!video || !snap.isTvOn || snap.isPaused || snap.isCinematicPaused) return;
    const mustMute = Boolean(snap.forceMute || snap.isMuted);
    video.muted = mustMute;
    if (!mustMute) {
      video.volume = 1;
    }
    try {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!mustMute && !video.muted) {
              pendingUnmuteUnlockRef.current = false;
            }
            TV_PLAYBACK_TELEMETRY.paused = video.paused;
            TV_PLAYBACK_TELEMETRY.effectiveMuted = video.muted;
          })
          .catch(() => {
            // Do not overwrite user's intended muted state; transiently play muted and restore on next gesture
            if (!mustMute) {
              pendingUnmuteUnlockRef.current = true;
            }
            video.muted = true;
            video.play().catch(() => {});
          });
      }
    } catch {
      if (!mustMute) {
        pendingUnmuteUnlockRef.current = true;
      }
    }
  }, []);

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

    if (!tvStateSnapshotRef.current.hasVideo && tvStateSnapshotRef.current.isTvOn) {
      setActiveTexture(tex);
    }

    return () => {
      tex.dispose();
    };
  }, [tvW, tvH, isLowEnd]);

  // Restore unmuted DOM playback seamlessly on first user gesture if browser autoplay policy deferred audio
  useEffect(() => {
    const unlockDeferredAudio = () => {
      const vid = videoRef.current;
      const snap = tvStateSnapshotRef.current;
      if (!vid || !pendingUnmuteUnlockRef.current) return;
      if (snap.forceMute || snap.isMuted || !snap.isTvOn || snap.isPaused || snap.isCinematicPaused) {
        return;
      }
      vid.muted = false;
      vid.volume = 1;
      vid
        .play()
        .then(() => {
          pendingUnmuteUnlockRef.current = false;
          TV_PLAYBACK_TELEMETRY.effectiveMuted = vid.muted;
        })
        .catch(() => {});
    };
    window.addEventListener('pointerdown', unlockDeferredAudio, true);
    window.addEventListener('touchstart', unlockDeferredAudio, true);
    window.addEventListener('click', unlockDeferredAudio, true);
    window.addEventListener('keydown', unlockDeferredAudio, true);
    return () => {
      window.removeEventListener('pointerdown', unlockDeferredAudio, true);
      window.removeEventListener('touchstart', unlockDeferredAudio, true);
      window.removeEventListener('click', unlockDeferredAudio, true);
      window.removeEventListener('keydown', unlockDeferredAudio, true);
    };
  }, []);

  // Reset Cinema TV cycle cleanly ONLY on explicit Cinema restart or direct Cinema shot seek
  useEffect(() => {
    if (!cinemaTvResetNonce) return;
    hasEndedInCinemaCycleRef.current = false;
    lastUploadedVideoTimeRef.current = -1;
    forceNextUploadRef.current = true;
    TV_PLAYBACK_TELEMETRY.ended = false;
    const vid = videoRef.current;
    if (vid) {
      vid.loop = !tvStateSnapshotRef.current.isCinematicFilm;
      if (vid.readyState >= 1 && vid.currentTime > 0.15) {
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore seek before metadata ready
        }
      }
    }
  }, [cinemaTvResetNonce]);

  // Update live VideoTexture efficiently per decoded video frame + keep telemetry & fallback reel updated
  useFrame((_, delta) => {
    if (isTvOn && hasVideo) {
      const vid = videoRef.current;
      const vidTex = videoTexRef.current;
      if (vid && vidTex) {
        const curT = vid.currentTime || 0;
        TV_PLAYBACK_TELEMETRY.currentTime = curT;
        TV_PLAYBACK_TELEMETRY.duration = Number.isFinite(vid.duration) ? vid.duration : 0;
        TV_PLAYBACK_TELEMETRY.readyState = vid.readyState;
        TV_PLAYBACK_TELEMETRY.paused = vid.paused;
        TV_PLAYBACK_TELEMETRY.effectiveMuted = vid.muted;

        if (vid.readyState >= 2) {
          if (!videoReadyRef.current) {
            videoReadyRef.current = true;
            forceNextUploadRef.current = true;
            setActiveTexture(vidTex);
          }
          if (Math.abs(curT - lastUploadedVideoTimeRef.current) > 1e-4 || forceNextUploadRef.current) {
            vidTex.needsUpdate = true;
            lastUploadedVideoTimeRef.current = curT;
            forceNextUploadRef.current = false;
            TV_PLAYBACK_TELEMETRY.lastProgressMs = Date.now();
            TV_PLAYBACK_TELEMETRY.uploadedFrames += 1;
          }
        }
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

  // Persist HTMLVideoElement + THREE.VideoTexture per uploaded TV URL (never recreated across scenes/rotations)
  useEffect(() => {
    if (!tvVideo?.url) {
      videoReadyRef.current = false;
      activeTvVideoElement = null;
      activeTvPrimed = false;
      TV_PLAYBACK_TELEMETRY.readyState = 0;
      TV_PLAYBACK_TELEMETRY.currentTime = 0;
      TV_PLAYBACK_TELEMETRY.duration = 0;
      TV_PLAYBACK_TELEMETRY.ended = false;
      TV_PLAYBACK_TELEMETRY.error = false;
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
        if (videoRef.current.parentNode) {
          videoRef.current.parentNode.removeChild(videoRef.current);
        }
        videoRef.current = null;
      }
      if (videoTexRef.current) {
        videoTexRef.current.dispose();
        videoTexRef.current = null;
      }
      setActiveTexture(tvStateSnapshotRef.current.isTvOn ? reelStateRef.current.tex : null);
      return;
    }

    let disposed = false;
    const video = document.createElement('video');
    video.preload = 'auto';
    video.src = tvVideo.url;
    if (/^https?:\/\//i.test(tvVideo.url) && !tvVideo.url.startsWith(window.location.origin)) {
      video.crossOrigin = 'anonymous';
    }
    video.loop = !tvStateSnapshotRef.current.isCinematicFilm || hasEndedInCinemaCycleRef.current;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('x5-playsinline', '');
    video.disableRemotePlayback = true;
    video.muted = true;
    video.setAttribute('aria-hidden', 'true');
    // Visible non-zero alpha (>= 3/255) & 4x4 corner anchor prevents mobile/laptop GPU compositors from suspending decoding
    video.style.position = 'fixed';
    video.style.width = '4px';
    video.style.height = '4px';
    video.style.bottom = '0';
    video.style.left = '0';
    video.style.zIndex = '1';
    video.style.opacity = '0.015';
    video.style.pointerEvents = 'none';
    document.body.appendChild(video);
    videoRef.current = video;
    activeTvVideoElement = video;
    activeTvPrimed = false;
    videoReadyRef.current = false;
    lastUploadedVideoTimeRef.current = -1;
    forceNextUploadRef.current = true;
    TV_PLAYBACK_TELEMETRY.ended = false;
    TV_PLAYBACK_TELEMETRY.error = false;
    TV_PLAYBACK_TELEMETRY.lastProgressMs = Date.now();

    const vidTex = new THREE.VideoTexture(video);
    vidTex.minFilter = THREE.LinearFilter;
    vidTex.magFilter = THREE.LinearFilter;
    vidTex.colorSpace = THREE.SRGBColorSpace;
    vidTex.anisotropy = Math.min(16, qualityPreset?.anisotropy ?? 8);
    videoTexRef.current = vidTex;

    let rvfcId = 0;
    const scheduleRvfc = () => {
      if (disposed || typeof video.requestVideoFrameCallback !== 'function') return;
      rvfcId = video.requestVideoFrameCallback(() => {
        if (disposed) return;
        forceNextUploadRef.current = true;
        vidTex.needsUpdate = true;
        TV_PLAYBACK_TELEMETRY.lastProgressMs = Date.now();
        scheduleRvfc();
      });
    };
    scheduleRvfc();

    const syncTextureAndPlayback = () => {
      if (disposed) return;
      const snap = tvStateSnapshotRef.current;
      if (video.readyState >= 2) {
        videoReadyRef.current = true;
        forceNextUploadRef.current = true;
        vidTex.needsUpdate = true;
        TV_PLAYBACK_TELEMETRY.readyState = video.readyState;
        TV_PLAYBACK_TELEMETRY.lastProgressMs = Date.now();
        if (snap.isTvOn) {
          setActiveTexture(vidTex);
        }
      }
      if (!snap.isTvOn) return;
      attemptVideoPlay(video);
    };

    if (video.readyState >= 2) {
      syncTextureAndPlayback();
    } else if (tvStateSnapshotRef.current.isTvOn) {
      setActiveTexture(reelStateRef.current.tex);
    }

    const handleCanPlay = () => {
      syncTextureAndPlayback();
    };
    const handleStalledOrWaiting = () => {
      if (disposed) return;
      const snap = tvStateSnapshotRef.current;
      if (snap.isTvOn && !snap.isPaused && !snap.isCinematicPaused && !video.ended) {
        setTimeout(() => {
          if (!disposed) attemptVideoPlay(video);
        }, 250);
      }
    };
    const handleUnexpectedPause = () => {
      if (disposed) return;
      const snap = tvStateSnapshotRef.current;
      if (snap.isTvOn && !snap.isPaused && !snap.isCinematicPaused && !video.ended) {
        attemptVideoPlay(video);
      }
    };
    const handleEnded = () => {
      if (disposed) return;
      const snap = tvStateSnapshotRef.current;
      hasEndedInCinemaCycleRef.current = true;
      TV_PLAYBACK_TELEMETRY.ended = true;
      onCinematicTvFinishedRef.current?.();
      // After unlocking Shot 19 completion, loop smoothly so later Living Hall shots keep TV alive instead of cutting black
      if (snap.isTvOn && !snap.isPaused && !snap.isCinematicPaused) {
        video.loop = true;
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek reset error
        }
        attemptVideoPlay(video);
      }
    };
    const handleError = () => {
      if (disposed) return;
      videoReadyRef.current = false;
      TV_PLAYBACK_TELEMETRY.error = true;
      setActiveTexture(reelStateRef.current.tex);
      onCinematicTvFinishedRef.current?.();
    };

    video.addEventListener('loadeddata', handleCanPlay);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handleCanPlay);
    video.addEventListener('waiting', handleStalledOrWaiting);
    video.addEventListener('stalled', handleStalledOrWaiting);
    video.addEventListener('suspend', handleStalledOrWaiting);
    video.addEventListener('pause', handleUnexpectedPause);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    // Periodic decode/playback keepalive while TV is actively displaying
    const keepAliveId = setInterval(() => {
      if (disposed) return;
      const snap = tvStateSnapshotRef.current;
      TV_PLAYBACK_TELEMETRY.paused = video.paused;
      TV_PLAYBACK_TELEMETRY.readyState = video.readyState;
      TV_PLAYBACK_TELEMETRY.effectiveMuted = video.muted;
      if (!snap.isTvOn || snap.isPaused || snap.isCinematicPaused) return;
      if (video.paused && !video.ended) {
        attemptVideoPlay(video);
      } else if (!video.paused && video.readyState >= 2) {
        // Ensure mute/unmute reflects intended state as soon as playback is unlocked
        const mustMute = Boolean(snap.forceMute || snap.isMuted);
        if (!mustMute && !pendingUnmuteUnlockRef.current && video.muted) {
          video.muted = false;
          video.volume = 1;
        } else if (mustMute && !video.muted) {
          video.muted = true;
        }
      }
    }, 750);

    return () => {
      disposed = true;
      clearInterval(keepAliveId);
      if (rvfcId && typeof video.cancelVideoFrameCallback === 'function') {
        try {
          video.cancelVideoFrameCallback(rvfcId);
        } catch {
          // Ignore cancel error
        }
      }
      video.removeEventListener('loadeddata', handleCanPlay);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handleCanPlay);
      video.removeEventListener('waiting', handleStalledOrWaiting);
      video.removeEventListener('stalled', handleStalledOrWaiting);
      video.removeEventListener('suspend', handleStalledOrWaiting);
      video.removeEventListener('pause', handleUnexpectedPause);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (video.parentNode) {
        video.parentNode.removeChild(video);
      }
      if (activeTvVideoElement === video) {
        activeTvVideoElement = null;
        activeTvPrimed = false;
      }
      vidTex.dispose();
      videoRef.current = null;
      videoTexRef.current = null;
      videoReadyRef.current = false;
    };
  }, [tvVideo?.url, attemptVideoPlay]);

  // Sync TV Power, Loop, Mute & Play/Pause purely from Playback State (no recreation or unexpected currentTime resets)
  useEffect(() => {
    const video = videoRef.current;
    const vidTex = videoTexRef.current;
    if (!tvVideo?.url || !video) {
      setActiveTexture(isTvOn ? reelStateRef.current.tex : null);
      return;
    }

    video.loop = !isCinematicFilm || hasEndedInCinemaCycleRef.current;
    const mustMute = Boolean(effectiveForceMute || tvVideo?.muted);
    video.muted = mustMute;
    if (!mustMute) {
      video.volume = 1;
      pendingUnmuteUnlockRef.current = false;
    }
    TV_PLAYBACK_TELEMETRY.effectiveMuted = video.muted;

    if (!isTvOn) {
      video.pause();
      setActiveTexture(null);
      return;
    }

    if (videoReadyRef.current || video.readyState >= 2) {
      forceNextUploadRef.current = true;
      vidTex.needsUpdate = true;
      setActiveTexture(vidTex);
    } else {
      setActiveTexture(reelStateRef.current.tex);
    }

    if (tvVideo?.paused || isCinematicPaused) {
      video.pause();
    } else {
      attemptVideoPlay(video);
    }
  }, [
    tvVideo?.url,
    tvVideo?.muted,
    tvVideo?.paused,
    isTvOn,
    isCinematicFilm,
    effectiveForceMute,
    playbackState,
    isCinematicPaused,
    attemptVideoPlay
  ]);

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
