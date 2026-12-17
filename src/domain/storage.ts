import { DEFAULT_FIREFLY_COLOR_ID, isFireflyColorId } from './colors';
import { DEFAULT_FIREFLY_MAX_COUNT_ID, isFireflyMaxCountId } from './counts';
import { DEFAULT_FIREFLY_SIZE_ID, isFireflySizeId } from './sizes';
import type { FireflySettings } from './types';

export const SETTINGS_KEY = 'firefly-lights-settings';
export const SETTINGS_SCHEMA_VERSION = 4;

const DEFAULT_SETTINGS: FireflySettings = {
  soundOn: true,
  colorId: DEFAULT_FIREFLY_COLOR_ID,
  sizeId: DEFAULT_FIREFLY_SIZE_ID,
  maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
};

// 設定を読み込む。壊れている・形式が違うデータは既定に戻す。
// スキーマ v1（サウンド設定のみ）はサウンドを引き継ぎ、色と大きさと上限は既定にする。
// スキーマ v2（サウンドと色）は両方を引き継ぎ、大きさと上限は既定（フツウ）にする。
// スキーマ v3（サウンドと色と大きさ）は全て引き継ぎ、上限は既定（フツウ）にする。
export function loadSettings(): FireflySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw === null) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_SETTINGS };
    const { version, soundOn, colorId, sizeId, maxCountId } = parsed as {
      version?: unknown;
      soundOn?: unknown;
      colorId?: unknown;
      sizeId?: unknown;
      maxCountId?: unknown;
    };
    if (typeof soundOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 1) {
      return {
        soundOn,
        colorId: DEFAULT_FIREFLY_COLOR_ID,
        sizeId: DEFAULT_FIREFLY_SIZE_ID,
        maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
      };
    }
    if (!isFireflyColorId(colorId)) return { ...DEFAULT_SETTINGS };
    if (version === 2) {
      return {
        soundOn,
        colorId,
        sizeId: DEFAULT_FIREFLY_SIZE_ID,
        maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID,
      };
    }
    if (!isFireflySizeId(sizeId)) return { ...DEFAULT_SETTINGS };
    if (version === 3) {
      return { soundOn, colorId, sizeId, maxCountId: DEFAULT_FIREFLY_MAX_COUNT_ID };
    }
    if (version !== SETTINGS_SCHEMA_VERSION) return { ...DEFAULT_SETTINGS };
    if (!isFireflyMaxCountId(maxCountId)) return { ...DEFAULT_SETTINGS };
    return { soundOn, colorId, sizeId, maxCountId };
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
      }),
    );
  } catch {
    // 保存に失敗しても動作は続ける
  }
}
