import { describe, expect, it } from 'vitest';
import { DEFAULT_MOON_COLOR_ID, MOON_COLORS, MOON_COLOR_IDS, isMoonColorId } from './moonColors';

describe('MOON_COLORS', () => {
  it('4色のプリセットがある', () => {
    expect(MOON_COLOR_IDS).toEqual(['kiiro', 'shiro', 'ao', 'pink']);
    for (const id of MOON_COLOR_IDS) {
      expect(MOON_COLORS[id].label).toBeTruthy();
    }
  });

  it('既定はキイロで従来の月の色（245,240,216）である', () => {
    expect(DEFAULT_MOON_COLOR_ID).toBe('kiiro');
    expect(MOON_COLORS.kiiro.rgb).toEqual([245, 240, 216]);
  });

  it('色ごとに RGB が異なる', () => {
    const rgbs = MOON_COLOR_IDS.map((id) => MOON_COLORS[id].rgb.join(','));
    expect(new Set(rgbs).size).toBe(MOON_COLOR_IDS.length);
  });
});

describe('isMoonColorId', () => {
  it('4色の ID は有効', () => {
    for (const id of MOON_COLOR_IDS) {
      expect(isMoonColorId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isMoonColorId('midori')).toBe(false);
    expect(isMoonColorId('')).toBe(false);
    expect(isMoonColorId(undefined)).toBe(false);
    expect(isMoonColorId(245)).toBe(false);
  });
});
