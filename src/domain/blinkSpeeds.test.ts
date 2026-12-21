import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_BLINK_SPEED_ID,
  FIREFLY_BLINK_SPEEDS,
  FIREFLY_BLINK_SPEED_IDS,
  isFireflyBlinkSpeedId,
} from './blinkSpeeds';

describe('FIREFLY_BLINK_SPEEDS', () => {
  it('3段階のプリセットがある', () => {
    expect(FIREFLY_BLINK_SPEED_IDS).toEqual(['yukkuri', 'futsuu', 'hayai']);
    for (const id of FIREFLY_BLINK_SPEED_IDS) {
      expect(FIREFLY_BLINK_SPEEDS[id].label).toBeTruthy();
    }
  });

  it('ラベルはカタカナで3段階が区別できる', () => {
    expect(FIREFLY_BLINK_SPEEDS.yukkuri.label).toBe('ユックリ');
    expect(FIREFLY_BLINK_SPEEDS.futsuu.label).toBe('フツウ');
    expect(FIREFLY_BLINK_SPEEDS.hayai.label).toBe('ハヤイ');
  });

  it('既定はフツウで倍率は1、ユックリは小さくハヤイは大きい', () => {
    expect(DEFAULT_FIREFLY_BLINK_SPEED_ID).toBe('futsuu');
    expect(FIREFLY_BLINK_SPEEDS.futsuu.scale).toBe(1);
    expect(FIREFLY_BLINK_SPEEDS.yukkuri.scale).toBeLessThan(1);
    expect(FIREFLY_BLINK_SPEEDS.hayai.scale).toBeGreaterThan(1);
  });
});

describe('isFireflyBlinkSpeedId', () => {
  it('3段階の ID は有効で、それ以外は無効', () => {
    for (const id of FIREFLY_BLINK_SPEED_IDS) {
      expect(isFireflyBlinkSpeedId(id)).toBe(true);
    }
    expect(isFireflyBlinkSpeedId('bakusoku')).toBe(false);
    expect(isFireflyBlinkSpeedId('')).toBe(false);
    expect(isFireflyBlinkSpeedId(undefined)).toBe(false);
    expect(isFireflyBlinkSpeedId(1)).toBe(false);
  });
});
