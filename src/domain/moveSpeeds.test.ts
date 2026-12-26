import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_MOVE_SPEED_ID,
  FIREFLY_MOVE_SPEEDS,
  FIREFLY_MOVE_SPEED_IDS,
  isFireflyMoveSpeedId,
} from './moveSpeeds';

describe('FIREFLY_MOVE_SPEEDS', () => {
  it('3段階のプリセットがある', () => {
    expect(FIREFLY_MOVE_SPEED_IDS).toEqual(['yukkuri', 'futsuu', 'hayai']);
    for (const id of FIREFLY_MOVE_SPEED_IDS) {
      expect(FIREFLY_MOVE_SPEEDS[id].label).toBeTruthy();
    }
  });

  it('ラベルはカタカナで3段階が区別できる', () => {
    expect(FIREFLY_MOVE_SPEEDS.yukkuri.label).toBe('ユックリ');
    expect(FIREFLY_MOVE_SPEEDS.futsuu.label).toBe('フツウ');
    expect(FIREFLY_MOVE_SPEEDS.hayai.label).toBe('ハヤイ');
  });

  it('既定はフツウで倍率は1、ユックリは0.5倍でハヤイは1.8倍', () => {
    expect(DEFAULT_FIREFLY_MOVE_SPEED_ID).toBe('futsuu');
    expect(FIREFLY_MOVE_SPEEDS.futsuu.scale).toBe(1);
    expect(FIREFLY_MOVE_SPEEDS.yukkuri.scale).toBe(0.5);
    expect(FIREFLY_MOVE_SPEEDS.hayai.scale).toBe(1.8);
  });
});

describe('isFireflyMoveSpeedId', () => {
  it('3段階の ID は有効で、それ以外は無効', () => {
    for (const id of FIREFLY_MOVE_SPEED_IDS) {
      expect(isFireflyMoveSpeedId(id)).toBe(true);
    }
    expect(isFireflyMoveSpeedId('bakusoku')).toBe(false);
    expect(isFireflyMoveSpeedId('')).toBe(false);
    expect(isFireflyMoveSpeedId(undefined)).toBe(false);
    expect(isFireflyMoveSpeedId(1)).toBe(false);
  });
});
