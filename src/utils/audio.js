// Web Audio API Synthesizer for Romantic Ambient Music & Interactive Sound Effects

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlayingMusic = false;
    this.musicGain = null;
    this.sfxGain = null;
    this.timer = null;
    this.currentChordIndex = 0;
    this.isMuted = false;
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

    // Music track gain
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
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

  // Romantic piano chord progression: Cmaj7 -> Am9 -> Fmaj7 -> Gsus4 -> G7
  startMusic() {
    this.ensureContext();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    // Romantic piano chords frequencies (Hz)
    // Cmaj7 (C3, E3, G3, B3, E4)
    // Am9 (A2, E3, G3, B3, C4)
    // Fmaj7 (F2, C3, E3, A3, C4)
    // Gsus4 / G7 (G2, D3, F3, B3, D4)
    const chords = [
      [130.81, 164.81, 196.00, 246.94, 329.63, 493.88], // Cmaj7
      [110.00, 164.81, 196.00, 246.94, 261.63, 392.00], // Am9
      [87.31, 130.81, 164.81, 220.00, 261.63, 349.23],  // Fmaj7
      [98.00, 146.83, 174.61, 246.94, 293.66, 392.00]   // G7
    ];

    const playArpeggio = () => {
      if (!this.isPlayingMusic || !this.ctx) return;
      const chord = chords[this.currentChordIndex];
      const now = this.ctx.currentTime;

      // Play soft warm bass note
      this.playNote(chord[0], now, 3.2, 0.4, 'sine');

      // Arpeggiate harmonic notes like a gentle acoustic piano
      chord.slice(1).forEach((freq, idx) => {
        const noteTime = now + (idx * 0.45) + (Math.random() * 0.05);
        this.playNote(freq, noteTime, 2.5, 0.18, 'triangle');
      });

      this.currentChordIndex = (this.currentChordIndex + 1) % chords.length;
      this.timer = setTimeout(playArpeggio, 3600);
    };

    playArpeggio();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggleMusic() {
    if (this.isPlayingMusic) {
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
