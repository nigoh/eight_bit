import type { ButtonHTMLAttributes } from 'react';

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  color?: string;
}

export function PixelButton({
  variant = 'primary',
  size = 'md',
  active = false,
  color,
  style,
  children,
  ...props
}: PixelButtonProps) {
  const baseStyle: React.CSSProperties = {
    fontFamily: 'var(--font-pixel)',
    border: '3px solid',
    borderRadius: 0,
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    transition: 'all 0.1s',
    imageRendering: 'pixelated' as const,
    ...getSizeStyles(size),
    ...getVariantStyles(variant, active, color),
    ...style,
  };

  return (
    <button style={baseStyle} {...props}>
      {children}
    </button>
  );
}

function getSizeStyles(size: string): React.CSSProperties {
  switch (size) {
    case 'sm':
      return { fontSize: 'var(--font-size-xs)', padding: '4px 8px' };
    case 'lg':
      return { fontSize: 'var(--font-size-lg)', padding: '12px 24px' };
    default:
      return { fontSize: 'var(--font-size-sm)', padding: '8px 16px' };
  }
}

function getVariantStyles(variant: string, active: boolean, color?: string): React.CSSProperties {
  if (color) {
    return {
      backgroundColor: active ? color : 'transparent',
      borderColor: color,
      color: active ? 'var(--color-bg)' : color,
    };
  }

  switch (variant) {
    case 'secondary':
      return {
        backgroundColor: active ? 'var(--color-border)' : 'transparent',
        borderColor: 'var(--color-border)',
        color: 'var(--color-text)',
      };
    case 'danger':
      return {
        backgroundColor: active ? 'var(--color-accent)' : 'transparent',
        borderColor: 'var(--color-accent)',
        color: active ? 'var(--color-bg)' : 'var(--color-accent)',
      };
    default:
      return {
        backgroundColor: active ? 'var(--color-accent)' : 'transparent',
        borderColor: 'var(--color-accent)',
        color: active ? 'var(--color-bg)' : 'var(--color-accent)',
      };
  }
}
