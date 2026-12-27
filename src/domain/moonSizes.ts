// 月の大きさのプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// scale は月の円盤の半径（画面に合わせた既定の半径）に掛ける倍率。
export const MOON_SIZE_IDS = ['chiisai', 'futsuu', 'ookii'] as const;
export type MoonSizeId = (typeof MOON_SIZE_IDS)[number];

export type MoonSize = {
  label: string;
  scale: number;
};

export const MOON_SIZES: Record<MoonSizeId, MoonSize> = {
  chiisai: { label: 'チイサイ', scale: 0.6 },
  futsuu: { label: 'フツウ', scale: 1 },
  ookii: { label: 'オオキイ', scale: 1.6 },
};

export const DEFAULT_MOON_SIZE_ID: MoonSizeId = 'futsuu';

export function isMoonSizeId(value: unknown): value is MoonSizeId {
  return typeof value === 'string' && (MOON_SIZE_IDS as readonly string[]).includes(value);
}
