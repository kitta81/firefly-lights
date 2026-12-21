// ホタルの点滅速度のプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// scale は生まれたホタルの明滅速度（2〜5 rad/s）に掛ける倍率。
export const FIREFLY_BLINK_SPEED_IDS = ['yukkuri', 'futsuu', 'hayai'] as const;
export type FireflyBlinkSpeedId = (typeof FIREFLY_BLINK_SPEED_IDS)[number];

export type FireflyBlinkSpeed = {
  label: string;
  scale: number;
};

export const FIREFLY_BLINK_SPEEDS: Record<FireflyBlinkSpeedId, FireflyBlinkSpeed> = {
  yukkuri: { label: 'ユックリ', scale: 0.5 },
  futsuu: { label: 'フツウ', scale: 1 },
  hayai: { label: 'ハヤイ', scale: 1.8 },
};

export const DEFAULT_FIREFLY_BLINK_SPEED_ID: FireflyBlinkSpeedId = 'futsuu';

export function isFireflyBlinkSpeedId(value: unknown): value is FireflyBlinkSpeedId {
  return (
    typeof value === 'string' && (FIREFLY_BLINK_SPEED_IDS as readonly string[]).includes(value)
  );
}
