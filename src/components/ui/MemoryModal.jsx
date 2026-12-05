import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Camera, Check } from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { invalidateMemoryTexture } from '../../utils/textures';

/**
 * Clean Minimal Photo Frame Lightbox
 * Shows only the touched photo cleanly without text descriptions or overlay words.
 */
export default function MemoryModal({
  memory,
  allMemories = [],
  onClose,
  onNavigate,
  onUpdateMemory
}) {
  const [savedNotice, setSavedNotice] = useState(false);
  const currentIndex = memory ? allMemories.findIndex((m) => m.id === memory.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allMemories.length - 1;

  const handlePrev = () => {
    if (hasPrev && onNavigate) {
      soundManager.playChimeSound();
      onNavigate(allMemories[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (hasNext && onNavigate) {
      soundManager.playChimeSound();
      onNavigate(allMemories[currentIndex + 1]);
    }
  };

  useEffect(() => {
    if (!memory) return;
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [memory, allMemories, currentIndex]);

  if (!memory) return null;

  const handlePhotoReplace = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Url = event.target?.result;
      if (!base64Url) return;
      const updated = {
        ...memory,
        imageUrl: base64Url
      };

      invalidateMemoryTexture(memory.id);
      if (onUpdateMemory) {
        await onUpdateMemory(updated);
      }
      soundManager.playChimeSound();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-lg pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col items-center max-w-3xl w-full"
      >
        {/* Top-Right Close Icon */}
        <button
          onClick={onClose}
          aria-label="Close photo"
          className="self-end mb-2 p-2.5 rounded-full bg-stone-900/90 hover:bg-rose-600 text-stone-200 hover:text-white transition-colors border border-stone-700 shadow-xl cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Clean Framed Photograph (Zero words or overlays on image) */}
        <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-800 via-amber-200 to-amber-700 shadow-2xl border-2 border-amber-300/60 max-h-[75vh] flex items-center justify-center">
          <img
            src={memory.imageUrl}
            alt=""
            className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl bg-stone-950"
            onError={(e) => {
              e.target.src = '/couple_photo.jpg';
            }}
          />
        </div>

        {savedNotice && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-900/90 border border-emerald-400/50 text-emerald-100 text-xs font-semibold shadow-lg">
            <Check className="w-3.5 h-3.5 text-emerald-300" />
            <span>Saved photo to frame in 4K!</span>
          </div>
        )}

        {/* Minimal Icon Navigation & Direct Photo Replacement Control */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <button
            onClick={handlePrev}
            disabled={!hasPrev}
            aria-label="Previous photo"
            className={`p-3 rounded-full border border-stone-700 shadow-lg transition-colors ${
              hasPrev
                ? 'bg-stone-900/90 hover:bg-stone-800 text-white cursor-pointer'
                : 'bg-stone-950/50 opacity-30 cursor-not-allowed text-stone-500'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <label
            title="Set or Change Photo in Frame (4K)"
            aria-label="Set or Change Photo in Frame (4K)"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white font-semibold text-xs sm:text-sm shadow-xl cursor-pointer transition-transform active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>Set Photo in Frame (4K)</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoReplace}
              className="hidden"
            />
          </label>

          <button
            onClick={handleNext}
            disabled={!hasNext}
            aria-label="Next photo"
            className={`p-3 rounded-full border border-stone-700 shadow-lg transition-colors ${
              hasNext
                ? 'bg-stone-900/90 hover:bg-stone-800 text-white cursor-pointer'
                : 'bg-stone-950/50 opacity-30 cursor-not-allowed text-stone-500'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
