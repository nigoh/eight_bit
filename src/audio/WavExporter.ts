import type { Song, TrackSettings } from '../types';
import { midiToFreq, STEPS_PER_BEAT } from '../constants';

export async function exportWav(song: Song): Promise<void> {
  const sampleRate = 44100;
  const secondsPerStep = 60.0 / song.bpm / STEPS_PER_BEAT;
  const totalDuration = song.totalSteps * secondsPerStep + 0.5;
  const totalSamples = Math.ceil(totalDuration * sampleRate);

  const offlineCtx = new OfflineAudioContext(1, totalSamples, sampleRate);
  const masterGain = offlineCtx.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(offlineCtx.destination);

  // Noise buffer
  const noiseBuffer = offlineCtx.createBuffer(1, sampleRate * 2, sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;

  for (const track of song.tracks) {
    if (track.settings?.muted) continue;
    const noteDuration = secondsPerStep * 0.8;

    for (const note of track.notes) {
      const startTime = note.step * secondsPerStep;
      scheduleNoteOffline(
        offlineCtx, masterGain, noiseBuffer,
        track.channel, note.pitch, startTime, noteDuration,
        note.velocity, track.settings,
      );
    }
  }

  const renderedBuffer = await offlineCtx.startRendering();
  const wavBlob = audioBufferToWav(renderedBuffer);
  triggerDownload(wavBlob, `${song.name || 'song'}.wav`);
}

function scheduleNoteOffline(
  ctx: OfflineAudioContext,
  master: GainNode,
  noiseBuffer: AudioBuffer,
  channel: string,
  pitch: number,
  startTime: number,
  duration: number,
  velocity: number,
  settings?: TrackSettings,
): void {
  switch (channel) {
    case 'square1':
      scheduleOscillator(ctx, master, midiToFreq(pitch), startTime, duration, velocity * 0.3,
        createSquareWave(ctx, settings?.dutyCycle ?? 0.5), settings);
      break;
    case 'square2':
      scheduleOscillator(ctx, master, midiToFreq(pitch), startTime, duration, velocity * 0.3,
        createSquareWave(ctx, settings?.dutyCycle ?? 0.25), settings);
      break;
    case 'triangle':
      scheduleOscillatorType(ctx, master, midiToFreq(pitch), startTime, duration, velocity * 0.4, 'triangle', settings);
      break;
    case 'sawtooth':
      scheduleOscillatorType(ctx, master, midiToFreq(pitch), startTime, duration, velocity * 0.25, 'sawtooth', settings);
      break;
    case 'noise':
      scheduleNoiseOffline(ctx, master, noiseBuffer, pitch, startTime, duration, velocity);
      break;
  }

  // Delay effect
  if (settings?.delay && velocity > 0.05) {
    const { time, feedback, mix } = settings.delay;
    let echoVel = velocity * mix;
    let echoTime = startTime + time;
    const noDelay = { ...settings, delay: null };
    while (echoVel > 0.05 && echoTime < startTime + duration * 4) {
      scheduleNoteOffline(ctx, master, noiseBuffer, channel, pitch, echoTime, duration, echoVel, noDelay);
      echoVel *= feedback;
      echoTime += time;
    }
  }
}

function scheduleOscillator(
  ctx: OfflineAudioContext, master: GainNode,
  freq: number, startTime: number, duration: number, gainVal: number,
  wave: PeriodicWave, settings?: TrackSettings,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.setPeriodicWave(wave);
  osc.frequency.value = freq;
  gain.gain.value = gainVal;
  gain.gain.setValueAtTime(gainVal, startTime + duration - 0.02);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);
  applyEffectsOffline(ctx, osc, freq, startTime, duration, settings);
  osc.connect(gain);
  gain.connect(master);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function scheduleOscillatorType(
  ctx: OfflineAudioContext, master: GainNode,
  freq: number, startTime: number, duration: number, gainVal: number,
  type: OscillatorType, settings?: TrackSettings,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = gainVal;
  gain.gain.setValueAtTime(gainVal, startTime + duration - 0.02);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);
  applyEffectsOffline(ctx, osc, freq, startTime, duration, settings);
  osc.connect(gain);
  gain.connect(master);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function scheduleNoiseOffline(
  ctx: OfflineAudioContext, master: GainNode,
  noiseBuffer: AudioBuffer, drumType: number,
  startTime: number, duration: number, velocity: number,
): void {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  switch (drumType) {
    case 0:
      filter.type = 'lowpass'; filter.frequency.value = 150;
      gain.gain.value = velocity * 0.8;
      gain.gain.setValueAtTime(velocity * 0.8, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
      break;
    case 1:
      filter.type = 'bandpass'; filter.frequency.value = 1000; filter.Q.value = 0.5;
      gain.gain.value = velocity * 0.5;
      gain.gain.setValueAtTime(velocity * 0.5, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
      break;
    case 2:
      filter.type = 'highpass'; filter.frequency.value = 7000;
      gain.gain.value = velocity * 0.3;
      gain.gain.setValueAtTime(velocity * 0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);
      break;
    case 3:
      filter.type = 'bandpass'; filter.frequency.value = 200;
      gain.gain.value = velocity * 0.6;
      gain.gain.setValueAtTime(velocity * 0.6, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
      break;
    case 4:
      filter.type = 'bandpass'; filter.frequency.value = 1500; filter.Q.value = 1.0;
      gain.gain.value = velocity * 0.4;
      gain.gain.setValueAtTime(velocity * 0.4, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);
      break;
    case 5:
      filter.type = 'highpass'; filter.frequency.value = 5000;
      gain.gain.value = velocity * 0.25;
      gain.gain.setValueAtTime(velocity * 0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);
      break;
    default:
      gain.gain.value = velocity * 0.3;
  }

  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  const offset = Math.random() * 1.5;
  source.start(startTime, offset, duration);
}

function applyEffectsOffline(
  ctx: OfflineAudioContext, osc: OscillatorNode,
  freq: number, startTime: number, duration: number,
  settings?: TrackSettings,
): void {
  if (!settings) return;
  if (settings.vibrato) {
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = settings.vibrato.rate;
    lfoGain.gain.value = settings.vibrato.depth;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start(startTime);
    lfo.stop(startTime + duration);
  }
  if (settings.arpeggio) {
    const [s1, s2] = settings.arpeggio.semitones;
    const freq1 = freq * Math.pow(2, s1 / 12);
    const freq2 = freq * Math.pow(2, s2 / 12);
    const arpSpeed = 1 / 18;
    let t = startTime;
    let idx = 0;
    while (t < startTime + duration) {
      osc.frequency.setValueAtTime([freq, freq1, freq2][idx % 3], t);
      t += arpSpeed;
      idx++;
    }
  }
}

function createSquareWave(ctx: OfflineAudioContext, dutyCycle: number): PeriodicWave {
  const harmonics = 64;
  const real = new Float32Array(harmonics);
  const imag = new Float32Array(harmonics);
  for (let n = 1; n < harmonics; n++) {
    imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * dutyCycle);
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  const samples = buffer.getChannelData(0);
  const byteRate = sampleRate * numChannels * (bitDepth / 8);
  const blockAlign = numChannels * (bitDepth / 8);
  const dataSize = samples.length * (bitDepth / 8);
  const headerSize = 44;
  const totalSize = headerSize + dataSize;

  const arrayBuffer = new ArrayBuffer(totalSize);
  const view = new DataView(arrayBuffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, totalSize - 8, true);
  writeString(view, 8, 'WAVE');

  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // data chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Write samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
