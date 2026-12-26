import { describe, expect, it } from 'vitest';
import {
  MAX_SPAWN_PER_EVENT,
  SPAWN_STEP_PX,
  glowAt,
  isAlive,
  limitFireflies,
  noteFrequencyForX,
  spawnCountForDistance,
  spawnFirefliesAlongTrail,
  stepFirefly,
} from './logic';
import type { Firefly, TrailPoint } from './types';

const fixedRand = () => 0.5;

function makeFirefly(overrides: Partial<Firefly> = {}): Firefly {
  return {
    id: 1,
    x: 100,
    y: 100,
    vx: 10,
    vy: -5,
    size: 2.5,
    phase: 0,
    blinkSpeed: 3,
    bornAt: 1000,
    lifeMs: 10000,
    colorId: 'midori',
    trail: [{ x: 100, y: 100 }],
    ...overrides,
  };
}

describe('noteFrequencyForX', () => {
  it('左端は一番低い音になる', () => {
    expect(noteFrequencyForX(0, 800)).toBe(220);
  });

  it('右端は一番高い音になる', () => {
    expect(noteFrequencyForX(800, 800)).toBe(523.25);
  });

  it('中央付近は中間の音になる', () => {
    expect(noteFrequencyForX(400, 800)).toBe(329.63);
  });

  it('範囲外の x は端に丸める', () => {
    expect(noteFrequencyForX(-100, 800)).toBe(220);
    expect(noteFrequencyForX(9999, 800)).toBe(523.25);
  });

  it('幅が 0 以下のときは一番低い音を返す', () => {
    expect(noteFrequencyForX(100, 0)).toBe(220);
  });
});

describe('spawnCountForDistance', () => {
  it('16px ごとに 1 ヒキ生まれる', () => {
    expect(spawnCountForDistance(0)).toBe(0);
    expect(spawnCountForDistance(15)).toBe(0);
    expect(spawnCountForDistance(16)).toBe(1);
    expect(spawnCountForDistance(48)).toBe(3);
  });

  it('1 回の上限を超えない', () => {
    expect(spawnCountForDistance(10000)).toBe(MAX_SPAWN_PER_EVENT);
  });
});

