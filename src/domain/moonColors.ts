// 月の色のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// rgb は月の円盤と光の輪の描画色。キイロは従来の月の色（245, 240, 216）。
export const MOON_COLOR_IDS = ['kiiro', 'shiro', 'ao', 'pink'] as const;
export type MoonColorId = (typeof MOON_COLOR_IDS)[number];

export type MoonColor = {
  label: string;
  rgb: [number, number, number];
};

export const MOON_COLORS: Record<MoonColorId, MoonColor> = {
  kiiro: { label: 'キイロ', rgb: [245, 240, 216] },
  shiro: { label: 'シロ', rgb: [255, 255, 255] },
  ao: { label: 'アオ', rgb: [180, 205, 255] },
  pink: { label: 'ピンク', rgb: [255, 190, 215] },
};

export const DEFAULT_MOON_COLOR_ID: MoonColorId = 'kiiro';

export function isMoonColorId(value: unknown): value is MoonColorId {
  return typeof value === 'string' && (MOON_COLOR_IDS as readonly string[]).includes(value);
}
