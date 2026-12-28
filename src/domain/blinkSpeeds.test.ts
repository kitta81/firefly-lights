import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_BLINK_SPEED_ID,
  FIREFLY_BLINK_SPEEDS,
  FIREFLY_BLINK_SPEED_IDS,
  blinkPeriodLabel,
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

describe('blinkPeriodLabel（明滅周期）', () => {
  it('点滅ランダム オンでは周期の範囲（2π/(5×倍率)〜2π/(2×倍率)秒）を返す', () => {
    expect(blinkPeriodLabel('futsuu', true)).toBe('1.3〜3.1');
    expect(blinkPeriodLabel('hayai', true)).toBe('0.7〜1.7');
    expect(blinkPeriodLabel('yukkuri', true)).toBe('2.5〜6.3');
  });

  it('点滅ランダム オフでは単一の周期（2π/(3.5×倍率)秒）を返す', () => {
    expect(blinkPeriodLabel('futsuu', false)).toBe('1.8');
    expect(blinkPeriodLabel('yukkuri', false)).toBe('3.6');
    expect(blinkPeriodLabel('hayai', false)).toBe('1.0');
  });
});
