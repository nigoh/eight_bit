import { useGameStore, getGrade } from '../../store/gameStore';
import { PixelButton } from '../PixelButton';

interface ResultsScreenProps {
  onBack: () => void;
  onRetry: () => void;
}

export function ResultsScreen({ onBack, onRetry }: ResultsScreenProps) {
  const score = useGameStore((s) => s.score);
  const maxCombo = useGameStore((s) => s.maxCombo);
  const judgments = useGameStore((s) => s.judgments);
  const totalNotes = useGameStore((s) => s.totalNotes);
  const state = useGameStore.getState();
  const grade = getGrade(state);

  const gradeColors: Record<string, string> = {
    S: '#FFD700',
    A: '#00FF00',
    B: '#00BFFF',
    C: '#FF8800',
    D: '#FF4444',
  };

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(10, 10, 26, 0.95)',
      zIndex: 20,
      gap: 'var(--spacing-lg)',
    }}>
      <h2 style={{
        fontSize: 'var(--font-size-xl)',
        color: 'var(--color-accent)',
        textShadow: '3px 3px 0 rgba(0,0,0,0.8)',
      }}>
        RESULTS
      </h2>

      {/* Grade */}
      <div style={{
        fontSize: '48px',
        color: gradeColors[grade] || '#FFFFFF',
        textShadow: `0 0 20px ${gradeColors[grade] || '#FFFFFF'}`,
      }}>
        {grade}
      </div>

      {/* Score */}
      <div style={{
        fontSize: 'var(--font-size-lg)',
        color: 'var(--color-text)',
      }}>
        SCORE: {score.toLocaleString()}
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'auto auto',
        gap: 'var(--spacing-sm) var(--spacing-lg)',
        fontSize: 'var(--font-size-sm)',
      }}>
        <span style={{ color: 'var(--color-perfect)' }}>PERFECT</span>
        <span>{judgments.perfect}</span>
        <span style={{ color: 'var(--color-great)' }}>GREAT</span>
        <span>{judgments.great}</span>
        <span style={{ color: 'var(--color-good)' }}>GOOD</span>
        <span>{judgments.good}</span>
        <span style={{ color: 'var(--color-miss)' }}>MISS</span>
        <span>{judgments.miss}</span>
        <span style={{ color: 'var(--color-text-dim)' }}>MAX COMBO</span>
        <span>{maxCombo}</span>
        <span style={{ color: 'var(--color-text-dim)' }}>TOTAL</span>
        <span>{totalNotes}</span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-md)' }}>
        <PixelButton onClick={onRetry}>RETRY</PixelButton>
        <PixelButton variant="secondary" onClick={onBack}>BACK</PixelButton>
      </div>
    </div>
  );
}
