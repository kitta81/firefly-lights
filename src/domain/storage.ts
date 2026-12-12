import type { FireflySettings } from './types';

export const SETTINGS_KEY = 'firefly-lights-settings';
export const SETTINGS_SCHEMA_VERSION = 1;

const DEFAULT_SETTINGS: FireflySettings = { soundOn: true };

// 設定を読み込む。壊れている・形式が違うデータは既定に戻す。
export function loadSettings(): FireflySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw === null) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      (parsed as { version?: unknown }).version === SETTINGS_SCHEMA_VERSION &&
      typeof (parsed as { soundOn?: unknown }).soundOn === 'boolean'
    ) {
      return { soundOn: (parsed as { soundOn: boolean }).soundOn };
    }
    return { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

// 設定を保存する。失敗しても例外を投げない。
export function saveSettings(settings: FireflySettings): void {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: SETTINGS_SCHEMA_VERSION, soundOn: settings.soundOn }),
    );
  } catch {
    // 保存に失敗しても動作は続ける
  }
}
