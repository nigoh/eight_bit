import { useSongStore } from '../../store/songStore';
import { PixelButton } from '../PixelButton';

export function SaveLoadPanel() {
  const save = useSongStore((s) => s.save);
  const load = useSongStore((s) => s.load);
  const deleteSaved = useSongStore((s) => s.deleteSaved);
  const newSong = useSongStore((s) => s.newSong);
  const savedSongs = useSongStore((s) => s.savedSongs);
  const clearTrack = useSongStore((s) => s.clearTrack);
  const activeChannel = useSongStore((s) => s.activeChannel);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      padding: 'var(--spacing-sm)',
      backgroundColor: 'var(--color-bg-panel)',
      border: '2px solid var(--color-border)',
      flexWrap: 'wrap',
    }}>
      <PixelButton size="sm" variant="secondary" onClick={() => save()}>
        SAVE
      </PixelButton>
      <PixelButton size="sm" variant="secondary" onClick={() => newSong()}>
        NEW
      </PixelButton>
      <PixelButton size="sm" variant="danger" onClick={() => clearTrack(activeChannel)}>
        CLR TRK
      </PixelButton>

      {savedSongs.length > 0 && (
        <div style={{
          display: 'flex',
          gap: 'var(--spacing-xs)',
          alignItems: 'center',
          marginLeft: 'var(--spacing-sm)',
        }}>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-dim)' }}>
            SAVED:
          </span>
          {savedSongs.map((s) => (
            <div key={s.id} style={{ display: 'flex', gap: '2px' }}>
              <PixelButton size="sm" variant="secondary" onClick={() => load(s.id)}>
                {s.name.slice(0, 8)}
              </PixelButton>
              <PixelButton
                size="sm"
                variant="danger"
                onClick={() => deleteSaved(s.id)}
                style={{ padding: '4px 6px' }}
              >
                ×
              </PixelButton>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
