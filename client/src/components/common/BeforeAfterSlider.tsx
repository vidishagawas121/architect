import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  afterUrl,
  beforeLabel = 'Before',
  afterLabel = 'After',
}) => {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        data-cursor="DRAG"
        className="relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden select-none bg-[#0D1B2A] group cursor-ew-resize touch-none"
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging || e.buttons === 1) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <img
          src={resolveAssetUrl(afterUrl)}
          alt={afterLabel}
          className="absolute inset-0 w-full h-full object-cover saturate-[0.95] contrast-[1.02] pointer-events-none"
        />
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={resolveAssetUrl(beforeUrl)}
            alt={beforeLabel}
            className="w-full h-full object-cover saturate-[0.92] contrast-[1.02]"
          />
        </div>

        {/* Labels */}
        <span className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-[#0D1B2A]/85 border border-white/15 text-[#F6F7F9] text-[10px] sm:text-[11px] uppercase tracking-[0.18em] px-2.5 py-1 sm:px-3 sm:py-1.5 backdrop-blur-sm">
          {beforeLabel}
        </span>
        <span className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-[#1E4E79]/95 border border-[#8EB4DA]/35 text-white text-[10px] sm:text-[11px] uppercase tracking-[0.18em] px-2.5 py-1 sm:px-3 sm:py-1.5 backdrop-blur-sm">
          {afterLabel}
        </span>

        {/* Divider line & handle */}
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#0D1B2A] flex items-center justify-center shadow-xl">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Mobile-friendly accessible scrub bar */}
      <div className="flex items-center gap-3 px-1 sm:hidden">
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#59677B] shrink-0">
          {beforeLabel}
        </span>
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          aria-label="Compare before and after transformation"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="w-full accent-[#1E4E79] h-2 cursor-pointer"
        />
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#1E4E79] shrink-0">
          {afterLabel}
        </span>
      </div>
    </div>
  );
};
