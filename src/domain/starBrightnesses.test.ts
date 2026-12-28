import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STAR_BRIGHTNESS_ID,
  STAR_BRIGHTNESSES,
  STAR_BRIGHTNESS_IDS,
  isStarBrightnessId,
} from './starBrightnesses';

describe('STAR_BRIGHTNESSES', () => {
  it('3段階のプリセットがある', () => {
    expect(STAR_BRIGHTNESS_IDS).toEqual(['usui', 'futsuu', 'akarui']);
    for (const id of STAR_BRIGHTNESS_IDS) {
      expect(STAR_BRIGHTNESSES[id].label).toBeTruthy();
    }
  });

  it('倍率はウスイ0.5・フツウ1・アカルイ1.5である', () => {
    expect(STAR_BRIGHTNESSES.usui.scale).toBe(0.5);
    expect(STAR_BRIGHTNESSES.futsuu.scale).toBe(1);
    expect(STAR_BRIGHTNESSES.akarui.scale).toBe(1.5);
  });

  it('既定の星の明るさはフツウである', () => {
    expect(DEFAULT_STAR_BRIGHTNESS_ID).toBe('futsuu');
  });
});

describe('isStarBrightnessId', () => {
  it('3段階の ID は有効', () => {
    for (const id of STAR_BRIGHTNESS_IDS) {
      expect(isStarBrightnessId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isStarBrightnessId('mabushii')).toBe(false);
    expect(isStarBrightnessId('')).toBe(false);
    expect(isStarBrightnessId(undefined)).toBe(false);
    expect(isStarBrightnessId(1.5)).toBe(false);
  });
});
