import type { ChannelType, Song } from '../types';
import { STEPS_PER_BEAT } from '../constants';
import { audioEngine } from './AudioEngine';

type StepCallback = (step: number) => void;

class SequencerClass {
  private timerId: number | null = null;
  private nextStepTime: number = 0;
  private currentStep: number = 0;
  private isPlaying: boolean = false;
  private isLooping: boolean = true;
  private stepCallback: StepCallback | null = null;
  private mutedChannels: Set<ChannelType> = new Set();
  private soloChannel: ChannelType | null = null;

  private readonly scheduleAheadTime = 0.1; // seconds
  private readonly timerInterval = 25; // ms

  get playing(): boolean {
    return this.isPlaying;
  }

  get looping(): boolean {
    return this.isLooping;
  }

  setLooping(value: boolean): void {
    this.isLooping = value;
  }

  setMutedChannels(muted: Set<ChannelType>): void {
    this.mutedChannels = muted;
  }

  setSoloChannel(channel: ChannelType | null): void {
    this.soloChannel = channel;
  }

  onStep(callback: StepCallback): void {
    this.stepCallback = callback;
  }

  start(song: Song): void {
    if (this.isPlaying) return;
    audioEngine.resume();
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextStepTime = audioEngine.currentTime + 0.05; // small delay to start

    this.scheduleLoop(song);
  }

  stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentStep = 0;
    this.stepCallback?.(0);
  }

  private scheduleLoop(song: Song): void {
    this.timerId = window.setInterval(() => {
      this.schedule(song);
    }, this.timerInterval);
  }

  private schedule(song: Song): void {
    const secondsPerStep = 60.0 / song.bpm / STEPS_PER_BEAT;
    const noteDuration = secondsPerStep * 0.8; // 80% of step duration

    while (this.nextStepTime < audioEngine.currentTime + this.scheduleAheadTime) {
      // Schedule all notes at this step
      for (const track of song.tracks) {
        // Skip muted tracks
        if (this.mutedChannels.has(track.channel)) continue;
        if (this.soloChannel && track.channel !== this.soloChannel) continue;
        if (track.settings?.muted) continue;

        for (const note of track.notes) {
          if (note.step === this.currentStep) {
            audioEngine.playNote(
              track.channel,
              note.pitch,
              this.nextStepTime,
              noteDuration,
              note.velocity,
              track.settings,
            );
          }
        }
      }

      // Update UI
      this.stepCallback?.(this.currentStep);

      // Advance
      this.currentStep++;
      if (this.currentStep >= song.totalSteps) {
        if (this.isLooping) {
          this.currentStep = 0;
        } else {
          this.stop();
          return;
        }
      }
      this.nextStepTime += secondsPerStep;
    }
  }
}

export const sequencer = new SequencerClass();
