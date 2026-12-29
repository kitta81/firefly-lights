import { BACKGROUNDS, DEFAULT_BACKGROUND_ID } from './backgrounds';
import type { BackgroundId } from './backgrounds';
import { glowAt } from './logic';
import { FIREFLY_COLORS } from './colors';
import { DEFAULT_MOON_COLOR_ID, MOON_COLORS } from './moonColors';
import type { MoonColorId } from './moonColors';
import { DEFAULT_STAR_COLOR_ID, STAR_COLORS } from './starColors';
import type { StarColorId } from './starColors';
import type { Firefly } from './types';

// 森の背景を描く。明るさはヨル（夜）／ユウガタ（夕方）から選べ、既定はヨル。
// 木々のシルエットは位置を固定し、描くたびに同じ形にする。
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  backgroundId: BackgroundId = DEFAULT_BACKGROUND_ID,
  showMoon = true,
  starCount = 80,
  starTwinkleOn = true,
  now = 0,
  moonScale = 1,
  starColorId: StarColorId = DEFAULT_STAR_COLOR_ID,
  starBrightnessScale = 1,
  moonColorId: MoonColorId = DEFAULT_MOON_COLOR_ID,
): void {
  const background = BACKGROUNDS[backgroundId];
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, background.sky[0]);
  sky.addColorStop(0.6, background.sky[1]);
  sky.addColorStop(1, background.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // 星（位置と大きさは決め打ち。瞬きオンでは星ごとに位相をずらして明るさを変える）
  const [starR, starG, starB] = STAR_COLORS[starColorId].rgb;
  for (let i = 0; i < starCount; i++) {
    const x = (((i * 137.508) % 100) / 100) * width;
    const y = (((i * 89.37 + 13) % 70) / 100) * height;
    const radius = 0.6 + ((i * 7) % 10) / 10;
    const baseAlpha = 0.35 + ((i * 11) % 10) / 16;
    const twinkleAlpha = starTwinkleOn
      ? baseAlpha * (0.55 + 0.45 * Math.sin(now / 700 + i * 1.7))
      : baseAlpha;
    const alpha = Math.min(1, twinkleAlpha * starBrightnessScale);
    ctx.fillStyle = `rgba(${starR}, ${starG}, ${starB}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 月（右上の空に、光の輪と円盤を描く）。位置と大きさは画面に合わせる。
  if (showMoon) {
    const moonX = width * 0.82;
    const moonY = height * 0.16;
    const moonRadius = Math.max(Math.min(width, height) * 0.05, 12) * moonScale;
    const [moonR, moonG, moonB] = MOON_COLORS[moonColorId].rgb;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, moonRadius * 3);
    moonGlow.addColorStop(0, `rgba(${moonR}, ${moonG}, ${moonB}, 0.35)`);
    moonGlow.addColorStop(1, `rgba(${moonR}, ${moonG}, ${moonB}, 0)`);
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgb(${moonR}, ${moonG}, ${moonB})`;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 木々のシルエット（下部の三角形）。位置と大きさは決め打ちで、画面幅に合わせる。
  ctx.fillStyle = background.tree;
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
  vignette.addColorStop(1, `rgba(0, 0, 0, ${background.vignetteAlpha})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

// ホタル1ヒキを描く。軌跡の線、光の輪、芯の順に重ねる。色はホタルが持つ色を使う。
// showTrail が false のときは軌跡の線を描かない（光の輪と芯だけ描く）。
export function drawFirefly(
  ctx: CanvasRenderingContext2D,
  f: Firefly,
  now: number,
  showTrail = true,
): void {
  const glow = glowAt(f, now);
  if (glow <= 0) return;
  const color = FIREFLY_COLORS[f.colorId];
  const [haloR, haloG, haloB] = color.halo;
  const [coreR, coreG, coreB] = color.core;

  // 軌跡（残像）の線。古いほど薄くする。
  if (showTrail && f.trail.length > 1) {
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
  backgroundId: BackgroundId = DEFAULT_BACKGROUND_ID,
  showTrail = true,
  showMoon = true,
  starCount = 80,
  starTwinkleOn = true,
  moonScale = 1,
  starColorId: StarColorId = DEFAULT_STAR_COLOR_ID,
  starBrightnessScale = 1,
  moonColorId: MoonColorId = DEFAULT_MOON_COLOR_ID,
): void {
  drawBackground(
    ctx,
    width,
    height,
    backgroundId,
    showMoon,
    starCount,
    starTwinkleOn,
    now,
    moonScale,
    starColorId,
    starBrightnessScale,
    moonColorId,
  );
  for (const f of fireflies) {
    drawFirefly(ctx, f, now, showTrail);
  }
}
