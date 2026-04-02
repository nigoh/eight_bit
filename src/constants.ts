import type { ChannelType } from './types';

// Note names for display
export const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
] as const;

// MIDI note range: C3 (48) to B4 (71) = 24 notes
export const MIN_MIDI_NOTE = 48; // C3
export const MAX_MIDI_NOTE = 71; // B4
export const TOTAL_NOTES = MAX_MIDI_NOTE - MIN_MIDI_NOTE + 1; // 24

// Sequencer grid
export const STEPS_PER_BEAT = 4;
export const TOTAL_STEPS = 64; // 4 bars of 4/4
export const DEFAULT_BPM = 120;
export const MIN_BPM = 60;
export const MAX_BPM = 200;

// Noise channel drum names
export const NOISE_NAMES = ['Kick', 'Snare', 'HiHat', 'Tom', 'Clap', 'Cymbal'] as const;
export const NOISE_COUNT = NOISE_NAMES.length;

// MIDI note to frequency
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// MIDI note to display name
export function midiToName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const noteIndex = midi % 12;
  return `${NOTE_NAMES[noteIndex]}${octave}`;
}

// Channel colors (NES palette inspired)
export const CHANNEL_COLORS: Record<ChannelType, string> = {
  square1: '#00FFFF',  // Cyan
  square2: '#00FF00',  // Green
  triangle: '#FF00FF', // Magenta
  noise: '#FF8800',    // Orange
  sawtooth: '#FFFF00', // Yellow
};

// Channel display names
export const CHANNEL_NAMES: Record<ChannelType, string> = {
  square1: 'SQ1',
  square2: 'SQ2',
  triangle: 'TRI',
  noise: 'NOISE',
  sawtooth: 'SAW',
};

// All channels in order
export const CHANNELS: ChannelType[] = ['square1', 'square2', 'triangle', 'noise', 'sawtooth'];

// Rhythm game
export const RHYTHM_LANES = 5;
export const LANE_KEYS = ['d', 'f', 'g', 'j', 'k'] as const;
export const LANE_KEY_LABELS = ['D', 'F', 'G', 'J', 'K'] as const;

// Timing windows (in seconds)
export const HIT_WINDOWS = {
  perfect: 0.030,
  great: 0.060,
  good: 0.100,
} as const;

// Scoring
export const SCORE_VALUES = {
  perfect: 300,
  great: 200,
  good: 100,
  miss: 0,
} as const;

export const MAX_COMBO_MULTIPLIER = 4;
