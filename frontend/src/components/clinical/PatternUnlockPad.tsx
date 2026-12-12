'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface PatternUnlockPadProps {
  size?: number;
  initialPattern?: number[];
  onPatternComplete: (dots: number[]) => void;
  onPatternChange?: (dots: number[]) => void;
  isError?: boolean;
  disabled?: boolean;
}

interface GridDot {
  id: number;
  x: number;
  y: number;
}

// Intermediate dots bridging when jumping across grid lines
const INTERMEDIATES: Record<string, number> = {
  '1-3': 2, '3-1': 2,
  '4-6': 5, '6-4': 5,
  '7-9': 8, '9-7': 8,
  '1-7': 4, '7-1': 4,
  '2-8': 5, '8-2': 5,
  '3-9': 6, '9-3': 6,
  '1-9': 5, '9-1': 5,
  '3-7': 5, '7-3': 5,
};

export function PatternUnlockPad({
  size = 240,
  initialPattern = [],
  onPatternComplete,
  onPatternChange,
  isError = false,
  disabled = false,
}: PatternUnlockPadProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedDots, setSelectedDots] = useState<number[]>(initialPattern);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentCoord, setCurrentCoord] = useState<{ x: number; y: number } | null>(null);

  // Synchronous refs to prevent React state closure lag during rapid finger gestures
  const dotsRef = useRef<number[]>(initialPattern);
  const isDrawingRef = useRef<boolean>(false);
  const pointerIdRef = useRef<number | null>(null);

  // Sync initialPattern when changed by parent
  useEffect(() => {
    setSelectedDots(initialPattern);
    dotsRef.current = initialPattern;
  }, [initialPattern]);

  // Compute 9 dot coordinates for the given size
  const padding = size * 0.16;
  const step = (size - padding * 2) / 2;

  const dots: GridDot[] = [
    { id: 1, x: padding, y: padding },
    { id: 2, x: padding + step, y: padding },
    { id: 3, x: padding + step * 2, y: padding },
    { id: 4, x: padding, y: padding + step },
    { id: 5, x: padding + step, y: padding + step },
    { id: 6, x: padding + step * 2, y: padding + step },
    { id: 7, x: padding, y: padding + step * 2 },
    { id: 8, x: padding + step, y: padding + step * 2 },
    { id: 9, x: padding + step * 2, y: padding + step * 2 },
  ];

  // Generous magnetic hit radius: 62% of step ensures zero dead zones between dots
  const hitRadius = step * 0.62;

  const getDotFromClientCoords = useCallback(
    (clientX: number, clientY: number): { dot: GridDot | null; relX: number; relY: number } => {
      if (!containerRef.current) return { dot: null, relX: 0, relY: 0 };
      const rect = containerRef.current.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;

      let closest: GridDot | null = null;
      let minDist = hitRadius;

      for (const d of dots) {
        const dist = Math.hypot(d.x - relX, d.y - relY);
        if (dist <= minDist) {
          minDist = dist;
          closest = d;
        }
      }

      return {
        dot: closest,
        relX: Math.max(0, Math.min(size, relX)),
        relY: Math.max(0, Math.min(size, relY)),
      };
    },
    [dots, hitRadius, size]
  );

  // Helper to append dot + any bridge dot synchronously
  const registerDot = useCallback(
    (dotId: number) => {
      if (dotsRef.current.includes(dotId)) return;

      const current = dotsRef.current;
      const next = [...current];

      if (next.length > 0) {
        const lastId = next[next.length - 1];
        const key = `${lastId}-${dotId}`;
        const mid = INTERMEDIATES[key];
        if (mid && !next.includes(mid)) {
          next.push(mid);
        }
      }

      next.push(dotId);
      dotsRef.current = next;
      setSelectedDots(next);

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(25);
      }

      if (onPatternChange) {
        onPatternChange(next);
      }
    },
    [onPatternChange]
  );

  // Pointer Down (Touch or Mouse)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerIdRef.current = e.pointerId;
    } catch {}

    isDrawingRef.current = true;
    setIsDrawing(true);

    const { dot, relX, relY } = getDotFromClientCoords(e.clientX, e.clientY);
    setCurrentCoord({ x: relX, y: relY });

    if (dot) {
      dotsRef.current = [dot.id];
      setSelectedDots([dot.id]);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(25);
      }
      if (onPatternChange) {
        onPatternChange([dot.id]);
      }
    } else {
      dotsRef.current = [];
      setSelectedDots([]);
    }
  };

  // Pointer Move (High-frequency 60fps tracking)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || disabled) return;
    e.preventDefault();

    const { dot, relX, relY } = getDotFromClientCoords(e.clientX, e.clientY);
    setCurrentCoord({ x: relX, y: relY });

    if (dot && !dotsRef.current.includes(dot.id)) {
      registerDot(dot.id);
    }
  };

  // Pointer Up / Pointer End
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || disabled) return;
    e.preventDefault();

    try {
      if (pointerIdRef.current !== null) {
        e.currentTarget.releasePointerCapture(pointerIdRef.current);
      }
    } catch {}

    isDrawingRef.current = false;
    setIsDrawing(false);
    setCurrentCoord(null);
    pointerIdRef.current = null;

    const completed = [...dotsRef.current];
    onPatternComplete(completed);
  };

  // Touch fallback handlers for older Android WebViews
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (disabled || e.touches.length === 0) return;
    e.preventDefault();
    const touch = e.touches[0];
    isDrawingRef.current = true;
    setIsDrawing(true);

    const { dot, relX, relY } = getDotFromClientCoords(touch.clientX, touch.clientY);
    setCurrentCoord({ x: relX, y: relY });

    if (dot) {
      dotsRef.current = [dot.id];
      setSelectedDots([dot.id]);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(25);
      }
      if (onPatternChange) {
        onPatternChange([dot.id]);
      }
    } else {
      dotsRef.current = [];
      setSelectedDots([]);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || disabled || e.touches.length === 0) return;
    e.preventDefault();
    const touch = e.touches[0];

    const { dot, relX, relY } = getDotFromClientCoords(touch.clientX, touch.clientY);
    setCurrentCoord({ x: relX, y: relY });

    if (dot && !dotsRef.current.includes(dot.id)) {
      registerDot(dot.id);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDrawingRef.current || disabled) return;
    e.preventDefault();

    isDrawingRef.current = false;
    setIsDrawing(false);
    setCurrentCoord(null);

    const completed = [...dotsRef.current];
    onPatternComplete(completed);
  };

  // Color schemes
  const strokeColor = isError ? '#ef4444' : '#10b981';
  const glowColor = isError ? 'rgba(239, 68, 68, 0.45)' : 'rgba(16, 185, 129, 0.35)';

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      className="relative mx-auto rounded-3xl bg-slate-950 border-2 border-slate-700/80 shadow-2xl select-none touch-none cursor-crosshair overflow-hidden"
    >
      {/* SVG Vector Connections */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <filter id="pattern-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Drawn connecting lines */}
        {selectedDots.length > 1 && (
          <polyline
            points={selectedDots
              .map((id) => {
                const d = dots.find((item) => item.id === id);
                return `${d?.x},${d?.y}`;
              })
              .join(' ')}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#pattern-glow)"
          />
        )}

        {/* Rubber-band tracking line to touch position */}
        {isDrawing && selectedDots.length > 0 && currentCoord && (
          <line
            x1={dots.find((d) => d.id === selectedDots[selectedDots.length - 1])?.x}
            y1={dots.find((d) => d.id === selectedDots[selectedDots.length - 1])?.y}
            x2={currentCoord.x}
            y2={currentCoord.y}
            stroke={isError ? '#ef4444' : '#38bdf8'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
        )}
      </svg>

      {/* The 9 Interactive Dots */}
      {dots.map((dot) => {
        const indexInPattern = selectedDots.indexOf(dot.id);
        const isSelected = indexInPattern !== -1;

        return (
          <div
            key={dot.id}
            style={{
              left: `${dot.x}px`,
              top: `${dot.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute rounded-full transition-all duration-100 flex items-center justify-center pointer-events-none ${
              isSelected ? 'w-12 h-12 scale-110' : 'w-8 h-8'
            }`}
          >
            {/* Outer halo when active */}
            {isSelected && (
              <div
                style={{ backgroundColor: glowColor, borderColor: strokeColor }}
                className="absolute inset-0 rounded-full border-2 animate-in zoom-in-75 duration-100 shadow-lg"
              />
            )}

            {/* Core dot with order number badge */}
            <div
              className={`rounded-full flex items-center justify-center transition-all duration-100 ${
                isSelected
                  ? isError
                    ? 'w-6 h-6 bg-rose-500 text-white font-black text-[10px] shadow-[0_0_12px_#ef4444]'
                    : 'w-6 h-6 bg-emerald-500 text-white font-black text-[10px] shadow-[0_0_12px_#10b981]'
                  : 'w-3 h-3 bg-slate-400/90 border border-slate-500 shadow-sm'
              }`}
            >
              {isSelected && <span>{indexInPattern + 1}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
