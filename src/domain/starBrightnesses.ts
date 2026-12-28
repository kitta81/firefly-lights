// 背景の星の明るさのプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// scale は星の不透明度に掛ける倍率（描画時に1で頭打ちにする）。フツウは従来の明るさ。
export const STAR_BRIGHTNESS_IDS = ['usui', 'futsuu', 'akarui'] as const;
export type StarBrightnessId = (typeof STAR_BRIGHTNESS_IDS)[number];

export type StarBrightness = {
  label: string;
  scale: number;
};

export const STAR_BRIGHTNESSES: Record<StarBrightnessId, StarBrightness> = {
  usui: { label: 'ウスイ', scale: 0.5 },
  futsuu: { label: 'フツウ', scale: 1 },
  akarui: { label: 'アカルイ', scale: 1.5 },
};

export const DEFAULT_STAR_BRIGHTNESS_ID: StarBrightnessId = 'futsuu';

export function isStarBrightnessId(value: unknown): value is StarBrightnessId {
  return typeof value === 'string' && (STAR_BRIGHTNESS_IDS as readonly string[]).includes(value);
}
