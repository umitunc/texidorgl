import React from 'react';

export interface TexidorGLLogoProps {
  size?: number;
  className?: string;
  withGlow?: boolean;
}

export const TexidorGLLogo: React.FC<TexidorGLLogoProps> = ({
  size = 34,
  className = '',
  withGlow = false,
}) => {
  const bestSrc = size <= 96 ? '/logo-128.webp' : size <= 256 ? '/logo-256.webp' : '/logo-512.webp';

  return (
    <span
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        userSelect: 'none',
      }}
      className={className}
    >
      <picture style={{ display: 'block', width: size, height: size }}>
        <source
          type="image/webp"
          srcSet="/logo-128.webp 128w, /logo-256.webp 256w, /logo-512.webp 512w"
          sizes={`${size}px`}
        />
        <img
          src={bestSrc}
          alt="TexidorGL Logo"
          width={size}
          height={size}
          draggable={false}
          style={{
            width: size,
            height: size,
            objectFit: 'contain',
            display: 'block',
            filter: withGlow
              ? 'drop-shadow(0 14px 28px rgba(110, 92, 246, 0.32)) drop-shadow(0 4px 12px rgba(244, 114, 106, 0.22))'
              : undefined,
          }}
        />
      </picture>
    </span>
  );
};
