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
  Check
} from 'lucide-react';
import {
  saveStoredMemories,
  saveStoredProfile,
  resetAllToDefaults,
  exportBackupData,
  importBackupData
} from '../../utils/storage';

export default function AdminModal({
  profile,
  setProfile,
  memories,
  setMemories,
  onClose
}) {
  const [activeTab, setActiveTab] = useState('memories'); // 'memories' | 'profile' | 'backup'
  const [editingMemory, setEditingMemory] = useState(null);
  const [saveNotification, setSaveNotification] = useState(false);

  // Form states for profile
  const [profileForm, setProfileForm] = useState({ ...profile });
  const [letterParagraphs, setLetterParagraphs] = useState(
    profile.loveLetter?.paragraphs?.join('\n\n') || ''
  );

  // Trigger quick save toast
  const notifySaved = () => {
    setSaveNotification(true);
    setTimeout(() => setSaveNotification(false), 2500);
  };

  // Handle Profile Save
  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = {
      ...profileForm,
      loveLetter: {
        ...profileForm.loveLetter,
        paragraphs: letterParagraphs.split('\n\n').filter((p) => p.trim().length > 0)
      }
    };
    setProfile(updated);
    saveStoredProfile(updated);
    notifySaved();
  };

  // Handle Photo File Upload (converts image file to base64 data URL)
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result;
      if (editingMemory) {
        setEditingMemory((prev) => ({ ...prev, imageUrl: base64Url }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Memory Save
  const handleSaveMemory = (e) => {
    e.preventDefault();
    if (!editingMemory) return;

    let updated;
    const exists = memories.some((m) => m.id === editingMemory.id);
    if (exists) {
      updated = memories.map((m) => (m.id === editingMemory.id ? editingMemory : m));
    } else {
      updated = [...memories, editingMemory];
    }

    setMemories(updated);
    saveStoredMemories(updated);
    setEditingMemory(null);
    notifySaved();
  };

  // Handle Delete Memory
  const handleDeleteMemory = (id) => {
    if (!window.confirm('Are you sure you want to remove this memory?')) return;
    const updated = memories.filter((m) => m.id !== id);
    setMemories(updated);
    saveStoredMemories(updated);
    notifySaved();
  };

  // Handle Reset Defaults
  const handleReset = () => {
    if (!window.confirm('Reset all memories and settings to default romantic templates?')) return;
    const result = resetAllToDefaults();
    setMemories(result.memories);
    setProfile(result.profile);
    notifySaved();
  };

  // Handle File Import
  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      const res = importBackupData(content);
      if (res.success) {
        window.location.reload();
      } else {
        alert('Failed to import backup: ' + res.error);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full max-h-[90vh] overflow-hidden glass-panel-gold rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-300/40 text-stone-100 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-600/30 border border-rose-500/40 text-rose-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-playfair text-2xl font-bold text-white">
                Customize Our Romantic Museum
              </h2>
              <p className="text-xs text-stone-400">
                Upload real photos, edit couple memories, and personalize the love letter
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-stone-900/80 hover:bg-rose-600 text-stone-300 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Saved Toast Notification */}
        {saveNotification && (
          <div className="absolute top-20 right-8 z-20 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-xl animate-bounce">
            <Check className="w-4 h-4" />
            <span>Changes Saved to 3D Museum!</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-4 pb-2 border-b border-stone-800/60 overflow-x-auto">
          {[
            { id: 'memories', label: 'Photo Frames & Memories', icon: ImageIcon },
            { id: 'profile', label: 'Couple Profile & Love Letter', icon: Heart },
            { id: 'backup', label: 'Backup & Restore', icon: Download }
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
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40'
                    : 'bg-stone-900/60 hover:bg-stone-800 text-stone-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto py-6 pr-2">
          {/* TAB 1: MEMORIES LIST & EDITOR */}
          {activeTab === 'memories' && (
            <div>
              {!editingMemory ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs text-amber-200/80">
                      Assigned to 3D frames throughout Living Room, Bedroom, Gallery & Special Rooms:
                    </p>
                    <button
                      onClick={() =>
                        setEditingMemory({
                          id: 'mem_' + Date.now(),
                          roomId: 'living-room',
                          frameId: 'LR_FRAME_1',
                          title: 'New Romantic Memory',
                          subtitle: 'A sweet unforgettable day',
                          date: new Date().toISOString().slice(0, 10),
                          category: 'Special',
                          description: 'Write about this beautiful moment together...',
                          imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1000&q=80',
                          color: '#f43f5e',
                          songName: 'Our Love Melody'
                        })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Memory</span>
                    </button>
                  </div>

                  {/* Memories Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {memories.map((m) => (
                      <div
                        key={m.id}
                        className="glass-panel p-3 rounded-2xl border border-stone-800 hover:border-rose-500/50 flex flex-col justify-between group transition-all"
                      >
                        <div className="relative overflow-hidden rounded-xl h-36 bg-stone-900 mb-3">
                          <img
                            src={m.imageUrl}
                            alt={m.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur text-[10px] text-amber-300 font-semibold uppercase">
                            Frame: {m.frameId || 'Unassigned'}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-semibold text-white text-sm line-clamp-1">{m.title}</h4>
                          <p className="text-xs text-rose-300/80 line-clamp-1">{m.date}</p>
                          <p className="text-[11px] text-stone-400 mt-1 line-clamp-2">{m.description}</p>
                        </div>

                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-stone-800">
                          <button
                            onClick={() => setEditingMemory({ ...m })}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium flex items-center justify-center gap-1.5"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteMemory(m.id)}
                            className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Edit Memory Form */
                <form onSubmit={handleSaveMemory} className="space-y-4 max-w-2xl mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <h3 className="font-playfair text-xl font-bold text-amber-200">
                      Edit Memory: {editingMemory.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingMemory(null)}
                      className="text-xs text-stone-400 hover:text-white underline"
                    >
                      Cancel & Return
                    </button>
                  </div>

                  {/* Photo Preview & Upload */}
                  <div className="flex flex-col sm:flex-row gap-4 items-center p-4 rounded-2xl bg-stone-900/60 border border-stone-800">
                    <img
                      src={editingMemory.imageUrl}
                      alt="Preview"
                      className="w-28 h-28 object-cover rounded-xl border-2 border-rose-500/40"
                    />
                    <div className="flex-1 w-full space-y-2">
                      <label className="block text-xs font-semibold text-stone-300">
                        Upload Couple Photo (from your computer):
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="text-xs text-stone-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-rose-600 file:text-white hover:file:bg-rose-500 cursor-pointer"
                      />
                      <p className="text-[11px] text-stone-500">
                        Or enter an external image URL below:
                      </p>
                      <input
                        type="url"
                        value={editingMemory.imageUrl}
                        onChange={(e) =>
                          setEditingMemory({ ...editingMemory, imageUrl: e.target.value })
                        }
                        placeholder="https://..."
                        className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-300 mb-1">
                        Title:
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-300 mb-1">
                        Assign to 3D Photo Frame:
                      </label>
                      <select
                        value={editingMemory.frameId || ''}
                        onChange={(e) =>
                          setEditingMemory({ ...editingMemory, frameId: e.target.value })
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                      >
                        <option value="LR_FRAME_1">Living Room 1 (Entrance Left)</option>
                        <option value="LR_FRAME_2">Living Room 2 (Entrance Right)</option>
                        <option value="LR_FRAME_3">Living Room 3 (TV Wall)</option>
                        <option value="LR_FRAME_4">Living Room 4 (East Wall)</option>
                        <option value="BR_FRAME_1">Bedroom 1 (North Wall)</option>
                        <option value="BR_FRAME_2">Bedroom 2 (South Wall)</option>
                        <option value="BR_FRAME_3">Bedroom 3 (West Bed Wall)</option>
                        <option value="MG_FRAME_1">Memory Gallery 1</option>
                        <option value="MG_FRAME_2">Memory Gallery 2</option>
                        <option value="MG_FRAME_3">Memory Gallery 3</option>
                        <option value="MG_FRAME_4">Memory Gallery 4</option>
                        <option value="MG_FRAME_5">Memory Gallery 5</option>
                        <option value="MG_FRAME_6">Memory Gallery 6</option>
                        <option value="CEL_FRAME_1">Celebration Room 1</option>
                        <option value="CEL_FRAME_2">Celebration Room 2</option>
                        <option value="CEL_FRAME_3">Celebration Room 3</option>
                        <option value="FD_FRAME_1">Future Dreams 1</option>
                        <option value="FD_FRAME_2">Future Dreams 2</option>
                        <option value="FD_FRAME_3">Future Dreams 3</option>
                      </select>
                    </div>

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
                  </div>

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
                      className="px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg"
                    >
                      Save Memory
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: COUPLE PROFILE & LOVE LETTER */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5 max-w-2xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    His Name (Boyfriend / Husband):
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.manName}
                    onChange={(e) => setProfileForm({ ...profileForm, manName: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Her Name (Girlfriend / Wife):
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.womanName}
                    onChange={(e) => setProfileForm({ ...profileForm, womanName: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Entrance Welcome Quote:
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.welcomeQuote}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, welcomeQuote: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white"
                />
              </div>

              <div className="pt-4 border-t border-stone-800">
                <h4 className="font-playfair text-lg font-bold text-amber-200 mb-1">
                  Bedside Love Letter
                </h4>
                <p className="text-xs text-stone-400 mb-3">
                  This letter appears on the nightstand inside the Master Bedroom:
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Letter Salutation / Title:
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
                    <label className="block text-xs font-semibold text-stone-300 mb-1">
                      Letter Paragraphs (Separate paragraphs with blank lines):
                    </label>
                    <textarea
                      rows={6}
                      value={letterParagraphs}
                      onChange={(e) => setLetterParagraphs(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg bg-stone-950 border border-stone-800 text-white leading-relaxed font-serif"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg"
                >
                  Save Profile & Letter
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: BACKUP & RESTORE */}
          {activeTab === 'backup' && (
            <div className="space-y-6 max-w-xl mx-auto py-4">
              <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-white">Export Memories Backup</h4>
                  <p className="text-xs text-stone-400">
                    Download a JSON file containing all customized memories, photos & letters
                  </p>
                </div>
                <button
                  onClick={exportBackupData}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-2 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Download JSON</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-white">Import Memories Backup</h4>
                  <p className="text-xs text-stone-400">
                    Restore or share a previously exported memories JSON file
                  </p>
                </div>
                <label className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold flex items-center gap-2 shadow cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-900/50 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-rose-300">Reset to Defaults</h4>
                  <p className="text-xs text-stone-400">
                    Clear local storage and reload the original romantic love story template
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold flex items-center gap-2 shadow"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset All</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
