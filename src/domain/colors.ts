// ホタルの光の色のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
export const FIREFLY_COLOR_IDS = ['midori', 'kiiro', 'ao', 'pink'] as const;
export type FireflyColorId = (typeof FIREFLY_COLOR_IDS)[number];

export type FireflyColor = {
  label: string;
  halo: readonly [number, number, number];
  core: readonly [number, number, number];
};

export const FIREFLY_COLORS: Record<FireflyColorId, FireflyColor> = {
  midori: { label: 'ミドリ', halo: [190, 255, 120], core: [230, 255, 170] },
  kiiro: { label: 'キイロ', halo: [255, 225, 90], core: [255, 244, 170] },
  ao: { label: 'アオ', halo: [120, 200, 255], core: [190, 235, 255] },
  pink: { label: 'ピンク', halo: [255, 170, 220], core: [255, 210, 235] },
};

export const DEFAULT_FIREFLY_COLOR_ID: FireflyColorId = 'midori';

export function isFireflyColorId(value: unknown): value is FireflyColorId {
  return typeof value === 'string' && (FIREFLY_COLOR_IDS as readonly string[]).includes(value);
}
