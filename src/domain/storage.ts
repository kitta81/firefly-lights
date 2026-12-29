import { DEFAULT_BACKGROUND_ID, isBackgroundId } from './backgrounds';
import { DEFAULT_FIREFLY_BLINK_SPEED_ID, isFireflyBlinkSpeedId } from './blinkSpeeds';
import { DEFAULT_FIREFLY_COLOR_ID, isFireflyColorModeId } from './colors';
import { DEFAULT_FIREFLY_MAX_COUNT_ID, isFireflyMaxCountId } from './counts';
import { DEFAULT_FIREFLY_MOVE_SPEED_ID, isFireflyMoveSpeedId } from './moveSpeeds';
import { DEFAULT_MOON_COLOR_ID, isMoonColorId } from './moonColors';
import { DEFAULT_MOON_SIZE_ID, isMoonSizeId } from './moonSizes';
import { DEFAULT_FIREFLY_SIZE_ID, isFireflySizeId } from './sizes';
import { DEFAULT_STAR_BRIGHTNESS_ID, isStarBrightnessId } from './starBrightnesses';
import { DEFAULT_STAR_COLOR_ID, isStarColorId } from './starColors';
import { DEFAULT_STAR_COUNT_ID, isStarCountId } from './stars';
import type { FireflySettings } from './types';

export const SETTINGS_KEY = 'firefly-lights-settings';
export const SETTINGS_SCHEMA_VERSION = 17;

export const DEFAULT_SETTINGS: FireflySettings = {
  soundOn: true,
  colorId: DEFAULT_FIREFLY_COLOR_ID,
  sizeId: DEFAULT_FIREFLY_SIZE_ID,
  maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
  backgroundId: DEFAULT_BACKGROUND_ID,
  blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
  trailOn: true,
  moonOn: true,
  starCountId: DEFAULT_STAR_COUNT_ID,
  blinkRandomOn: true,
  moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
  starTwinkleOn: true,
  moonSizeId: DEFAULT_MOON_SIZE_ID,
  starColorId: DEFAULT_STAR_COLOR_ID,
  starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
  moonColorId: DEFAULT_MOON_COLOR_ID,
};

