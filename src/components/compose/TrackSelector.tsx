import type { ChannelType } from '../../types';
import { CHANNELS, CHANNEL_NAMES, CHANNEL_COLORS } from '../../constants';
import { useSongStore } from '../../store/songStore';
import { PixelButton } from '../PixelButton';

interface TrackSelectorProps {
  activeChannel: ChannelType;
  onSelect: (channel: ChannelType) => void;
}

export function TrackSelector({ activeChannel, onSelect }: TrackSelectorProps) {
  const mutedChannels = useSongStore((s) => s.mutedChannels);
  const soloChannel = useSongStore((s) => s.soloChannel);
  const toggleMute = useSongStore((s) => s.toggleMute);
  const toggleSolo = useSongStore((s) => s.toggleSolo);

  return (
    <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
      {CHANNELS.map((ch) => {
        const isMuted = mutedChannels.has(ch);
        const isSoloed = soloChannel === ch;
        return (
          <div key={ch} style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            <PixelButton
              size="sm"
              active={activeChannel === ch}
              color={CHANNEL_COLORS[ch]}
              onClick={() => onSelect(ch)}
              style={{ opacity: isMuted ? 0.4 : 1 }}
            >
              {CHANNEL_NAMES[ch]}
            </PixelButton>
            <button
              onClick={() => toggleMute(ch)}
              title="Mute"
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '7px',
                width: '18px',
                height: '18px',
                border: `1px solid ${isMuted ? 'var(--color-accent)' : 'var(--color-border)'}`,
                backgroundColor: isMuted ? 'var(--color-accent)' : 'transparent',
                color: isMuted ? 'var(--color-bg)' : 'var(--color-text-dim)',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              M
            </button>
            <button
              onClick={() => toggleSolo(ch)}
              title="Solo"
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: '7px',
                width: '18px',
                height: '18px',
                border: `1px solid ${isSoloed ? CHANNEL_COLORS[ch] : 'var(--color-border)'}`,
                backgroundColor: isSoloed ? CHANNEL_COLORS[ch] : 'transparent',
                color: isSoloed ? 'var(--color-bg)' : 'var(--color-text-dim)',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              S
            </button>
          </div>
        );
      })}
    </div>
  );
}
