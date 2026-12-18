import { describe, expect, it } from 'vitest';
import { BACKGROUNDS, BACKGROUND_IDS, DEFAULT_BACKGROUND_ID, isBackgroundId } from './backgrounds';

describe('BACKGROUNDS', () => {
  it('ヨルとユウガタの2段階のプリセットがある', () => {
    expect(BACKGROUND_IDS).toEqual(['yoru', 'yuugata']);
    expect(BACKGROUNDS.yoru.label).toBe('ヨル');
    expect(BACKGROUNDS.yuugata.label).toBe('ユウガタ');
  });

  it('既定の背景はヨルである', () => {
    expect(DEFAULT_BACKGROUND_ID).toBe('yoru');
  });

  it('ヨルは現行の夜の森の色である', () => {
    expect(BACKGROUNDS.yoru.sky).toEqual(['#0a2e1a', '#04140a', '#010604']);
    expect(BACKGROUNDS.yoru.tree).toBe('#02120a');
    expect(BACKGROUNDS.yoru.pageBackground).toBe('#010604');
  });

  it('ユウガタはヨルより明るい空の色である', () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (let i = 0; i < 3; i++) {
      expect(luminance(BACKGROUNDS.yuugata.sky[i])).toBeGreaterThan(
        luminance(BACKGROUNDS.yoru.sky[i]),
      );
    }
    expect(BACKGROUNDS.yuugata.vignetteAlpha).toBeLessThan(BACKGROUNDS.yoru.vignetteAlpha);
  });
});

describe('isBackgroundId', () => {
  it('2段階の ID は有効', () => {
    for (const id of BACKGROUND_IDS) {
      expect(isBackgroundId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isBackgroundId('hiru')).toBe(false);
    expect(isBackgroundId('')).toBe(false);
    expect(isBackgroundId(undefined)).toBe(false);
    expect(isBackgroundId(2)).toBe(false);
  });
});
