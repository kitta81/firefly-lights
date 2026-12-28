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

// 明滅周期の表示ラベル（秒、小数第1位まで。単位は付けない）。
// 明滅は sin(now/1000 * blinkSpeed + phase) で blinkSpeed は rad/s のため、
// 1周期（明るさの山から次の山まで）は 2π / blinkSpeed 秒。
// 点滅ランダム オンでは blinkSpeed が 2〜5 rad/s × 倍率のため周期は範囲、
// オフでは一律 3.5 rad/s × 倍率のため単一値になる。
export function blinkPeriodLabel(blinkSpeedId: FireflyBlinkSpeedId, blinkRandomOn: boolean): string {
  const scale = FIREFLY_BLINK_SPEEDS[blinkSpeedId].scale;
  if (!blinkRandomOn) {
    return ((2 * Math.PI) / (3.5 * scale)).toFixed(1);
  }
  const shortest = (2 * Math.PI) / (5 * scale);
  const longest = (2 * Math.PI) / (2 * scale);
  return `${shortest.toFixed(1)}〜${longest.toFixed(1)}`;
}
