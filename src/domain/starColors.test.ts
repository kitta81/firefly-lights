import { describe, expect, it } from 'vitest';
import { DEFAULT_STAR_COLOR_ID, STAR_COLORS, STAR_COLOR_IDS, isStarColorId } from './starColors';

describe('STAR_COLORS', () => {
  it('4色のプリセットがある', () => {
    expect(STAR_COLOR_IDS).toEqual(['shiro', 'kiiro', 'ao', 'pink']);
    for (const id of STAR_COLOR_IDS) {
      expect(STAR_COLORS[id].label).toBeTruthy();
    }
  });

  it('既定はシロで現行の星の色（255,255,240）である', () => {
    expect(DEFAULT_STAR_COLOR_ID).toBe('shiro');
    expect(STAR_COLORS.shiro.rgb).toEqual([255, 255, 240]);
  });

  it('色ごとに RGB が異なる', () => {
    const rgbs = STAR_COLOR_IDS.map((id) => STAR_COLORS[id].rgb.join(','));
    expect(new Set(rgbs).size).toBe(STAR_COLOR_IDS.length);
  });
});

describe('isStarColorId', () => {
  it('4色の ID は有効', () => {
    for (const id of STAR_COLOR_IDS) {
      expect(isStarColorId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isStarColorId('midori')).toBe(false);
    expect(isStarColorId('')).toBe(false);
    expect(isStarColorId(undefined)).toBe(false);
    expect(isStarColorId(255)).toBe(false);
  });
});
