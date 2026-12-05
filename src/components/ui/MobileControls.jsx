import React, { useRef, useState, useEffect } from 'react';
import { Hand, Compass } from 'lucide-react';

/**
 * On-screen mobile touch joystick and look controls for phone/tablet users
 */
export default function MobileControls({ onUpdateInput, onInteract, interactPrompt }) {
  const joystickBaseRef = useRef(null);
  const joystickKnobRef = useRef(null);
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const touchLookRef = useRef({ startX: 0, startY: 0, activeTouchId: null });

  // Handle Joystick Touch
  const handleJoystickStart = (e) => {
    e.preventDefault();
    setIsJoystickActive(true);
    updateJoystickPos(e.touches[0]);
  };

  const handleJoystickMove = (e) => {
    if (!isJoystickActive) return;
    updateJoystickPos(e.touches[0]);
  };

  const handleJoystickEnd = () => {
    setIsJoystickActive(false);
    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = `translate(0px, 0px)`;
    }
    onUpdateInput((prev) => ({ ...prev, moveX: 0, moveY: 0 }));
  };

  const updateJoystickPos = (touch) => {
    if (!joystickBaseRef.current || !joystickKnobRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = touch.clientX - centerX;
    const deltaY = touch.clientY - centerY;
    const distance = Math.hypot(deltaX, deltaY);
    const maxRadius = rect.width / 2;

    const angle = Math.atan2(deltaY, deltaX);
    const clampedDistance = Math.min(distance, maxRadius);

    const knobX = Math.cos(angle) * clampedDistance;
    const knobY = Math.sin(angle) * clampedDistance;

    joystickKnobRef.current.style.transform = `translate(${knobX}px, ${knobY}px)`;

    // Normalized outputs between -1 and 1
    const normX = knobX / maxRadius;
    const normY = knobY / maxRadius;

    onUpdateInput((prev) => ({
      ...prev,
      moveX: normX,
      moveY: normY
    }));
  };

  // Handle Right-Side Touch Look Area
  const handleTouchLookStart = (e) => {
    const touch = e.touches[0];
    touchLookRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      activeTouchId: touch.identifier
    };
  };

  const handleTouchLookMove = (e) => {
    const touch = Array.from(e.touches).find(
      (t) => t.identifier === touchLookRef.current.activeTouchId
    );
    if (!touch) return;

    const dx = touch.clientX - touchLookRef.current.startX;
    const dy = touch.clientY - touchLookRef.current.startY;

    touchLookRef.current.startX = touch.clientX;
    touchLookRef.current.startY = touch.clientY;

    onUpdateInput((prev) => ({
      ...prev,
      lookX: dx,
      lookY: dy
    }));
  };

  const handleTouchLookEnd = () => {
    touchLookRef.current.activeTouchId = null;
    onUpdateInput((prev) => ({
      ...prev,
      lookX: 0,
      lookY: 0
    }));
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-30 md:hidden flex justify-between p-6">
      {/* Virtual Joystick (Bottom Left) */}
      <div className="self-end pointer-events-auto">
        <div
          ref={joystickBaseRef}
          onTouchStart={handleJoystickStart}
          onTouchMove={handleJoystickMove}
          onTouchEnd={handleJoystickEnd}
          className="w-32 h-32 rounded-full bg-stone-900/60 backdrop-blur-md border border-rose-500/30 flex items-center justify-center relative touch-none shadow-2xl"
        >
          <div
            ref={joystickKnobRef}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-600 to-rose-400 border border-white/40 shadow-lg pointer-events-none transition-transform duration-75"
          />
        </div>
      </div>

      {/* Touch Look Area (Right Side Half Screen) */}
      <div
        onTouchStart={handleTouchLookStart}
        onTouchMove={handleTouchLookMove}
        onTouchEnd={handleTouchLookEnd}
        className="w-1/2 h-full absolute right-0 top-0 pointer-events-auto touch-none"
      />

      {/* Floating Interact Button (Bottom Right) */}
      <div className="self-end pointer-events-auto flex flex-col items-center gap-2">
        {interactPrompt && (
          <span className="text-xs bg-stone-900/80 text-rose-300 px-3 py-1 rounded-full border border-rose-500/30 font-medium">
            {interactPrompt}
          </span>
        )}
        <button
          onClick={onInteract}
          className="w-16 h-16 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-2xl border-2 border-white/50 active:scale-95 transition-transform"
        >
          <Hand className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
