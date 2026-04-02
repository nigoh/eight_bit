import { useGameStore } from '../../store/gameStore';

export function ScoreDisplay() {
  const score = useGameStore((s) => s.score);
  const combo = useGameStore((s) => s.combo);

  return (
    <div style={{
      position: 'absolute',
      top: 'var(--spacing-md)',
      right: 'var(--spacing-md)',
      textAlign: 'right',
      zIndex: 10,
    }}>
      <div style={{
        fontSize: 'var(--font-size-lg)',
        color: 'var(--color-accent)',
        textShadow: '2px 2px 0 rgba(0,0,0,0.8)',
      }}>
        {score.toLocaleString()}
      </div>
      {combo > 0 && (
        <div style={{
          fontSize: 'var(--font-size-sm)',
          color: combo >= 30 ? 'var(--color-perfect)' : combo >= 10 ? 'var(--color-great)' : 'var(--color-text)',
          textShadow: '1px 1px 0 rgba(0,0,0,0.8)',
          marginTop: 'var(--spacing-xs)',
        }}>
          {combo} COMBO
        </div>
      )}
    </div>
  );
}
