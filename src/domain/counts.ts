// ホタルの数の上限のプリセット。ラベルは数字のみ（表示ラベルに漢字を使わないルール）。
// max は画面上に同時に存在できるホタルの上限（ヒキ）。
export const FIREFLY_MAX_COUNT_IDS = ['sukunai', 'futsuu', 'ooi'] as const;
export type FireflyMaxCountId = (typeof FIREFLY_MAX_COUNT_IDS)[number];

export type FireflyMaxCount = {
  label: string;
  max: number;
};

export const FIREFLY_MAX_COUNTS: Record<FireflyMaxCountId, FireflyMaxCount> = {
  sukunai: { label: '60', max: 60 },
  futsuu: { label: '150', max: 150 },
  ooi: { label: '300', max: 300 },
};

export const DEFAULT_FIREFLY_MAX_COUNT_ID: FireflyMaxCountId = 'futsuu';

export function isFireflyMaxCountId(value: unknown): value is FireflyMaxCountId {
  return (
    typeof value === 'string' && (FIREFLY_MAX_COUNT_IDS as readonly string[]).includes(value)
  );
}
