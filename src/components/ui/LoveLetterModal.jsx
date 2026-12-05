import React, { useEffect } from 'react';
import { X, Heart, Feather } from 'lucide-react';
import { soundManager } from '../../utils/audio';

/**
 * Animated Handwritten-style Love Letter Modal from the Bedside Table
 */
export default function LoveLetterModal({ profile, onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const letter = profile.loveLetter || {
    title: "To My Forever and Always,",
    date: "A Love Letter From My Heart",
    paragraphs: [
      "My dearest,",
      "Every corner of this home holds an echo of our laughter. Walking through these rooms, I am reminded of how ordinary life became extraordinary the moment you stepped into it.",
      "Thank you for being my anchor in the storm, my partner in every adventure, and the keeper of my heart.",
      "Forever and always yours ❤️"
    ]
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl p-8 sm:p-12 shadow-2xl border-4 border-amber-800/40 text-stone-900 flex flex-col justify-between"
        style={{
          background: 'radial-gradient(ellipse at center, #fffbeb 0%, #fef3c7 70%, #fde68a 100%)',
          boxShadow: '0 25px 50px -12px rgba(180, 83, 9, 0.35)'
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-amber-900/10 hover:bg-rose-600 hover:text-white text-stone-700 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Vintage Letter Header */}
        <div className="border-b-2 border-amber-900/20 pb-4 mb-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-rose-800">
            <Feather className="w-5 h-5 text-amber-800" />
            <span className="font-serif italic text-sm tracking-wider uppercase text-amber-900/70">
              Handwritten with all my love
            </span>
          </div>
          <span className="font-serif text-xs text-amber-900/60 font-semibold tracking-wider">
            {letter.date || profile.anniversaryDate}
          </span>
        </div>

        {/* Letter Body */}
        <div className="space-y-4 font-serif text-stone-800 text-base sm:text-lg leading-relaxed sm:leading-loose">
          <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-amber-950 mb-4">
            {letter.title}
          </h2>

          {letter.paragraphs.map((p, idx) => (
            <p key={idx} className="indent-6">
              {p}
            </p>
          ))}
        </div>

        {/* Red Wax Seal at Bottom */}
        <div className="mt-8 pt-6 border-t border-amber-900/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-rose-900 via-rose-700 to-rose-600 shadow-md flex items-center justify-center border-2 border-amber-400/50">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <p className="font-cursive text-2xl text-rose-900">Sealed with a kiss</p>
              <p className="text-xs text-amber-900/60 uppercase tracking-widest font-semibold">
                Forever & Ever
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-amber-900 hover:bg-amber-950 text-amber-100 text-sm font-semibold shadow-md transition-transform active:scale-95"
          >
            Keep in Heart
          </button>
        </div>
      </div>
    </div>
  );
}
