// ホタルの大きさのプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// scale は生まれたホタルの半径（1.5〜3.5px）に掛ける倍率。
export const FIREFLY_SIZE_IDS = ['chiisai', 'futsuu', 'ookii'] as const;
export type FireflySizeId = (typeof FIREFLY_SIZE_IDS)[number];

export type FireflySize = {
  label: string;
  scale: number;
};

export const FIREFLY_SIZES: Record<FireflySizeId, FireflySize> = {
  chiisai: { label: 'チイサイ', scale: 0.6 },
  futsuu: { label: 'フツウ', scale: 1 },
  ookii: { label: 'オオキイ', scale: 1.6 },
};

export const DEFAULT_FIREFLY_SIZE_ID: FireflySizeId = 'futsuu';

export function isFireflySizeId(value: unknown): value is FireflySizeId {
  return typeof value === 'string' && (FIREFLY_SIZE_IDS as readonly string[]).includes(value);
}
