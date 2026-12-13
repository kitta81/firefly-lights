import { DEFAULT_FIREFLY_COLOR_ID, isFireflyColorId } from './colors';
import type { FireflySettings } from './types';

export const SETTINGS_KEY = 'firefly-lights-settings';
export const SETTINGS_SCHEMA_VERSION = 2;

const DEFAULT_SETTINGS: FireflySettings = { soundOn: true, colorId: DEFAULT_FIREFLY_COLOR_ID };

// 設定を読み込む。壊れている・形式が違うデータは既定に戻す。
// スキーマ v1（サウンド設定のみ）のデータは、サウンド設定を引き継いで色は既定にする。
export function loadSettings(): FireflySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw === null) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_SETTINGS };
    const version = (parsed as { version?: unknown }).version;
    const soundOn = (parsed as { soundOn?: unknown }).soundOn;
    if (typeof soundOn !== 'boolean') return { ...DEFAULT_SETTINGS };
    if (version === 1) {
      return { soundOn, colorId: DEFAULT_FIREFLY_COLOR_ID };
    }
    if (version !== SETTINGS_SCHEMA_VERSION) return { ...DEFAULT_SETTINGS };
    const colorId = (parsed as { colorId?: unknown }).colorId;
    if (!isFireflyColorId(colorId)) return { ...DEFAULT_SETTINGS };
    return { soundOn, colorId };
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
      }),
    );
  } catch {
    // 保存に失敗しても動作は続ける
  }
}