// 設定を読み込む。壊れている・形式が違うデータは既定に戻す。
// スキーマ v1（サウンド設定のみ）はサウンドを引き継ぎ、色と大きさと上限と背景は既定にする。
// スキーマ v2（サウンドと色）は両方を引き継ぎ、大きさと上限と背景は既定（フツウ・ヨル）にする。
// スキーマ v3（サウンドと色と大きさ）は全て引き継ぎ、上限と背景は既定（フツウ・ヨル）にする。
// スキーマ v4（サウンドと色と大きさと上限）は全て引き継ぎ、背景は既定（ヨル）にする。
// スキーマ v5（サウンドと色と大きさと上限と背景）は全て引き継ぎ、点滅速度は既定（フツウ）にする。
// スキーマ v6（全設定。色は4色のみ）は全て引き継ぐ。v7 で色に「オート」が加わった。
// スキーマ v7（軌跡表示なし）は全て引き継ぎ、軌跡表示は既定（オン）にする。v8 で軌跡表示が加わった。
// スキーマ v8（月の表示なし）は全て引き継ぎ、月の表示は既定（オン）にする。v9 で月の表示が加わった。
// スキーマ v9（星の数なし）は全て引き継ぎ、星の数は既定（フツウ）にする。v10 で星の数が加わった。
// スキーマ v10（点滅ランダムなし）は全て引き継ぎ、点滅ランダムは既定（オン）にする。v11 で点滅ランダムが加わった。
// スキーマ v11（移動速度なし）は全て引き継ぎ、移動速度は既定（フツウ）にする。v12 で移動速度が加わった。
// スキーマ v12（星の瞬きなし）は全て引き継ぎ、星の瞬きは既定（オン）にする。v13 で星の瞬きが加わった。
// スキーマ v13（月の大きさなし）は全て引き継ぎ、月の大きさは既定（フツウ）にする。v14 で月の大きさが加わった。
// スキーマ v14（星の色なし）は全て引き継ぎ、星の色は既定（シロ）にする。v15 で星の色が加わった。
// スキーマ v15（星の明るさなし）は全て引き継ぎ、星の明るさは既定（フツウ）にする。v16 で星の明るさが加わった。
// スキーマ v16（月の色なし）は全て引き継ぎ、月の色は既定（キイロ）にする。v17 で月の色が加わった。
export function loadSettings(): FireflySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw === null) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_SETTINGS };
    const {
      version,
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    } = parsed as {
      version?: unknown;
      soundOn?: unknown;
      colorId?: unknown;
      sizeId?: unknown;
      maxCountId?: unknown;
      backgroundId?: unknown;
      blinkSpeedId?: unknown;
      trailOn?: unknown;
      moonOn?: unknown;
      starCountId?: unknown;
      blinkRandomOn?: unknown;
      moveSpeedId?: unknown;
      starTwinkleOn?: unknown;
      moonSizeId?: unknown;
      starColorId?: unknown;
      starBrightnessId?: unknown;
      moonColorId?: unknown;
    };
    if (typeof soundOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 1) {
      return {
        soundOn,
        colorId: DEFAULT_FIREFLY_COLOR_ID,
        sizeId: DEFAULT_FIREFLY_SIZE_ID,
        maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
        backgroundId: DEFAULT_BACKGROUND_ID,
        blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    // v7 から色に「オート」が加わった。v6 以前は4色のみ有効
    if (!isFireflyColorModeId(colorId)) return { ...DEFAULT_SETTINGS };
    if (typeof version === 'number' && version < 7 && colorId === 'auto') {
      return { ...DEFAULT_SETTINGS };
    }
    if (version === 2) {
      return {
        soundOn,
        colorId,
        sizeId: DEFAULT_FIREFLY_SIZE_ID,
        maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
        backgroundId: DEFAULT_BACKGROUND_ID,
        blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isFireflySizeId(sizeId)) return { ...DEFAULT_SETTINGS };
    if (version === 3) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
        backgroundId: DEFAULT_BACKGROUND_ID,
        blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isFireflyMaxCountId(maxCountId)) return { ...DEFAULT_SETTINGS };
    if (version === 4) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId: DEFAULT_BACKGROUND_ID,
        blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isBackgroundId(backgroundId)) return { ...DEFAULT_SETTINGS };
    if (version === 5) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId: DEFAULT_FIREFLY_BLINK_SPEED_ID,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isFireflyBlinkSpeedId(blinkSpeedId)) return { ...DEFAULT_SETTINGS };
    if (version === 6 || version === 7) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn: true,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (typeof trailOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 8) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn: true,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (typeof moonOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 9) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId: DEFAULT_STAR_COUNT_ID,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isStarCountId(starCountId)) return { ...DEFAULT_SETTINGS };
    if (version === 10) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn: true,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (typeof blinkRandomOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 11) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId: DEFAULT_FIREFLY_MOVE_SPEED_ID,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isFireflyMoveSpeedId(moveSpeedId)) return { ...DEFAULT_SETTINGS };
    if (version === 12) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId,
        starTwinkleOn: true,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (typeof starTwinkleOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 13) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId,
        starTwinkleOn,
        moonSizeId: DEFAULT_MOON_SIZE_ID,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isMoonSizeId(moonSizeId)) return { ...DEFAULT_SETTINGS };
    if (version === 14) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId,
        starTwinkleOn,
        moonSizeId,
        starColorId: DEFAULT_STAR_COLOR_ID,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isStarColorId(starColorId)) return { ...DEFAULT_SETTINGS };
    if (version === 15) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId,
        starTwinkleOn,
        moonSizeId,
        starColorId,
        starBrightnessId: DEFAULT_STAR_BRIGHTNESS_ID,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (!isStarBrightnessId(starBrightnessId)) return { ...DEFAULT_SETTINGS };
    if (version === 16) {
      return {
        soundOn,
        colorId,
        sizeId,
        maxCountId,
        backgroundId,
        blinkSpeedId,
        trailOn,
        moonOn,
        starCountId,
        blinkRandomOn,
        moveSpeedId,
        starTwinkleOn,
        moonSizeId,
        starColorId,
        starBrightnessId,
        moonColorId: DEFAULT_MOON_COLOR_ID,
      };
    }
    if (version !== SETTINGS_SCHEMA_VERSION || !isMoonColorId(moonColorId)) {
      return { ...DEFAULT_SETTINGS };
    }
    return {
      soundOn,
      colorId,
      sizeId,
      maxCountId,
      backgroundId,
      blinkSpeedId,
      trailOn,
      moonOn,
      starCountId,
      blinkRandomOn,
      moveSpeedId,
      starTwinkleOn,
      moonSizeId,
      starColorId,
      starBrightnessId,
      moonColorId,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

// 設定を保存する。失敗しても例外を投げない。
export function saveSettings(settings: FireflySettings): void {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: SETTINGS_SCHEMA_VERSION,
        soundOn: settings.soundOn,
        colorId: settings.colorId,
        sizeId: settings.sizeId,
        maxCountId: settings.maxCountId,
        backgroundId: settings.backgroundId,
        blinkSpeedId: settings.blinkSpeedId,
        trailOn: settings.trailOn,
        moonOn: settings.moonOn,
        starCountId: settings.starCountId,
        blinkRandomOn: settings.blinkRandomOn,
        moveSpeedId: settings.moveSpeedId,
        starTwinkleOn: settings.starTwinkleOn,
        moonSizeId: settings.moonSizeId,
        starColorId: settings.starColorId,
        starBrightnessId: settings.starBrightnessId,
        moonColorId: settings.moonColorId,
      }),
    );
  } catch {
    // 保存に失敗しても動作は続ける
  }
}
