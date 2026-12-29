// ホタル1ヒキの状態。位置・速度・明滅・寿命と、光の残像用の軌跡を持つ。
import type { BackgroundId } from './backgrounds';
import type { FireflyBlinkSpeedId } from './blinkSpeeds';
import type { FireflyColorId, FireflyColorModeId } from './colors';
import type { FireflyMaxCountId } from './counts';
import type { FireflyMoveSpeedId } from './moveSpeeds';
import type { MoonColorId } from './moonColors';
import type { MoonSizeId } from './moonSizes';
import type { FireflySizeId } from './sizes';
import type { StarBrightnessId } from './starBrightnesses';
import type { StarColorId } from './starColors';
import type { StarCountId } from './stars';

export type Firefly = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  blinkSpeed: number;
  bornAt: number;
  lifeMs: number;
  colorId: FireflyColorId;
  trail: { x: number; y: number }[];
};

// ポインターがなぞった軌跡の1点。t は performance.now() の時刻（ms）。
export type TrailPoint = { x: number; y: number; t: number };

// 保存する設定。サウンドのオン・オフとホタルの色と大きさと数の上限と背景の明るさと点滅速度と軌跡表示と月の表示と星の数と点滅ランダムと移動速度と星の瞬きと月の大きさと星の色と星の明るさと月の色。
export type FireflySettings = {
  soundOn: boolean;
  /** 色の選択モード（4色＋オート）。ホタル1ヒキの色は Firefly.colorId 側 */
  colorId: FireflyColorModeId;
  sizeId: FireflySizeId;
  maxCountId: FireflyMaxCountId;
  backgroundId: BackgroundId;
  blinkSpeedId: FireflyBlinkSpeedId;
  /** ホタルの軌跡（残像の線）を表示するか */
  trailOn: boolean;
  /** 背景に月を表示するか */
  moonOn: boolean;
  /** 背景の星の数の段階 */
  starCountId: StarCountId;
  /** 点滅間隔（明滅の速さ）にランダムなばらつきを付けるか */
  blinkRandomOn: boolean;
  /** ホタルの移動速度の段階 */
  moveSpeedId: FireflyMoveSpeedId;
  /** 背景の星を瞬かせるか */
  starTwinkleOn: boolean;
  /** 背景の月の大きさの段階 */
  moonSizeId: MoonSizeId;
  /** 背景の星の色 */
  starColorId: StarColorId;
  /** 背景の星の明るさの段階 */
  starBrightnessId: StarBrightnessId;
  /** 背景の月の色 */
  moonColorId: MoonColorId;
};
