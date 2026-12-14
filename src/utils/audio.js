// Web Audio & Background Track Engine for Ambient Music & Interactive Sound Effects

const BG_MUSIC_URL = '/custom/bg-music.m4a';
const BG_MUSIC_LOW_VOLUME = 0.14;

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlayingMusic = false;
    this.wantMusicPlaying = true;
    this.isUserMuted = false;
    this.isCinematicSuppressed = false;
    this.useSynthFallback = false;
    this.musicVolume = BG_MUSIC_LOW_VOLUME;
    this.bgAudio = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.timer = null;
    this.currentChordIndex = 0;
    this.isMuted = false;
    this.listeners = new Set();
    this._unlockHandler = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    // Master volume control
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Music track gain (used only if local audio fails & synth fallback triggers)
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    this.musicGain.connect(this.masterGain);

    // SFX gain
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  _notify() {
    const snapshot = this.getStatus();
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch {
        // Ignore listener errors
      }
    }
  }

  getStatus() {
    return {
      isPlayingMusic: Boolean(this.isPlayingMusic),
      isUserMuted: Boolean(this.isUserMuted),
      isCinematicSuppressed: Boolean(this.isCinematicSuppressed),
      volume: this.musicVolume,
      src: BG_MUSIC_URL
    };
  }

  ensureBgAudio() {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (this.bgAudio) return this.bgAudio;

    const audio = new Audio(BG_MUSIC_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.musicVolume;
    audio.muted = false;
    audio.setAttribute?.('playsinline', 'true');
    audio.setAttribute?.('webkit-playsinline', 'true');

    audio.addEventListener('play', () => {
      if (this.isCinematicSuppressed || this.isUserMuted) {
        audio.pause();
        return;
      }
      this.isPlayingMusic = true;
      this._detachUnlockListeners();
      this._notify();
    });

    audio.addEventListener('pause', () => {
      this.isPlayingMusic = false;
      this._notify();
    });

    audio.addEventListener('error', () => {
      this.useSynthFallback = true;
      this._syncPlayback();
    });

    this.bgAudio = audio;
    return audio;
  }

  _attachUnlockListeners() {
    if (typeof window === 'undefined' || this._unlockHandler) return;
    const handleUnlock = (e) => {
      if (e?.target?.closest?.('[data-cinema-trigger="true"]')) return;
      if (this.isUserMuted || this.isCinematicSuppressed || !this.wantMusicPlaying) {
        this._detachUnlockListeners();
        return;
      }
      this._syncPlayback(true);
    };
    this._unlockHandler = handleUnlock;
    window.addEventListener('pointerdown', handleUnlock, { capture: true, passive: true });
    window.addEventListener('touchstart', handleUnlock, { capture: true, passive: true });
    window.addEventListener('click', handleUnlock, { capture: true, passive: true });
    window.addEventListener('keydown', handleUnlock, { capture: true, passive: true });
  }

  _detachUnlockListeners() {
    if (typeof window === 'undefined' || !this._unlockHandler) return;
    const h = this._unlockHandler;
    this._unlockHandler = null;
    window.removeEventListener('pointerdown', h, { capture: true });
    window.removeEventListener('touchstart', h, { capture: true });
    window.removeEventListener('click', h, { capture: true });
    window.removeEventListener('keydown', h, { capture: true });
  }

  _stopSynthLoop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  _startSynthLoop() {
    this.ensureContext();
    if (!this.ctx || this.timer) return;

    const chords = [
      [130.81, 164.81, 196.0, 246.94, 329.63, 493.88],
      [110.0, 164.81, 196.0, 246.94, 261.63, 392.0],
      [87.31, 130.81, 164.81, 220.0, 261.63, 349.23],
      [98.0, 146.83, 174.61, 246.94, 293.66, 392.0]
    ];

    const playArpeggio = () => {
      if (!this.wantMusicPlaying || this.isUserMuted || this.isCinematicSuppressed || !this.ctx) {
        this.timer = null;
        return;
      }
      const chord = chords[this.currentChordIndex];
      const now = this.ctx.currentTime;
      this.playNote(chord[0], now, 3.2, 0.35, 'sine');
      chord.slice(1).forEach((freq, idx) => {
        const noteTime = now + idx * 0.45 + Math.random() * 0.05;
        this.playNote(freq, noteTime, 2.5, 0.15, 'triangle');
      });
      this.currentChordIndex = (this.currentChordIndex + 1) % chords.length;
      this.timer = setTimeout(playArpeggio, 3600);
    };

    this.isPlayingMusic = true;
    this._notify();
    playArpeggio();
  }

  _syncPlayback(allowUnlockHook = false) {
    const shouldPlay =
      this.wantMusicPlaying && !this.isUserMuted && !this.isCinematicSuppressed;

    if (!shouldPlay) {
      this._detachUnlockListeners();
      this._stopSynthLoop();
      if (this.bgAudio && !this.bgAudio.paused) {
        this.bgAudio.pause();
      }
      this.isPlayingMusic = false;
      this._notify();
      return;
    }

    if (this.useSynthFallback) {
      this._startSynthLoop();
      return;
    }

    const audio = this.ensureBgAudio();
    if (!audio) return;
    audio.volume = this.musicVolume;
    audio.muted = false;

    if (!audio.paused) {
      this.isPlayingMusic = true;
      this._detachUnlockListeners();
      this._notify();
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (this.isUserMuted || this.isCinematicSuppressed || !this.wantMusicPlaying) {
            audio.pause();
            return;
          }
          this.isPlayingMusic = true;
          this._detachUnlockListeners();
          this._notify();
        })
        .catch(() => {
          this.isPlayingMusic = false;
          this._notify();
          if (allowUnlockHook) {
            this._attachUnlockListeners();
          }
        });
    }
  }

  initAutoStart() {
    this.wantMusicPlaying = !this.isUserMuted;
    this._attachUnlockListeners();
    this._syncPlayback(true);
  }

  startMusic() {
    this.isUserMuted = false;
    this.wantMusicPlaying = true;
    this._syncPlayback(true);
  }

  setCinematicSuppressed(suppressed) {
    const next = Boolean(suppressed);
    if (this.isCinematicSuppressed === next && (next ? !this.isPlayingMusic : true)) {
      return;
    }
    this.isCinematicSuppressed = next;
    this._syncPlayback(!next);
  }

  stopMusic() {
    this.isUserMuted = true;
    this.wantMusicPlaying = false;
    this._syncPlayback(false);
  }

  toggleMusic() {
    if (this.isPlayingMusic || (!this.isUserMuted && !this.isCinematicSuppressed)) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isPlayingMusic;
  }

  playNote(frequency, startTime, duration, velocity = 0.2, type = 'sine') {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);

    // Warm piano-like envelope: soft attack, gentle decay
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(velocity, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }

  // --- SOUND EFFECTS ---

  playDoorSound() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Door creak / swing tone
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.35);

    // Filter to make it sound like wood
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, now);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.45);

    // Click latch at the end
    setTimeout(() => {
      if (!this.ctx) return;
      const latchTime = this.ctx.currentTime;
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.frequency.setValueAtTime(800, latchTime);
      click.frequency.exponentialRampToValueAtTime(200, latchTime + 0.05);
      clickGain.gain.setValueAtTime(0.15, latchTime);
      clickGain.gain.exponentialRampToValueAtTime(0.001, latchTime + 0.05);
      click.connect(clickGain);
      clickGain.connect(this.sfxGain);
      click.start(latchTime);
      click.stop(latchTime + 0.06);
    }, 380);
  }

  playChimeSound() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Romantic harp / shimmer chime (E5, G#5, B5, E6)
    const notes = [659.25, 830.61, 987.77, 1318.51];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  playPaperRustle() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Noise buffer for gentle paper rustle
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(1.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
  }

  playSwitchSound() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playFireworkLaunch() {
    if (this.isMuted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1250, now + 0.42);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  playFireworkBurst() {
    if (this.isMuted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Warm low-end aerial boom
    const osc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.35);
    boomGain.gain.setValueAtTime(0.28, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(boomGain);
    boomGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.4);

    // Sparkling crackle shimmer noise
    const dur = 0.55;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.72 ? 1 : 0.3);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.setValueAtTime(0.9, now);

    const crackleGain = this.ctx.createGain();
    crackleGain.gain.setValueAtTime(0.2, now);
    crackleGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(crackleGain);
    crackleGain.connect(this.sfxGain);
    noise.start(now);
  }
}

export const soundManager = new RomanticAudioEngine();
