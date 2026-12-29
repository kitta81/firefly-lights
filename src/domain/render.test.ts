import { describe, expect, it, vi } from 'vitest';
import { drawBackground, drawFirefly, drawScene } from './render';
import type { Firefly } from './types';

type MockGradient = { addColorStop: ReturnType<typeof vi.fn> };

function createMockCtx() {
  const gradient: MockGradient = { addColorStop: vi.fn() };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    save: vi.fn(),
    restore: vi.fn(),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, fns: ctx, gradient };
}

function makeFirefly(overrides: Partial<Firefly> = {}): Firefly {
  return {
    id: 1,
    x: 100,
    y: 100,
    vx: 0,
    vy: 0,
    size: 2.5,
    phase: Math.PI / 2,
    blinkSpeed: 0,
    bornAt: 1000,
    lifeMs: 10000,
    colorId: 'midori',
    trail: [
      { x: 90, y: 100 },
      { x: 100, y: 100 },
    ],
    ...overrides,
  };
}

describe('drawBackground', () => {
  it('画面全体を塗りつぶし、木々のシルエットを描く', () => {
    const { ctx, fns } = createMockCtx();
    drawBackground(ctx, 800, 600);
    expect(fns.createLinearGradient).toHaveBeenCalledWith(0, 0, 0, 600);
    expect(fns.fillRect).toHaveBeenCalledWith(0, 0, 800, 600);
    // 木々のシルエット（三角形）の描画で beginPath が複数回呼ばれる
    expect(fns.beginPath.mock.calls.length).toBeGreaterThan(1);
  });

  it('既定はヨルの空の色で描く', () => {
    const { ctx, gradient } = createMockCtx();
    drawBackground(ctx, 800, 600);
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, '#0a2e1a');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, 'rgba(0, 0, 0, 0.55)');
  });

  it('ユウガタは明るい空の色と弱いヴィネットで描く', () => {
    const { ctx, fns, gradient } = createMockCtx();
    drawBackground(ctx, 800, 600, 'yuugata');
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, '#4a3a5e');
    expect(gradient.addColorStop).toHaveBeenCalledWith(0.6, '#2a3a4a');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, '#101a14');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, 'rgba(0, 0, 0, 0.35)');
    expect(fns.fillStyle).toBeDefined();
  });
});

describe('drawBackground（月）', () => {
  it('既定では月を描く（円が描かれる）', () => {
    const { ctx, fns } = createMockCtx();
    drawBackground(ctx, 800, 600);
    expect(fns.arc).toHaveBeenCalled();
  });

  it('月オフでは月を描かない', () => {
    const { ctx, fns } = createMockCtx();
    drawBackground(ctx, 800, 600, 'yoru', false, 0);
    expect(fns.arc).not.toHaveBeenCalled();
  });

  it('月の大きさの倍率で円盤の半径が変わる', () => {
    const moonRadius = (scale: number) => {
      const { ctx, fns } = createMockCtx();
      drawBackground(ctx, 800, 600, 'yoru', true, 0, true, 0, scale);
      // 星0個なので arc は光の輪と円盤の2回。円盤は2回目の半径
      return fns.arc.mock.calls[1][2] as number;
    };
    expect(moonRadius(1)).toBe(30);
    expect(moonRadius(0.6)).toBeCloseTo(18);
    expect(moonRadius(1.6)).toBeCloseTo(48);
  });
});

describe('drawBackground（月の色）', () => {
  it('月の色を選ぶと円盤と光の輪がその RGB になる', () => {
    const { ctx, fns, gradient } = createMockCtx();
    const styles: unknown[] = [];
    Object.defineProperty(fns, 'fillStyle', {
      get: () => styles[styles.length - 1] ?? '',
      set: (value: unknown) => styles.push(value),
    });
    drawBackground(ctx, 800, 600, 'yoru', true, 0, true, 0, 1, 'shiro', 1, 'ao');
    expect(styles).toContain('rgb(180, 205, 255)');
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, 'rgba(180, 205, 255, 0.35)');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, 'rgba(180, 205, 255, 0)');
  });
});

