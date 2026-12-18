/**
 * Soft Felt-Piano / Music-Box Web Audio Synthesizer
 * Plays a gentle, romantic, looping ambient melody with zero external audio files.
 * Starts seamlessly on the user's "Tap to open" gesture (mobile-safe).
 */
class SoftBotanicalAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.timerId = null;
    this.step = 0;

    // Gentle romantic progression in F Major (frequencies in Hz)
    // Fmaj7 -> Dm9 -> Bbmaj7 -> C9sus4
    this.chords = [
      { bass: 174.61, notes: [261.63, 329.63, 349.23, 440.0, 523.25] }, // Fmaj7
      { bass: 146.83, notes: [261.63, 329.63, 349.23, 440.0, 587.33] }, // Dm9
      { bass: 116.54, notes: [220.0, 293.66, 349.23, 440.0, 523.25] },  // Bbmaj7
      { bass: 130.81, notes: [233.08, 293.66, 349.23, 392.0, 523.25] }, // C9sus4
    ];

    // Delicate arpeggio & melody pattern per bar (8 eighth-note steps)
    this.melodyPattern = [
      [0, 2, 4, 3, 2, 4, 1, 3],
      [0, 3, 4, 2, 1, 4, 3, 2],
      [0, 2, 3, 4, 2, 1, 3, 2],
      [0, 1, 3, 4, 3, 2, 1, 0],
    ];
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // Master gain with smooth fade-in
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    // Warm lowpass filter to give a felt-piano softness
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.setValueAtTime(1750, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(0.6, this.ctx.currentTime);

    // Subtle stereo-ish echo/reverb tail
    this.delay = this.ctx.createDelay(1.0);
    this.delay.delayTime.setValueAtTime(0.36, this.ctx.currentTime);
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.setValueAtTime(0.28, this.ctx.currentTime);
    this.delayWet = this.ctx.createGain();
    this.delayWet.gain.setValueAtTime(0.24, this.ctx.currentTime);

    this.filter.connect(this.masterGain);
    this.filter.connect(this.delay);
    this.delay.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delay);
    this.delay.connect(this.delayWet);
    this.delayWet.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
  }

  _playTone(freq, startTime, duration, volume = 0.08, type = "triangle") {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle warm harmonic shimmer
    oscOver.type = "sine";
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.14, startTime);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + duration * 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    oscOver.connect(overGain);
    overGain.connect(noteGain);
    noteGain.connect(this.filter);

    osc.start(startTime);
    oscOver.start(startTime);
    osc.stop(startTime + duration + 0.05);
    oscOver.stop(startTime + duration + 0.05);
  }

  _scheduleStep() {
    if (!this.isPlaying || !this.ctx) return;

    const now = this.ctx.currentTime + 0.03;
    const barIdx = Math.floor(this.step / 8) % this.chords.length;
    const beatInBar = this.step % 8;
    const chord = this.chords[barIdx];
    const pattern = this.melodyPattern[barIdx];

    // Soft sustained bass note on beat 0
    if (beatInBar === 0) {
      this._playTone(chord.bass, now, 3.6, 0.075, "sine");
      // Soft warm chord pad
      this._playTone(chord.notes[0], now + 0.03, 2.9, 0.032, "sine");
      this._playTone(chord.notes[1], now + 0.07, 2.7, 0.028, "sine");
    }

    // Gentle felt-piano arpeggio note
    const noteIndex = pattern[beatInBar];
    const freq = chord.notes[noteIndex];
    const isAccent = beatInBar === 0 || beatInBar === 4;
    const vol = isAccent ? 0.068 : 0.046;
    const dur = isAccent ? 2.1 : 1.55;

    this._playTone(freq, now, dur, vol, "triangle");

    // Occasional high bell sparkle
    if (beatInBar === 5 && (barIdx === 0 || barIdx === 2)) {
      this._playTone(chord.notes[4] * 2, now + 0.04, 1.4, 0.018, "sine");
    }

    this.step += 1;
    // Gentle ~580ms per eighth-note step (relaxed dreamy tempo)
    this.timerId = window.setTimeout(() => this._scheduleStep(), 580);
  }

  start() {
    this._initContext();
    if (!this.ctx) return;

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.isMuted = false;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(0.75, now + 2.0);

    this._scheduleStep();
  }

  toggleMute() {
    if (!this.ctx) {
      this.start();
      return false;
    }

    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);

    if (this.isMuted) {
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    } else {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.masterGain.gain.linearRampToValueAtTime(0.75, now + 0.45);
    }

    return this.isMuted;
  }

  playChime() {
    if (this.isMuted) return;
    this._initContext();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const now = this.ctx.currentTime + 0.01;
    this._playTone(freq, now, 1.1, 0.07, "sine");
  }
}

window.SoftBotanicalAudio = SoftBotanicalAudio;
