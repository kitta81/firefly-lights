import { describe, expect, it, beforeEach } from 'vitest';
import {
  SETTINGS_KEY,
  SETTINGS_SCHEMA_VERSION,
  loadSettings,
  saveSettings,
} from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('loadSettings', () => {
  it('何も保存されていないときはサウンド・オンが既定になる', () => {
    expect(loadSettings()).toEqual({ soundOn: true });
  });

  it('保存した設定を読み込める', () => {
    saveSettings({ soundOn: false });
    expect(loadSettings()).toEqual({ soundOn: false });
  });

  it('壊れた JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '{壊れた');
    expect(loadSettings()).toEqual({ soundOn: true });
  });

  it('バージョンが違うデータは既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 99, soundOn: false }));
    expect(loadSettings()).toEqual({ soundOn: true });
  });

  it('soundOn が真偽値でないデータは既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: 'yes' }));
    expect(loadSettings()).toEqual({ soundOn: true });
  });
});

describe('saveSettings', () => {
  it('バージョン付きで保存する', () => {
    saveSettings({ soundOn: false });
    const raw = localStorage.getItem(SETTINGS_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({
      version: SETTINGS_SCHEMA_VERSION,
      soundOn: false,
    });
  });
});
