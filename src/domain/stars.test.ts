import { describe, expect, it } from 'vitest';
import { DEFAULT_STAR_COUNT_ID, STAR_COUNTS, STAR_COUNT_IDS, isStarCountId } from './stars';

describe('STAR_COUNTS', () => {
  it('4段階のプリセットがある', () => {
    expect(STAR_COUNT_IDS).toEqual(['nashi', 'sukunai', 'futsuu', 'ooi']);
    for (const id of STAR_COUNT_IDS) {
      expect(STAR_COUNTS[id].label).toBeTruthy();
    }
  });

  it('星の数は0・30・80・160個である', () => {
    expect(STAR_COUNTS.nashi.count).toBe(0);
    expect(STAR_COUNTS.sukunai.count).toBe(30);
    expect(STAR_COUNTS.futsuu.count).toBe(80);
    expect(STAR_COUNTS.ooi.count).toBe(160);
  });

  it('既定の星の数はフツウ（80個）である', () => {
    expect(DEFAULT_STAR_COUNT_ID).toBe('futsuu');
  });
});

describe('isStarCountId', () => {
  it('4段階の ID は有効', () => {
    for (const id of STAR_COUNT_IDS) {
      expect(isStarCountId(id)).toBe(true);
    }
  });

  it('それ以外は無効', () => {
    expect(isStarCountId('mugen')).toBe(false);
    expect(isStarCountId('')).toBe(false);
    expect(isStarCountId(undefined)).toBe(false);
    expect(isStarCountId(80)).toBe(false);
  });
});
