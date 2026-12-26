// ホタルの移動速度のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// scale は生まれたホタルの初速度（横・上方向）に掛ける倍率。
export const FIREFLY_MOVE_SPEED_IDS = ['yukkuri', 'futsuu', 'hayai'] as const;
export type FireflyMoveSpeedId = (typeof FIREFLY_MOVE_SPEED_IDS)[number];

export type FireflyMoveSpeed = {
  label: string;
  scale: number;
};

export const FIREFLY_MOVE_SPEEDS: Record<FireflyMoveSpeedId, FireflyMoveSpeed> = {
  yukkuri: { label: 'ユックリ', scale: 0.5 },
  futsuu: { label: 'フツウ', scale: 1 },
  hayai: { label: 'ハヤイ', scale: 1.8 },
};

export const DEFAULT_FIREFLY_MOVE_SPEED_ID: FireflyMoveSpeedId = 'futsuu';

export function isFireflyMoveSpeedId(value: unknown): value is FireflyMoveSpeedId {
  return typeof value === 'string' && (FIREFLY_MOVE_SPEED_IDS as readonly string[]).includes(value);
}