describe('spawnFirefliesAlongTrail', () => {
  it('オートでは生まれるたびに4色を順に巡回する', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 1000 },
      { x: 400, y: 0, t: 1000 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'auto',
      'futsuu',
      'futsuu',
    );
    expect(spawned.length).toBeGreaterThanOrEqual(4);
    expect(spawned.slice(0, 4).map((f) => f.colorId)).toEqual(['kiiro', 'ao', 'pink', 'midori']);
  });

  it('点が 1 つだけのとき、その場所に 1 ヒキ生まれる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const { spawned, nextId } = spawnFirefliesAlongTrail(
      trail,
      1000,
      7,
      fixedRand,
      'ao',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(1);
    expect(spawned[0].id).toBe(7);
    expect(nextId).toBe(8);
    expect(spawned[0].x).toBe(50);
    expect(spawned[0].y).toBe(60);
    expect(spawned[0].bornAt).toBe(1000);
  });

  it('選んだ色でホタルが生まれる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'pink',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(1);
    expect(spawned[0].colorId).toBe('pink');
  });

  it('軌跡に沿って生まれたホタルも全て選んだ色になる', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 0 },
      { x: 48, y: 0, t: 100 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'kiiro',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(3);
    expect(spawned.map((f) => f.colorId)).toEqual(['kiiro', 'kiiro', 'kiiro']);
  });

  it('チイサイを選ぶとフツウより小さいホタルが生まれる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const small = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'chiisai', 'futsuu')
      .spawned[0];
    const normal = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'futsuu', 'futsuu')
      .spawned[0];
    expect(small.size).toBeLessThan(normal.size);
    expect(small.size).toBeCloseTo(normal.size * 0.6);
  });

  it('オオキイを選ぶとフツウより大きいホタルが生まれる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const large = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'ookii', 'futsuu')
      .spawned[0];
    const normal = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'futsuu', 'futsuu')
      .spawned[0];
    expect(large.size).toBeGreaterThan(normal.size);
    expect(large.size).toBeCloseTo(normal.size * 1.6);
  });

  it('ユックリを選ぶと明滅が遅く、ハヤイを選ぶと速くなる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const slow = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'futsuu', 'yukkuri')
      .spawned[0];
    const normal = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'futsuu', 'futsuu')
      .spawned[0];
    const fast = spawnFirefliesAlongTrail(trail, 1000, 1, fixedRand, 'midori', 'futsuu', 'hayai')
      .spawned[0];
    expect(slow.blinkSpeed).toBeCloseTo(normal.blinkSpeed * 0.5);
    expect(fast.blinkSpeed).toBeCloseTo(normal.blinkSpeed * 1.8);
  });

  it('移動速度を選ぶと初速度に倍率が掛かる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const rand = () => 0.75;
    const slow = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      rand,
      'midori',
      'futsuu',
      'futsuu',
      true,
      'yukkuri',
    ).spawned[0];
    const normal = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      rand,
      'midori',
      'futsuu',
      'futsuu',
      true,
      'futsuu',
    ).spawned[0];
    const fast = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      rand,
      'midori',
      'futsuu',
      'futsuu',
      true,
      'hayai',
    ).spawned[0];
    expect(slow.vx).toBeCloseTo(normal.vx * 0.5);
    expect(slow.vy).toBeCloseTo(normal.vy * 0.5);
    expect(fast.vx).toBeCloseTo(normal.vx * 1.8);
    expect(fast.vy).toBeCloseTo(normal.vy * 1.8);
  });

  it('点滅ランダムをオフにすると明滅の速さが一律になる', () => {
    const trail: TrailPoint[] = [{ x: 50, y: 60, t: 1000 }];
    const uniform = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      () => 0,
      'midori',
      'futsuu',
      'futsuu',
      false,
    ).spawned[0];
    expect(uniform.blinkSpeed).toBeCloseTo(3.5);
    const uniformFast = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      () => 0,
      'midori',
      'futsuu',
      'hayai',
      false,
    ).spawned[0];
    expect(uniformFast.blinkSpeed).toBeCloseTo(3.5 * 1.8);
    const random = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      () => 0,
      'midori',
      'futsuu',
      'futsuu',
      true,
    ).spawned[0];
    expect(random.blinkSpeed).toBeCloseTo(2);
  });

  it('軌跡の長さに応じてホタルが等間隔に生まれる', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 0 },
      { x: 48, y: 0, t: 100 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(3);
    expect(spawned.map((f) => f.x)).toEqual([8, 24, 40]);
    expect(spawned.map((f) => f.y)).toEqual([0, 0, 0]);
    expect(spawned.map((f) => f.id)).toEqual([1, 2, 3]);
  });

  it('複数の区間にまたがる軌跡でも等間隔に生まれる', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 0 },
      { x: 16, y: 0, t: 50 },
      { x: 48, y: 0, t: 100 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(3);
    expect(spawned.map((f) => f.x)).toEqual([8, 24, 40]);
  });

  it('同じ点を重ねた軌跡でも正しく生まれる', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 0 },
      { x: 0, y: 0, t: 50 },
      { x: 48, y: 0, t: 100 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(3);
    expect(spawned.map((f) => f.x)).toEqual([8, 24, 40]);
  });

  it('短すぎる軌跡では生まれない', () => {
    const trail: TrailPoint[] = [
      { x: 0, y: 0, t: 0 },
      { x: 5, y: 0, t: 100 },
    ];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(0);
  });

  it('点がないときは生まれない', () => {
    const { spawned } = spawnFirefliesAlongTrail(
      [],
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    expect(spawned).toHaveLength(0);
  });

  it('生まれたホタルの大きさ・寿命・明滅が範囲内になる', () => {
    const trail: TrailPoint[] = [{ x: 10, y: 10, t: 0 }];
    const { spawned } = spawnFirefliesAlongTrail(
      trail,
      1000,
      1,
      fixedRand,
      'midori',
      'futsuu',
      'futsuu',
    );
    const f = spawned[0];
    expect(f.size).toBeGreaterThanOrEqual(1.5);
    expect(f.size).toBeLessThanOrEqual(3.5);
    expect(f.lifeMs).toBeGreaterThanOrEqual(6000);
    expect(f.lifeMs).toBeLessThanOrEqual(12000);
    expect(f.blinkSpeed).toBeGreaterThanOrEqual(2);
    expect(f.blinkSpeed).toBeLessThanOrEqual(5);
    expect(f.trail).toEqual([{ x: 10, y: 10 }]);
  });
});

