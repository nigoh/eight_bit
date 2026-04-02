import type { Song, GameNote, Judgment } from '../types';
import { CHANNELS, STEPS_PER_BEAT, HIT_WINDOWS } from '../constants';

export function buildGameNotes(song: Song): GameNote[] {
  const secondsPerStep = 60.0 / song.bpm / STEPS_PER_BEAT;
  const notes: GameNote[] = [];

  for (const track of song.tracks) {
    const lane = CHANNELS.indexOf(track.channel);
    for (const note of track.notes) {
      notes.push({
        time: note.step * secondsPerStep,
        lane,
        pitch: note.pitch,
        hit: false,
      });
    }
  }

  // Sort by time
  notes.sort((a, b) => a.time - b.time);
  return notes;
}

export function judgeHit(
  gameNotes: GameNote[],
  inputTime: number,
  lane: number,
): { judgment: Judgment; noteIndex: number } | null {
  // Find closest unhit note in this lane
  let closestIndex = -1;
  let closestDiff = Infinity;

  for (let i = 0; i < gameNotes.length; i++) {
    const note = gameNotes[i];
    if (note.hit || note.lane !== lane) continue;

    const diff = Math.abs(note.time - inputTime);
    if (diff < closestDiff) {
      closestDiff = diff;
      closestIndex = i;
    }

    // Early exit: if notes are sorted by time and diff is growing, stop
    if (note.time > inputTime + HIT_WINDOWS.good) break;
  }

  if (closestIndex < 0 || closestDiff > HIT_WINDOWS.good) return null;

  let judgment: Judgment;
  if (closestDiff <= HIT_WINDOWS.perfect) {
    judgment = 'perfect';
  } else if (closestDiff <= HIT_WINDOWS.great) {
    judgment = 'great';
  } else {
    judgment = 'good';
  }

  return { judgment, noteIndex: closestIndex };
}

export function getSongDuration(song: Song): number {
  const secondsPerStep = 60.0 / song.bpm / STEPS_PER_BEAT;
  return song.totalSteps * secondsPerStep;
}
