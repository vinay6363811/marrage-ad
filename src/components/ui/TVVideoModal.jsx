import React, { useState } from 'react';
import { X, Video, Upload, Play, Pause, Volume2, VolumeX, Power, Trash2, Link2 } from 'lucide-react';
import { soundManager } from '../../utils/audio';

/**
 * Interactive Modal for uploading or controlling the Living Room TV Video (Video-Only)
 */
export default function TVVideoModal({
  tvVideo,
  isTvOn,
  onTogglePower,
  onSelectVideoFile,
  onSelectVideoUrl,
  onTogglePlay,
  onToggleMute,
  onRemoveVideo,
  onClose
}) {
  const [urlInput, setUrlInput] = useState(tvVideo && !tvVideo.isBlob ? tvVideo.url || '' : '');
  const [statusMsg, setStatusMsg] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onSelectVideoFile(file);
    soundManager.playChimeSound();
    setStatusMsg('Playing uploaded video on TV');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    await onSelectVideoUrl(cleaned);
    soundManager.playChimeSound();
    setStatusMsg('Streaming video URL on TV');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const hasVideo = Boolean(tvVideo?.url);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-lg w-full glass-panel-gold rounded-3xl p-6 shadow-2xl border border-amber-300/40 text-stone-100 space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-rose-400" />
            <h3 className="font-playfair text-xl font-bold text-white">
              Living Room Smart TV (Video Only)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-stone-900 hover:bg-rose-600 text-stone-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {statusMsg && (
          <div className="px-3 py-2 rounded-xl bg-emerald-900/70 border border-emerald-500/40 text-emerald-200 text-xs font-semibold text-center">
            {statusMsg}
          </div>
        )}

        {/* Current Video Status / Ask User for Video */}
        {!hasVideo ? (
          <div className="p-4 rounded-2xl bg-stone-900/70 border border-amber-400/30 text-center space-y-1">
            <p className="text-sm font-semibold text-amber-200">
              No video is selected yet
            </p>
            <p className="text-xs text-stone-400">
              Choose a video file from your device or paste a direct video URL below to play on the Living Room TV.
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-400">Now Selected:</span>
              <span className="text-xs font-semibold text-amber-200 truncate max-w-[260px]">
                {tvVideo.name || 'Custom Video'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onTogglePlay}
                className="flex-1 py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {tvVideo.paused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-300" />}
                <span>{tvVideo.paused ? 'Play' : 'Pause'}</span>
              </button>

              <button
                onClick={onToggleMute}
                className="flex-1 py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {tvVideo.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                <span>{tvVideo.muted ? 'Unmute Audio' : 'Sound On'}</span>
              </button>

              <button
                onClick={onTogglePower}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                  isTvOn
                    ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                    : 'bg-stone-900 border-stone-700 text-stone-400'
                }`}
              >
                <Power className="w-4 h-4" />
                <span>{isTvOn ? 'On' : 'Off'}</span>
              </button>

              <button
                onClick={onRemoveVideo}
                title="Remove Video"
                className="p-2 rounded-xl bg-rose-950/70 hover:bg-rose-700 text-rose-300 hover:text-white border border-rose-500/30"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Primary Action: Upload Video File from Device */}
        <label className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-xl cursor-pointer transition-transform active:scale-95">
          <Upload className="w-5 h-5" />
          <span>{hasVideo ? 'Change Video File (MP4 / WebM)' : 'Upload Video to Play on TV'}</span>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {/* Secondary Option: Direct Video URL */}
        <form onSubmit={handleUrlSubmit} className="space-y-2 pt-2 border-t border-stone-800">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-300">
            <Link2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Or Enter Direct Video URL (MP4 / WebM):</span>
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://.../our-video.mp4"
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-stone-950 border border-stone-800 text-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
            >
              Play URL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
