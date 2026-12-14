import React, { useState, useEffect, useRef } from 'react';
import { Heart, KeyRound, Settings, Sparkles, Film } from 'lucide-react';
import { soundManager } from '../../utils/audio';
import ViewSwitcher from './ViewSwitcher';
import SkyModeToggle, {
  QualityModeToggle
} from './SkyModeToggle';

/**
 * Two-stage Entrance Screen Overlay with House View Switcher:
 * Stage 1 (0s - 3.2s): Unobstructed view of the 3D couple outside the house
 *                      (husband showing the house to his wife).
 * Stage 2 (3.2s+):     Smoothly reveals the welcome board & single "Enter Our World" button.
 * Also includes "Change House View" so users can preview the full exterior, dollhouse, or rooms anytime.
 */
export default function EntranceOverlay({
  profile,
  viewMode,
  atmosphereMode = 'day',
  onCycleAtmosphere,
  qualityTier = 'medium',
  onCycleQuality,
  onChangeView,
  onEnterWorld,
  onOpenCustomizer,
  isTransitioning,
  isIntroActive = false
}) {
  const [showBoard, setShowBoard] = useState(false);
  const enteredRef = useRef(false);

  // First show the 3D couple outside the house, then reveal the welcome board
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowBoard(true);
    }, 3200);
    return () => clearTimeout(timer);
  }, []);

  const handleEnter = () => {
    if (enteredRef.current || isTransitioning) return;
    enteredRef.current = true;
    soundManager.initAutoStart();
    soundManager.playDoorSound();
    onEnterWorld();
  };

  if (isTransitioning) return null;

  const isInspectingOtherView = viewMode !== 'couple-entrance';

  return (
    <div className="absolute inset-0 z-40 pointer-events-none flex flex-col justify-between p-5 md:p-8">
      {/* Top Row: Couple Header (on Porch View only) + Change House View Switcher */}
      <div className="w-full flex items-start justify-between gap-4">
        {!isInspectingOtherView ? (
          <>
            <div className="hidden md:block w-44" />
            <div className="text-center pointer-events-auto flex-1">
              <div className="inline-flex items-center gap-2.5 px-6 py-2 rounded-full glass-panel-gold shadow-2xl mb-2.5 border border-amber-300/40">
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                <span className="font-playfair text-amber-200 text-base sm:text-lg font-semibold tracking-wider">
                  {profile.manName}
                </span>
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
                <span className="font-playfair text-amber-200 text-base sm:text-lg font-semibold tracking-wider">
                  {profile.womanName}
                </span>
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              </div>

              <h1 className="font-playfair text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-white via-rose-100 to-amber-200 bg-clip-text text-transparent drop-shadow-[0_3px_12px_rgba(0,0,0,0.75)]">
                Our Love Story
              </h1>
              <p className="font-cursive text-xl sm:text-3xl text-rose-100 mt-1 tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                A Home Full of Memories
              </p>
            </div>
          </>
        ) : viewMode === 'village-aerial' && !isIntroActive ? (
          <div className="flex-1 flex justify-start sm:justify-center pointer-events-none">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel-gold border border-amber-300/40 shadow-xl">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
              <span className="font-playfair text-sm sm:text-base font-bold tracking-wide text-amber-100">
                Welcome to My Lovely Village
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* Graphics Quality + Atmosphere Time-of-Day + Cinema + House View Switcher (Top Right) */}
        <div className="flex items-center gap-2 flex-shrink-0 pointer-events-auto">
          <button
            onClick={() => onChangeView('cinematic-film')}
            data-cinema-trigger="true"
            title="Play Automated Cinematic Video Tour"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600/90 to-amber-600/90 hover:from-rose-500 hover:to-amber-500 border border-amber-200/40 text-white font-semibold text-[11px] whitespace-nowrap shadow-lg transition-all cursor-pointer"
          >
            <Film className="w-3.5 h-3.5 text-amber-100" />
            <span className="hidden sm:inline">Cinema Video</span>
          </button>
          <QualityModeToggle qualityTier={qualityTier} onCycleQuality={onCycleQuality} />
          <SkyModeToggle atmosphereMode={atmosphereMode} onCycleAtmosphere={onCycleAtmosphere} />
          <ViewSwitcher viewMode={viewMode} onChangeView={onChangeView} />
        </div>
      </div>

      {/* Stage 1 Caption (Visible while admiring the 3D couple before the board appears) */}
      {!showBoard && !isInspectingOtherView && (
        <div className="self-center text-center pointer-events-auto pb-4 animate-pulse">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel border border-rose-500/30 shadow-xl">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="text-xs sm:text-sm text-rose-100 font-medium tracking-wide">
              {profile.manName} welcoming {profile.womanName} to their home...
            </span>
          </div>
        </div>
      )}

      {/* Compact Orbit Mode Controls: Prominent Centered "Walk Inside" + Corner "Back to Couple Entrance" */}
      {isInspectingOtherView && !isIntroActive && (
        <div className="relative w-full pointer-events-auto flex flex-col sm:flex-row items-center justify-center gap-3 pb-1">
          {/* Center Column: Primary Walk Inside Button + Hint */}
          <div className="flex flex-col items-center gap-2 text-center">
            <button
              onClick={handleEnter}
              title="Walk Inside Home (Shortcut: I)"
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 text-white font-semibold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all border border-white/40 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-amber-200" />
              <span>Walk Inside</span>
              <kbd className="px-1.5 py-0.5 rounded bg-black/30 text-amber-200 font-mono text-[10px]">I</kbd>
            </button>
            <p className="text-[11px] text-stone-300 bg-black/50 px-3.5 py-1 rounded-full backdrop-blur">
              Drag to rotate 360° • Scroll mouse wheel to zoom • Press <kbd className="px-1 py-0.5 rounded bg-stone-800 text-amber-200 font-mono text-[10px]">I</kbd> to Walk Inside
            </p>
          </div>

          {/* Compact Navigation Buttons tucked neatly in the bottom-right corner */}
          <div className="sm:absolute sm:right-0 sm:bottom-1 flex items-center gap-2">
            {viewMode !== 'village-aerial' && (
              <button
                onClick={() => onChangeView('village-aerial')}
                className="px-3 py-1.5 rounded-full glass-panel-gold border border-amber-300/40 text-amber-200 hover:text-white text-[11px] font-medium shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Back to Village
              </button>
            )}
            <button
              onClick={() => onChangeView('couple-entrance')}
              className="px-3 py-1.5 rounded-full glass-panel-gold border border-amber-300/40 text-amber-200 hover:text-white text-[11px] font-medium shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Back to Couple Entrance
            </button>
          </div>
        </div>
      )}

      {/* Stage 2 Welcome Board & Single "Enter Our World" Button */}
      {showBoard && !isInspectingOtherView && (
        <div className="self-center w-full max-w-xl text-center pointer-events-auto flex flex-col items-center gap-4 pb-2 transition-all duration-700">
          {/* Welcome Quote Board */}
          <div className="glass-panel p-5 sm:p-6 rounded-3xl shadow-2xl border border-rose-500/30 animate-pulse-glow w-full">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500 mx-auto mb-2 animate-bounce" />
            <blockquote className="font-playfair italic text-base sm:text-xl text-rose-100 leading-relaxed">
              "{profile.welcomeQuote || 'Every love story is beautiful, but ours is my favourite ❤️'}"
            </blockquote>
            <p className="text-[11px] sm:text-xs text-amber-300/80 mt-2.5 font-medium tracking-widest uppercase">
              Step through the front doors to begin our journey
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleEnter}
              className="group relative inline-flex items-center gap-3 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 text-white font-semibold text-base sm:text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/40 overflow-hidden cursor-pointer"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <KeyRound className="w-5 h-5 text-amber-200 group-hover:rotate-45 transition-transform" />
              <span>Enter Our World</span>
              <Heart className="w-5 h-5 text-rose-200 fill-rose-200 group-hover:scale-125 transition-transform" />
            </button>

            <button
              onClick={onOpenCustomizer}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full glass-panel-gold border border-amber-300/40 text-amber-200 hover:text-white hover:border-amber-300 transition-all font-semibold text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-amber-300" />
              <span>Customize Our Memories</span>
            </button>
          </div>

          <p className="text-[11px] text-stone-400 font-medium">
            Use WASD / Arrow keys & Mouse to explore in First-Person POV
          </p>
        </div>
      )}
    </div>
  );
}
