import type { Firefly, TrailPoint } from './types';
import { resolveFireflyColorId } from './colors';
import type { FireflyColorModeId } from './colors';
import { FIREFLY_BLINK_SPEEDS } from './blinkSpeeds';
import type { FireflyBlinkSpeedId } from './blinkSpeeds';
import { FIREFLY_MOVE_SPEEDS, DEFAULT_FIREFLY_MOVE_SPEED_ID } from './moveSpeeds';
import type { FireflyMoveSpeedId } from './moveSpeeds';
import { FIREFLY_SIZES } from './sizes';
import type { FireflySizeId } from './sizes';

// ペンタトニック（Aマイナー）。左が低く、右が高い音になる。
export const PENTATONIC_FREQUENCIES = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

// ホタルが生まれる間隔（軌跡の長さあたり）
export const SPAWN_STEP_PX = 16;
// 1 回のなぞりで生まれる上限
export const MAX_SPAWN_PER_EVENT = 24;
// 1 ヒキが持つ軌跡の点の上限
export const MAX_TRAIL_POINTS = 12;

// x 座標からペンタトニックの周波数を決める（左端が低く、右端が高い）
export function noteFrequencyForX(x: number, width: number): number {
  if (width <= 0) return PENTATONIC_FREQUENCIES[0];
  const clamped = Math.min(Math.max(x, 0), width);
  const index = Math.min(
    Math.floor((clamped / width) * PENTATONIC_FREQUENCIES.length),
    PENTATONIC_FREQUENCIES.length - 1,
  );
  return PENTATONIC_FREQUENCIES[index];
}

// 軌跡の長さから生まれるホタルの数を決める
export function spawnCountForDistance(distancePx: number): number {
  if (distancePx < SPAWN_STEP_PX) return 0;
  return Math.min(Math.floor(distancePx / SPAWN_STEP_PX), MAX_SPAWN_PER_EVENT);
}

function distance(a: TrailPoint, b: TrailPoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

// 軌跡に沿ってホタルを生む。rand を渡すことでテストで再現可能にする。
export function spawnFirefliesAlongTrail(
  trail: TrailPoint[],
  now: number,
  startId: number,
  rand: () => number,
  colorId: FireflyColorModeId,
  sizeId: FireflySizeId,
  blinkSpeedId: FireflyBlinkSpeedId,
  blinkRandomOn = true,
  moveSpeedId: FireflyMoveSpeedId = DEFAULT_FIREFLY_MOVE_SPEED_ID,
): { spawned: Firefly[]; nextId: number } {
  if (trail.length === 0) return { spawned: [], nextId: startId };
  if (trail.length === 1) {
    return {
      spawned: [
        makeFirefly(
          startId,
          trail[0].x,
          trail[0].y,
          now,
          rand,
          colorId,
          sizeId,
          blinkSpeedId,
          blinkRandomOn,
          moveSpeedId,
        ),
      ],
      nextId: startId + 1,
    };
  }
  let total = 0;
  const segments: { from: TrailPoint; to: TrailPoint; length: number }[] = [];
  for (let i = 1; i < trail.length; i++) {
    const d = distance(trail[i - 1], trail[i]);
    // 長さ 0 の区間（同じ点を重ねた場合）は飛ばす
    if (d > 0) segments.push({ from: trail[i - 1], to: trail[i], length: d });
    total += d;
  }
  const count = spawnCountForDistance(total);
  if (count === 0) return { spawned: [], nextId: startId };
  const spawned: Firefly[] = [];
  let id = startId;
  for (let n = 0; n < count; n++) {
    // 軌跡上に等間隔に配置する
    const target = (total * (n + 0.5)) / count;
    let acc = 0;
    let px = trail[trail.length - 1].x;
    let py = trail[trail.length - 1].y;
    for (const segment of segments) {
      if (acc + segment.length >= target) {
        const ratio = (target - acc) / segment.length;
        px = segment.from.x + (segment.to.x - segment.from.x) * ratio;
        py = segment.from.y + (segment.to.y - segment.from.y) * ratio;
        break;
      }
      acc += segment.length;
    }
    spawned.push(
      makeFirefly(id, px, py, now, rand, colorId, sizeId, blinkSpeedId, blinkRandomOn, moveSpeedId),
    );
    id += 1;
  }
  return { spawned, nextId: id };
}

function makeFirefly(
  id: number,
  x: number,
  y: number,
  now: number,
  rand: () => number,
  colorId: FireflyColorModeId,
  sizeId: FireflySizeId,
  blinkSpeedId: FireflyBlinkSpeedId,
  blinkRandomOn: boolean,
  moveSpeedId: FireflyMoveSpeedId,
): Firefly {
  const moveScale = FIREFLY_MOVE_SPEEDS[moveSpeedId].scale;
  return {
    id,
    x: x + (rand() * 12 - 6),
    y: y + (rand() * 12 - 6),
    vx: (rand() * 30 - 15) * moveScale,
    vy: -(8 + rand() * 12) * moveScale,
    size: (1.5 + rand() * 2) * FIREFLY_SIZES[sizeId].scale,
    phase: rand() * Math.PI * 2,
    // ランダム時は 2〜5 rad/s、オフ時は中間の 3.5 rad/s で一律。どちらも点滅速度の倍率を掛ける
    blinkSpeed: (blinkRandomOn ? 2 + rand() * 3 : 3.5) * FIREFLY_BLINK_SPEEDS[blinkSpeedId].scale,
    bornAt: now,
    lifeMs: 6000 + rand() * 6000,
    // オートでは id の順に4色を巡回する（固定色ではその色）
    colorId: resolveFireflyColorId(colorId, id),
    trail: [{ x, y }],
  };
}

// ホタルを1フレーム進める。元のオブジェクトは変更しない。
export function stepFirefly(f: Firefly, dtMs: number, now: number, rand: () => number): Firefly {
  const dtSec = Math.max(dtMs, 0) / 1000;
  // ゆらぎ（サイン波で左右に漂う）と、ゆっくり上に浮く力
  const wobble = Math.sin((now / 1000) * f.blinkSpeed + f.phase) * 6;
  const vx = f.vx + wobble * dtSec + (rand() * 4 - 2) * dtSec;
  const vy = Math.max(f.vy - 3 * dtSec, -30);
  const x = f.x + vx * dtSec;
  const y = f.y + vy * dtSec;
  const trail = [...f.trail, { x, y }].slice(-MAX_TRAIL_POINTS);
  return { ...f, x, y, vx, vy, trail };
}

// 上限を超えた分を古い順に落とす。新しいホタルを優先して残す。
export function limitFireflies(fireflies: Firefly[], maxCount: number): Firefly[] {
  if (fireflies.length <= maxCount) return fireflies;
  return fireflies.slice(fireflies.length - maxCount);
}

// 寿命内かどうか
export function isAlive(f: Firefly, now: number): boolean {
  return now - f.bornAt < f.lifeMs;
}

// その瞬間の明るさ（0〜1）。明滅と、生まれ際・消え際のフェードを掛け合わせる。
export function glowAt(f: Firefly, now: number): number {
  const age = now - f.bornAt;
  if (age < 0 || age >= f.lifeMs) return 0;
  const blink = (Math.sin((now / 1000) * f.blinkSpeed + f.phase) + 1) / 2;
  const shaped = blink * blink;
  const fadeIn = Math.min(age / 600, 1);
  const fadeOut = Math.min((f.lifeMs - age) / 2000, 1);
  return shaped * fadeIn * fadeOut;
}
