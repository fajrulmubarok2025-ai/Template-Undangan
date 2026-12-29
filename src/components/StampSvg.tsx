import { useMemo } from 'react';
import type { StampShape } from '../types';
import { buildStampSvgMarkup } from '../lib/imageUtils';

interface StampSvgProps {
  shape: StampShape;
  color: string;
  topText: string;
  bottomText: string;
  centerText: string;
  customDataUrl?: string;
  size?: number;
  className?: string;
}

export function StampSvg({
  shape,
  color,
  topText,
  bottomText,
  centerText,
  customDataUrl,
  size = 112,
  className = '',
}: StampSvgProps) {
  const dataUri = useMemo(() => {
    const svg = buildStampSvgMarkup({ shape, color, topText, bottomText, centerText });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [shape, color, topText, bottomText, centerText]);

  if (customDataUrl) {
    return (
      <img
        src={customDataUrl}
        alt="Stempel Instansi"
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className={`object-contain opacity-85 mix-blend-multiply select-none pointer-events-none ${className}`}
      />
    );
  }

  return (
    <img
      src={dataUri}
      alt="Stempel Instansi"
      style={{
        width: shape === 'rect' ? size * 1.28 : size,
        height: shape === 'rect' ? size * 0.56 : shape === 'oval' ? size * 0.72 : size,
      }}
      className={`object-contain opacity-80 mix-blend-multiply select-none pointer-events-none ${className}`}
    />
  );
}