describe('stepFirefly', () => {
  it('速度に沿って位置が進む', () => {
    const f = makeFirefly({ vx: 10, vy: -5, x: 100, y: 100 });
    const next = stepFirefly(f, 1000, 2000, fixedRand);
    // ゆらぎと浮力で多少ずれるが、おおむね速度どおりに進む
    expect(next.x).toBeGreaterThan(100);
    expect(next.y).toBeLessThan(100);
  });

  it('元のホタルを変更しない（イミュータブル）', () => {
    const f = makeFirefly();
    const next = stepFirefly(f, 100, 1100, fixedRand);
    expect(next).not.toBe(f);
    expect(f.x).toBe(100);
    expect(f.y).toBe(100);
  });

  it('軌跡に新しい位置が追加され、古いものは捨てられる', () => {
    const trail = Array.from({ length: 12 }, (_, i) => ({ x: i, y: i }));
    const f = makeFirefly({ trail });
    const next = stepFirefly(f, 100, 1100, fixedRand);
    expect(next.trail).toHaveLength(12);
    expect(next.trail[0]).toEqual({ x: 1, y: 1 });
  });
});

describe('isAlive', () => {
  it('寿命内は生きている', () => {
    expect(isAlive(makeFirefly({ bornAt: 1000, lifeMs: 10000 }), 5000)).toBe(true);
  });

  it('寿命を過ぎたら死んでいる', () => {
    expect(isAlive(makeFirefly({ bornAt: 1000, lifeMs: 10000 }), 11000)).toBe(false);
    expect(isAlive(makeFirefly({ bornAt: 1000, lifeMs: 10000 }), 11001)).toBe(false);
  });
});

describe('glowAt', () => {
  it('生まれた直後は暗く、徐々に明るくなる', () => {
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, blinkSpeed: 0, phase: Math.PI / 2 });
    expect(glowAt(f, 1000)).toBe(0);
    expect(glowAt(f, 1300)).toBeGreaterThan(0);
    expect(glowAt(f, 1600)).toBe(1);
  });

  it('寿命の終わりが近づくと暗くなる', () => {
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, blinkSpeed: 0, phase: Math.PI / 2 });
    expect(glowAt(f, 10000)).toBeGreaterThan(0);
    expect(glowAt(f, 11000)).toBe(0);
  });

  it('明滅で明るさが変わる', () => {
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000, blinkSpeed: 3, phase: 0 });
    const a = glowAt(f, 2000);
    const b = glowAt(f, 2500);
    expect(a).not.toBe(b);
  });

  it('寿命外は 0 になる', () => {
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    expect(glowAt(f, 500)).toBe(0);
    expect(glowAt(f, 20000)).toBe(0);
  });

  it('明るさは 0〜1 の範囲に収まる', () => {
    const f = makeFirefly({ bornAt: 1000, lifeMs: 10000 });
    for (let t = 1000; t <= 11000; t += 137) {
      const g = glowAt(f, t);
      expect(g).toBeGreaterThanOrEqual(0);
      expect(g).toBeLessThanOrEqual(1);
    }
  });
});

describe('limitFireflies', () => {
  const flies = [1, 2, 3, 4].map((id) => makeFirefly({ id }));

  it('上限以下ならそのまま返す', () => {
    expect(limitFireflies(flies, 4)).toEqual(flies);
    expect(limitFireflies(flies, 10)).toEqual(flies);
  });

  it('上限を超えた分は古い順に消し、新しいホタルを残す', () => {
    expect(limitFireflies(flies, 2).map((f) => f.id)).toEqual([3, 4]);
  });

  it('元の配列を変更しない', () => {
    limitFireflies(flies, 1);
    expect(flies).toHaveLength(4);
  });
});

describe('SPAWN_STEP_PX', () => {
  it('16px 間隔で生まれる', () => {
    expect(SPAWN_STEP_PX).toBe(16);
  });
});
