import React, { useState } from 'react';
import { Eye, Home, Layers, Compass, Footprints, ChevronDown, Camera, Sparkles, Tv, Car, Film } from 'lucide-react';

export const HOUSE_VIEW_OPTIONS = [
  {
    id: 'cinematic-film',
    label: 'Cinematic Video Mode',
    desc: 'Auto movie tour + record .webm',
    category: 'Cinema',
    icon: Film
  },
  {
    id: 'couple-entrance',
    label: 'Couple Porch View',
    desc: 'Husband showing home outside',
    category: 'Exterior',
    icon: Sparkles
  },
  {
    id: 'exterior-orbit',
    label: 'Full House 360° Exterior',
    desc: 'Orbit full house, roofs & garden',
    category: 'Exterior',
    icon: Home
  },
  {
    id: 'village-aerial',
    label: 'Village 360° Overview',
    desc: 'See the house inside the village',
    category: 'Village',
    icon: Sparkles
  },
  {
    id: 'village-top',
    label: 'Top View of Village',
    desc: 'Bird’s-eye view over whole village',
    category: 'Village',
    icon: Compass
  },
  {
    id: 'room-corner',
    label: 'Room Corner View',
    desc: 'High corner overview inside hall',
    category: 'Rooms',
    icon: Camera
  },
  {
    id: 'vehicle-car',
    label: 'Mahindra XUV300 View',
    desc: 'Close-up driveway SUV showcase',
    category: 'Vehicles',
    icon: Car
  },
  {
    id: 'vehicle-bike',
    label: 'Hero XPulse 200 View',
    desc: 'Close-up driveway motorbike view',
    category: 'Vehicles',
    icon: Car
  },
  {
    id: 'vehicle-road',
    label: 'Village Road Traffic',
    desc: 'Follow moving vehicles along avenue',
    category: 'Vehicles',
    icon: Car
  },
  {
    id: 'dollhouse',
    label: '3D Dollhouse Cutaway',
    desc: 'See all furnished rooms inside',
    category: 'Architecture',
    icon: Layers
  },
  {
    id: 'aerial',
    label: 'Top-Down Aerial View',
    desc: 'Bird’s-eye floor plan in 3D',
    category: 'Architecture',
    icon: Compass
  },
  {
    id: 'first-person',
    label: 'Walk Inside (POV)',
    desc: 'Explore room to room (WASD)',
    category: 'Walkthrough',
    icon: Footprints
  },
  {
    id: 'tv-watch',
    label: 'Couple Sofa & TV View',
    desc: 'Couple sitting on sofa with clear TV view',
    category: 'Rooms',
    icon: Tv
  },
  {
    id: 'room-living',
    label: 'Lovely Room View',
    desc: 'Lovely painted hall, sofa, couple & TV',
    category: 'Rooms',
    icon: Camera
  },
  {
    id: 'room-bedroom',
    label: 'Master Bedroom View',
    desc: 'King bed, vanity & love letter',
    category: 'Rooms',
    icon: Camera
  },
  {
    id: 'room-gallery',
    label: 'Memory Gallery View',
    desc: 'Corridor of memories & crystal heart',
    category: 'Rooms',
    icon: Camera
  },
  {
    id: 'room-celebration',
    label: 'Celebration Room View',
    desc: 'Spacious golden peach hall, cake & gifts',
    category: 'Rooms',
    icon: Camera
  },
  {
    id: 'room-dreams',
    label: 'Musical Room View',
    desc: 'Upright piano, drums, violin & open floor',
    category: 'Rooms',
    icon: Camera
  }
];

export default function ViewSwitcher({ viewMode, onChangeView, compact = false }) {
  const [isOpen, setIsOpen] = useState(false);

  const current = HOUSE_VIEW_OPTIONS.find((v) => v.id === viewMode) || HOUSE_VIEW_OPTIONS[0];
  const CurrentIcon = current.icon;

  return (
    <div className="relative pointer-events-auto">
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl glass-panel-gold border border-amber-300/40 text-amber-200 hover:text-white hover:border-amber-300 transition-all text-[11px] font-medium whitespace-nowrap shadow-lg cursor-pointer"
        title="Change View of the House"
      >
        <Eye className="w-3.5 h-3.5 text-rose-400" />
        <span className={compact ? "hidden md:inline" : ""}>{current.label}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-72 sm:w-80 max-h-[75vh] overflow-y-auto z-50 glass-panel-gold rounded-2xl p-2 shadow-2xl border border-amber-300/40 space-y-1">
            <div className="px-3 py-1.5 border-b border-stone-800/80 mb-1 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Change House View
              </span>
              <span className="text-[10px] text-stone-400">Drag 360° • Scroll Zoom</span>
            </div>

            {HOUSE_VIEW_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = opt.id === viewMode;
              return (
                <button
                  key={opt.id}
                  data-cinema-trigger={opt.id === 'cinematic-film' ? 'true' : undefined}
                  onClick={() => {
                    onChangeView(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-start gap-3 transition-all ${
                    active
                      ? 'bg-gradient-to-r from-rose-600/90 to-amber-600/80 text-white shadow-md'
                      : 'hover:bg-stone-900/70 text-stone-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${active ? 'text-white' : 'text-amber-300'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{opt.label}</span>
                      <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded ${active ? 'bg-black/30 text-amber-100' : 'bg-stone-900 text-stone-400'}`}>
                        {opt.category}
                      </span>
                    </div>
                    <p className={`text-[10px] truncate mt-0.5 ${active ? 'text-rose-100' : 'text-stone-400'}`}>
                      {opt.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
