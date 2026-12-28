// 背景の星の色のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// rgb は星の描画色。シロは従来の星の色（255, 255, 240）。
export const STAR_COLOR_IDS = ['shiro', 'kiiro', 'ao', 'pink'] as const;
export type StarColorId = (typeof STAR_COLOR_IDS)[number];

export type StarColor = {
  label: string;
  rgb: [number, number, number];
};

export const STAR_COLORS: Record<StarColorId, StarColor> = {
  shiro: { label: 'シロ', rgb: [255, 255, 240] },
  kiiro: { label: 'キイロ', rgb: [255, 230, 150] },
  ao: { label: 'アオ', rgb: [160, 200, 255] },
  pink: { label: 'ピンク', rgb: [255, 180, 220] },
};

export const DEFAULT_STAR_COLOR_ID: StarColorId = 'shiro';

export function isStarColorId(value: unknown): value is StarColorId {
  return typeof value === 'string' && (STAR_COLOR_IDS as readonly string[]).includes(value);
}
