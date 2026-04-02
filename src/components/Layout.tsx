import type { ReactNode } from 'react';
import type { AppMode } from '../types';
import { ModeSelector } from './ModeSelector';

interface LayoutProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  children: ReactNode;
}

export function Layout({ mode, onModeChange, children }: LayoutProps) {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--color-bg)',
    }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--spacing-sm) var(--spacing-md)',
        borderBottom: '3px solid var(--color-border)',
        backgroundColor: 'var(--color-bg-light)',
        flexShrink: 0,
      }}>
        <h1 style={{
          fontSize: 'var(--font-size-lg)',
          color: 'var(--color-accent)',
          textShadow: '2px 2px 0 var(--color-border)',
          letterSpacing: '2px',
        }}>
          8BIT STUDIO
        </h1>
        <ModeSelector mode={mode} onModeChange={onModeChange} />
      </header>

      {/* Main content */}
      <main style={{
        flex: 1,
        overflow: 'hidden',
        position: 'relative',
      }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{
        padding: 'var(--spacing-xs) var(--spacing-md)',
        borderTop: '2px solid var(--color-border)',
        backgroundColor: 'var(--color-bg-light)',
        fontSize: 'var(--font-size-xs)',
        color: 'var(--color-text-dim)',
        textAlign: 'center',
        flexShrink: 0,
      }}>
        {mode === 'play' ? 'D F G J K - HIT THE NOTES!' : 'SPACE=PLAY 1-5=TRACK SHIFT+CLICK=SELECT CTRL+C/V=COPY/PASTE'}
      </footer>
    </div>
  );
}
