import { useState, useCallback } from 'react';
import type { AppMode } from './types';
import { Layout } from './components/Layout';
import { ComposeView } from './components/compose/ComposeView';
import { PlayView } from './components/play/PlayView';
import { audioEngine } from './audio/AudioEngine';
import { initializePresets } from './utils/storage';
import { useSongStore } from './store/songStore';

function App() {
  const [mode, setMode] = useState<AppMode>('compose');
  const [audioInitialized, setAudioInitialized] = useState(false);

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode);
  }, []);

  const handleInitAudio = useCallback(() => {
    audioEngine.resume();
    initializePresets();
    useSongStore.getState().refreshSavedList();
    setAudioInitialized(true);
  }, []);

  if (!audioInitialized) {
    return (
      <div
        onClick={handleInitAudio}
        style={{
          width: '100%',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-bg)',
          cursor: 'pointer',
          gap: '24px',
        }}
      >
        <h1 style={{
          fontFamily: 'var(--font-pixel)',
          fontSize: '32px',
          color: 'var(--color-accent)',
          textShadow: '3px 3px 0 rgba(0,0,0,0.8)',
          letterSpacing: '4px',
        }}>
          8BIT STUDIO
        </h1>
        <p style={{
          fontFamily: 'var(--font-pixel)',
          fontSize: '10px',
          color: 'var(--color-text-dim)',
          animation: 'blink 1s infinite',
        }}>
          CLICK TO START
        </p>
        <style>{`
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Layout mode={mode} onModeChange={handleModeChange}>
      {mode === 'compose' ? (
        <ComposeView />
      ) : (
        <PlayView onBackToCompose={() => setMode('compose')} />
      )}
    </Layout>
  );
}

export default App;
