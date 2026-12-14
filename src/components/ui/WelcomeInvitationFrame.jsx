import React, { useState } from 'react';
import { ArrowRight, Heart, Sparkles, Film } from 'lucide-react';

/**
 * Single Ornate Golden Welcome Invitation Frame displayed immediately over the Village Overview.
 * Displays "Welcome to My Lovely Village" clearly alongside Move Forward, Explore Village, and Cinema actions.
 */
export default function WelcomeInvitationFrame({
  active = false,
  profile = {},
  onMoveForward,
  onExploreVillage,
  onWatchCinematic
}) {
  const [imgError, setImgError] = useState(false);

  if (!active) return null;

  const manName = profile.manName || 'Manjunath Gouda';
  const womanName = profile.womanName || 'Kavya';
  const anniversaryDate = profile.anniversaryDate || 'Feb 08';
  const welcomeQuote =
    profile.welcomeQuote || 'Every love story is beautiful, but ours is my favourite ❤️';
  const photoUrl = profile.uploadedPhotoUrl || '/couple_photo.jpg';

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center p-4">
      {/* ONE Single Ornate Gold-Framed Anniversary Welcome Invitation */}
      <div className="pointer-events-auto relative w-full max-w-md sm:max-w-lg rounded-[28px] p-[3px] bg-gradient-to-br from-amber-200/90 via-rose-300/75 to-amber-500/85 shadow-[0_20px_70px_rgba(0,0,0,0.85)] animate-pulse-glow">
        <div className="relative rounded-[25px] bg-gradient-to-b from-[#1d1118]/95 via-[#181016]/95 to-[#120b10]/95 px-6 sm:px-8 py-6 sm:py-7 text-center border border-amber-300/35 overflow-hidden">
          {/* Inner Delicate Filigree Frame Line */}
          <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-amber-300/25" />

          {/* Corner Ornament Dots */}
          <span className="pointer-events-none absolute top-4 left-4 w-2 h-2 rounded-full bg-amber-300/70" />
          <span className="pointer-events-none absolute top-4 right-4 w-2 h-2 rounded-full bg-amber-300/70" />
          <span className="pointer-events-none absolute bottom-4 left-4 w-2 h-2 rounded-full bg-amber-300/70" />
          <span className="pointer-events-none absolute bottom-4 right-4 w-2 h-2 rounded-full bg-amber-300/70" />

          <div className="relative z-10 flex flex-col items-center">
            {/* Solid Clear Village Greeting Banner */}
            <h1 className="font-playfair text-xl sm:text-2xl font-bold tracking-wide text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] mb-2">
              Welcome to My Lovely Village
            </h1>

            {/* Invitation Ribbon Header */}
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-300/40 text-amber-200 text-[11px] font-semibold uppercase tracking-[0.2em] mb-4">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Welcome Invitation</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            </div>

            {/* Framed Circular Couple Portrait */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[3px] bg-gradient-to-tr from-amber-300 via-rose-400 to-amber-200 shadow-xl mb-3.5">
              <div className="w-full h-full rounded-full overflow-hidden bg-stone-900 flex items-center justify-center">
                {!imgError ? (
                  <img
                    src={photoUrl}
                    alt={`${manName} and ${womanName}`}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Heart className="w-9 h-9 text-rose-400 fill-rose-400" />
                )}
              </div>
            </div>

            {/* Couple Names & Celebration Occasion (solid bright cream-gold text for guaranteed visibility) */}
            <h2 className="font-playfair text-2xl sm:text-3xl font-bold tracking-wide text-amber-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] flex items-center justify-center gap-2.5 flex-wrap">
              <span>{manName}</span>
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse flex-shrink-0" />
              <span>{womanName}</span>
            </h2>

            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-amber-300/85 mt-1">
              Happy Anniversary • {anniversaryDate}
            </p>

            {/* Decorative Divider */}
            <div className="w-28 h-[1px] bg-gradient-to-r from-transparent via-amber-300/60 to-transparent my-3.5" />

            {/* Invitation Quote & Warm Welcome Message */}
            <blockquote className="font-playfair italic text-sm sm:text-base text-rose-100 leading-relaxed max-w-md">
              "{welcomeQuote}"
            </blockquote>
            <p className="text-xs sm:text-[13px] text-stone-300 mt-2 leading-relaxed max-w-sm">
              You are cordially invited to step inside our home full of memories, music, and celebrations.
            </p>

            {/* Primary Highlighted Watch Cinema Action + Explore Village + Move Forward */}
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
              {onWatchCinematic && (
                <button
                  onClick={onWatchCinematic}
                  data-cinema-trigger="true"
                  className="group relative inline-flex items-center justify-center gap-2.5 px-7 py-2.5 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-sm shadow-[0_0_26px_rgba(244,63,94,0.65)] ring-2 ring-amber-300/75 border border-white/45 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Film className="w-4 h-4 text-amber-100 group-hover:scale-110 transition-transform" />
                  <span>Watch Cinema</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                </button>
              )}

              <button
                onClick={onExploreVillage}
                className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-amber-200/90 hover:text-white border border-amber-300/30 text-xs font-medium transition-all cursor-pointer"
              >
                Explore Village
              </button>

              <button
                onClick={onMoveForward}
                className="group inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-100 hover:text-white border border-amber-300/45 text-xs font-semibold transition-all cursor-pointer"
              >
                <span>Move Forward</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
