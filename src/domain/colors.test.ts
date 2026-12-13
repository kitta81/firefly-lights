import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FIREFLY_COLOR_ID,
  FIREFLY_COLORS,
  FIREFLY_COLOR_IDS,
  isFireflyColorId,
} from './colors';

describe('FIREFLY_COLORS', () => {
  it('4色のプリセットがある', () => {
    expect(FIREFLY_COLOR_IDS).toEqual(['midori', 'kiiro', 'ao', 'pink']);
    for (const id of FIREFLY_COLOR_IDS) {
      expect(FIREFLY_COLORS[id].label).toBeTruthy();
    }
  });

  it('ラベルはカタカナで4色が区別できる', () => {
    expect(FIREFLY_COLORS.midori.label).toBe('ミドリ');
    expect(FIREFLY_COLORS.kiiro.label).toBe('キイロ');
    expect(FIREFLY_COLORS.ao.label).toBe('アオ');
    expect(FIREFLY_COLORS.pink.label).toBe('ピンク');
  });

  it('既定の色はミドリ', () => {
    expect(DEFAULT_FIREFLY_COLOR_ID).toBe('midori');
  });

  it('色の値は 0〜255 の RGB である', () => {
    for (const id of FIREFLY_COLOR_IDS) {
      for (const rgb of [FIREFLY_COLORS[id].halo, FIREFLY_COLORS[id].core]) {
        expect(rgb).toHaveLength(3);
        for (const v of rgb) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(255);
        }
      }
    }
  });
});

describe('isFireflyColorId', () => {
  it('4色の ID は有効', () => {
    for (const id of FIREFLY_COLOR_IDS) {
      expect(isFireflyColorId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isFireflyColorId('aka')).toBe(false);
    expect(isFireflyColorId('')).toBe(false);
    expect(isFireflyColorId(undefined)).toBe(false);
    expect(isFireflyColorId(1)).toBe(false);
  });
});
