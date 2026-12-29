import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { drawScene } from '../domain/render';
import {
  isAlive,
  limitFireflies,
  noteFrequencyForX,
  spawnFirefliesAlongTrail,
  stepFirefly,
} from '../domain/logic';
import { DEFAULT_BACKGROUND_ID } from '../domain/backgrounds';
import { DEFAULT_FIREFLY_BLINK_SPEED_ID } from '../domain/blinkSpeeds';
import type { FireflyBlinkSpeedId } from '../domain/blinkSpeeds';
import { DEFAULT_FIREFLY_MOVE_SPEED_ID } from '../domain/moveSpeeds';
import type { FireflyMoveSpeedId } from '../domain/moveSpeeds';
import type { BackgroundId } from '../domain/backgrounds';
import { DEFAULT_MOON_COLOR_ID } from '../domain/moonColors';
import type { MoonColorId } from '../domain/moonColors';
import { DEFAULT_STAR_COLOR_ID } from '../domain/starColors';
import type { StarColorId } from '../domain/starColors';
import { DEFAULT_FIREFLY_MAX_COUNT_ID, FIREFLY_MAX_COUNTS } from '../domain/counts';
import type { FireflyColorModeId } from '../domain/colors';
import type { FireflySizeId } from '../domain/sizes';
import type { Firefly, TrailPoint } from '../domain/types';
import { createTonePlayer, type TonePlayer } from '../lib/audio';

type FireflyCanvasProps = {
  colorId: FireflyColorModeId;
  sizeId: FireflySizeId;
  /** 画面上のホタルの数の上限（既定はフツウの150ヒキ） */
  maxCount?: number;
  /** 背景の明るさ（既定はヨル） */
  backgroundId?: BackgroundId;
  /** 点滅速度（既定はフツウ） */
  blinkSpeedId?: FireflyBlinkSpeedId;
  /** 点滅間隔にランダムなばらつきを付けるか（既定は付ける） */
  blinkRandomOn?: boolean;
  /** 移動速度（既定はフツウ） */
  moveSpeedId?: FireflyMoveSpeedId;
  /** ホタルの軌跡（残像の線）を表示するか（既定は表示） */
  trailOn?: boolean;
  /** 背景に月を表示するか（既定は表示） */
  moonOn?: boolean;
  /** 背景の星の個数（既定はフツウの80個） */
  starCount?: number;
  /** 背景の星を瞬かせるか（既定は瞬かせる） */
  starTwinkleOn?: boolean;
  /** 背景の月の大きさの倍率（既定はフツウの1） */
  moonScale?: number;
  /** 背景の星の色（既定はシロ） */
  starColorId?: StarColorId;
  /** 背景の星の明るさの倍率（既定はフツウの1） */
  starBrightnessScale?: number;
  /** 背景の月の色（既定はキイロ） */
  moonColorId?: MoonColorId;
  soundOn: boolean;
  clearSignal: number;
  onCountChange?: (count: number) => void;
  /** 画像保存など、外部から canvas 要素を参照するための ref（任意） */
  canvasRef?: RefObject<HTMLCanvasElement | null>;
};

