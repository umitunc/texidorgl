import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface LiquidSliderProps {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  width?: number;
  onChange: (value: number) => void;
}

/**
 * uxiGL-compatible Liquid Glass Capsule Slider with direct numeric input
 * (zero external dependencies, zero native spinner chrome).
 */
export const LiquidSlider: React.FC<LiquidSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  width = 88,
  onChange,
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const clamped = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  const [draft, setDraft] = useState<string>(String(clamped));

  useEffect(() => {
    setDraft(String(clamped));
  }, [clamped]);

  const commitValue = useCallback(
    (rawNum: number) => {
      if (!Number.isFinite(rawNum)) {
        setDraft(String(clamped));
        return;
      }
      const next = Math.min(max, Math.max(min, Number(rawNum.toFixed(step < 1 ? 2 : 0))));
      setDraft(String(next));
      onChange(next);
    },
    [clamped, max, min, onChange, step]
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = railRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const raw = min + ratio * (max - min);
      const stepped = Math.round(raw / step) * step;
      commitValue(stepped);
    },
    [min, max, step, commitValue]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromClientX(e.clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitValue(clamped + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitValue(clamped - step);
    }
  };

  return (
    <div className="tx-lslider-wrap">
      {label && <span className="tx-lslider-label">{label}</span>}
      <div
        ref={railRef}
        role="slider"
        tabIndex={0}
        aria-label={label || 'Slider'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        className="tx-lslider-container"
        style={{ width }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
      >
        <div className="tx-lslider-rail">
          <div className="tx-lslider-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="tx-lslider-thumb" style={{ left: `${pct}%` }} />
      </div>
      <span className="tx-lslider-valbox">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`${label || 'Value'} input`}
          className="tx-lslider-input"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const parsed = Number(e.target.value);
            if (e.target.value.trim() !== '' && Number.isFinite(parsed)) {
              onChange(Math.min(max, Math.max(min, parsed)));
            }
          }}
          onBlur={() => commitValue(Number(draft))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commitValue(Number(draft));
              e.currentTarget.blur();
            }
          }}
        />
        {unit && <span className="tx-lslider-unit">{unit}</span>}
      </span>
    </div>
  );
};
