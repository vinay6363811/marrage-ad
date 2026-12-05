import React, { useState } from 'react';
import {
  Upload,
  Heart,
  Sparkles,
  Camera,
  RefreshCw,
  Trash2,
  CheckCircle,
  ShieldCheck,
  Sliders,
  User,
  ArrowRight
} from 'lucide-react';
import { saveStoredProfile } from '../../utils/storage';

/**
 * Onboarding / Personalization Modal:
 * "Let's Bring Your Love Story to Life ❤️"
 * Allows photo upload, preview, replace, remove, permission consent,
 * and fine-tuning of the personalized 3D avatar characters!
 */
export default function PhotoUploadModal({
  profile,
  setProfile,
  isOpen,
  onClose,
  onProceed
}) {
  const [photoUrl, setPhotoUrl] = useState(profile.uploadedPhotoUrl || '/couple_photo.jpg');
  const [permissionGranted, setPermissionGranted] = useState(profile.photoPermissionGranted !== false);
  const [manName, setManName] = useState(profile.manName || 'Manjunath Gouda');
  const [womanName, setWomanName] = useState(profile.womanName || 'Kavya');
  const [avatars, setAvatars] = useState(profile.avatars || {
    man: {
      skinTone: "#8d5b3d",
      suitColor: "#4a1525",
      lapelColor: "#171717",
      hasBeard: true
    },
    woman: {
      skinTone: "#b58462",
      dressColor: "#c5dab8",
      dressAccent: "#d8ebd0"
    }
  });

  const [activeTab, setActiveTab] = useState('photo'); // 'photo' | 'avatars'

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Please upload a JPG, JPEG, PNG, or WebP photograph.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhotoUrl(event.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl('');
  };

  const handleSaveAndProceed = () => {
    if (!permissionGranted) {
      alert('Please confirm that you have permission to personalize your 3D home with this photo.');
      return;
    }

    const updated = {
      ...profile,
      manName,
      womanName,
      uploadedPhotoUrl: photoUrl,
      photoPermissionGranted: true,
      avatars
    };

    setProfile(updated);
    saveStoredProfile(updated);

    if (onProceed) onProceed();
    else if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in overflow-y-auto">
      <div className="relative max-w-3xl w-full my-auto glass-panel-gold rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-300/40 text-stone-100 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="text-center pb-4 border-b border-stone-800">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-950/70 border border-rose-500/40 mb-3 shadow">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" />
            <span className="text-xs font-semibold text-rose-300 uppercase tracking-widest">
              Personalized 3D Couple Creation
            </span>
          </div>

          <h2 className="font-playfair text-2xl sm:text-4xl font-bold bg-gradient-to-r from-white via-rose-100 to-amber-200 bg-clip-text text-transparent">
            Let's Bring Your Love Story to Life ❤️
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-xl mx-auto leading-relaxed">
            Upload a photo of the two people whose beautiful memories will fill this home.
            We will personalize your 3D human characters and frame this photo inside your museum!
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-center gap-2 my-4 border-b border-stone-800/80 pb-3">
          <button
            onClick={() => setActiveTab('photo')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'photo'
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-stone-900/60 text-stone-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Couple Photograph</span>
          </button>
          <button
            onClick={() => setActiveTab('avatars')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'avatars'
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-stone-900/60 text-stone-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Personalized 3D Avatars</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-6">
          {activeTab === 'photo' && (
            <div className="space-y-6">
              {/* Couple Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    His Name (Boyfriend / Husband):
                  </label>
                  <input
                    type="text"
                    value={manName}
                    onChange={(e) => setManName(e.target.value)}
                    placeholder="e.g. Manjunath Gouda"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-stone-950/90 border border-stone-800 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Her Name (Girlfriend / Wife):
                  </label>
                  <input
                    type="text"
                    value={womanName}
                    onChange={(e) => setWomanName(e.target.value)}
                    placeholder="e.g. Kavya"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl bg-stone-950/90 border border-stone-800 text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Upload / Preview Box */}
              <div className="p-5 rounded-2xl glass-panel border border-stone-800 flex flex-col md:flex-row gap-6 items-center">
                {photoUrl ? (
                  <div className="relative group w-44 h-44 sm:w-52 sm:h-52 flex-shrink-0 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-2xl bg-stone-950">
                    <img
                      src={photoUrl}
                      alt="Couple Reference"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button
                        onClick={handleRemovePhoto}
                        title="Remove Photo"
                        className="p-1.5 rounded-lg bg-black/75 hover:bg-rose-600 text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/80 to-transparent text-center">
                      <span className="text-[10px] text-amber-300 font-semibold tracking-wide">
                        Active Reference Photo
                      </span>
                    </div>
                  </div>
                ) : (
                  <label className="w-44 h-44 sm:w-52 sm:h-52 flex-shrink-0 rounded-2xl border-2 border-dashed border-rose-500/50 hover:border-rose-400 bg-rose-950/20 hover:bg-rose-950/40 flex flex-col items-center justify-center cursor-pointer transition-colors p-4 text-center">
                    <Upload className="w-8 h-8 text-rose-400 mb-2" />
                    <span className="text-xs font-semibold text-rose-200">
                      Upload Couple Photo
                    </span>
                    <span className="text-[10px] text-stone-400 mt-1">
                      JPG, PNG or WebP
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Upload Instructions & Controls */}
                <div className="flex-1 space-y-3 text-left">
                  <h4 className="font-playfair text-lg font-bold text-amber-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Visual Reference for 3D Personalization
                  </h4>
                  <ul className="text-xs text-stone-300 space-y-1.5 list-disc list-inside">
                    <li>Clear, front-facing photographs with visible faces work best.</li>
                    <li>We use this image to match your 3D avatars' attire (e.g. burgundy suit & sage gown), hair, and skin tones.</li>
                    <li>This precious photograph will be automatically framed on your Living Room memory wall and Memory Gallery!</li>
                  </ul>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <label className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-md transition-colors">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{photoUrl ? "Replace Photograph" : "Choose Photograph"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Permission Consent Checkbox */}
              <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="permissionCheck"
                  checked={permissionGranted}
                  onChange={(e) => setPermissionGranted(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded text-rose-600 focus:ring-rose-500 focus:ring-offset-stone-900 bg-stone-950 border-stone-700 cursor-pointer"
                />
                <label htmlFor="permissionCheck" className="text-xs text-stone-300 cursor-pointer leading-relaxed">
                  <strong className="text-amber-200 font-medium">Permission & Privacy Consent:</strong> I confirm I have permission to personalize our 3D romantic museum with this couple photograph. This photo is preserved locally in your browser storage.
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: AVATAR CUSTOMIZER SLIDERS */}
          {activeTab === 'avatars' && (
            <div className="space-y-6">
              <p className="text-xs text-stone-400">
                Adjust and fine-tune your personalized 3D avatar characters standing outside the entrance porch:
              </p>

              {/* Man Avatar Tuning */}
              <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-4">
                <h4 className="font-playfair text-base font-bold text-amber-200 flex items-center gap-2">
                  <User className="w-4 h-4 text-rose-400" />
                  {manName} (Boyfriend / Groom) 3D Avatar
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Skin Tone */}
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Skin Tone:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={avatars.man.skinTone}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            man: { ...avatars.man, skinTone: e.target.value }
                          })
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-xs font-mono text-stone-300">{avatars.man.skinTone}</span>
                    </div>
                  </div>

                  {/* Suit Color (Burgundy) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Formal Shirt Color:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={avatars.man.suitColor}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            man: {
                              ...avatars.man,
                              suitColor: e.target.value,
                              trouserColor: e.target.value
                            }
                          })
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-xs font-mono text-stone-300">{avatars.man.suitColor}</span>
                    </div>
                  </div>

                  {/* Beard Toggle */}
                  <div className="flex flex-col justify-center">
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Beard & Mustache:
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={avatars.man.hasBeard}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            man: { ...avatars.man, hasBeard: e.target.checked }
                          })
                        }
                        className="w-4 h-4 rounded text-rose-600 bg-stone-950 border-stone-700"
                      />
                      <span className="text-xs text-stone-300">Groomed Beard</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Woman Avatar Tuning */}
              <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-4">
                <h4 className="font-playfair text-base font-bold text-amber-200 flex items-center gap-2">
                  <User className="w-4 h-4 text-rose-400" />
                  {womanName} (Girlfriend / Bride) 3D Avatar
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Skin Tone */}
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Skin Tone:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={avatars.woman.skinTone}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            woman: { ...avatars.woman, skinTone: e.target.value }
                          })
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-xs font-mono text-stone-300">{avatars.woman.skinTone}</span>
                    </div>
                  </div>

                  {/* Saree Color */}
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Saree Color:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={avatars.woman.dressColor}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            woman: { ...avatars.woman, dressColor: e.target.value }
                          })
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-xs font-mono text-stone-300">{avatars.woman.dressColor}</span>
                    </div>
                  </div>

                  {/* Zari Border Accent */}
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Gold Zari Border Accent:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={avatars.woman.dressAccent}
                        onChange={(e) =>
                          setAvatars({
                            ...avatars,
                            woman: { ...avatars.woman, dressAccent: e.target.value }
                          })
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-xs font-mono text-stone-300">{avatars.woman.dressAccent}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 mt-4 border-t border-stone-800 flex items-center justify-between">
          <p className="text-[11px] text-stone-400 hidden sm:block">
            Stored persistently in browser memory.
          </p>

          <button
            onClick={handleSaveAndProceed}
            className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            <span>Enter Our Romantic World</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
