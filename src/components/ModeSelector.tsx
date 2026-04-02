import type { AppMode } from '../types';
import { PixelButton } from './PixelButton';

interface ModeSelectorProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div style={{
      display: 'flex',
      gap: 'var(--spacing-sm)',
    }}>
      <PixelButton
        active={mode === 'compose'}
        onClick={() => onModeChange('compose')}
        size="sm"
      >
        COMPOSE
      </PixelButton>
      <PixelButton
        active={mode === 'play'}
        onClick={() => onModeChange('play')}
        size="sm"
      >
        PLAY
      </PixelButton>
    </div>
  );
}
