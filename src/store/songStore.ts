import { create } from 'zustand';
import type { ChannelType, Note, Song, Track, TrackSettings } from '../types';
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

function cloneSong(song: Song): Song {
  return JSON.parse(JSON.stringify(song));
}

interface SongState {
  song: Song;
  activeChannel: ChannelType;
  isPlaying: boolean;
  currentStep: number;
  savedSongs: { id: string; name: string }[];

  // Undo/Redo
  undoStack: Song[];
  redoStack: Song[];

  // Copy/Paste
  clipboard: Note[] | null;
  selectionStart: number | null;
  selectionEnd: number | null;

  // Mute/Solo
  mutedChannels: Set<ChannelType>;
  soloChannel: ChannelType | null;

  // Actions
  toggleNote: (channel: ChannelType, pitch: number, step: number) => void;
  setActiveChannel: (channel: ChannelType) => void;
  setBpm: (bpm: number) => void;
  setSongName: (name: string) => void;
  setTrackSettings: (channel: ChannelType, settings: Partial<TrackSettings>) => void;
  clearTrack: (channel: ChannelType) => void;
  clearAll: () => void;
  setPlaying: (playing: boolean) => void;
  setCurrentStep: (step: number) => void;
  newSong: () => void;
  save: () => void;
  load: (id: string) => void;
  deleteSaved: (id: string) => void;
  refreshSavedList: () => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;

  // Copy/Paste
  setSelection: (start: number, end: number) => void;
  clearSelection: () => void;
  copySelection: () => void;
  cutSelection: () => void;
  pasteAtStep: (step: number) => void;

  // Mute/Solo
  toggleMute: (channel: ChannelType) => void;
  toggleSolo: (channel: ChannelType) => void;

  // Helpers
  hasNote: (channel: ChannelType, pitch: number, step: number) => boolean;
  getTrack: (channel: ChannelType) => Track;
}

function pushUndo(state: SongState): { undoStack: Song[]; redoStack: Song[] } {
  return {
    undoStack: [...state.undoStack, cloneSong(state.song)].slice(-50),
    redoStack: [],
  };
}

