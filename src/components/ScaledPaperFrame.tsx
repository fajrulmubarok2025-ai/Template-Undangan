import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ScaledPaperFrameProps {
  baseWidth: number;
  scaleFactor?: number;
  allowOverflowDesktop?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Scales fixed-width archival paper / card canvases cleanly to fit any phone/APK screen width
 * without horizontal scrolling, while keeping authentic proportions and exact layout height.
 */
export function ScaledPaperFrame({
  baseWidth,
  scaleFactor = 1,
  allowOverflowDesktop = false,
  className = '',
  children,
}: ScaledPaperFrameProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(baseWidth);
  const [innerHeight, setInnerHeight] = useState<number>(0);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const measure = () => {
      const nextW = outer.clientWidth;
      if (nextW > 0) setContainerWidth(nextW);
      const nextH = inner.offsetHeight || inner.scrollHeight;
      if (nextH > 0) setInnerHeight(nextH);
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [baseWidth, scaleFactor]);

  const fitScale = Math.min(1, containerWidth / baseWidth);
  const effectiveScale = allowOverflowDesktop
    ? containerWidth < baseWidth
      ? fitScale
      : scaleFactor
    : Math.min(fitScale, scaleFactor);

  const scaledWidth = baseWidth * effectiveScale;
  const scaledHeight = innerHeight > 0 ? Math.ceil(innerHeight * effectiveScale) : undefined;

  return (
    <div ref={outerRef} className={`w-full overflow-hidden ${className}`}>
      <div
        className="mx-auto relative"
        style={{
          width: `${scaledWidth}px`,
          height: scaledHeight ? `${scaledHeight}px` : 'auto',
        }}
      >
        <div
          ref={innerRef}
          style={{
            width: `${baseWidth}px`,
            transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
