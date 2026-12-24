// 背景の星の数のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// count は背景の空に描く星の個数。
export const STAR_COUNT_IDS = ['nashi', 'sukunai', 'futsuu', 'ooi'] as const;
export type StarCountId = (typeof STAR_COUNT_IDS)[number];

export type StarCount = {
  label: string;
  count: number;
};

export const STAR_COUNTS: Record<StarCountId, StarCount> = {
  nashi: { label: 'ナシ', count: 0 },
  sukunai: { label: 'スクナイ', count: 30 },
  futsuu: { label: 'フツウ', count: 80 },
  ooi: { label: 'オオイ', count: 160 },
};

export const DEFAULT_STAR_COUNT_ID: StarCountId = 'futsuu';

export function isStarCountId(value: unknown): value is StarCountId {
  return typeof value === 'string' && (STAR_COUNT_IDS as readonly string[]).includes(value);
}
