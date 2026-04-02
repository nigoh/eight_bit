import type { Song } from '../types';

const STORAGE_KEY = '8bit_studio_songs';
const SCHEMA_VERSION = 1;

interface StorageData {
  version: number;
  songs: Song[];
}

function getStorageData(): StorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: SCHEMA_VERSION, songs: [] };
    const data = JSON.parse(raw) as StorageData;
    return data;
  } catch {
    return { version: SCHEMA_VERSION, songs: [] };
  }
}

function setStorageData(data: StorageData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveSong(song: Song): void {
  const data = getStorageData();
  const index = data.songs.findIndex((s) => s.id === song.id);
  if (index >= 0) {
    data.songs[index] = song;
  } else {
    data.songs.push(song);
  }
  setStorageData(data);
}

export function loadSong(id: string): Song | null {
  const data = getStorageData();
  return data.songs.find((s) => s.id === id) ?? null;
}

export function listSongs(): { id: string; name: string }[] {
  const data = getStorageData();
  return data.songs.map((s) => ({ id: s.id, name: s.name }));
}

export function deleteSong(id: string): void {
  const data = getStorageData();
  data.songs = data.songs.filter((s) => s.id !== id);
  setStorageData(data);
}
