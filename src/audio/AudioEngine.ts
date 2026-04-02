import { midiToFreq } from '../constants';

class AudioEngineClass {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  get audioContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.ctx.destination);
      this.initNoiseBuffer();
    }
    return this.ctx;
  }

  get master(): GainNode {
    // Ensure context is initialized
    this.audioContext;
    return this.masterGain!;
  }

  get currentTime(): number {
    return this.audioContext.currentTime;
  }

  async resume(): Promise<void> {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  setVolume(value: number): void {
    this.master.gain.value = Math.max(0, Math.min(1, value));
  }

  private initNoiseBuffer(): void {
    const ctx = this.audioContext;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2; // 2 seconds
    this.noiseBuffer = ctx.createBuffer(1, length, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  // Square wave with duty cycle using PeriodicWave
  playSquare(
    freq: number,
    startTime: number,
    duration: number,
    dutyCycle: 0.125 | 0.25 | 0.5 = 0.5,
    velocity: number = 1.0,
  ): void {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Build periodic wave for the duty cycle
    const wave = this.createSquareWave(ctx, dutyCycle);
    osc.setPeriodicWave(wave);
    osc.frequency.value = freq;

    gain.gain.value = velocity * 0.3;
    // Release ramp to avoid clicks
    gain.gain.setValueAtTime(velocity * 0.3, startTime + duration - 0.02);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  // Triangle wave
  playTriangle(
    freq: number,
    startTime: number,
    duration: number,
    velocity: number = 1.0,
  ): void {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.value = freq;

    gain.gain.value = velocity * 0.4;
    gain.gain.setValueAtTime(velocity * 0.4, startTime + duration - 0.02);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  // Noise channel (kick=0, snare=1, hihat=2)
  playNoise(
    drumType: number,
    startTime: number,
    duration: number,
    velocity: number = 1.0,
  ): void {
    if (!this.noiseBuffer) return;
    const ctx = this.audioContext;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    switch (drumType) {
      case 0: // Kick
        filter.type = 'lowpass';
        filter.frequency.value = 150;
        gain.gain.value = velocity * 0.8;
        gain.gain.setValueAtTime(velocity * 0.8, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
        break;
      case 1: // Snare
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        filter.Q.value = 0.5;
        gain.gain.value = velocity * 0.5;
        gain.gain.setValueAtTime(velocity * 0.5, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
        break;
      case 2: // HiHat
        filter.type = 'highpass';
        filter.frequency.value = 7000;
        gain.gain.value = velocity * 0.3;
        gain.gain.setValueAtTime(velocity * 0.3, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);
        break;
      default:
        gain.gain.value = velocity * 0.3;
    }

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    // Random start position for variety
    const offset = Math.random() * 1.5;
    source.start(startTime, offset, duration);
  }

  // Play a note by channel type
  playNote(
    channel: 'square1' | 'square2' | 'triangle' | 'noise',
    pitch: number,
    startTime: number,
    duration: number,
    velocity: number = 1.0,
  ): void {
    switch (channel) {
      case 'square1':
        this.playSquare(midiToFreq(pitch), startTime, duration, 0.5, velocity);
        break;
      case 'square2':
        this.playSquare(midiToFreq(pitch), startTime, duration, 0.25, velocity);
        break;
      case 'triangle':
        this.playTriangle(midiToFreq(pitch), startTime, duration, velocity);
        break;
      case 'noise':
        this.playNoise(pitch, startTime, duration, velocity);
        break;
    }
  }

  // Preview a note immediately
  previewNote(
    channel: 'square1' | 'square2' | 'triangle' | 'noise',
    pitch: number,
  ): void {
    this.resume();
    const duration = channel === 'noise' ? 0.2 : 0.15;
    this.playNote(channel, pitch, this.currentTime, duration);
  }

  private createSquareWave(ctx: AudioContext, dutyCycle: number): PeriodicWave {
    const harmonics = 64;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);

    real[0] = 0;
    imag[0] = 0;

    for (let n = 1; n < harmonics; n++) {
      // Fourier series for square wave with variable duty cycle
      real[n] = 0;
      imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * dutyCycle);
    }

    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }
}

export const audioEngine = new AudioEngineClass();
