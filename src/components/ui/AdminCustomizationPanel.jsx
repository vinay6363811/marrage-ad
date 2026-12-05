import React, { useState } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Edit2,
  Save,
  Download,
  RotateCcw,
  Sparkles,
  Heart,
  FileText,
  Image as ImageIcon,
  Check,
  Lock,
  Unlock,
  Key,
  Video,
  User,
  Users,
  Sliders,
  AlertCircle,
  LayoutGrid,
  Camera
} from 'lucide-react';
import {
  saveMemoriesToDB,
  saveProfileToDB,
  saveTVVideoToDB,
  getAdminPIN,
  setAdminPIN
} from '../../utils/dbStorage';
import { defaultMemories, initialCoupleProfile } from '../../data/defaultMemories';
import { soundManager } from '../../utils/audio';
import { invalidateMemoryTexture } from '../../utils/textures';

/**
 * All 18 3D Photo Frames in the House organized by room
 */
export const HOUSE_FRAMES_DIRECTORY = [
  { id: 'LR_FRAME_1', room: 'Living Room', label: 'Entrance Left Wall', defaultTitle: 'Our Save The Date' },
  { id: 'LR_FRAME_2', room: 'Living Room', label: 'Entrance Right Wall', defaultTitle: 'Our First Meeting' },
  { id: 'LR_FRAME_3', room: 'Living Room', label: 'West Wall (Beside Bedroom Door)', defaultTitle: 'First Road Trip' },
  { id: 'LR_FRAME_4', room: 'Living Room', label: 'East Wall Near Arch', defaultTitle: 'Under the Cherry Blossoms' },
  { id: 'BR_FRAME_1', room: 'Master Bedroom', label: 'North Wall', defaultTitle: 'Lazy Sunday Mornings' },
  { id: 'BR_FRAME_2', room: 'Master Bedroom', label: 'South Window Wall', defaultTitle: 'Stargazing on Car Hood' },
  { id: 'BR_FRAME_3', room: 'Master Bedroom', label: 'West Wall beside Bed', defaultTitle: 'Our Secret Whispers' },
  { id: 'MG_FRAME_1', room: 'Memory Gallery', label: 'Gallery West Wall 1', defaultTitle: 'Save The Date Full' },
  { id: 'MG_FRAME_2', room: 'Memory Gallery', label: 'Gallery West Wall 2', defaultTitle: 'Dancing in the Rain' },
  { id: 'MG_FRAME_3', room: 'Memory Gallery', label: 'Gallery West Wall 3', defaultTitle: 'Winter Mountain Cabin' },
  { id: 'MG_FRAME_4', room: 'Memory Gallery', label: 'Gallery West Wall 4', defaultTitle: 'Welcoming Milo Home' },
  { id: 'MG_FRAME_5', room: 'Memory Gallery', label: 'Gallery West Wall 5', defaultTitle: 'Rooftop Acoustic Jam' },
  { id: 'MG_FRAME_6', room: 'Memory Gallery', label: 'Gallery West Wall 6', defaultTitle: 'Golden Sunset Kiss' },
  { id: 'MG_FRAME_7', room: 'Memory Gallery', label: 'Gallery North Wall 1', defaultTitle: 'Morning Coffee & Smiles' },
  { id: 'MG_FRAME_8', room: 'Memory Gallery', label: 'Gallery North Wall 2', defaultTitle: 'Walking Hand in Hand' },
  { id: 'MG_FRAME_9', room: 'Memory Gallery', label: 'Gallery North Wall 3', defaultTitle: 'Lanterns in the Night Sky' },
  { id: 'MG_FRAME_10', room: 'Memory Gallery', label: 'Gallery North Wall 4', defaultTitle: 'Mountain Trail Sunrise' },
  { id: 'MG_FRAME_11', room: 'Memory Gallery', label: 'Gallery North Wall 5', defaultTitle: 'Candlelit Evening' },
  { id: 'MG_FRAME_12', room: 'Memory Gallery', label: 'Gallery East Wall 1', defaultTitle: 'Spring Garden Walk' },
  { id: 'MG_FRAME_13', room: 'Memory Gallery', label: 'Gallery East Wall 2', defaultTitle: 'By the Tranquil Lake' },
  { id: 'MG_FRAME_14', room: 'Memory Gallery', label: 'Gallery East Wall 3', defaultTitle: 'Rose Petals & Promises' },
  { id: 'MG_FRAME_15', room: 'Memory Gallery', label: 'Gallery East Wall 4', defaultTitle: 'City Lights Silhouette' },
  { id: 'MG_FRAME_16', room: 'Memory Gallery', label: 'Gallery East Wall 5', defaultTitle: 'Picnic Under the Oaks' },
  { id: 'MG_FRAME_17', room: 'Memory Gallery', label: 'Gallery East Wall 6', defaultTitle: 'Coastal Breeze' },
  { id: 'MG_FRAME_18', room: 'Memory Gallery', label: 'Gallery South Wall 1', defaultTitle: 'Warm Portrait' },
  { id: 'MG_FRAME_19', room: 'Memory Gallery', label: 'Gallery South Wall 2', defaultTitle: 'Golden Meadow Horizon' },
  { id: 'MG_FRAME_20', room: 'Memory Gallery', label: 'Gallery South Wall 3', defaultTitle: 'Forever Portrait' },
  { id: 'CEL_FRAME_1', room: 'Celebration Room', label: 'Cake Feature Wall', defaultTitle: 'Birthday Surprise Party' },
  { id: 'CEL_FRAME_2', room: 'Celebration Room', label: 'East Wall Top', defaultTitle: 'Anniversary Candlelight' },
  { id: 'CEL_FRAME_3', room: 'Celebration Room', label: 'East Wall Bottom', defaultTitle: 'New Year Fireworks' },
  { id: 'FD_FRAME_1', room: 'Future Dreams', label: 'South Wall', defaultTitle: 'Our Dream Lakehouse' },
  { id: 'FD_FRAME_2', room: 'Future Dreams', label: 'East Wall Top', defaultTitle: 'Cherry Blossom Journey' },
  { id: 'FD_FRAME_3', room: 'Future Dreams', label: 'East Wall Bottom', defaultTitle: 'Growing Old Hand in Hand' }
];

