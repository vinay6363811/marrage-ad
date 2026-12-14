import React, { useEffect, useState } from 'react';
import {
  VolumeX,
  Map,
  Settings,
  HelpCircle,
  Heart,
  Music,
  Compass,
  Tv,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Film
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import ViewSwitcher from './ViewSwitcher';
import SkyModeToggle, {
  QualityModeToggle
} from './SkyModeToggle';

/**
 * In-game Heads Up Display (HUD) for First-Person exploration & House View Switching
 */
export default function HUD({
  currentRoom = "Living Room",
  viewMode = 'first-person',
  atmosphereMode = 'day',
  onCycleAtmosphere,
  qualityTier = 'medium',
  onCycleQuality,
  onChangeView,
  hoveredInteract,
  onOpenAdmin,
  onToggleMinimap,
  showMinimap,
  profile,
  focusedGalleryPosition = null,
  hasFocusedFrame = false,
  onStepGalleryFrame,
  isTouchDevice = false
}) {
  const [isPlayingMusic, setIsPlayingMusic] = useState(soundManager.isPlayingMusic);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setIsPlayingMusic(soundManager.isPlayingMusic);
    return soundManager.subscribe(({ isPlayingMusic: playing }) => {
      setIsPlayingMusic(playing);
    });
  }, []);

  const toggleMusic = () => {
    const state = soundManager.toggleMusic();
    setIsPlayingMusic(state);
  };

  const isFirstPerson = viewMode === 'first-person';

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none flex flex-col justify-between p-2.5 sm:p-3.5 lg:p-5">
      {/* ======================================================== */}
      {/* 1. TOP STATUS BAR (Wraps neatly on narrow & landscape phones) */}
      {/* ======================================================== */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between w-full pointer-events-auto gap-1.5 sm:gap-2">
        {/* Left: Compact Current Room Badge */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl glass-panel-gold border border-amber-300/30 shadow-lg flex items-center gap-1.5 sm:gap-2">
            <Compass className="w-3.5 h-3.5 text-amber-300 animate-spin" style={{ animationDuration: '10s' }} />
            <div>
              <span className="text-[8px] text-amber-200/70 uppercase tracking-wider font-semibold block leading-none">
                Location
              </span>
              <span className="font-playfair text-[11px] sm:text-xs font-semibold text-white whitespace-nowrap leading-tight">
                {currentRoom}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Compact Quick Action Controls + Change View Switcher */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap xl:flex-nowrap justify-end">
          {/* Quick Play Cinematic Video Tour */}
          {onChangeView && (
            <button
              onClick={() => onChangeView('cinematic-film')}
              data-cinema-trigger="true"
              title="Play Automated Cinematic Video Tour"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600/90 to-amber-600/90 hover:from-rose-500 hover:to-amber-500 border border-amber-200/40 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg transition-all cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 text-amber-100" />
              <span className="hidden lg:inline">Cinema Video</span>
            </button>
          )}
          {/* Quick Toggle: Couple Sofa & TV Clear View */}
          {onChangeView && (
            <button
              onClick={() => onChangeView(viewMode === 'tv-watch' ? 'first-person' : 'tv-watch')}
              title="Clear View of Couple Sitting on Sofa Watching TV"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium whitespace-nowrap shadow-lg transition-all cursor-pointer ${
                viewMode === 'tv-watch'
                  ? 'bg-rose-600/90 border-rose-300/60 text-white'
                  : 'glass-panel-gold border-amber-300/40 text-amber-200 hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{viewMode === 'tv-watch' ? 'Exit TV' : 'Sofa & TV'}</span>
            </button>
          )}

          {/* Graphics Quality Toggle (Fast / Balanced / High) */}
          <QualityModeToggle qualityTier={qualityTier} onCycleQuality={onCycleQuality} />

          {/* Daylight / Sunset / Night Sky Mode Toggle */}
          <SkyModeToggle atmosphereMode={atmosphereMode} onCycleAtmosphere={onCycleAtmosphere} />

          {/* House & Camera View Switcher */}
          <ViewSwitcher viewMode={viewMode} onChangeView={onChangeView} compact />

          {/* Audio Music Toggle */}
          <button
            onClick={toggleMusic}
            title={isPlayingMusic ? "Mute Romantic Music" : "Play Romantic Music"}
            className={`p-1.5 px-2 rounded-xl glass-panel border transition-all cursor-pointer ${
              isPlayingMusic
                ? 'border-rose-500/60 text-rose-400 shadow-md shadow-rose-950/50'
                : 'border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            {isPlayingMusic ? (
              <div className="flex items-center gap-1">
                <Music className="w-3.5 h-3.5 animate-bounce" />
                <span className="text-[11px] font-medium hidden md:inline">Music</span>
              </div>
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Minimap Toggle */}
          <button
            onClick={onToggleMinimap}
            title="Toggle House Floorplan Map (M)"
            className={`p-1.5 rounded-xl glass-panel border transition-all cursor-pointer ${
              showMinimap
                ? 'border-amber-400 text-amber-300'
                : 'border-stone-800 text-stone-300 hover:text-white'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
          </button>

          {/* Help / Controls modal toggle */}
          <button
            onClick={() => setShowHelp(true)}
            title="Controls & Instructions"
            className="p-1.5 rounded-xl glass-panel border border-stone-800 text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          {/* Easy-to-Find Compact Customize Button */}
          <button
            onClick={onOpenAdmin}
            title="Customize Photos, Names & TV Video"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-[11px] font-semibold whitespace-nowrap shadow-lg border border-white/30 transition-transform active:scale-95 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Customize</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MINIMAL NON-INTRUSIVE AIM PINPOINT (No hovering text statements on screen) */}
      {/* ======================================================== */}
      <div className="self-center my-auto flex flex-col items-center">
        {isFirstPerson && (
          <div className="w-1.5 h-1.5 rounded-full bg-white/35" />
        )}
      </div>

      {/* ======================================================== */}
      {/* 3. BOTTOM KEYBOARD SHORTCUTS / MEMORY HALL ARROW TOUR BAR*/}
      {/* ======================================================== */}
      {isFirstPerson && !hasFocusedFrame && (focusedGalleryPosition || currentRoom === 'Memory Gallery') && onStepGalleryFrame ? (
        <div
          className={`self-center flex flex-wrap items-center justify-center gap-2.5 px-4 py-2 rounded-full glass-panel-gold border border-amber-300/50 shadow-2xl text-xs sm:text-sm text-amber-100 pointer-events-auto ${
            isTouchDevice ? 'mb-36 sm:mb-40' : ''
          }`}
        >
          <button
            onClick={() => onStepGalleryFrame(-1)}
            title="Move Left to Previous Frame"
            aria-label="Move Left to Previous Frame"
            className="p-2 rounded-full bg-rose-700/90 hover:bg-rose-600 text-white border border-amber-300/50 shadow transition-transform active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-2 font-semibold text-amber-100 tracking-wide">
            {focusedGalleryPosition
              ? `Memory Hall • Frame ${focusedGalleryPosition.index} / ${focusedGalleryPosition.total}`
              : 'Memory Hall • Click any frame or arrow to tour'}
          </span>

          <button
            onClick={() => onStepGalleryFrame(1)}
            title="Move Right to Next Frame"
            aria-label="Move Right to Next Frame"
            className="p-2 rounded-full bg-rose-700/90 hover:bg-rose-600 text-white border border-amber-300/50 shadow transition-transform active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      ) : isFirstPerson && hasFocusedFrame ? (
        null
      ) : isFirstPerson && !hasFocusedFrame ? (
        !isTouchDevice ? (
          <div className="self-center hidden sm:flex items-center gap-4 px-5 py-2 rounded-full glass-panel border border-stone-800/60 text-[11px] text-stone-400">
            <span><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-200 font-mono text-[10px]">Scroll / W A S D</kbd> Walk</span>
            <span>•</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-200 font-mono text-[10px]">Drag / Click</kbd> Look Around</span>
            <span>•</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-200 font-mono text-[10px]">Click</kbd> Interact</span>
            {currentRoom !== 'Lovely Living Room' && (
              <>
                <span>•</span>
                <span className="text-amber-200"><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-amber-200 font-mono text-[10px]">Esc</kbd> Back to Hall</span>
              </>
            )}
            <span>•</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-200 font-mono text-[10px]">M</kbd> Minimap</span>
            <span>•</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-stone-200 font-mono text-[10px]">C</kbd> Customize</span>
          </div>
        ) : null
      ) : viewMode === 'tv-watch' ? (
        <div className="self-center flex flex-wrap items-center justify-center gap-3 px-5 py-2.5 rounded-full glass-panel-gold border border-amber-300/50 shadow-2xl text-xs sm:text-sm text-amber-100 pointer-events-auto">
          <span className="text-amber-100/90 hidden sm:inline">
            Click TV screen or buttons directly • Drag to adjust angle
          </span>
          <button
            onClick={() => onChangeView('first-person')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-lg transition-transform active:scale-95 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit TV View — Explore Home</span>
          </button>
          <span className="hidden md:inline text-[11px] text-amber-200/75">
            (<kbd className="px-1.5 py-0.5 rounded bg-stone-900/80 text-amber-200 font-mono text-[10px]">Esc</kbd> to Exit)
          </span>
        </div>
      ) : (
        <div className="relative w-full pointer-events-auto flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <div className="flex items-center gap-3 px-5 py-2 rounded-full glass-panel-gold border border-amber-300/30 text-xs text-amber-100">
            {isTouchDevice ? (
              <span>Drag to rotate • Pinch to zoom • Tap Walk Inside to use Joystick</span>
            ) : (
              <span>Drag to rotate 360° • Scroll to zoom • Press <kbd className="px-1.5 py-0.5 rounded bg-stone-800 text-amber-200 font-mono text-[10px]">I</kbd> to Walk Inside</span>
            )}
          </div>
          <button
            onClick={() => onChangeView('first-person')}
            title="Walk Inside Home (Shortcut: I)"
            className="sm:absolute sm:right-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600/95 hover:bg-rose-500 text-white font-semibold text-xs shadow-lg border border-white/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>Walk Inside</span>
            <kbd className="px-1.5 py-0.5 rounded bg-black/35 text-amber-200 font-mono text-[10px]">I</kbd>
          </button>
        </div>
      )}

      {/* ======================================================== */}
      {/* HELP / CONTROLS MODAL                                    */}
      {/* ======================================================== */}
      {showHelp && (
        <div
          onClick={() => setShowHelp(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md pointer-events-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full glass-panel-gold rounded-3xl p-6 shadow-2xl border border-amber-300/40 text-stone-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="font-playfair text-xl font-bold text-white flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                How to Explore Our Museum
              </h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 py-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Move Forward / Backward:</span>
                <span className="font-mono text-amber-200">Scroll Wheel or W / S</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Strafe Left / Right:</span>
                <span className="font-mono text-amber-200">A / D or Left / Right</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Look Around:</span>
                <span className="font-mono text-amber-200">Move Mouse / Swipe on Mobile</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Interact with Photos &amp; Objects:</span>
                <span className="font-mono text-amber-200">Click (Doors Auto-Open)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Exit Frame View / Return to Hall:</span>
                <span className="font-mono text-amber-200">Press ESC</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Open House Floor Plan:</span>
                <span className="font-mono text-amber-200">Press M or Map Icon</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Walk Inside From Overview:</span>
                <span className="font-mono text-amber-200">Press I</span>
              </div>
            </div>

            <button
              onClick={() => setShowHelp(false)}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors mt-2"
            >
              Got it, continue exploring!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
