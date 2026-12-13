import { useEffect, useRef } from 'react';
import { drawScene } from '../domain/render';
import { isAlive, noteFrequencyForX, spawnFirefliesAlongTrail, stepFirefly } from '../domain/logic';
import type { FireflyColorId } from '../domain/colors';
import type { Firefly, TrailPoint } from '../domain/types';
import { createTonePlayer, type TonePlayer } from '../lib/audio';

type FireflyCanvasProps = {
  colorId: FireflyColorId;
  soundOn: boolean;
  clearSignal: number;
  onCountChange?: (count: number) => void;
};

// 画面いっぱいのキャンバス。なぞるとホタルが生まれ、アニメーションで漂う。
export function FireflyCanvas({
  colorId,
  soundOn,
  clearSignal,
  onCountChange,
}: FireflyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firefliesRef = useRef<Firefly[]>([]);
  const nextIdRef = useRef(1);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<TrailPoint | null>(null);
  const playerRef = useRef<TonePlayer | null>(null);
  const colorIdRef = useRef(colorId);
  useEffect(() => {
    colorIdRef.current = colorId;
  }, [colorId]);
  const soundOnRef = useRef(soundOn);
  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  const onCountChangeRef = useRef(onCountChange);
  useEffect(() => {
    onCountChangeRef.current = onCountChange;
  }, [onCountChange]);

  const getPlayer = (): TonePlayer => {
    if (playerRef.current === null) {
      playerRef.current = createTonePlayer();
    }
    return playerRef.current;
  };

  // クリア信号が増えたらホタルを全て消す
  useEffect(() => {
    if (clearSignal === 0) return;
    firefliesRef.current = [];
    onCountChangeRef.current?.(0);
  }, [clearSignal]);

  // サイズ調整とアニメーションループ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const prevCount = firefliesRef.current.length;
      firefliesRef.current = firefliesRef.current
        .map((f) => stepFirefly(f, dt, now, Math.random))
        .filter((f) => isAlive(f, now));
      const nextCount = firefliesRef.current.length;
      if (prevCount !== nextCount) {
        onCountChangeRef.current?.(nextCount);
      }
      const ctx = canvas.getContext('2d');
      if (ctx !== null) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawScene(ctx, firefliesRef.current, canvas.width / dpr, canvas.height / dpr, now);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): TrailPoint => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: e.clientX - (rect?.left ?? 0),
      y: e.clientY - (rect?.top ?? 0),
      t: performance.now(),
    };
  };

  const spawnAt = (trail: TrailPoint[]) => {
    const now = performance.now();
    const { spawned, nextId } = spawnFirefliesAlongTrail(
      trail,
      now,
      nextIdRef.current,
      Math.random,
      colorIdRef.current,
    );
    nextIdRef.current = nextId;
    if (spawned.length === 0) return;
    firefliesRef.current = [...firefliesRef.current, ...spawned];
    onCountChangeRef.current?.(firefliesRef.current.length);
    if (soundOnRef.current) {
      getPlayer().resume();
      const width = canvasRef.current?.clientWidth ?? 0;
      getPlayer().play(noteFrequencyForX(trail[trail.length - 1].x, width));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // jsdom には setPointerCapture がないため、ある環境でのみ呼ぶ
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const point = pointFromEvent(e);
    lastPointRef.current = point;
    spawnAt([point]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || lastPointRef.current === null) return;
    const point = pointFromEvent(e);
    spawnAt([lastPointRef.current, point]);
    lastPointRef.current = point;
  };

  const stopDrawing = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="ナゾると ホタルが 生まれる キャンバス"
      style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopDrawing}
      onPointerLeave={stopDrawing}
      onPointerCancel={stopDrawing}
    />
  );
}
