import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Film,
  Video,
  Square,
  X,
  Volume2,
  VolumeX
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { CINEMATIC_TRANSITION_FX, CINEMATIC_TIMELINE_STATE } from '../../data/cinematicShots';

function formatClock(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const CINEMA_YT_VIDEO_ID = 'c81fcrZJAxk';

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (window.__ytIframeApiPromise) return window.__ytIframeApiPromise;

  window.__ytIframeApiPromise = new Promise((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try {
        prevCallback?.();
      } catch {
        // Ignore prior listeners
      }
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => reject(new Error('YouTube IFrame API failed to load'));
      document.head.appendChild(tag);
    }
  });
  return window.__ytIframeApiPromise;
}

/**
 * Movie Theater Letterbox UI & Built-In 4K WebM Recorder + YouTube Background Score
 */
export default function CinematicPlayerOverlay({
  active = false,
  isMobile = false,
  profile = {},
  shots = [],
  activeShotIndex = 0,
  totalDuration = 64,
  isPlaying = true,
  isCompleted = false,
  restartTs = 0,
  onTogglePlay,
  onSeekShot,
  onRestart,
  onExit
}) {
  const [isSongMuted, setIsSongMuted] = useState(false);
  const [ytPlayerState, setYtPlayerState] = useState('idle');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordNotice, setRecordNotice] = useState('');
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const flareOverlayRef = useRef(null);
  const openingFadeRef = useRef(null);
  const ytContainerRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);
  const ytWasStoppedRef = useRef(false);
  const lastHandledRestartTsRef = useRef(restartTs);
  const playbackRef = useRef({ active, isPlaying, isSongMuted, isCompleted });
  playbackRef.current = { active, isPlaying, isSongMuted, isCompleted };

  const showNotice = useCallback((msg) => {
    setRecordNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setRecordNotice(''), 4200);
  }, []);

  const stopRecording = useCallback(() => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // Ignore stop errors if stream closed early
      }
    }
    setIsRecording(false);
  }, []);

  useEffect(() => {
    if (!active || isCompleted) {
      stopRecording();
      CINEMATIC_TRANSITION_FX.intensity = 0;
      if (isCompleted && ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.stopVideo?.();
          ytWasStoppedRef.current = true;
          setYtPlayerState('stopped-at-end');
        } catch {
          // Ignore YT teardown
        }
      }
    }
    return () => {
      if (!active) {
        stopRecording();
        CINEMATIC_TRANSITION_FX.intensity = 0;
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      }
    };
  }, [active, isCompleted, stopRecording]);

  // Background YouTube song (https://youtu.be/c81fcrZJAxk) starts cleanly, never duplicates, and halts synchronously on completion
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    soundManager.stopMusic();

    // Ensure zero duplicate/overlapping YT iframes on replay or mount
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.stopVideo?.();
        ytPlayerRef.current.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
    }
    ytReadyRef.current = false;
    ytWasStoppedRef.current = false;
    if (ytContainerRef.current) {
      ytContainerRef.current.innerHTML = '';
      const playerHost = document.createElement('div');
      ytContainerRef.current.appendChild(playerHost);

      loadYouTubeIframeApi()
        .then((YT) => {
          if (cancelled || !playerHost.isConnected || !YT?.Player) return;
          const player = new YT.Player(playerHost, {
            height: '1',
            width: '1',
            videoId: CINEMA_YT_VIDEO_ID,
            playerVars: {
              autoplay: 1,
              controls: 0,
              loop: 1,
              playlist: CINEMA_YT_VIDEO_ID,
              playsinline: 1,
              enablejsapi: 1,
              origin: window.location.origin
            },
            events: {
              onReady: (e) => {
                if (cancelled) return;
                ytReadyRef.current = true;
                try {
                  e.target.setVolume?.(88);
                  if (playbackRef.current.isSongMuted) e.target.mute?.();
                  else e.target.unMute?.();
                  if (playbackRef.current.active && playbackRef.current.isPlaying && !playbackRef.current.isCompleted) {
                    const resumeSongSec =
                      CINEMATIC_TIMELINE_STATE.elapsedSec > 0.5 && CINEMATIC_TIMELINE_STATE.songSec > 0.5
                        ? CINEMATIC_TIMELINE_STATE.songSec
                        : 0;
                    e.target.seekTo?.(resumeSongSec, true);
                    e.target.playVideo?.();
                    ytWasStoppedRef.current = false;
                    setYtPlayerState('playing');
                  } else {
                    e.target.stopVideo?.();
                    ytWasStoppedRef.current = true;
                    setYtPlayerState('stopped');
                  }
                } catch {
                  // Ignore autoplay edge errors
                }
              },
              onStateChange: (e) => {
                if (cancelled) return;
                // Stop song only when Cinema Tour exits or completes; pause in place when paused mid-tour
                if (!playbackRef.current.active || playbackRef.current.isCompleted) {
                  if (e?.data === 1 || e?.data === 3) {
                    try {
                      e.target.stopVideo?.();
                    } catch {
                      // Ignore guard error
                    }
                  }
                  if (playbackRef.current.isCompleted) setYtPlayerState('stopped-at-end');
                  return;
                }
                if (!playbackRef.current.isPlaying) {
                  if (e?.data === 1 || e?.data === 3) {
                    try {
                      e.target.pauseVideo?.();
                    } catch {
                      // Ignore pause guard error
                    }
                  }
                  setYtPlayerState('paused');
                  return;
                }
                if (e?.data === 1) setYtPlayerState('playing');
                else if (e?.data === 2) setYtPlayerState('paused');
                // Loop song smoothly ONLY while Cinema Video is still actively playing
                if (e?.data === 0) {
                  try {
                    e.target.seekTo?.(0, true);
                    e.target.playVideo?.();
                  } catch {
                    // Ignore loop fallback error
                  }
                }
              }
            }
          });
          ytPlayerRef.current = player;
        })
        .catch(() => {
          setYtPlayerState('offline');
        });
    }

    let lastLoopSeekMs = 0;
    const ytWatchdogId = setInterval(() => {
      if (
        cancelled ||
        !playbackRef.current.active ||
        !playbackRef.current.isPlaying ||
        playbackRef.current.isCompleted ||
        !ytReadyRef.current ||
        !ytPlayerRef.current
      ) {
        return;
      }
      try {
        const player = ytPlayerRef.current;
        const st = player.getPlayerState?.();
        const dur = player.getDuration?.();
        const cur = player.getCurrentTime?.();
        if (typeof cur === 'number' && cur >= 0) {
          CINEMATIC_TIMELINE_STATE.songSec = cur;
        }
        const now = Date.now();
        const nearEnd = typeof dur === 'number' && dur > 8 && typeof cur === 'number' && cur >= dur - 0.35;
        if ((st === 0 || nearEnd) && now - lastLoopSeekMs > 2500) {
          lastLoopSeekMs = now;
          CINEMATIC_TIMELINE_STATE.songSec = 0;
          player.seekTo?.(0, true);
          player.playVideo?.();
          setYtPlayerState('playing');
        } else if (st === 2 || st === 5 || st === -1) {
          player.playVideo?.();
          setYtPlayerState('playing');
        }
      } catch {
        // Ignore watchdog poll errors
      }
    }, 800);

    return () => {
      clearInterval(ytWatchdogId);
      cancelled = true;
      ytReadyRef.current = false;
      if (ytPlayerRef.current) {
        try {
          const curSongSec = ytPlayerRef.current.getCurrentTime?.();
          if (typeof curSongSec === 'number' && curSongSec > 0) {
            CINEMATIC_TIMELINE_STATE.songSec = curSongSec;
          }
          ytPlayerRef.current.stopVideo?.();
          ytPlayerRef.current.destroy?.();
        } catch {
          // Ignore YT cleanup
        }
        ytPlayerRef.current = null;
      }
      if (ytContainerRef.current) {
        ytContainerRef.current.innerHTML = '';
      }
      setYtPlayerState('idle');
    };
  }, [active]);

  useEffect(() => {
    if (!active || !ytReadyRef.current || !ytPlayerRef.current) return;
    try {
      if (isSongMuted) ytPlayerRef.current.mute?.();
      else ytPlayerRef.current.unMute?.();

      if (isCompleted) {
        ytPlayerRef.current.stopVideo?.();
        ytWasStoppedRef.current = true;
        setYtPlayerState('stopped-at-end');
      } else if (isPlaying) {
        if (ytWasStoppedRef.current) {
          ytPlayerRef.current.seekTo?.(0, true);
          ytWasStoppedRef.current = false;
        }
        ytPlayerRef.current.playVideo?.();
        setYtPlayerState('playing');
      } else {
        try {
          const curSongSec = ytPlayerRef.current.getCurrentTime?.();
          if (typeof curSongSec === 'number' && curSongSec > 0) {
            CINEMATIC_TIMELINE_STATE.songSec = curSongSec;
          }
        } catch {
          // Ignore time read error
        }
        ytPlayerRef.current.pauseVideo?.();
        setYtPlayerState('paused');
      }
    } catch {
      // Ignore YT control error
    }
  }, [active, isPlaying, isSongMuted, isCompleted]);

  useEffect(() => {
    if (!active || !restartTs || restartTs === lastHandledRestartTsRef.current) return;
    lastHandledRestartTsRef.current = restartTs;
    CINEMATIC_TIMELINE_STATE.songSec = 0;
    if (!ytReadyRef.current || !ytPlayerRef.current) return;
    try {
      ytPlayerRef.current.seekTo?.(0, true);
      if (playbackRef.current.isPlaying && !playbackRef.current.isCompleted) {
        ytPlayerRef.current.playVideo?.();
        ytWasStoppedRef.current = false;
        setYtPlayerState('playing');
      }
    } catch {
      // Ignore seek error
    }
  }, [active, restartTs]);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    const smoothstep = (x) => {
      const t = Math.min(1, Math.max(0, x));
      return t * t * (3 - 2 * t);
    };
    const syncEffects = () => {
      const flareEl = flareOverlayRef.current;
      if (flareEl) {
        const k = CINEMATIC_TRANSITION_FX.intensity || 0;
        flareEl.style.opacity = String((k * 0.22).toFixed(3));
        flareEl.style.transform = `scale(${(1.16 + k * 0.05).toFixed(3)})`;
      }
      const fadeEl = openingFadeRef.current;
      if (fadeEl) {
        if (CINEMATIC_TIMELINE_STATE.elapsedSec < 0.95) {
          const blackOut = 1 - smoothstep(CINEMATIC_TIMELINE_STATE.elapsedSec / 0.9);
          fadeEl.style.opacity = String(blackOut.toFixed(3));
        } else {
          fadeEl.style.opacity = '0';
        }
      }
      rafId = requestAnimationFrame(syncEffects);
    };
    rafId = requestAnimationFrame(syncEffects);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    const canvas = document.querySelector('canvas');
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      showNotice('Direct WebM recording is unavailable in this browser; use Win+G or OBS.');
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const candidates = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 18_000_000 })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'Our-Love-Story-Cinematic-Film.webm';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          showNotice('Saved Our-Love-Story-Cinematic-Film.webm to Downloads!');
        }
        chunksRef.current = [];
        recorderRef.current = null;
      };

      recorderRef.current = recorder;
      recorder.start(500);
      setIsRecording(true);
      setRecordSeconds(0);
      if (onRestart) onRestart();
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      showNotice('Could not start video recording on this device.');
      setIsRecording(false);
    }
  };

  if (!active || shots.length === 0) return null;

  const currentShot = shots[Math.min(shots.length - 1, Math.max(0, activeShotIndex))];

  return (
    <div
      data-cinema-completed={isCompleted ? 'true' : 'false'}
      data-yt-state={ytPlayerState}
      data-shot-id={currentShot.id}
      className="absolute inset-0 z-40 pointer-events-none flex flex-col justify-between select-none"
    >
      {/* Smooth Initial Opening Fade-In Veil (Parking Slot Scene 1 reveal) */}
      <div
        ref={openingFadeRef}
        style={{ opacity: 0 }}
        className="absolute inset-0 pointer-events-none bg-black z-10"
      />
      {/* Viewport-resident Hidden YouTube Audio Engine (never throttled offscreen; plays continuously up to full Cinema end) */}
      <div
        className="absolute bottom-2 right-2 w-12 h-9 opacity-[0.01] pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <div ref={ytContainerRef} />
      </div>
      {/* Subtle Golden Edge Lens-Flare / Shimmer Sweep during 1.0s frame-to-frame camera transitions */}
      <div
        ref={flareOverlayRef}
        style={{ opacity: 0 }}
        className="absolute inset-0 pointer-events-none transition-none bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(251,191,36,0.38)_88%,rgba(244,63,94,0.28)_100%)]"
      />
      {/* Top 2.39:1 Cinema Letterbox Bar + Controls (hidden in mobile so horizontal cinema plays clean) */}
      {!isMobile ? (
        <div className="w-full bg-gradient-to-b from-black via-black/95 to-black/80 px-3 sm:px-8 py-1.5 sm:py-3 border-b border-amber-300/20 flex items-center justify-between gap-2 sm:gap-3 pointer-events-auto shadow-2xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600/25 border border-rose-400/40 text-rose-200 text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
              <Film className="w-3.5 h-3.5 text-amber-300" />
              <span>Cinema Tour</span>
            </span>
            <span className="text-xs text-amber-100/85 font-medium truncate hidden sm:inline">
              Scene {currentShot.index + 1} / {shots.length} • {currentShot.title}
            </span>
            {isRecording && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/90 text-white text-[10px] font-bold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-white" />
                REC {formatClock(recordSeconds)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              onClick={() => setIsSongMuted((m) => !m)}
              title={isSongMuted ? 'Unmute Cinema Background Song' : 'Mute Cinema Background Song'}
              className="p-1.5 rounded-full bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-amber-200 cursor-pointer transition-colors"
            >
              {!isSongMuted ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-stone-400" />}
            </button>

            <button
              onClick={onRestart}
              title="Restart Cinematic Film"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-200 text-xs font-medium cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restart</span>
            </button>

            <button
              onClick={handleToggleRecording}
              title={isRecording ? 'Stop & Save Recorded .webm Video' : 'Record & Save Cinematic Video (.webm)'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-500 text-white border-red-300 shadow-lg'
                  : 'bg-amber-600/90 hover:bg-amber-500 text-white border-amber-300/60 shadow-lg'
              }`}
            >
              {isRecording ? <Square className="w-3.5 h-3.5 fill-white" /> : <Video className="w-3.5 h-3.5" />}
              <span>{isRecording ? 'Stop & Save' : 'Record Video'}</span>
            </button>

            <button
              onClick={() => {
                if (isRecording) stopRecording();
                onExit?.();
              }}
              title="Exit Cinema Mode (Esc)"
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-800/95 hover:bg-rose-600 text-stone-100 text-xs font-semibold border border-stone-600 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit</span>
              <kbd className="hidden sm:inline px-1 py-0.5 rounded bg-black/40 text-amber-200 font-mono text-[10px]">Esc</kbd>
            </button>
          </div>
        </div>
      ) : (
        <div />
      )}

      {/* Centered End-of-Cinema Restart / Exit Prompt on Mobile */}
      {isMobile && isCompleted && (
        <div
          aria-label="Cinema Completion Actions"
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm pointer-events-auto"
        >
          <div className="flex flex-col items-center gap-4 px-7 py-5 rounded-3xl glass-panel-gold border border-amber-300/45 shadow-2xl text-center">
            <div className="flex items-center gap-2 text-amber-200 text-xs font-semibold uppercase tracking-widest">
              <Film className="w-4 h-4 text-rose-400" />
              <span>Our Love Story</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold text-sm shadow-lg border border-white/35 active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isRecording) stopRecording();
                  onExit?.();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-800/95 hover:bg-rose-600 text-white font-semibold text-sm shadow-lg border border-stone-500/60 active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Toast Notice for Recording Export */}
      {!isMobile && recordNotice && (
        <div className="self-center px-4 py-2 rounded-full bg-black/85 border border-amber-300/50 text-amber-100 text-xs font-medium shadow-xl">
          {recordNotice}
        </div>
      )}

      {/* Bottom 2.39:1 Cinema Letterbox Bar with Play/Pause + Scene Timeline (hidden in mobile) */}
      {!isMobile ? (
        <div className="w-full flex flex-col items-center">
          <div className="w-full bg-gradient-to-t from-black via-black/95 to-black/80 px-4 sm:px-8 py-2.5 sm:py-3 border-t border-amber-300/20 flex items-center justify-between gap-3 pointer-events-auto">
            <button
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 cursor-pointer transition-colors"
            >
              {isCompleted ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>{isCompleted ? 'Replay' : isPlaying ? 'Pause' : 'Resume'}</span>
            </button>

            {/* Clickable Shot Scrubber Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {shots.map((s) => {
                const isCurrent = s.index === activeShotIndex;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSeekShot?.(s)}
                    title={`${s.index + 1}. ${s.title}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isCurrent
                        ? 'w-7 bg-gradient-to-r from-rose-500 to-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                        : 'w-2 bg-stone-600 hover:bg-stone-400'
                    }`}
                  />
                );
              })}
            </div>

            <span className="text-[11px] font-mono text-amber-200/80 whitespace-nowrap">
              {formatClock(currentShot.startSec)} / {formatClock(totalDuration)}
            </span>
          </div>
        </div>
      ) : (
        <div />
      )}
    </div>
  );
}
