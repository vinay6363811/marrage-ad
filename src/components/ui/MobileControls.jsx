import React, { useEffect, useRef } from 'react';

const DEADZONE = 0.14;
const RESPONSE_POWER = 1.9;
const MAX_SPEED_SCALE = 0.72;
const MAX_LOOK_DELTA = 36;

export default function MobileControls({
  inputRef,
  onUpdateInput,
  onInteract,
  interactPrompt
}) {
  const joystickBaseRef = useRef(null);
  const joystickKnobRef = useRef(null);
  const joystickTouchIdRef = useRef(null);
  const lookTouchRef = useRef({ id: null, lastX: 0, lastY: 0 });

  const writeMove = (moveX, moveY) => {
    if (inputRef?.current) {
      inputRef.current.moveX = moveX;
      inputRef.current.moveY = moveY;
    } else if (onUpdateInput) {
      onUpdateInput((prev) => ({ ...prev, moveX, moveY }));
    }
  };

  const resetKnobVisual = () => {
    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  const resetJoystick = () => {
    joystickTouchIdRef.current = null;
    resetKnobVisual();
    writeMove(0, 0);
  };

  useEffect(() => {
    return () => {
      if (inputRef?.current) {
        inputRef.current.moveX = 0;
        inputRef.current.moveY = 0;
        inputRef.current.lookX = 0;
        inputRef.current.lookY = 0;
      }
      lookTouchRef.current.id = null;
      joystickTouchIdRef.current = null;
    };
  }, [inputRef]);

  const updateJoystickFromTouch = (touch) => {
    const base = joystickBaseRef.current;
    if (!base || !touch) return;

    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxDist = Math.max(28, rect.width * 0.36);

    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    const dist = Math.hypot(dx, dy);

    const clampedDist = Math.min(dist, maxDist);
    const angle = dist > 0.0001 ? Math.atan2(dy, dx) : 0;
    const knobX = Math.cos(angle) * clampedDist;
    const knobY = Math.sin(angle) * clampedDist;

    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = `translate3d(${knobX}px, ${knobY}px, 0)`;
    }

    const rawMag = clampedDist / maxDist;
    if (rawMag <= DEADZONE) {
      writeMove(0, 0);
      return;
    }

    // Nonlinear low-sensitivity response so fine thumb tilts produce slow, steady walking
    const activeNorm = (rawMag - DEADZONE) / (1 - DEADZONE);
    const curvedMag = Math.pow(activeNorm, RESPONSE_POWER) * MAX_SPEED_SCALE;
    const dirX = dist > 0.0001 ? dx / dist : 0;
    const dirY = dist > 0.0001 ? dy / dist : 0;

    writeMove(dirX * curvedMag, dirY * curvedMag);
  };

  const handleJoystickStart = (e) => {
    e.stopPropagation();
    if (joystickTouchIdRef.current !== null) return;
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    joystickTouchIdRef.current = touch.identifier;
    updateJoystickFromTouch(touch);
  };

  const handleJoystickMove = (e) => {
    e.stopPropagation();
    if (joystickTouchIdRef.current === null) return;
    const activeTouch = Array.from(e.touches || []).find(
      (t) => t.identifier === joystickTouchIdRef.current
    );
    if (!activeTouch) return;
    updateJoystickFromTouch(activeTouch);
  };

  const handleJoystickEnd = (e) => {
    e.stopPropagation();
    if (joystickTouchIdRef.current === null) return;
    const ended = Array.from(e.changedTouches || []).some(
      (t) => t.identifier === joystickTouchIdRef.current
    );
    if (ended || (e.touches && e.touches.length === 0)) {
      resetJoystick();
    }
  };

  const handleLookStart = (e) => {
    if (lookTouchRef.current.id !== null) return;
    const touch = Array.from(e.changedTouches || []).find(
      (t) => t.identifier !== joystickTouchIdRef.current
    );
    if (!touch) return;
    lookTouchRef.current = {
      id: touch.identifier,
      lastX: touch.clientX,
      lastY: touch.clientY
    };
  };

  const handleLookMove = (e) => {
    if (lookTouchRef.current.id === null) return;
    const touch = Array.from(e.touches || []).find(
      (t) => t.identifier === lookTouchRef.current.id
    );
    if (!touch) return;

    const dx = Math.max(
      -MAX_LOOK_DELTA,
      Math.min(MAX_LOOK_DELTA, touch.clientX - lookTouchRef.current.lastX)
    );
    const dy = Math.max(
      -MAX_LOOK_DELTA,
      Math.min(MAX_LOOK_DELTA, touch.clientY - lookTouchRef.current.lastY)
    );
    lookTouchRef.current.lastX = touch.clientX;
    lookTouchRef.current.lastY = touch.clientY;

    if (inputRef?.current) {
      inputRef.current.lookX += dx;
      inputRef.current.lookY += dy;
    } else if (onUpdateInput) {
      onUpdateInput((prev) => ({ ...prev, lookX: dx, lookY: dy }));
    }
  };

  const handleLookEnd = (e) => {
    if (lookTouchRef.current.id === null) return;
    const ended = Array.from(e.changedTouches || []).some(
      (t) => t.identifier === lookTouchRef.current.id
    );
    if (ended || (e.touches && e.touches.length === 0)) {
      lookTouchRef.current.id = null;
      if (!inputRef?.current && onUpdateInput) {
        onUpdateInput((prev) => ({ ...prev, lookX: 0, lookY: 0 }));
      }
    }
  };

  return (
    <div className="fixed inset-x-0 top-20 bottom-0 pointer-events-none select-none z-20">
      {/* Full-viewport Touch-Look Surface behind the centered joystick */}
      <div
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
        className="absolute inset-0 pointer-events-auto touch-none"
      />

      {/* Interactive Prompt pill cleanly centered above the joystick */}
      {interactPrompt && (
        <div className="absolute bottom-36 sm:bottom-44 left-1/2 -translate-x-1/2 pointer-events-auto z-20">
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onClick={onInteract}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold text-xs sm:text-sm shadow-2xl border border-white/40 animate-bounce whitespace-nowrap cursor-pointer"
          >
            ✨ {interactPrompt}
          </button>
        </div>
      )}

      {/* Virtual Movement Joystick centered at the Middle Bottom Side */}
      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto z-10 flex flex-col items-center gap-1">
        <div
          ref={joystickBaseRef}
          onTouchStart={handleJoystickStart}
          onTouchMove={handleJoystickMove}
          onTouchEnd={handleJoystickEnd}
          onTouchCancel={handleJoystickEnd}
          aria-label="Movement Joystick"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-stone-900/55 backdrop-blur-md border border-rose-400/35 flex items-center justify-center relative touch-none shadow-2xl"
        >
          {/* Subtle inner deadzone guide ring */}
          <div className="w-9 h-9 rounded-full border border-white/15 bg-white/5 pointer-events-none" />
          {/* Movable thumb puck */}
          <div
            ref={joystickKnobRef}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-rose-500 to-amber-500 shadow-lg border-2 border-white/85 pointer-events-none absolute will-change-transform"
          />
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-stone-950/65 border border-stone-700/60 text-[10px] text-rose-100/85 tracking-wide whitespace-nowrap">
          Move • Gentle
        </span>
      </div>

      {/* Subtle corner look hint on wider screens */}
      <span className="hidden sm:block absolute bottom-4 right-5 px-2.5 py-0.5 rounded-full bg-stone-950/55 border border-stone-700/50 text-[10px] text-stone-300/80 pointer-events-none">
        Drag Screen to Look
      </span>
    </div>
  );
}
