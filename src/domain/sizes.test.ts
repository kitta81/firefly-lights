import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_SIZE_ID,
  FIREFLY_SIZES,
  FIREFLY_SIZE_IDS,
  isFireflySizeId,
} from './sizes';

describe('FIREFLY_SIZES', () => {
  it('3段階のプリセットがある', () => {
    expect(FIREFLY_SIZE_IDS).toEqual(['chiisai', 'futsuu', 'ookii']);
    for (const id of FIREFLY_SIZE_IDS) {
      expect(FIREFLY_SIZES[id].label).toBeTruthy();
    }
  });

  it('ラベルはカタカナで3段階が区別できる', () => {
    expect(FIREFLY_SIZES.chiisai.label).toBe('チイサイ');
    expect(FIREFLY_SIZES.futsuu.label).toBe('フツウ');
    expect(FIREFLY_SIZES.ookii.label).toBe('オオキイ');
  });

  it('既定の大きさはフツウで倍率は1', () => {
    expect(DEFAULT_FIREFLY_SIZE_ID).toBe('futsuu');
    expect(FIREFLY_SIZES.futsuu.scale).toBe(1);
  });

  it('チイサイは1より小さく、オオキイは1より大きい倍率である', () => {
    expect(FIREFLY_SIZES.chiisai.scale).toBeLessThan(1);
    expect(FIREFLY_SIZES.ookii.scale).toBeGreaterThan(1);
  });
});

describe('isFireflySizeId', () => {
  it('3段階の ID は有効', () => {
    for (const id of FIREFLY_SIZE_IDS) {
      expect(isFireflySizeId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isFireflySizeId('kyodai')).toBe(false);
    expect(isFireflySizeId('')).toBe(false);
    expect(isFireflySizeId(undefined)).toBe(false);
    expect(isFireflySizeId(1)).toBe(false);
  });
});
