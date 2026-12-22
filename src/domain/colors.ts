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

/**
 * 色の選択肢。4色に加え、生まれるたびに4色を順に巡回する「オート」を含む。
 * 設定に保存するのはこのモードで、ホタル1ヒキの色は常に4色のいずれかになる。
 */
export const FIREFLY_COLOR_MODE_IDS = [...FIREFLY_COLOR_IDS, 'auto'] as const;
export type FireflyColorModeId = (typeof FIREFLY_COLOR_MODE_IDS)[number];

export const FIREFLY_AUTO_COLOR_LABEL = 'オート';

export function isFireflyColorModeId(value: unknown): value is FireflyColorModeId {
  return (
    typeof value === 'string' && (FIREFLY_COLOR_MODE_IDS as readonly string[]).includes(value)
  );
}

/**
 * 選択モードからホタル1ヒキの色を決める。オートでは通し番号（ホタルの id）で
 * 4色を順に巡回し、なぞるたびに色が自動で変わる。
 */
export function resolveFireflyColorId(
  modeId: FireflyColorModeId,
  sequence: number,
): FireflyColorId {
  if (modeId !== 'auto') return modeId;
  const index = ((sequence % FIREFLY_COLOR_IDS.length) + FIREFLY_COLOR_IDS.length) %
    FIREFLY_COLOR_IDS.length;
  return FIREFLY_COLOR_IDS[index];
}
