import { audioEngine } from '../audio/AudioEngine';
import { renderFrame } from './NoteRenderer';
import type { GameNote, Judgment } from '../types';
import { HIT_WINDOWS } from '../constants';

export class GameLoop {
  private animationId: number | null = null;
  private startTime: number = 0;
  private canvas: HTMLCanvasElement | null = null;
  private gameNotes: GameNote[] = [];
  private songDuration: number = 0;
  private onEnd: (() => void) | null = null;
  private onMiss: ((noteIndex: number) => void) | null = null;
  private lastJudgment: Judgment | null = null;
  private lastJudgmentTime: number = 0;

  setCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
  }

  setGameNotes(notes: GameNote[]): void {
    this.gameNotes = notes;
  }

  setSongDuration(duration: number): void {
    this.songDuration = duration;
  }

  setOnEnd(callback: () => void): void {
    this.onEnd = callback;
  }

  setOnMiss(callback: (noteIndex: number) => void): void {
    this.onMiss = callback;
  }

  setLastJudgment(judgment: Judgment | null, time: number): void {
    this.lastJudgment = judgment;
    this.lastJudgmentTime = time;
  }

  start(): void {
    this.startTime = audioEngine.currentTime;
    this.tick();
  }

  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  getCurrentTime(): number {
    return audioEngine.currentTime - this.startTime;
  }

  getStartTime(): number {
    return this.startTime;
  }

  private tick = (): void => {
    const currentTime = this.getCurrentTime();

    // Check for missed notes
    for (let i = 0; i < this.gameNotes.length; i++) {
      const note = this.gameNotes[i];
      if (note.hit) continue;
      if (note.time < currentTime - HIT_WINDOWS.good) {
        note.hit = true;
        note.judgment = 'miss';
        this.onMiss?.(i);
      }
    }

    // Render
    if (this.canvas) {
      renderFrame(
        this.canvas,
        this.gameNotes,
        currentTime,
        this.lastJudgment,
        this.lastJudgmentTime,
      );
    }

    // Check if song is over (with buffer for trailing notes)
    if (currentTime > this.songDuration + 1.0) {
      this.stop();
      this.onEnd?.();
      return;
    }

    this.animationId = requestAnimationFrame(this.tick);
  };
}