// 画面いっぱいのキャンバス。なぞるとホタルが生まれ、アニメーションで漂う。
export function FireflyCanvas({
  colorId,
  sizeId,
  maxCount = FIREFLY_MAX_COUNTS[DEFAULT_FIREFLY_MAX_COUNT_ID].max,
  backgroundId = DEFAULT_BACKGROUND_ID,
  blinkSpeedId = DEFAULT_FIREFLY_BLINK_SPEED_ID,
  blinkRandomOn = true,
  moveSpeedId = DEFAULT_FIREFLY_MOVE_SPEED_ID,
  trailOn = true,
  moonOn = true,
  starCount = 80,
  starTwinkleOn = true,
  moonScale = 1,
  starColorId = DEFAULT_STAR_COLOR_ID,
  starBrightnessScale = 1,
  moonColorId = DEFAULT_MOON_COLOR_ID,
  soundOn,
  clearSignal,
  onCountChange,
  canvasRef: externalCanvasRef,
}: FireflyCanvasProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef ?? internalCanvasRef;
  const firefliesRef = useRef<Firefly[]>([]);
  const nextIdRef = useRef(1);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<TrailPoint | null>(null);
  const playerRef = useRef<TonePlayer | null>(null);
  const soundOnRef = useRef(soundOn);
  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  // 背景の切替をアニメーションループを止めずに次のフレームへ反映する
  const backgroundIdRef = useRef(backgroundId);
  useEffect(() => {
    backgroundIdRef.current = backgroundId;
  }, [backgroundId]);

  // 軌跡表示の切替をアニメーションループを止めずに次のフレームへ反映する
  const trailOnRef = useRef(trailOn);
  useEffect(() => {
    trailOnRef.current = trailOn;
  }, [trailOn]);

  // 月の表示切替をアニメーションループを止めずに次のフレームへ反映する
  const moonOnRef = useRef(moonOn);
  useEffect(() => {
    moonOnRef.current = moonOn;
  }, [moonOn]);

  // 星の数の切替をアニメーションループを止めずに次のフレームへ反映する
  const starCountRef = useRef(starCount);
  useEffect(() => {
    starCountRef.current = starCount;
  }, [starCount]);

  // 星の瞬きの切替をアニメーションループを止めずに次のフレームへ反映する
  const starTwinkleOnRef = useRef(starTwinkleOn);
  useEffect(() => {
    starTwinkleOnRef.current = starTwinkleOn;
  }, [starTwinkleOn]);

  // 月の大きさの切替をアニメーションループを止めずに次のフレームへ反映する
  const moonScaleRef = useRef(moonScale);
  useEffect(() => {
    moonScaleRef.current = moonScale;
  }, [moonScale]);

  // 星の色の切替をアニメーションループを止めずに次のフレームへ反映する
  const starColorIdRef = useRef(starColorId);
  useEffect(() => {
    starColorIdRef.current = starColorId;
  }, [starColorId]);

  // 星の明るさの切替をアニメーションループを止めずに次のフレームへ反映する
  const starBrightnessScaleRef = useRef(starBrightnessScale);
  useEffect(() => {
    starBrightnessScaleRef.current = starBrightnessScale;
  }, [starBrightnessScale]);

  // 月の色の切替をアニメーションループを止めずに次のフレームへ反映する
  const moonColorIdRef = useRef(moonColorId);
  useEffect(() => {
    moonColorIdRef.current = moonColorId;
  }, [moonColorId]);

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

  // 上限を下げたら、超過分を古い順に消す
  useEffect(() => {
    if (firefliesRef.current.length <= maxCount) return;
    firefliesRef.current = limitFireflies(firefliesRef.current, maxCount);
    onCountChangeRef.current?.(firefliesRef.current.length);
  }, [maxCount]);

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
        drawScene(
          ctx,
          firefliesRef.current,
          canvas.width / dpr,
          canvas.height / dpr,
          now,
          backgroundIdRef.current,
          trailOnRef.current,
          moonOnRef.current,
          starCountRef.current,
          starTwinkleOnRef.current,
          moonScaleRef.current,
          starColorIdRef.current,
          starBrightnessScaleRef.current,
          moonColorIdRef.current,
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef]);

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
      colorId,
      sizeId,
      blinkSpeedId,
      blinkRandomOn,
      moveSpeedId,
    );
    nextIdRef.current = nextId;
    if (spawned.length === 0) return;
    firefliesRef.current = limitFireflies([...firefliesRef.current, ...spawned], maxCount);
    onCountChangeRef.current?.(firefliesRef.current.length);
    if (soundOnRef.current) {
      getPlayer().resume();
      const width = canvasRef.current?.clientWidth ?? 0;
      getPlayer().play(noteFrequencyForX(trail[trail.length - 1].x, width));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // setPointerCapture は、ポインタが既に無効な場合（jsdom の合成イベント等）に
    // 例外を投げることがある。キャプチャできなくても描画は続ける
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // キャプチャ失敗は無視する
    }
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
