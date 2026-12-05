import React from 'react';
import { X, Navigation, Heart } from 'lucide-react';

/**
 * 2D Architectural Floor Plan Minimap Overlay
 */
export default function Minimap({ currentRoom, onTeleportRoom, onClose }) {
  const rooms = [
    {
      id: "living-room",
      name: "Living Room",
      x: 140,
      y: 130,
      w: 120,
      h: 120,
      targetPos: [0, 1.7, 3.2],
      color: "#e11d48"
    },
    {
      id: "bedroom",
      name: "Master Bedroom",
      x: 30,
      y: 140,
      w: 100,
      h: 100,
      targetPos: [-7.0, 1.7, 0],
      color: "#fb7185"
    },
    {
      id: "gallery",
      name: "Memory Gallery",
      x: 140,
      y: 12,
      w: 120,
      h: 108,
      targetPos: [3.3, 1.7, -6.5],
      color: "#dfb76c"
    },
    {
      id: "celebration",
      name: "Celebration Room",
      x: 270,
      y: 62,
      w: 105,
      h: 98,
      targetPos: [7.0, 1.7, -2.1],
      color: "#f59e0b"
    },
    {
      id: "musical",
      name: "Musical Room",
      x: 270,
      y: 170,
      w: 90,
      h: 90,
      targetPos: [8.2, 1.7, 5.0],
      color: "#818cf8"
    },
    {
      id: "porch",
      name: "Front Porch",
      x: 155,
      y: 260,
      w: 90,
      h: 50,
      targetPos: [0, 1.7, 7.0],
      color: "#78716c"
    }
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-lg w-full glass-panel-gold rounded-3xl p-6 shadow-2xl border border-amber-300/40 text-stone-100 flex flex-col"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-amber-300" />
            <h3 className="font-playfair text-lg font-bold text-white">
              House Floor Plan & Quick Teleport
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-stone-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-stone-400 mt-2 mb-4">
          Click any room on the floor plan to fast-travel to that area of the museum:
        </p>

        {/* SVG Floorplan Diagram */}
        <div className="relative bg-stone-950/80 p-4 rounded-2xl border border-stone-800 flex justify-center">
          <svg viewBox="0 0 390 320" className="w-full h-auto max-h-[300px]">
            {/* Draw Connecting Doorways */}
            <line x1="130" y1="190" x2="140" y2="190" stroke="#dfb76c" strokeWidth="4" />
            <line x1="220" y1="120" x2="220" y2="130" stroke="#dfb76c" strokeWidth="4" />
            <line x1="260" y1="130" x2="270" y2="130" stroke="#dfb76c" strokeWidth="4" />
            <line x1="260" y1="210" x2="270" y2="210" stroke="#dfb76c" strokeWidth="4" />
            <line x1="200" y1="250" x2="200" y2="260" stroke="#dfb76c" strokeWidth="4" />

            {/* Room Boxes */}
            {rooms.map((r) => {
              const isCurrent = currentRoom.toLowerCase().includes(r.id.replace('-', ' '));
              return (
                <g
                  key={r.id}
                  onClick={() => {
                    if (onTeleportRoom) onTeleportRoom(r.targetPos);
                    onClose();
                  }}
                  className="cursor-pointer group"
                >
                  <rect
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    rx="8"
                    fill={isCurrent ? r.color : "#1c1917"}
                    fillOpacity={isCurrent ? "0.35" : "0.75"}
                    stroke={isCurrent ? r.color : "#44403c"}
                    strokeWidth={isCurrent ? "3" : "1.5"}
                    className="group-hover:fill-rose-950/50 group-hover:stroke-rose-400 transition-colors"
                  />
                  <text
                    x={r.x + r.w / 2}
                    y={r.y + r.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ffffff"
                    fontSize={r.w < 70 ? "9" : "11"}
                    fontWeight="600"
                    fontFamily="sans-serif"
                    className="pointer-events-none"
                  >
                    {r.name}
                  </text>
                  {isCurrent && (
                    <circle
                      cx={r.x + r.w / 2}
                      cy={r.y + r.h / 2 + 16}
                      r="4"
                      fill="#f43f5e"
                      className="animate-ping"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-800 text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-600 inline-block" />
            <span>Active Room: <strong className="text-white">{currentRoom}</strong></span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200"
          >
            Close Map
          </button>
        </div>
      </div>
    </div>
  );
}
