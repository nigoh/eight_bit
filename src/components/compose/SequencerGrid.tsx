import { useCallback, useMemo } from 'react';
import type { ChannelType } from '../../types';
import {
  MIN_MIDI_NOTE,
  MAX_MIDI_NOTE,
  TOTAL_STEPS,
  STEPS_PER_BEAT,
  CHANNEL_COLORS,
  NOISE_NAMES,
  NOISE_COUNT,
  midiToName,
} from '../../constants';
import { useSongStore } from '../../store/songStore';
import { audioEngine } from '../../audio/AudioEngine';

interface SequencerGridProps {
  activeChannel: ChannelType;
  currentStep: number;
}

export function SequencerGrid({ activeChannel, currentStep }: SequencerGridProps) {
  const toggleNote = useSongStore((s) => s.toggleNote);
  const hasNote = useSongStore((s) => s.hasNote);
  const isPlaying = useSongStore((s) => s.isPlaying);
  const selectionStart = useSongStore((s) => s.selectionStart);
  const selectionEnd = useSongStore((s) => s.selectionEnd);
  const setSelection = useSongStore((s) => s.setSelection);

  const isNoiseChannel = activeChannel === 'noise';
  const rows = isNoiseChannel ? NOISE_COUNT : (MAX_MIDI_NOTE - MIN_MIDI_NOTE + 1);
  const channelColor = CHANNEL_COLORS[activeChannel];

  const selMin = selectionStart !== null && selectionEnd !== null
    ? Math.min(selectionStart, selectionEnd) : null;
  const selMax = selectionStart !== null && selectionEnd !== null
    ? Math.max(selectionStart, selectionEnd) : null;

  const pitchList = useMemo(() => {
    if (isNoiseChannel) {
      return Array.from({ length: NOISE_COUNT }, (_, i) => NOISE_COUNT - 1 - i);
    }
    return Array.from({ length: rows }, (_, i) => MAX_MIDI_NOTE - i);
  }, [isNoiseChannel, rows]);

  const handleCellClick = useCallback((pitch: number, step: number, shiftKey: boolean) => {
    if (shiftKey) {
      // Range selection
      const start = selectionStart ?? step;
      setSelection(start, step);
      return;
    }
    toggleNote(activeChannel, pitch, step);
    audioEngine.previewNote(activeChannel, pitch);
  }, [activeChannel, toggleNote, selectionStart, setSelection]);

  return (
    <div style={{
      display: 'flex',
      overflow: 'auto',
      flex: 1,
      backgroundColor: 'var(--color-bg)',
    }}>
      {/* Piano roll labels */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        borderRight: '2px solid var(--color-border)',
        position: 'sticky',
        left: 0,
        zIndex: 2,
        backgroundColor: 'var(--color-bg-light)',
      }}>
        {pitchList.map((pitch) => (
          <div
            key={pitch}
            style={{
              height: 'var(--grid-cell-size)',
              width: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 'var(--spacing-xs)',
              fontSize: '7px',
              color: 'var(--color-text-dim)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            {isNoiseChannel ? NOISE_NAMES[pitch] : midiToName(pitch)}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateRows: `repeat(${rows}, var(--grid-cell-size))`,
        gridTemplateColumns: `repeat(${TOTAL_STEPS}, var(--grid-cell-size))`,
        gap: 'var(--grid-gap)',
        padding: 'var(--grid-gap)',
      }}>
        {pitchList.map((pitch) =>
          Array.from({ length: TOTAL_STEPS }, (_, step) => {
            const active = hasNote(activeChannel, pitch, step);
            const isBeatStart = step % STEPS_PER_BEAT === 0;
            const isBarStart = step % (STEPS_PER_BEAT * 4) === 0;
            const isCurrentStep = isPlaying && step === currentStep;
            const isSelected = selMin !== null && selMax !== null && step >= selMin && step <= selMax;

            return (
              <div
                key={`${pitch}-${step}`}
                onClick={(e) => handleCellClick(pitch, step, e.shiftKey)}
                style={{
                  width: 'var(--grid-cell-size)',
                  height: 'var(--grid-cell-size)',
                  backgroundColor: active
                    ? channelColor
                    : isSelected
                      ? 'rgba(233, 69, 96, 0.2)'
                      : isCurrentStep
                        ? 'rgba(233, 69, 96, 0.3)'
                        : isBarStart
                          ? 'rgba(255,255,255,0.08)'
                          : isBeatStart
                            ? 'rgba(255,255,255,0.04)'
                            : 'var(--color-bg-light)',
                  border: `1px solid ${
                    isSelected ? 'rgba(233, 69, 96, 0.5)'
                    : isCurrentStep ? 'var(--color-accent)'
                    : 'rgba(255,255,255,0.05)'
                  }`,
                  cursor: 'pointer',
                  transition: 'background-color 0.05s',
                  boxShadow: active ? `0 0 4px ${channelColor}` : 'none',
                }}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
