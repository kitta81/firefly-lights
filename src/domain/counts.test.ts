import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_MAX_COUNT_ID,
  FIREFLY_MAX_COUNTS,
  FIREFLY_MAX_COUNT_IDS,
  isFireflyMaxCountId,
} from './counts';

describe('FIREFLY_MAX_COUNTS', () => {
  it('3段階のプリセットがある', () => {
    expect(FIREFLY_MAX_COUNT_IDS).toEqual(['sukunai', 'futsuu', 'ooi']);
    for (const id of FIREFLY_MAX_COUNT_IDS) {
      expect(FIREFLY_MAX_COUNTS[id].label).toBeTruthy();
    }
  });

  it('上限は60・150・300ヒキである', () => {
    expect(FIREFLY_MAX_COUNTS.sukunai.max).toBe(60);
    expect(FIREFLY_MAX_COUNTS.futsuu.max).toBe(150);
    expect(FIREFLY_MAX_COUNTS.ooi.max).toBe(300);
  });

  it('既定の上限はフツウ（150ヒキ）である', () => {
    expect(DEFAULT_FIREFLY_MAX_COUNT_ID).toBe('futsuu');
  });
});

describe('isFireflyMaxCountId', () => {
  it('3段階の ID は有効', () => {
    for (const id of FIREFLY_MAX_COUNT_IDS) {
      expect(isFireflyMaxCountId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isFireflyMaxCountId('mugen')).toBe(false);
    expect(isFireflyMaxCountId('')).toBe(false);
    expect(isFireflyMaxCountId(undefined)).toBe(false);
    expect(isFireflyMaxCountId(150)).toBe(false);
  });
});
