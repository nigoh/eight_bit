import { create } from 'zustand';
import type { ChannelType, Note, Song, Track } from '../types';
import { CHANNELS, DEFAULT_BPM, STEPS_PER_BEAT, TOTAL_STEPS } from '../constants';
import { loadSong, saveSong, listSongs, deleteSong } from '../utils/storage';

function createEmptyTrack(channel: ChannelType): Track {
  return { channel, notes: [] };
}

function createNewSong(): Song {
  return {
    id: crypto.randomUUID(),
    name: 'Untitled',
    bpm: DEFAULT_BPM,
    stepsPerBeat: STEPS_PER_BEAT,
    totalSteps: TOTAL_STEPS,
    tracks: CHANNELS.map(createEmptyTrack),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

interface SongState {
  song: Song;
  activeChannel: ChannelType;
  isPlaying: boolean;
  currentStep: number;
  savedSongs: { id: string; name: string }[];

  // Actions
  toggleNote: (channel: ChannelType, pitch: number, step: number) => void;
  setActiveChannel: (channel: ChannelType) => void;
  setBpm: (bpm: number) => void;
  setSongName: (name: string) => void;
  clearTrack: (channel: ChannelType) => void;
  clearAll: () => void;
  setPlaying: (playing: boolean) => void;
  setCurrentStep: (step: number) => void;
  newSong: () => void;
  save: () => void;
  load: (id: string) => void;
  deleteSaved: (id: string) => void;
  refreshSavedList: () => void;

  // Helpers
  hasNote: (channel: ChannelType, pitch: number, step: number) => boolean;
  getTrack: (channel: ChannelType) => Track;
}

export const useSongStore = create<SongState>((set, get) => ({
  song: createNewSong(),
  activeChannel: 'square1',
  isPlaying: false,
  currentStep: 0,
  savedSongs: listSongs(),

  toggleNote: (channel, pitch, step) => {
    set((state) => {
      const song = { ...state.song, updatedAt: Date.now() };
      song.tracks = song.tracks.map((track) => {
        if (track.channel !== channel) return track;
        const existingIndex = track.notes.findIndex(
          (n) => n.pitch === pitch && n.step === step
        );
        const notes = [...track.notes];
        if (existingIndex >= 0) {
          notes.splice(existingIndex, 1);
        } else {
          notes.push({ pitch, step, velocity: 1.0 } as Note);
        }
        return { ...track, notes };
      });
      return { song };
    });
  },

  setActiveChannel: (channel) => set({ activeChannel: channel }),
  setBpm: (bpm) => set((state) => ({ song: { ...state.song, bpm, updatedAt: Date.now() } })),
  setSongName: (name) => set((state) => ({ song: { ...state.song, name, updatedAt: Date.now() } })),

  clearTrack: (channel) => {
    set((state) => {
      const song = { ...state.song, updatedAt: Date.now() };
      song.tracks = song.tracks.map((track) =>
        track.channel === channel ? { ...track, notes: [] } : track
      );
      return { song };
    });
  },

  clearAll: () => set({ song: createNewSong() }),

  setPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentStep: (step) => set({ currentStep: step }),

  newSong: () => set({ song: createNewSong(), currentStep: 0, isPlaying: false }),

  save: () => {
    const { song } = get();
    saveSong(song);
    set({ savedSongs: listSongs() });
  },

  load: (id) => {
    const song = loadSong(id);
    if (song) {
      set({ song, currentStep: 0, isPlaying: false });
    }
  },

  deleteSaved: (id) => {
    deleteSong(id);
    set({ savedSongs: listSongs() });
  },

  refreshSavedList: () => set({ savedSongs: listSongs() }),

  hasNote: (channel, pitch, step) => {
    const track = get().song.tracks.find((t) => t.channel === channel);
    if (!track) return false;
    return track.notes.some((n) => n.pitch === pitch && n.step === step);
  },

  getTrack: (channel) => {
    return get().song.tracks.find((t) => t.channel === channel)!;
  },
}));
