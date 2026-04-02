import type { ChannelType, TrackSettings } from '../../types';
import { useSongStore } from '../../store/songStore';
import { PixelButton } from '../PixelButton';
import { CHANNEL_COLORS } from '../../constants';

interface EffectsPanelProps {
  activeChannel: ChannelType;
}

const VIBRATO_PRESET = { depth: 8, rate: 6 };
const ARPEGGIO_PRESET = { semitones: [4, 7] as [number, number] };
const DELAY_PRESET = { time: 0.15, feedback: 0.4, mix: 0.5 };

export function EffectsPanel({ activeChannel }: EffectsPanelProps) {
  const setTrackSettings = useSongStore((s) => s.setTrackSettings);
  const track = useSongStore((s) => s.song.tracks.find((t) => t.channel === activeChannel));

  if (!track || activeChannel === 'noise') return null;

  const settings = track.settings || {};
  const color = CHANNEL_COLORS[activeChannel];
  const hasVibrato = !!settings.vibrato;
  const hasArpeggio = !!settings.arpeggio;
  const hasDelay = !!settings.delay;

  const toggle = (key: keyof TrackSettings, preset: unknown) => {
    const current = settings[key];
    setTrackSettings(activeChannel, { [key]: current ? null : preset });
  };

  // Duty cycle selector for square channels
  const isSquare = activeChannel === 'square1' || activeChannel === 'square2';
  const currentDuty = settings.dutyCycle ?? (activeChannel === 'square1' ? 0.5 : 0.25);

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
      <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-dim)', marginRight: '4px' }}>
        FX:
      </span>

      <PixelButton size="sm" active={hasVibrato} color={color} onClick={() => toggle('vibrato', VIBRATO_PRESET)}>
        VIB
      </PixelButton>
      <PixelButton size="sm" active={hasArpeggio} color={color} onClick={() => toggle('arpeggio', ARPEGGIO_PRESET)}>
        ARP
      </PixelButton>
      <PixelButton size="sm" active={hasDelay} color={color} onClick={() => toggle('delay', DELAY_PRESET)}>
        ECHO
      </PixelButton>

      {isSquare && (
        <>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-dim)', marginLeft: '8px' }}>
            DUTY:
          </span>
          {([0.5, 0.25, 0.125] as const).map((d) => (
            <PixelButton
              key={d}
              size="sm"
              active={currentDuty === d}
              color={color}
              onClick={() => setTrackSettings(activeChannel, { dutyCycle: d })}
            >
              {d === 0.5 ? '50%' : d === 0.25 ? '25%' : '12%'}
            </PixelButton>
          ))}
        </>
      )}
    </div>
  );
}
