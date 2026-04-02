import { useCallback, useEffect } from 'react';
import { useSongStore } from '../../store/songStore';
import { sequencer } from '../../audio/Sequencer';
import { TrackSelector } from './TrackSelector';
import { TransportBar } from './TransportBar';
import { SequencerGrid } from './SequencerGrid';
import { SaveLoadPanel } from '../shared/SaveLoadPanel';

export function ComposeView() {
  const song = useSongStore((s) => s.song);
  const activeChannel = useSongStore((s) => s.activeChannel);
  const isPlaying = useSongStore((s) => s.isPlaying);
  const currentStep = useSongStore((s) => s.currentStep);
  const setActiveChannel = useSongStore((s) => s.setActiveChannel);
  const setBpm = useSongStore((s) => s.setBpm);
  const setSongName = useSongStore((s) => s.setSongName);
  const setPlaying = useSongStore((s) => s.setPlaying);
  const setCurrentStep = useSongStore((s) => s.setCurrentStep);

  // Set up sequencer step callback
  useEffect(() => {
    sequencer.onStep((step) => {
      setCurrentStep(step);
    });
  }, [setCurrentStep]);

  const handlePlay = useCallback(() => {
    setPlaying(true);
    sequencer.start(song);
  }, [song, setPlaying]);

  const handleStop = useCallback(() => {
    setPlaying(false);
    sequencer.stop();
  }, [setPlaying]);

  const handleToggleLoop = useCallback(() => {
    sequencer.setLooping(!sequencer.looping);
  }, []);

  // Stop sequencer when unmounting
  useEffect(() => {
    return () => {
      sequencer.stop();
      setPlaying(false);
    };
  }, [setPlaying]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-sm)',
    }}>
      {/* Top controls */}
      <div style={{
        display: 'flex',
        gap: 'var(--spacing-sm)',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}>
        <TrackSelector activeChannel={activeChannel} onSelect={setActiveChannel} />
      </div>

      {/* Transport */}
      <TransportBar
        isPlaying={isPlaying}
        isLooping={sequencer.looping}
        bpm={song.bpm}
        songName={song.name}
        onPlay={handlePlay}
        onStop={handleStop}
        onToggleLoop={handleToggleLoop}
        onBpmChange={setBpm}
        onSongNameChange={setSongName}
      />

      {/* Sequencer Grid */}
      <SequencerGrid activeChannel={activeChannel} currentStep={currentStep} />

      {/* Save/Load */}
      <SaveLoadPanel />
    </div>
  );
}
