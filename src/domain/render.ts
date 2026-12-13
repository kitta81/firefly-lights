import { glowAt } from './logic';
import { FIREFLY_COLORS } from './colors';
import type { Firefly } from './types';

// 夜の森の背景を描く。木々のシルエットは位置を固定し、描くたびに同じ形にする。
export function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0a2e1a');
  sky.addColorStop(0.6, '#04140a');
  sky.addColorStop(1, '#010604');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // 木々のシルエット（下部の三角形）。位置と大きさは決め打ちで、画面幅に合わせる。
  ctx.fillStyle = '#02120a';
  const trees = 6;
  for (let i = 0; i < trees; i++) {
    const baseX = (width * (i + 0.5)) / trees;
    const treeWidth = width / trees + 40;
    const treeHeight = height * (0.22 + ((i * 37) % 20) / 100);
    ctx.beginPath();
    ctx.moveTo(baseX - treeWidth / 2, height);
    ctx.lineTo(baseX, height - treeHeight);
    ctx.lineTo(baseX + treeWidth / 2, height);
    ctx.closePath();
    ctx.fill();
  }

  // ヴィネット（周囲を暗くして中央に目を集める）
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.3,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

// ホタル1ヒキを描く。軌跡の線、光の輪、芯の順に重ねる。色はホタルが持つ色を使う。
export function drawFirefly(ctx: CanvasRenderingContext2D, f: Firefly, now: number): void {
  const glow = glowAt(f, now);
  if (glow <= 0) return;
  const color = FIREFLY_COLORS[f.colorId];
  const [haloR, haloG, haloB] = color.halo;
  const [coreR, coreG, coreB] = color.core;

  // 軌跡（残像）の線。古いほど薄くする。
  if (f.trail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(f.trail[0].x, f.trail[0].y);
    for (let i = 1; i < f.trail.length; i++) {
      ctx.lineTo(f.trail[i].x, f.trail[i].y);
    }
    ctx.strokeStyle = `rgba(${haloR}, ${haloG}, ${haloB}, ${(glow * 0.4).toFixed(3)})`;
    ctx.lineWidth = Math.max(f.size * 0.6, 0.5);
    ctx.stroke();
  }

  // 光の輪
  const radius = f.size * 6;
  const halo = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
  halo.addColorStop(0, `rgba(${haloR}, ${haloG}, ${haloB}, ${(glow * 0.9).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${haloR}, ${haloG}, ${haloB}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
  ctx.fill();

  // 芯
  ctx.fillStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${glow.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
  ctx.fill();
}

// 1フレーム分を描く。背景の上に全てのホタルを重ねる。
export function drawScene(
  ctx: CanvasRenderingContext2D,
  fireflies: Firefly[],
  width: number,
  height: number,
  now: number,
): void {
  drawBackground(ctx, width, height);
  for (const f of fireflies) {
    drawFirefly(ctx, f, now);
  }
}
