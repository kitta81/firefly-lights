import { describe, expect, it } from 'vitest';
import { DEFAULT_MOON_SIZE_ID, MOON_SIZES, MOON_SIZE_IDS, isMoonSizeId } from './moonSizes';

describe('MOON_SIZES', () => {
  it('3段階のプリセットがある', () => {
    expect(MOON_SIZE_IDS).toEqual(['chiisai', 'futsuu', 'ookii']);
    for (const id of MOON_SIZE_IDS) {
      expect(MOON_SIZES[id].label).toBeTruthy();
    }
  });

  it('倍率はチイサイ0.6・フツウ1・オオキイ1.6である', () => {
    expect(MOON_SIZES.chiisai.scale).toBe(0.6);
    expect(MOON_SIZES.futsuu.scale).toBe(1);
    expect(MOON_SIZES.ookii.scale).toBe(1.6);
  });

  it('既定の月の大きさはフツウである', () => {
    expect(DEFAULT_MOON_SIZE_ID).toBe('futsuu');
  });
});

describe('isMoonSizeId', () => {
  it('3段階の ID は有効', () => {
    for (const id of MOON_SIZE_IDS) {
      expect(isMoonSizeId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isMoonSizeId('kyodai')).toBe(false);
    expect(isMoonSizeId('')).toBe(false);
    expect(isMoonSizeId(undefined)).toBe(false);
    expect(isMoonSizeId(1.6)).toBe(false);
  });
});