describe('drawBackground（星）', () => {
  it('星の数だけ星を描く', () => {
    const { ctx, fns } = createMockCtx();
    drawBackground(ctx, 800, 600, 'yoru', false, 30);
    expect(fns.arc).toHaveBeenCalledTimes(30);
  });

  it('星が0個なら星を描かない', () => {
    const { ctx, fns } = createMockCtx();
    drawBackground(ctx, 800, 600, 'yoru', false, 0);
    expect(fns.arc).not.toHaveBeenCalled();
  });

  it('瞬きオンでは時刻で星の明るさが変わり、オフでは変わらない', () => {
    const starStyles = (twinkleOn: boolean, now: number) => {
      const { ctx, fns } = createMockCtx();
      const styles: unknown[] = [];
      Object.defineProperty(fns, 'fillStyle', {
        get: () => styles[styles.length - 1] ?? '',
        set: (value: unknown) => styles.push(value),
      });
      drawBackground(ctx, 800, 600, 'yoru', false, 30, twinkleOn, now);
      return styles.filter(
        (style): style is string =>
          typeof style === 'string' && style.startsWith('rgba(255, 255, 240,'),
      );
    };
    expect(starStyles(true, 0)).toHaveLength(30);
    expect(starStyles(true, 1000)).not.toEqual(starStyles(true, 0));
    expect(starStyles(false, 1000)).toEqual(starStyles(false, 0));
  });

  it('星の色を選ぶとその RGB で星を描く', () => {
    const { ctx, fns } = createMockCtx();
    const styles: unknown[] = [];
    Object.defineProperty(fns, 'fillStyle', {
      get: () => styles[styles.length - 1] ?? '',
      set: (value: unknown) => styles.push(value),
    });
    drawBackground(ctx, 800, 600, 'yoru', false, 30, false, 0, 1, 'ao');
    const starStyles = styles.filter(
      (style): style is string =>
        typeof style === 'string' && style.startsWith('rgba(160, 200, 255,'),
    );
    expect(starStyles).toHaveLength(30);
  });

  it('星の明るさの倍率で不透明度が変わり、1を超えない', () => {
    const alphas = (scale: number) => {
      const { ctx, fns } = createMockCtx();
      const styles: unknown[] = [];
      Object.defineProperty(fns, 'fillStyle', {
        get: () => styles[styles.length - 1] ?? '',
        set: (value: unknown) => styles.push(value),
      });
      drawBackground(ctx, 800, 600, 'yoru', false, 30, false, 0, 1, 'shiro', scale);
      return styles
        .filter(
          (style): style is string =>
            typeof style === 'string' && style.startsWith('rgba(255, 255, 240,'),
        )
        .map((style) => Number(style.slice('rgba(255, 255, 240, '.length, -1)));
    };
    const base = alphas(1);
    const dim = alphas(0.5);
    expect(dim).toHaveLength(30);
    dim.forEach((alpha, i) => expect(alpha).toBeCloseTo((base[i] ?? 0) * 0.5));
    for (const alpha of alphas(1.5)) {
      expect(alpha).toBeLessThanOrEqual(1);
    }
    expect(Math.max(...alphas(1.5))).toBeGreaterThan(Math.max(...base));
  });

  it('星の位置は描くたびに同じになる', () => {
    const first = createMockCtx();
    drawBackground(first.ctx, 800, 600, 'yoru', false, 30);
    const second = createMockCtx();
    drawBackground(second.ctx, 800, 600, 'yoru', false, 30);
    expect(second.fns.arc.mock.calls).toEqual(first.fns.arc.mock.calls);
  });
});

describe('drawFirefly', () => {
  it('光っているホタルは光の輪と芯を描く', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    drawFirefly(ctx, f, 2000);
    expect(fns.createRadialGradient).toHaveBeenCalled();
    expect(fns.arc).toHaveBeenCalled();
    expect(fns.fill).toHaveBeenCalled();
  });

  it('光っていないホタル（寿命外）は何も描かない', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    drawFirefly(ctx, f, 20000);
    expect(fns.createRadialGradient).not.toHaveBeenCalled();
    expect(fns.fill).not.toHaveBeenCalled();
  });

  it('軌跡が 1 点だけのホタルは線を描かない', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, trail: [{ x: 100, y: 100 }] });
    drawFirefly(ctx, f, 2000);
    expect(fns.moveTo).not.toHaveBeenCalled();
    expect(fns.stroke).not.toHaveBeenCalled();
    expect(fns.arc).toHaveBeenCalled();
  });

  it('軌跡があれば線で描く', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    drawFirefly(ctx, f, 2000);
    expect(fns.moveTo).toHaveBeenCalled();
    expect(fns.lineTo).toHaveBeenCalled();
    expect(fns.stroke).toHaveBeenCalled();
  });

  it('軌跡表示オフでは線を描かず、光の輪と芯は描く', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    drawFirefly(ctx, f, 2000, false);
    expect(fns.moveTo).not.toHaveBeenCalled();
    expect(fns.stroke).not.toHaveBeenCalled();
    expect(fns.arc).toHaveBeenCalled();
    expect(fns.fill).toHaveBeenCalled();
  });

  it('ホタルの色で描く', () => {
    const { ctx, fns, gradient } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, colorId: 'ao' });
    drawFirefly(ctx, f, 2000);
    expect(fns.strokeStyle).toContain('120, 200, 255');
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, expect.stringContaining('120, 200, 255'));
  });

  it('既定のミドリで描く', () => {
    const { ctx, fns } = createMockCtx();
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, colorId: 'midori' });
    drawFirefly(ctx, f, 2000);
    expect(fns.strokeStyle).toContain('190, 255, 120');
  });
});

describe('drawScene', () => {
  it('背景と全てのホタルを描く', () => {
    const { ctx, fns } = createMockCtx();
    const flies = [makeFirefly({ id: 1 }), makeFirefly({ id: 2, x: 200 })];
    drawScene(ctx, flies, 800, 600, 2000);
    expect(fns.fillRect).toHaveBeenCalledWith(0, 0, 800, 600);
    // ホタル2ヒキ分の円が描かれる（光の輪と芯で最低4回）
    expect(fns.arc.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it('軌跡表示オフでは全ホタルの線を描かない', () => {
    const { ctx, fns } = createMockCtx();
    drawScene(ctx, [makeFirefly()], 800, 600, 2000, 'yoru', false);
    expect(fns.stroke).not.toHaveBeenCalled();
    expect(fns.arc).toHaveBeenCalled();
  });

  it('ホタルが0ヒキでも背景だけ描く', () => {
    const { ctx, fns } = createMockCtx();
    drawScene(ctx, [], 800, 600, 2000, 'yoru', true, false, 0);
    expect(fns.fillRect).toHaveBeenCalledWith(0, 0, 800, 600);
    // createRadialGradient はヴィネットの1回だけで、ホタルと月の円は描かれない
    expect(fns.createRadialGradient).toHaveBeenCalledTimes(1);
    expect(fns.arc).not.toHaveBeenCalled();
  });

  it('背景の指定を drawScene から背景描画へ渡す', () => {
    const { ctx, gradient } = createMockCtx();
    drawScene(ctx, [], 800, 600, 2000, 'yuugata');
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, '#4a3a5e');
  });
});
