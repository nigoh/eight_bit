import type { ChannelType } from '../../types';
import { CHANNELS, CHANNEL_NAMES, CHANNEL_COLORS } from '../../constants';
import { PixelButton } from '../PixelButton';

interface TrackSelectorProps {
  activeChannel: ChannelType;
  onSelect: (channel: ChannelType) => void;
}

export function TrackSelector({ activeChannel, onSelect }: TrackSelectorProps) {
  return (
    <div style={{
      display: 'flex',
      gap: 'var(--spacing-xs)',
    }}>
      {CHANNELS.map((ch) => (
        <PixelButton
          key={ch}
          size="sm"
          active={activeChannel === ch}
          color={CHANNEL_COLORS[ch]}
          onClick={() => onSelect(ch)}
        >
          {CHANNEL_NAMES[ch]}
        </PixelButton>
      ))}
    </div>
  );
}
