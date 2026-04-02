import { useState } from 'react';
import type { Song } from '../../types';
import { PixelButton } from '../PixelButton';
import { MIN_BPM, MAX_BPM } from '../../constants';
import { exportWav } from '../../audio/WavExporter';

interface TransportBarProps {
  isPlaying: boolean;
  isLooping: boolean;
  bpm: number;
  songName: string;
  song: Song;
  onPlay: () => void;
  onStop: () => void;
  onToggleLoop: () => void;
  onBpmChange: (bpm: number) => void;
  onSongNameChange: (name: string) => void;
}

export function TransportBar({
  isPlaying,
  isLooping,
  bpm,
  songName,
  song,
  onPlay,
  onStop,
  onToggleLoop,
  onBpmChange,
  onSongNameChange,
}: TransportBarProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportWav(song);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-md)',
      padding: 'var(--spacing-sm)',
      backgroundColor: 'var(--color-bg-panel)',
      border: '2px solid var(--color-border)',
      flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)' }}>
        <PixelButton
          size="sm"
          active={isPlaying}
          onClick={isPlaying ? onStop : onPlay}
        >
          {isPlaying ? '■ STOP' : '▶ PLAY'}
        </PixelButton>
        <PixelButton
          size="sm"
          variant="secondary"
          active={isLooping}
          onClick={onToggleLoop}
        >
          ↻ LOOP
        </PixelButton>
        <PixelButton
          size="sm"
          variant="secondary"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? '...' : '↓ WAV'}
        </PixelButton>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-dim)' }}>
          BPM
        </span>
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={bpm}
          onChange={(e) => onBpmChange(Number(e.target.value))}
          style={{ width: '80px', accentColor: 'var(--color-accent)' }}
        />
        <span style={{
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-accent)',
          minWidth: '30px',
        }}>
          {bpm}
        </span>
      </div>

      <input
        type="text"
        value={songName}
        onChange={(e) => onSongNameChange(e.target.value)}
        style={{
          backgroundColor: 'var(--color-bg)',
          border: '2px solid var(--color-border)',
          color: 'var(--color-text)',
          padding: '4px 8px',
          fontSize: 'var(--font-size-xs)',
          width: '120px',
        }}
        placeholder="Song name"
      />
    </div>
  );
}