export const useSongStore = create<SongState>((set, get) => ({
  song: createNewSong(),
  activeChannel: 'square1',
  isPlaying: false,
  currentStep: 0,
  savedSongs: listSongs(),
  undoStack: [],
  redoStack: [],
  clipboard: null,
  selectionStart: null,
  selectionEnd: null,
  mutedChannels: new Set(),
  soloChannel: null,

  toggleNote: (channel, pitch, step) => {
    const state = get();
    const undo = pushUndo(state);
    set(() => {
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
      return { song, ...undo };
    });
  },

  setActiveChannel: (channel) => set({ activeChannel: channel }),

  setBpm: (bpm) => {
    const state = get();
    const undo = pushUndo(state);
    set({ song: { ...state.song, bpm, updatedAt: Date.now() }, ...undo });
  },

  setSongName: (name) => set((state) => ({ song: { ...state.song, name, updatedAt: Date.now() } })),

  setTrackSettings: (channel, newSettings) => {
    const state = get();
    const undo = pushUndo(state);
    const song = { ...state.song, updatedAt: Date.now() };
    song.tracks = song.tracks.map((track) => {
      if (track.channel !== channel) return track;
      return { ...track, settings: { ...track.settings, ...newSettings } };
    });
    set({ song, ...undo });
  },

  clearTrack: (channel) => {
    const state = get();
    const undo = pushUndo(state);
    const song = { ...state.song, updatedAt: Date.now() };
    song.tracks = song.tracks.map((track) =>
      track.channel === channel ? { ...track, notes: [] } : track
    );
    set({ song, ...undo });
  },

  clearAll: () => {
    const state = get();
    const undo = pushUndo(state);
    set({ song: createNewSong(), ...undo });
  },

  setPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentStep: (step) => set({ currentStep: step }),

  newSong: () => set({ song: createNewSong(), currentStep: 0, isPlaying: false, undoStack: [], redoStack: [] }),

  save: () => {
    const { song } = get();
    saveSong(song);
    set({ savedSongs: listSongs() });
  },

  load: (id) => {
    const song = loadSong(id);
    if (song) {
      // Ensure song has all channels (backward compat)
      for (const ch of CHANNELS) {
        if (!song.tracks.find((t) => t.channel === ch)) {
          song.tracks.push(createEmptyTrack(ch));
        }
      }
      set({ song, currentStep: 0, isPlaying: false, undoStack: [], redoStack: [] });
    }
  },

  deleteSaved: (id) => {
    deleteSong(id);
    set({ savedSongs: listSongs() });
  },

  refreshSavedList: () => set({ savedSongs: listSongs() }),

  // Undo/Redo
  undo: () => {
    const { undoStack, song } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set({
      song: prev,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...get().redoStack, cloneSong(song)].slice(-50),
    });
  },

  redo: () => {
    const { redoStack, song } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set({
      song: next,
      redoStack: redoStack.slice(0, -1),
      undoStack: [...get().undoStack, cloneSong(song)].slice(-50),
    });
  },

  // Copy/Paste
  setSelection: (start, end) => set({ selectionStart: start, selectionEnd: end }),
  clearSelection: () => set({ selectionStart: null, selectionEnd: null }),

  copySelection: () => {
    const { song, activeChannel, selectionStart, selectionEnd } = get();
    if (selectionStart === null || selectionEnd === null) return;
    const track = song.tracks.find((t) => t.channel === activeChannel);
    if (!track) return;
    const minStep = Math.min(selectionStart, selectionEnd);
    const maxStep = Math.max(selectionStart, selectionEnd);
    const copied = track.notes
      .filter((n) => n.step >= minStep && n.step <= maxStep)
      .map((n) => ({ ...n, step: n.step - minStep }));
    set({ clipboard: copied });
  },

  cutSelection: () => {
    const state = get();
    state.copySelection();
    const { song, activeChannel, selectionStart, selectionEnd } = get();
    if (selectionStart === null || selectionEnd === null) return;
    const undo = pushUndo(state);
    const minStep = Math.min(selectionStart, selectionEnd);
    const maxStep = Math.max(selectionStart, selectionEnd);
    const newSong = { ...song, updatedAt: Date.now() };
    newSong.tracks = newSong.tracks.map((track) => {
      if (track.channel !== activeChannel) return track;
      return { ...track, notes: track.notes.filter((n) => n.step < minStep || n.step > maxStep) };
    });
    set({ song: newSong, ...undo });
  },

  pasteAtStep: (targetStep) => {
    const state = get();
    const { clipboard, song, activeChannel } = state;
    if (!clipboard || clipboard.length === 0) return;
    const undo = pushUndo(state);
    const newNotes = clipboard
      .map((n) => ({ ...n, step: n.step + targetStep }))
      .filter((n) => n.step < song.totalSteps);
    const pastePositions = new Set(newNotes.map((n) => `${n.pitch}-${n.step}`));
    const newSong = { ...song, updatedAt: Date.now() };
    newSong.tracks = newSong.tracks.map((track) => {
      if (track.channel !== activeChannel) return track;
      const filtered = track.notes.filter((n) => !pastePositions.has(`${n.pitch}-${n.step}`));
      return { ...track, notes: [...filtered, ...newNotes] };
    });
    set({ song: newSong, ...undo });
  },

  // Mute/Solo
  toggleMute: (channel) => {
    set((state) => {
      const newMuted = new Set(state.mutedChannels);
      if (newMuted.has(channel)) {
        newMuted.delete(channel);
      } else {
        newMuted.add(channel);
      }
      return { mutedChannels: newMuted };
    });
  },

  toggleSolo: (channel) => {
    set((state) => ({
      soloChannel: state.soloChannel === channel ? null : channel,
    }));
  },

  hasNote: (channel, pitch, step) => {
    const track = get().song.tracks.find((t) => t.channel === channel);
    if (!track) return false;
    return track.notes.some((n) => n.pitch === pitch && n.step === step);
  },

  getTrack: (channel) => {
    return get().song.tracks.find((t) => t.channel === channel)!;
  },
}));
