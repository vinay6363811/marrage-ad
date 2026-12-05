import React, { useEffect, useMemo, useRef, useState } from 'react';

const WELCOME_MESSAGE = 'Welcome to Our Lovely Village';

function RoseBlossomSvg({ idPrefix, variant = 'crimson' }) {
  const outer = variant === 'pink' ? '#fb7185' : '#e11d48';
  const mid = variant === 'pink' ? '#f43f5e' : '#be123c';
  const core = variant === 'pink' ? '#fecdd3' : '#9f1239';

  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
      {/* Emerald leaves */}
      <path d="M12 32 C6 34, 6 42, 16 39 Z" fill="#15803d" opacity="0.9" />
      <path d="M36 32 C42 34, 42 42, 32 39 Z" fill="#166534" opacity="0.9" />
      {/* Outer petals */}
      <circle cx="24" cy="15" r="10" fill={outer} />
      <circle cx="15" cy="24" r="10" fill={outer} />
      <circle cx="33" cy="24" r="10" fill={outer} />
      <circle cx="24" cy="33" r="10" fill={outer} />
      {/* Inner layered petals */}
      <circle cx="19" cy="19" r="7.5" fill={mid} />
      <circle cx="29" cy="19" r="7.5" fill={mid} />
      <circle cx="24" cy="27" r="7.5" fill={mid} />
      {/* Swirl rose center */}
      <circle cx="24" cy="23" r="5.5" fill={core} />
      <path
        d={`M22 23 C22 20.5, 26.5 20.5, 26 23.5 C25.5 26, 20.5 25.5, 21 22.5`}
        fill="none"
        stroke="#ffe4e6"
        strokeWidth="1.4"
        strokeLinecap="round"
        id={`${idPrefix}-swirl`}
      />
    </svg>
  );
}

function RosePetalSvg({ variant = 'crimson' }) {
  const fill = variant === 'pink' ? '#fda4af' : variant === 'gold' ? '#fb7185' : '#e11d48';
  return (
    <svg viewBox="0 0 28 32" className="w-full h-full" aria-hidden="true">
      <path
        d="M14 2 C22 7, 26 18, 19 27 C15 31, 9 30, 6 24 C2 16, 6 6, 14 2 Z"
        fill={fill}
        opacity="0.92"
      />
      <path d="M14 4 C16 12, 16 20, 12 27" fill="none" stroke="#ffe4e6" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}

/**
 * 10-Second Village Entry Welcome Overlay:
 * - Typewriter live-typing animation for "Welcome to Our Lovely Village" centered on screen
 * - Rose flowers & petals drifting down from the sky
 * - Harmonized with live Village 3D sky shots behind it
 */
export default function VillageWelcomeIntro({ active = false, qualityTier = 'medium', onComplete }) {
  const [typedCount, setTypedCount] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const particles = useMemo(() => {
    const count = qualityTier === 'low' ? 10 : qualityTier === 'medium' ? 18 : 26;
    const variants = ['crimson', 'pink', 'gold'];
    return Array.from({ length: count }).map((_, idx) => ({
      id: idx,
      isFlower: idx % 3 !== 2,
      variant: variants[idx % variants.length],
      leftPct: 3 + ((idx * 3.25) % 94),
      delaySec: -((idx * 0.43) % 2.4),
      durSec: 3.3 + (idx % 5) * 0.42,
      driftPx: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 12),
      scale: idx % 3 !== 2 ? 0.78 + (idx % 3) * 0.2 : 0.72 + (idx % 4) * 0.14,
      sizePx: idx % 3 !== 2 ? 32 : 20
    }));
  }, [qualityTier]);

  useEffect(() => {
    if (!active) return;

    setTypedCount(0);
    setIsFadingOut(false);

    let typer = null;
    const charIntervalMs = 120; // 29 chars x 120ms ~= 3.48s typing + ~5.5s linger + ~0.75s fade = 10.0s
    const startDelay = setTimeout(() => {
      typer = setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= WELCOME_MESSAGE.length) {
            if (typer) {
              clearInterval(typer);
              typer = null;
            }
            return prev;
          }
          return prev + 1;
        });
      }, charIntervalMs);
    }, 250);

    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 9250);

    const doneTimer = setTimeout(() => {
      if (onCompleteRef.current) onCompleteRef.current();
    }, 10000);

    return () => {
      clearTimeout(startDelay);
      if (typer) clearInterval(typer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [active]);

  if (!active) return null;

  const displayedText = WELCOME_MESSAGE.slice(0, typedCount);

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none overflow-hidden transition-all duration-700 ${
        isFadingOut ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Falling Rose Flowers & Petals from the Sky */}
      <div className="absolute inset-0">
        {particles.map((p) => (
          <div
            key={p.id}
            className="rose-fall-item"
            style={{
              left: `${p.leftPct}%`,
              width: `${p.sizePx}px`,
              height: `${p.sizePx}px`,
              '--rose-dur': `${p.durSec}s`,
              '--rose-delay': `${p.delaySec}s`,
              '--rose-drift': `${p.driftPx}px`,
              '--rose-scale': p.scale
            }}
          >
            {p.isFlower ? (
              <RoseBlossomSvg idPrefix={`r-${p.id}`} variant={p.variant} />
            ) : (
              <RosePetalSvg variant={p.variant} />
            )}
          </div>
        ))}
      </div>

      {/* Live Typewriter Greeting Card centered cleanly in the middle of the screen */}
      <div className="absolute inset-0 flex items-center justify-center px-4">
        <div className="glass-panel-gold px-6 sm:px-9 py-4 sm:py-5 rounded-3xl border border-rose-300/45 shadow-[0_12px_48px_rgba(0,0,0,0.72)] text-center max-w-3xl">
          <div className="flex items-center justify-center gap-3">
            <span className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0 animate-float">
              <RoseBlossomSvg idPrefix="intro-left" variant="crimson" />
            </span>

            <h1 className="font-playfair text-lg sm:text-2xl md:text-3xl sm:whitespace-nowrap font-bold tracking-wide bg-gradient-to-r from-amber-100 via-rose-100 to-amber-200 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] min-h-[1.3em]">
              {displayedText}
              <span
                className="inline-block w-[3px] h-[0.92em] ml-1 align-middle bg-amber-300 rounded-full animate-caret-blink"
                aria-hidden="true"
              />
            </h1>

            <span className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0 animate-float">
              <RoseBlossomSvg idPrefix="intro-right" variant="pink" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
