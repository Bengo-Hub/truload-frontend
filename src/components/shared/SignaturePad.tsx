'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import SignaturePadLib from 'signature_pad';
import { Eraser, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface SignaturePadHandle {
  clear: () => void;
  isEmpty: () => boolean;
  /** Trimmed PNG data URL, or null when nothing has been drawn. */
  toDataUrl: () => string | null;
}

interface SignaturePadProps {
  /** Accessible label read out for the drawing area. */
  label?: string;
  disabled?: boolean;
  className?: string;
  /** Canvas height in CSS pixels. The width follows the container. */
  height?: number;
  /** Called after every stroke and on clear with the trimmed PNG data URL (null when empty). */
  onChange?: (dataUrl: string | null) => void;
}

/** Crops the transparent margin around the strokes and returns a PNG data URL. */
function trimCanvas(source: HTMLCanvasElement, padding = 8): string | null {
  const ctx = source.getContext('2d');
  if (!ctx) return null;
  const { width, height } = source;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] !== 0) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) return null;
  left = Math.max(0, left - padding);
  top = Math.max(0, top - padding);
  right = Math.min(width - 1, right + padding);
  bottom = Math.min(height - 1, bottom + padding);
  const out = document.createElement('canvas');
  out.width = right - left + 1;
  out.height = bottom - top + 1;
  out.getContext('2d')?.drawImage(source, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

/**
 * Signature capture built on signature_pad. Works with mouse, touch and stylus (pointer events),
 * keeps strokes when the canvas is resized, and supports Clear and Undo.
 */
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad(
  { label = 'Signature', disabled = false, className, height = 180, onChange },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const padRef = useRef<SignaturePadLib | null>(null);
  const onChangeRef = useRef(onChange);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const emit = useCallback(() => {
    const pad = padRef.current;
    const isEmpty = !pad || pad.isEmpty();
    setEmpty(isEmpty);
    onChangeRef.current?.(isEmpty || !canvasRef.current ? null : trimCanvas(canvasRef.current));
  }, []);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const pad = padRef.current;
    if (!canvas || !pad) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const data = pad.toData();
    canvas.width = canvas.offsetWidth * ratio;
    canvas.height = canvas.offsetHeight * ratio;
    canvas.getContext('2d')?.scale(ratio, ratio);
    pad.clear();
    if (data.length) pad.fromData(data);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pad = new SignaturePadLib(canvas, {
      penColor: '#0f172a',
      minWidth: 0.7,
      maxWidth: 2.4,
    });
    padRef.current = pad;
    pad.addEventListener('endStroke', emit);
    resize();

    const observer = new ResizeObserver(() => resize());
    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      pad.removeEventListener('endStroke', emit);
      pad.off();
      padRef.current = null;
    };
  }, [emit, resize]);

  useEffect(() => {
    const pad = padRef.current;
    if (!pad) return;
    if (disabled) pad.off();
    else pad.on();
  }, [disabled]);

  const clear = useCallback(() => {
    padRef.current?.clear();
    emit();
  }, [emit]);

  const undo = useCallback(() => {
    const pad = padRef.current;
    if (!pad) return;
    const data = pad.toData();
    if (!data.length) return;
    data.pop();
    pad.fromData(data);
    emit();
  }, [emit]);

  useImperativeHandle(
    ref,
    () => ({
      clear,
      isEmpty: () => !padRef.current || padRef.current.isEmpty(),
      toDataUrl: () =>
        !padRef.current || padRef.current.isEmpty() || !canvasRef.current
          ? null
          : trimCanvas(canvasRef.current),
    }),
    [clear]
  );

  return (
    <div className={cn('space-y-2', className)}>
      <div
        ref={containerRef}
        className={cn(
          'relative rounded-md border border-dashed border-gray-300 bg-white',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${label} drawing area. Sign with a mouse, finger or stylus.`}
          aria-disabled={disabled}
          className="block w-full touch-none"
          style={{ height }}
        />
        {empty && (
          <span className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-gray-400">
            Sign above the line
          </span>
        )}
        <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-gray-200" />
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={undo} disabled={disabled || empty}>
          <Undo2 className="mr-1 h-3.5 w-3.5" />
          Undo
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={clear} disabled={disabled || empty}>
          <Eraser className="mr-1 h-3.5 w-3.5" />
          Clear
        </Button>
      </div>
    </div>
  );
});
