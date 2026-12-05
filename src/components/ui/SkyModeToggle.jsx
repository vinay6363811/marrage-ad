import React from 'react';
import { Sun, Sunset, Moon, Zap } from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { QUALITY_PRESETS } from '../../utils/deviceTier';

const MODE_META = {
  day: { label: 'Daylight', Icon: Sun, iconClass: 'text-amber-300' },
  sunset: { label: 'Sunset', Icon: Sunset, iconClass: 'text-orange-300' },
  night: { label: 'Night', Icon: Moon, iconClass: 'text-indigo-200' }
};

export function QualityModeToggle({ qualityTier = 'medium', onCycleQuality }) {
  const preset = QUALITY_PRESETS[qualityTier] || QUALITY_PRESETS.medium;
  const colorMap = {
    low: 'text-emerald-300',
    medium: 'text-sky-300',
    high: 'text-amber-300'
  };

  const handleClick = () => {
    soundManager.playSwitchSound();
    if (onCycleQuality) onCycleQuality();
  };

  return (
    <button
      onClick={handleClick}
      title="Switch Graphics Quality (Fast / Balanced / High)"
      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-panel border border-stone-700/70 text-stone-100 hover:text-white text-[11px] font-medium whitespace-nowrap shadow-lg transition-all hover:border-emerald-300/60 cursor-pointer"
    >
      <Zap className={`w-3.5 h-3.5 ${colorMap[qualityTier] || 'text-emerald-300'}`} />
      <span className="hidden sm:inline">{preset.label}</span>
    </button>
  );
}

export default function SkyModeToggle({ atmosphereMode = 'day', onCycleAtmosphere }) {
  const { label, Icon, iconClass } = MODE_META[atmosphereMode] || MODE_META.day;

  const handleClick = () => {
    soundManager.playSwitchSound();
    if (onCycleAtmosphere) onCycleAtmosphere();
  };

  return (
    <button
      onClick={handleClick}
      title="Switch Time of Day (Daylight / Sunset / Night)"
      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-panel border border-stone-700/70 text-stone-100 hover:text-white text-[11px] font-medium whitespace-nowrap shadow-lg transition-all hover:border-amber-300/60 cursor-pointer"
    >
      <Icon className={`w-3.5 h-3.5 ${iconClass}`} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
