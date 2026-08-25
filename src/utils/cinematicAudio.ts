/**
 * Cinematic Web Audio Synthesizer & Speech Engine for TrailerForge AI
 */

class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private speechSynth: SpeechSynthesis | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.speechSynth = window.speechSynthesis;
    }
  }

  private initContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopAmbientBed();
      this.stopSpeech();
    }
  }

  /**
   * Massive Inception / Dune style horn BRAAAM
   */
  public playBraaam(intensity: number = 1) {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Master gain for BRAAAM
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.7 * intensity, now + 0.15);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

      // Lowpass filter with bite
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.3);
      filter.frequency.exponentialRampToValueAtTime(180, now + 3.0);
      filter.Q.value = 4.5;

      // Detuned brass saw oscillators (D2 fundamental ~ 73.4Hz)
      const freqs = [36.7, 73.4, 73.8, 110.0, 146.8];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        // Slight pitch bend down
        osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 3.0);

        const oscGain = ctx.createGain();
        oscGain.gain.value = idx === 0 ? 0.8 : 0.35;

        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(now);
        osc.stop(now + 3.3);
      });

      // Subtle distortion wave shaper
      const distortion = ctx.createWaveShaper();
      distortion.curve = this.makeDistortionCurve(25);
      distortion.oversample = '4x';

      filter.connect(distortion);
      distortion.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch (err) {
      console.warn('Audio playBraaam error:', err);
    }
  }

  /**
   * Devastating Sub-Bass Drop
   */
  public playSubDrop() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 1.2);

      gain.gain.setValueAtTime(0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.5);
    } catch (err) {
      console.warn('Audio playSubDrop error:', err);
    }
  }

  /**
   * Tension Heartbeat / Clock Pulse
   */
  public playHeartbeat() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const playThump = (time: number, freq: number, vol: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(25, time + 0.18);

        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + 0.25);
      };

      playThump(now, 85, 0.6);
      playThump(now + 0.16, 65, 0.45);
    } catch (err) {
      console.warn('Audio playHeartbeat error:', err);
    }
  }

  /**
   * Metallic Cinematic Impact / Anvil Hit
   */
  public playImpact() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Low boom
      const boom = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(120, now);
      boom.frequency.exponentialRampToValueAtTime(20, now + 0.8);
      boomGain.gain.setValueAtTime(0.7, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      boom.connect(boomGain);
      boomGain.connect(ctx.destination);
      boom.start(now);
      boom.stop(now + 1.0);

      // Noise transient snap
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.value = 800;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.5;

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    } catch (err) {
      console.warn('Audio playImpact error:', err);
    }
  }

  /**
   * Cinematic Tension Riser / Whoosh
   */
  public playRiser(durationSec: number = 2.5) {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(60, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + durationSec);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(150, now);
      filter.frequency.exponentialRampToValueAtTime(3200, now + durationSec);
      filter.Q.value = 3;

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.exponentialRampToValueAtTime(0.4, now + durationSec - 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.1);
    } catch (err) {
      console.warn('Audio playRiser error:', err);
    }
  }

  /**
   * Continuous Ambient Cinematic Bed
   */
  public startAmbientBed(genre: string = 'Sci-Fi') {
    if (this.isMuted) return;
    try {
      this.stopAmbientBed();
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.2, now + 2.0);
      master.connect(ctx.destination);
      this.ambientGain = master;

      const isDark = genre.toLowerCase().includes('horror') || genre.toLowerCase().includes('mystery');
      const rootFreq = isDark ? 55 : 65.4; // A1 or C2

      const chord = [rootFreq, rootFreq * 1.5, rootFreq * 1.88, rootFreq * 2.25];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;

        // Subtle LFO modulation
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.15 + idx * 0.08;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 1.5;
        lfo.connect(osc.frequency);
        lfo.start(now);

        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.15 / chord.length;

        osc.connect(oscGain);
        oscGain.connect(master);
        osc.start(now);

        this.ambientOscs.push(osc, lfo);
      });
    } catch (err) {
      console.warn('startAmbientBed error:', err);
    }
  }

  public stopAmbientBed() {
    try {
      if (this.ambientGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      }
      setTimeout(() => {
        this.ambientOscs.forEach(o => {
          try { o.stop(); o.disconnect(); } catch (e) {}
        });
        this.ambientOscs = [];
        this.ambientGain = null;
      }, 900);
    } catch (e) {}
  }

  /**
   * Dramatic Web Speech API Voiceover Narrator
   */
  public speakVoiceover(
    text: string,
    isNarrator: boolean = true,
    onEnd?: () => void
  ) {
    if (this.isMuted || !this.speechSynth) {
      if (onEnd) onEnd();
      return;
    }

    try {
      this.stopSpeech();

      // Clean voiceover text: strip quotes and tags
      const cleanText = text
        .replace(/^[A-Z\s.-]+:\s*/i, '')
        .replace(/^["']|["']$/g, '')
        .trim();

      if (!cleanText) {
        if (onEnd) onEnd();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = isNarrator ? 0.88 : 0.95; // Dramatic slow pacing
      utterance.pitch = isNarrator ? 0.8 : 1.0; // Deeper authority for movie narrator
      utterance.volume = 0.95;

      const voices = this.speechSynth.getVoices();
      // Try to find a deep dramatic English voice
      const preferred = voices.find(v =>
        v.lang.startsWith('en') &&
        (v.name.includes('David') ||
          v.name.includes('Daniel') ||
          v.name.includes('Google UK English Male') ||
          v.name.includes('Natural') ||
          v.name.includes('Male'))
      ) || voices.find(v => v.lang.startsWith('en'));

      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onend = () => {
        this.activeUtterance = null;
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        this.activeUtterance = null;
        if (onEnd) onEnd();
      };

      this.activeUtterance = utterance;
      this.speechSynth.speak(utterance);
    } catch (err) {
      console.warn('speakVoiceover error:', err);
      if (onEnd) onEnd();
    }
  }

  public stopSpeech() {
    try {
      if (this.speechSynth) {
        this.speechSynth.cancel();
      }
      this.activeUtterance = null;
    } catch (e) {}
  }

  /**
   * Sound effect trigger dispatcher matching script cue descriptions
   */
  public triggerPacingCue(pacing: string, sfxCue: string) {
    const cueLower = sfxCue.toLowerCase();
    if (cueLower.includes('braaam') || cueLower.includes('horn') || cueLower.includes('brass')) {
      this.playBraaam(1.2);
    } else if (cueLower.includes('sub') || cueLower.includes('bass') || cueLower.includes('drop')) {
      this.playSubDrop();
    } else if (cueLower.includes('impact') || cueLower.includes('anvil') || cueLower.includes('boom') || cueLower.includes('hit')) {
      this.playImpact();
    } else if (cueLower.includes('riser') || cueLower.includes('whoosh') || cueLower.includes('crescendo')) {
      this.playRiser(2.0);
    } else if (cueLower.includes('heartbeat') || cueLower.includes('pulse') || cueLower.includes('clock')) {
      this.playHeartbeat();
    } else {
      // Default matching pacing
      if (pacing === 'climax') {
        this.playBraaam(1.1);
      } else if (pacing === 'rapid_montage') {
        this.playImpact();
      } else if (pacing === 'rising_tension') {
        this.playHeartbeat();
      } else if (pacing === 'silence_drop') {
        this.playSubDrop();
      } else if (pacing === 'stinger') {
        this.playImpact();
      }
    }
  }

  private makeDistortionCurve(amount: number) {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }
}

export const cinematicAudio = new CinematicAudioEngine();
