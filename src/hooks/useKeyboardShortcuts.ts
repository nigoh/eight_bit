import { useEffect } from 'react';
import { useSongStore } from '../store/songStore';
import { sequencer } from '../audio/Sequencer';

export function useKeyboardShortcuts() {
  const setActiveChannel = useSongStore((s) => s.setActiveChannel);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const state = useSongStore.getState();

      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isPlaying) {
          state.setPlaying(false);
          sequencer.stop();
        } else {
          state.setPlaying(true);
          sequencer.start(state.song);
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        state.undo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        state.redo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        state.copySelection();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
        e.preventDefault();
        state.cutSelection();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        state.pasteAtStep(state.selectionStart ?? state.currentStep);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        state.save();
        return;
      }

      switch (e.key) {
        case '1': setActiveChannel('square1'); break;
        case '2': setActiveChannel('square2'); break;
        case '3': setActiveChannel('triangle'); break;
        case '4': setActiveChannel('noise'); break;
        case '5': setActiveChannel('sawtooth'); break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setActiveChannel]);
}
