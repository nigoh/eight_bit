import { useCallback, useEffect } from 'react';
import { useSongStore } from '../../store/songStore';
import { sequencer } from '../../audio/Sequencer';
import { TrackSelector } from './TrackSelector';
import { TransportBar } from './TransportBar';
import { SequencerGrid } from './SequencerGrid';
import { EffectsPanel } from './EffectsPanel';
import { SaveLoadPanel } from '../shared/SaveLoadPanel';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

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
  const mutedChannels = useSongStore((s) => s.mutedChannels);
  const soloChannel = useSongStore((s) => s.soloChannel);

  useKeyboardShortcuts();

  useEffect(() => {
    sequencer.onStep((step) => {
      setCurrentStep(step);
    });
  }, [setCurrentStep]);

  // Sync mute/solo to sequencer
  useEffect(() => {
    sequencer.setMutedChannels(mutedChannels);
  }, [mutedChannels]);

  useEffect(() => {
    sequencer.setSoloChannel(soloChannel);
  }, [soloChannel]);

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
      <div style={{
        display: 'flex',
        gap: 'var(--spacing-sm)',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}>
        <TrackSelector activeChannel={activeChannel} onSelect={setActiveChannel} />
      </div>

      <TransportBar
        isPlaying={isPlaying}
        isLooping={sequencer.looping}
        bpm={song.bpm}
        songName={song.name}
        song={song}
        onPlay={handlePlay}
        onStop={handleStop}
        onToggleLoop={handleToggleLoop}
        onBpmChange={setBpm}
        onSongNameChange={setSongName}
      />

      <EffectsPanel activeChannel={activeChannel} />

      <SequencerGrid activeChannel={activeChannel} currentStep={currentStep} />

      <SaveLoadPanel />
    </div>
  );
}