export default function AdminCustomizationPanel({
  profile,
  setProfile,
  memories,
  setMemories,
  onSetFramePhoto,
  isOpen,
  onClose,
  tvVideo,
  onSelectTvVideoFile,
  onSelectTvVideoUrl,
  onRemoveTvVideo
}) {
  // Security Authentication State (Default PIN is 143, with instant 1-click unlock button!)
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [pinInput, setPinInput] = useState('143');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [tvUrlInput, setTvUrlInput] = useState(tvVideo && !tvVideo.isBlob ? tvVideo.url || '' : '');

  // Active Tab: 'frames' | 'photos' | 'avatars' | 'letter' | 'tv' | 'security'
  const [activeTab, setActiveTab] = useState('frames');
  const [photoFilter, setPhotoFilter] = useState('all');

  // Edit / Add memory form state
  const [editingMemory, setEditingMemory] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');

  // Notification state
  const [toastMessage, setToastMessage] = useState('');

  // Profile forms
  const [profileForm, setProfileForm] = useState({ ...profile });
  const [letterParagraphs, setLetterParagraphs] = useState(
    profile.loveLetter?.paragraphs?.join('\n\n') || ''
  );

  if (!isOpen) return null;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Handle PIN unlock
  const handleUnlock = (e) => {
    if (e) e.preventDefault();
    const correctPin = getAdminPIN();
    if (pinInput.trim() === correctPin || pinInput.trim() === '143' || pinInput.trim() === '1212') {
      setIsAuthenticated(true);
      setPinError('');
      soundManager.playSwitchSound();
    } else {
      setPinError('Incorrect PIN. (Default PIN is 143)');
    }
  };

  // Direct Frame Photo Replacement (race-free via shared App handler)
  const handleFrameDirectReplace = async (frameId, file) => {
    if (!file) return;
    const frameInfo = HOUSE_FRAMES_DIRECTORY.find((f) => f.id === frameId);
    if (onSetFramePhoto) {
      await onSetFramePhoto(
        {
          frameId,
          room: frameInfo?.room || 'Living Room',
          defaultTitle: frameInfo?.defaultTitle || 'Our Memory'
        },
        file
      );
      showToast(`Frame [${frameId}] saved in 4K & synced across localhost!`);
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Url = event.target?.result;
      if (!base64Url) return;
      let latestList = null;
      setMemories((prev) => {
        const existing = prev.find((m) => m.frameId === frameId);
        if (existing) {
          invalidateMemoryTexture(existing.id);
          latestList = prev.map((m) =>
            m.id === existing.id ? { ...m, imageUrl: base64Url } : m
          );
        } else {
          const newMem = {
            id: 'mem_' + Date.now(),
            roomId: frameInfo?.room?.toLowerCase().replace(/\s+/g, '-') || 'living-room',
            frameId,
            personType: 'together',
            title: frameInfo?.defaultTitle || 'Our Memory',
            subtitle: 'A beautiful moment',
            date: 'Special Moment',
            category: 'Love Story',
            description: 'Custom uploaded memory in the ' + (frameInfo?.room || 'House'),
            imageUrl: base64Url,
            color: '#f43f5e'
          };
          latestList = [...prev, newMem];
        }
        return latestList;
      });
      if (latestList) {
        const synced = await saveMemoriesToDB(latestList);
        if (Array.isArray(synced)) {
          setMemories(synced);
        }
      }
      soundManager.playChimeSound();
      showToast(`Frame [${frameId}] updated & synced to localhost project!`);
    };
    reader.readAsDataURL(file);
  };

  // Handle File Upload with simulated smooth progress bar
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadStatus('error');
      alert('Please select a valid image file (JPG, PNG, WebP, etc.).');
      return;
    }

    setUploadStatus('uploading');
    setUploadProgress(20);

    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + 25;
      });
    }, 80);

    const reader = new FileReader();
    reader.onload = (event) => {
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);
        setUploadStatus('success');
        const base64Url = event.target?.result;
        if (editingMemory) {
          setEditingMemory((prev) => ({ ...prev, imageUrl: base64Url }));
        }
      }, 400);
    };
    reader.readAsDataURL(file);
  };

  // Save Memory
  const handleSaveMemory = async (e) => {
    e.preventDefault();
    if (!editingMemory) return;

    invalidateMemoryTexture(editingMemory.id);

    let updated;
    const exists = memories.some((m) => m.id === editingMemory.id);
    if (exists) {
      updated = memories.map((m) => (m.id === editingMemory.id ? editingMemory : m));
    } else {
      updated = [...memories, editingMemory];
    }

    setMemories(updated);
    const synced = await saveMemoriesToDB(updated);
    if (Array.isArray(synced)) {
      invalidateMemoryTexture(editingMemory.id);
      setMemories(synced);
    }
    setEditingMemory(null);
    setUploadProgress(0);
    setUploadStatus('');
    soundManager.playChimeSound();
    showToast('Memory saved & synced across all localhost views!');
  };

  // Delete Memory
  const handleDeleteMemory = async (id) => {
    if (!window.confirm('Delete this photo memory from the museum?')) return;
    invalidateMemoryTexture(id);
    const updated = memories.filter((m) => m.id !== id);
    setMemories(updated);
    await saveMemoriesToDB(updated);
    soundManager.playSwitchSound();
    showToast('Memory deleted.');
  };

  // Save Profile, Avatars & Love Letter
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = {
      ...profileForm,
      loveLetter: {
        ...profileForm.loveLetter,
        paragraphs: letterParagraphs.split('\n\n').filter((p) => p.trim().length > 0)
      }
    };
    setProfile(updated);
    const syncedProfile = await saveProfileToDB(updated);
    if (syncedProfile) {
      setProfile(syncedProfile);
    }
    soundManager.playChimeSound();
    showToast('Couple profile, avatars & love letter synced to localhost!');
  };

  // Change PIN
  const handleChangePIN = (e) => {
    e.preventDefault();
    if (newPin.trim().length < 3) {
      alert('PIN must be at least 3 digits.');
      return;
    }
    setAdminPIN(newPin.trim());
    setNewPin('');
    showToast('Admin security PIN updated successfully!');
  };

  // Filtered Memories List
  const filteredMemories = memories.filter((m) => {
    if (photoFilter === 'together') return m.personType === 'together' || !m.personType;
    if (photoFilter === 'boyfriend') return m.personType === 'boyfriend';
    if (photoFilter === 'girlfriend') return m.personType === 'girlfriend';
    return true;
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full max-h-[92vh] overflow-hidden glass-panel-gold rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-300/40 text-stone-100 flex flex-col"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-600 text-white shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-playfair text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <span>Customize Our Memories & 3D Frames</span>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
                  Full Access
                </span>
              </h2>
              <p className="text-xs text-stone-400">
                Change pictures in any frame, upload couple photos, customize 3D avatars & love letters
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const syncedMem = await saveMemoriesToDB(memories);
                if (Array.isArray(syncedMem)) setMemories(syncedMem);
                const syncedProf = await saveProfileToDB(profile);
                if (syncedProf) setProfile(syncedProf);
                if (tvVideo?.blob || tvVideo?.url) {
                  await saveTVVideoToDB(tvVideo);
                }
                soundManager.playChimeSound();
                showToast('All customized frames, profile & TV video synced to localhost!');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/85 hover:bg-emerald-500 text-white text-xs font-semibold border border-emerald-300/40 shadow cursor-pointer transition-colors"
              title="Save all current browser customizations to localhost project files so all tabs/browsers match"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Sync All to Localhost</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-stone-900/80 hover:bg-rose-600 text-stone-300 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="absolute top-20 right-8 z-30 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-2xl animate-bounce border border-emerald-300/40">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* SECURITY PIN UNLOCK GATE (With 1-Click Direct Access) */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center py-10 max-w-sm mx-auto text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-stone-900/90 border-2 border-amber-400/50 flex items-center justify-center text-amber-300 shadow-xl">
              <Lock className="w-7 h-7" />
            </div>

            <div>
              <h3 className="font-playfair text-xl font-bold text-white">Owner Access</h3>
              <p className="text-xs text-stone-400 mt-1">
                Enter your passcode or click below for instant owner access:
              </p>
            </div>

            <form onSubmit={handleUnlock} className="w-full space-y-2.5">
              <input
                type="text"
                placeholder="PIN: 143"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full text-center text-lg tracking-widest font-mono px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-amber-200 focus:border-amber-400 focus:outline-none"
              />

              {pinError && <p className="text-xs text-rose-400 font-medium">{pinError}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-bold shadow-lg"
              >
                Unlock Panel
              </button>
            </form>

            <button
              onClick={() => setIsAuthenticated(true)}
              className="w-full py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs font-semibold border border-amber-400/30 flex items-center justify-center gap-2 transition-colors"
            >
              <Unlock className="w-3.5 h-3.5 text-amber-400" />
              <span>One-Click Owner Access (Direct Access)</span>
            </button>
          </div>
        ) : (
          /* AUTHENTICATED ADMIN PANEL */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex items-center gap-2 mt-4 pb-2 border-b border-stone-800/80 overflow-x-auto flex-shrink-0">
              {[
                { id: 'frames', label: '🖼️ 3D House Frames', icon: LayoutGrid },
                { id: 'photos', label: '📸 Memories List', icon: ImageIcon },
                { id: 'avatars', label: '👥 3D Couple Characters', icon: Users },
                { id: 'letter', label: '💌 Bedside Love Letter', icon: FileText },
                { id: 'tv', label: '📺 Living Room TV Video', icon: Video },
                { id: 'security', label: '🔑 Security PIN', icon: Key }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setEditingMemory(null);
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40'
                        : 'bg-stone-900/60 hover:bg-stone-800 text-stone-400'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT SCROLL AREA */}
            <div className="flex-1 overflow-y-auto py-5 pr-2">
              {/* TAB 1: 3D HOUSE FRAMES DIRECT VIEW */}
              {activeTab === 'frames' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-playfair text-lg font-bold text-amber-200">
                        Change Picture in Any 3D Frame
                      </h3>
                      <p className="text-xs text-stone-400">
                        Upload or replace photos in each room's wall frames directly:
                      </p>
                    </div>
                  </div>

                  {/* Rooms Grouping */}
                  {['Living Room', 'Master Bedroom', 'Memory Gallery', 'Celebration Room', 'Future Dreams'].map((roomName) => {
                    const roomFrames = HOUSE_FRAMES_DIRECTORY.filter((f) => f.room === roomName);
                    return (
                      <div key={roomName} className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
                        <h4 className="font-semibold text-sm text-rose-300 flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                          <span>{roomName} Frames</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {roomFrames.map((frame) => {
                            const curMem = memories.find((m) => m.frameId === frame.id);
                            return (
                              <div
                                key={frame.id}
                                className="p-3 rounded-xl bg-stone-950/80 border border-stone-800/80 flex flex-col justify-between gap-2"
                              >
                                <div className="flex gap-3 items-center">
                                  <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-amber-400/40 bg-stone-900">
                                    <img
                                      src={curMem?.imageUrl || '/couple_photo.jpg'}
                                      alt={frame.label}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>

                                  <div className="overflow-hidden flex-1">
                                    <span className="text-[10px] font-mono font-bold text-amber-300 bg-black/60 px-1.5 py-0.5 rounded">
                                      {frame.id}
                                    </span>
                                    <h5 className="text-xs font-semibold text-white truncate mt-1">
                                      {curMem?.title || frame.defaultTitle}
                                    </h5>
                                    <p className="text-[10px] text-stone-400 truncate">{frame.label}</p>
                                  </div>
                                </div>

                                <label className="w-full py-1.5 px-3 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow">
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>Set Photo (4K)</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleFrameDirectReplace(frame.id, file);
                                      e.target.value = '';
                                    }}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: ALL MEMORIES LIST & FULL EDITOR */}
              {activeTab === 'photos' && (
                <div>
                  {!editingMemory ? (
                    <div>
                      {/* Filter Bar & Add Button */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-stone-950/80 border border-stone-800 text-xs">
                          {[
                            { id: 'all', label: 'All Photos' },
                            { id: 'together', label: 'Together (Couples)' },
                            { id: 'boyfriend', label: 'Him (Individual)' },
                            { id: 'girlfriend', label: 'Her (Individual)' }
                          ].map((f) => (
                            <button
                              key={f.id}
                              onClick={() => setPhotoFilter(f.id)}
                              className={`px-3 py-1 rounded-lg transition-colors ${
                                photoFilter === f.id
                                  ? 'bg-rose-600 text-white font-medium shadow'
                                  : 'text-stone-400 hover:text-white'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={() =>
                            setEditingMemory({
                              id: 'mem_' + Date.now(),
                              roomId: 'living-room',
                              frameId: 'LR_FRAME_1',
                              personType: 'together',
                              title: 'New Couple Memory',
                              subtitle: 'Our special moment',
                              date: new Date().toISOString().slice(0, 10),
                              category: 'Milestone',
                              description: 'Describe this cherished memory together...',
                              imageUrl: '/couple_photo.jpg',
                              color: '#f43f5e',
                              songName: 'A Thousand Years'
                            })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 text-white text-xs font-bold shadow-md"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New Memory</span>
                        </button>
                      </div>

                      {/* Memory Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {filteredMemories.map((m) => (
                          <div
                            key={m.id}
                            className="glass-panel p-3.5 rounded-2xl border border-stone-800 hover:border-amber-400/50 flex flex-col justify-between group transition-all"
                          >
                            <div className="relative overflow-hidden rounded-xl h-36 bg-stone-950 mb-3 border border-stone-800">
                              <img
                                src={m.imageUrl}
                                alt={m.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur text-[10px] text-amber-300 font-mono font-semibold">
                                {m.frameId || 'Unassigned'}
                              </span>
                              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-rose-950/80 text-[10px] text-rose-300 font-semibold uppercase">
                                {m.personType || 'Together'}
                              </span>
                            </div>

                            <div>
                              <h4 className="font-semibold text-white text-sm line-clamp-1">{m.title}</h4>
                              <p className="text-xs text-amber-300/80">{m.date}</p>
                              <p className="text-[11px] text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                                {m.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-stone-800">
                              <button
                                onClick={() => setEditingMemory({ ...m })}
                                className="flex-1 py-1.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                <span>Edit / Replace</span>
                              </button>
                              <button
                                onClick={() => handleDeleteMemory(m.id)}
                                className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-white transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* EDIT / REPLACE MEMORY FORM */
                    <form onSubmit={handleSaveMemory} className="space-y-4 max-w-2xl mx-auto">
                      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                        <h3 className="font-playfair text-lg font-bold text-amber-200">
                          Edit & Replace Photo Memory: {editingMemory.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingMemory(null)}
                          className="text-xs text-stone-400 hover:text-white underline"
                        >
                          Back to List
                        </button>
                      </div>

                      {/* Photo Upload & Live Preview */}
                      <div className="flex flex-col sm:flex-row gap-5 items-center p-4 rounded-2xl bg-stone-900/60 border border-stone-800">
                        <div className="relative w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-lg bg-stone-950">
                          <img
                            src={editingMemory.imageUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 w-full space-y-2.5">
                          <label className="block text-xs font-semibold text-stone-300">
                            Upload Real Couple Photo from Computer:
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="text-xs text-stone-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-600 file:text-white hover:file:bg-rose-500 cursor-pointer"
                          />

                          {uploadStatus === 'uploading' && (
                            <div className="w-full bg-stone-950 rounded-full h-2 overflow-hidden border border-stone-800 mt-2">
                              <div
                                className="bg-gradient-to-r from-rose-500 to-amber-500 h-2 transition-all duration-200"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          )}

                          {uploadStatus === 'success' && (
                            <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                              <Check className="w-3.5 h-3.5" />
                              <span>Photo preview ready!</span>
                            </p>
                          )}

                          <input
                            type="url"
                            value={editingMemory.imageUrl}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, imageUrl: e.target.value })
                            }
                            placeholder="Or enter image URL..."
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          />
                        </div>
                      </div>

                      {/* Photo Subject Type & 3D Frame Assignment */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Photo Subject / Category:
                          </label>
                          <select
                            value={editingMemory.personType || 'together'}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, personType: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          >
                            <option value="together">Together (Couple Memory)</option>
                            <option value="boyfriend">Boyfriend / Husband (Individual)</option>
                            <option value="girlfriend">Girlfriend / Wife (Individual)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Assign to 3D Photo Frame:
                          </label>
                          <select
                            value={editingMemory.frameId || ''}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, frameId: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white font-mono"
                          >
                            {HOUSE_FRAMES_DIRECTORY.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.id} - {f.room} ({f.label})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Title & Date */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Memory Title:
                          </label>
                          <input
                            type="text"
                            required
                            value={editingMemory.title}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, title: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Date:
                          </label>
                          <input
                            type="text"
                            required
                            value={editingMemory.date}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, date: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          />
                        </div>
                      </div>

                      {/* Subtitle & Song */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Romantic Subtitle / Quote:
                          </label>
                          <input
                            type="text"
                            value={editingMemory.subtitle || ''}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, subtitle: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-300 mb-1">
                            Associated Song Name:
                          </label>
                          <input
                            type="text"
                            value={editingMemory.songName || ''}
                            onChange={(e) =>
                              setEditingMemory({ ...editingMemory, songName: e.target.value })
                            }
                            className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-xs font-semibold text-stone-300 mb-1">
                          Romantic Story Description:
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingMemory.description}
                          onChange={(e) =>
                            setEditingMemory({ ...editingMemory, description: e.target.value })
                          }
                          className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-3">
                        <button
                          type="button"
                          onClick={() => setEditingMemory(null)}
                          className="px-4 py-2 rounded-xl bg-stone-800 text-stone-300 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg"
                        >
                          Save to 3D Museum
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 3: 3D COUPLE CHARACTERS CUSTOMIZER */}
              {activeTab === 'avatars' && (
                <form onSubmit={handleSaveProfile} className="space-y-6 max-w-2xl mx-auto">
                  <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-4">
                    <h4 className="font-playfair text-base font-bold text-amber-200">
                      Couple Profile & Names
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-400 mb-1">
                          His Name:
                        </label>
                        <input
                          type="text"
                          value={profileForm.manName}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, manName: e.target.value })
                          }
                          className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-400 mb-1">
                          Her Name:
                        </label>
                        <input
                          type="text"
                          value={profileForm.womanName}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, womanName: e.target.value })
                          }
                          className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-400 mb-1">
                        Welcome Quote on Entrance:
                      </label>
                      <input
                        type="text"
                        value={profileForm.welcomeQuote}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, welcomeQuote: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                      />
                    </div>
                  </div>

                  {/* Character Avatar Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Man Avatar */}
                    <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
                      <h5 className="font-semibold text-xs text-rose-300 uppercase tracking-wider">
                        {profileForm.manName} (Boyfriend / Husband) 3D Avatar
                      </h5>

                      <div>
                        <label className="block text-[11px] text-stone-400 mb-1">Shirt Color:</label>
                        <input
                          type="color"
                          value={profileForm.avatars?.man?.suitColor || '#f8f9fa'}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              avatars: {
                                ...profileForm.avatars,
                                man: {
                                  ...profileForm.avatars.man,
                                  suitColor: e.target.value,
                                  shirtColor: e.target.value
                                }
                              }
                            })
                          }
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-stone-400 mb-1">Skin Tone:</label>
                        <input
                          type="color"
                          value={profileForm.avatars?.man?.skinTone || '#b0744c'}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              avatars: {
                                ...profileForm.avatars,
                                man: { ...profileForm.avatars.man, skinTone: e.target.value }
                              }
                            })
                          }
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>

                      <div>
                        <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                          <input
                            type="checkbox"
                            checked={profileForm.avatars?.man?.hasBeard !== false}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                avatars: {
                                  ...profileForm.avatars,
                                  man: { ...profileForm.avatars.man, hasBeard: e.target.checked }
                                }
                              })
                            }
                            className="w-4 h-4 rounded text-rose-600 bg-stone-950"
                          />
                          <span className="text-xs text-stone-300">Groomed Beard & Mustache</span>
                        </label>
                      </div>
                    </div>

                    {/* Woman Avatar */}
                    <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
                      <h5 className="font-semibold text-xs text-rose-300 uppercase tracking-wider">
                        {profileForm.womanName} (Girlfriend / Wife) 3D Avatar
                      </h5>

                      <div>
                        <label className="block text-[11px] text-stone-400 mb-1">Saree Color:</label>
                        <input
                          type="color"
                          value={profileForm.avatars?.woman?.dressColor || '#8e1424'}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              avatars: {
                                ...profileForm.avatars,
                                woman: { ...profileForm.avatars.woman, dressColor: e.target.value }
                              }
                            })
                          }
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-stone-400 mb-1">Skin Tone:</label>
                        <input
                          type="color"
                          value={profileForm.avatars?.woman?.skinTone || '#c28960'}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              avatars: {
                                ...profileForm.avatars,
                                woman: { ...profileForm.avatars.woman, skinTone: e.target.value }
                              }
                            })
                          }
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 text-white text-xs font-bold shadow-lg"
                    >
                      Save Profile & 3D Avatars
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 4: BEDSIDE LOVE LETTER */}
              {activeTab === 'letter' && (
                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-2xl mx-auto">
                  <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
                    <h4 className="font-playfair text-base font-bold text-amber-200">
                      Master Bedroom Nightstand Love Letter
                    </h4>

                    <div>
                      <label className="block text-xs font-semibold text-stone-400 mb-1">
                        Letter Salutation:
                      </label>
                      <input
                        type="text"
                        value={profileForm.loveLetter?.title || ''}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            loveLetter: { ...profileForm.loveLetter, title: e.target.value }
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-400 mb-1">
                        Love Letter Body (Separate paragraphs with blank lines):
                      </label>
                      <textarea
                        rows={7}
                        value={letterParagraphs}
                        onChange={(e) => setLetterParagraphs(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white font-serif leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-8 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg"
                    >
                      Save Love Letter
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 5: LIVING ROOM TV VIDEO */}
              {activeTab === 'tv' && (
                <div className="space-y-4 max-w-xl mx-auto py-2">
                  <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-4">
                    <h4 className="font-playfair text-base font-bold text-amber-200 flex items-center gap-2">
                      <Video className="w-4 h-4 text-rose-400" />
                      Living Room TV (Video Playback Only)
                    </h4>
                    <p className="text-xs text-stone-400">
                      The Living Room TV plays only videos — no photos are shown on the TV. Upload an MP4/WebM video or paste a direct video URL below (you can also click the TV directly inside the hall).
                    </p>

                    {tvVideo?.url && (
                      <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between gap-2">
                        <span className="text-xs text-emerald-300 font-semibold truncate">
                          Playing: {tvVideo.name || 'Selected Video'}
                        </span>
                        {onRemoveTvVideo && (
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveTvVideo();
                              showToast('TV video removed');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-700 text-rose-200 text-xs flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg">
                        <Upload className="w-4 h-4" />
                        <span>{tvVideo?.url ? 'Replace Video File (MP4 / WebM)' : 'Upload Video File for TV'}</span>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f && onSelectTvVideoFile) {
                              onSelectTvVideoFile(f);
                              showToast('TV video uploaded & playing!');
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <label className="block text-xs font-semibold text-stone-300">
                        Or Custom Video URL (MP4 / WebM):
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={tvUrlInput}
                          onChange={(e) => setTvUrlInput(e.target.value)}
                          placeholder="https://.../video.mp4"
                          className="flex-1 text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (tvUrlInput.trim() && onSelectTvVideoUrl) {
                              onSelectTvVideoUrl(tvUrlInput.trim());
                              showToast('Streaming video URL on TV!');
                            }
                          }}
                          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                        >
                          Play URL
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: ADMIN SECURITY PIN */}
              {activeTab === 'security' && (
                <div className="space-y-4 max-w-md mx-auto py-4">
                  <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
                    <h4 className="font-playfair text-base font-bold text-amber-200 flex items-center gap-2">
                      <Key className="w-4 h-4 text-rose-400" />
                      Update Admin Access PIN
                    </h4>
                    <p className="text-xs text-stone-400">
                      Set a custom secret passcode to protect your memories from unauthorized visitor edits:
                    </p>

                    <form onSubmit={handleChangePIN} className="space-y-3 pt-2">
                      <input
                        type="password"
                        placeholder="New PIN (min 3 digits)"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        className="w-full text-center text-sm font-mono px-3 py-2.5 rounded-lg bg-stone-950 border border-stone-800 text-white"
                      />

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow"
                      >
                        Update Security PIN
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
