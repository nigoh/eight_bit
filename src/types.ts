export type ChannelType = 'square1' | 'square2' | 'triangle' | 'noise' | 'sawtooth';

export interface TrackSettings {
  dutyCycle?: 0.125 | 0.25 | 0.5;
  muted?: boolean;
  solo?: boolean;
  vibrato?: { depth: number; rate: number } | null;
  arpeggio?: { semitones: [number, number] } | null;
  delay?: { time: number; feedback: number; mix: number } | null;
}

export interface Note {
  pitch: number;    // MIDI note number (60=C4). For noise: 0=kick, 1=snare, 2=hihat, 3=tom, 4=clap, 5=cymbal
  step: number;     // Column index in the grid (0-based)
  velocity: number; // 0.0-1.0
}

export interface Track {
  channel: ChannelType;
  notes: Note[];
  settings?: TrackSettings;
}

export interface Song {
  id: string;
  name: string;
  bpm: number;
  stepsPerBeat: number;
  totalSteps: number;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

export type AppMode = 'compose' | 'play';

export type Judgment = 'perfect' | 'great' | 'good' | 'miss';

export interface GameNote {
  time: number;
  lane: number;
  pitch: number;
  hit: boolean;
  judgment?: Judgment;
}
