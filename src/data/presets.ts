import type { Song } from '../types';
import { CHANNELS, STEPS_PER_BEAT, TOTAL_STEPS } from '../constants';

function createPresetSong(
  name: string,
  bpm: number,
  tracks: Record<string, Array<{ pitch: number; step: number; velocity?: number }>>,
): Song {
  return {
    id: `preset_${name.toLowerCase().replace(/\s+/g, '_')}`,
    name,
    bpm,
    stepsPerBeat: STEPS_PER_BEAT,
    totalSteps: TOTAL_STEPS,
    tracks: CHANNELS.map((ch) => ({
      channel: ch,
      notes: (tracks[ch] || []).map((n) => ({
        pitch: n.pitch,
        step: n.step,
        velocity: n.velocity ?? 1.0,
      })),
    })),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

// Repeat a drum pattern across all 4 bars
function repeatDrums(
  pattern: Array<{ pitch: number; step: number; velocity?: number }>,
  bars: number = 4,
): Array<{ pitch: number; step: number; velocity?: number }> {
  const stepsPerBar = 16;
  const result: Array<{ pitch: number; step: number; velocity?: number }> = [];
  for (let bar = 0; bar < bars; bar++) {
    for (const note of pattern) {
      result.push({ ...note, step: note.step + bar * stepsPerBar });
    }
  }
  return result;
}

// ============================================================
// Preset 1: "Adventure" - Fast-paced game BGM (Megaman-style)
// ============================================================
const adventureDrums = repeatDrums([
  { pitch: 0, step: 0 },         // kick
  { pitch: 2, step: 0, velocity: 0.6 }, // hihat
  { pitch: 2, step: 2, velocity: 0.4 },
  { pitch: 1, step: 4 },         // snare
  { pitch: 2, step: 4, velocity: 0.5 },
  { pitch: 2, step: 6, velocity: 0.4 },
  { pitch: 0, step: 8 },
  { pitch: 2, step: 8, velocity: 0.6 },
  { pitch: 2, step: 10, velocity: 0.4 },
  { pitch: 1, step: 12 },
  { pitch: 2, step: 12, velocity: 0.5 },
  { pitch: 2, step: 14, velocity: 0.4 },
]);

export const PRESET_ADVENTURE = createPresetSong('Adventure', 150, {
  square1: [
    // Bar 1: E4-G4-A4-B4 ascending
    { pitch: 64, step: 0 }, { pitch: 64, step: 2, velocity: 0.8 },
    { pitch: 67, step: 4 }, { pitch: 67, step: 6, velocity: 0.8 },
    { pitch: 69, step: 8 }, { pitch: 69, step: 10, velocity: 0.8 },
    { pitch: 71, step: 12 }, { pitch: 71, step: 14, velocity: 0.8 },
    // Bar 2: B4-A4-G4 descending
    { pitch: 71, step: 16 }, { pitch: 71, step: 18, velocity: 0.8 },
    { pitch: 69, step: 20 }, { pitch: 69, step: 22, velocity: 0.8 },
    { pitch: 67, step: 24 }, { pitch: 65, step: 26, velocity: 0.8 },
    { pitch: 67, step: 28 },
    // Bar 3: repeat with variation
    { pitch: 64, step: 32 }, { pitch: 64, step: 34, velocity: 0.8 },
    { pitch: 67, step: 36 }, { pitch: 67, step: 38, velocity: 0.8 },
    { pitch: 69, step: 40 }, { pitch: 71, step: 42 },
    { pitch: 69, step: 44 }, { pitch: 67, step: 46, velocity: 0.8 },
    // Bar 4: resolution
    { pitch: 71, step: 48 }, { pitch: 69, step: 50, velocity: 0.9 },
    { pitch: 67, step: 52 }, { pitch: 65, step: 54, velocity: 0.8 },
    { pitch: 64, step: 56 }, { pitch: 64, step: 60 },
  ],
  square2: [
    // Harmony - thirds below
    { pitch: 60, step: 0, velocity: 0.7 }, { pitch: 60, step: 2, velocity: 0.5 },
    { pitch: 64, step: 4, velocity: 0.7 }, { pitch: 64, step: 6, velocity: 0.5 },
    { pitch: 64, step: 8, velocity: 0.7 }, { pitch: 64, step: 10, velocity: 0.5 },
    { pitch: 67, step: 12, velocity: 0.7 }, { pitch: 67, step: 14, velocity: 0.5 },
    { pitch: 67, step: 16, velocity: 0.7 }, { pitch: 64, step: 20, velocity: 0.7 },
    { pitch: 64, step: 24, velocity: 0.7 }, { pitch: 62, step: 26, velocity: 0.5 },
    { pitch: 64, step: 28, velocity: 0.7 },
    { pitch: 60, step: 32, velocity: 0.7 }, { pitch: 64, step: 36, velocity: 0.7 },
    { pitch: 64, step: 40, velocity: 0.7 }, { pitch: 67, step: 44, velocity: 0.7 },
    { pitch: 67, step: 48, velocity: 0.7 }, { pitch: 64, step: 52, velocity: 0.7 },
    { pitch: 62, step: 54, velocity: 0.5 }, { pitch: 60, step: 56, velocity: 0.7 },
    { pitch: 60, step: 60, velocity: 0.7 },
  ],
  triangle: [
    // Bass - root notes
    { pitch: 48, step: 0 }, { pitch: 48, step: 4, velocity: 0.8 },
    { pitch: 48, step: 8 }, { pitch: 48, step: 12, velocity: 0.8 },
    { pitch: 53, step: 16 }, { pitch: 53, step: 20, velocity: 0.8 },
    { pitch: 55, step: 24 }, { pitch: 55, step: 28, velocity: 0.8 },
    { pitch: 48, step: 32 }, { pitch: 48, step: 36, velocity: 0.8 },
    { pitch: 48, step: 40 }, { pitch: 48, step: 44, velocity: 0.8 },
    { pitch: 53, step: 48 }, { pitch: 55, step: 52 },
    { pitch: 48, step: 56 }, { pitch: 48, step: 60, velocity: 0.8 },
  ],
  noise: adventureDrums,
});

// ============================================================
// Preset 2: "First Steps" - Simple tutorial melody
// ============================================================
const tutorialDrums = repeatDrums([
  { pitch: 0, step: 0 },         // kick
  { pitch: 2, step: 4, velocity: 0.5 }, // hihat
  { pitch: 1, step: 8 },         // snare
  { pitch: 2, step: 12, velocity: 0.5 },
]);

export const PRESET_FIRST_STEPS = createPresetSong('First Steps', 100, {
  square1: [
    // C major scale ascending (bars 1-2)
    { pitch: 60, step: 0 },   // C4
    { pitch: 62, step: 4 },   // D4
    { pitch: 64, step: 8 },   // E4
    { pitch: 65, step: 12 },  // F4
    { pitch: 67, step: 16 },  // G4
    { pitch: 69, step: 20 },  // A4
    { pitch: 71, step: 24 },  // B4
    { pitch: 71, step: 28, velocity: 0.8 },
    // Descending (bars 3-4)
    { pitch: 71, step: 32 },  // B4
    { pitch: 69, step: 36 },  // A4
    { pitch: 67, step: 40 },  // G4
    { pitch: 65, step: 44 },  // F4
    { pitch: 64, step: 48 },  // E4
    { pitch: 62, step: 52 },  // D4
    { pitch: 60, step: 56 },  // C4
    { pitch: 60, step: 60, velocity: 0.8 },
  ],
  triangle: [
    // Simple bass on downbeats
    { pitch: 48, step: 0 },  { pitch: 48, step: 16 },
    { pitch: 48, step: 32 }, { pitch: 48, step: 48 },
  ],
  noise: tutorialDrums,
});

export const ALL_PRESETS = [PRESET_ADVENTURE, PRESET_FIRST_STEPS];
