import { describe, expect, it, beforeEach } from 'vitest';
import { SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, loadSettings, saveSettings } from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('loadSettings', () => {
  it('何も保存されていないときはサウンド・オンとミドリが既定になる', () => {
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });

  it('保存した設定を読み込める', () => {
    saveSettings({ soundOn: false, colorId: 'ao' });
    expect(loadSettings()).toEqual({ soundOn: false, colorId: 'ao' });
  });

  it('壊れた JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '{壊れた');
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });

  it('バージョンが違うデータは既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 99, soundOn: false }));
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });

  it('soundOn が真偽値でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: 'yes', colorId: 'ao' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });

  it('colorId が4色でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: false, colorId: 'aka' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });

  it('スキーマ v1 のデータはサウンド設定を引き継いで色は既定（ミドリ）になる', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: false }));
    expect(loadSettings()).toEqual({ soundOn: false, colorId: 'midori' });
  });

  it('スキーマ v1 のデータで soundOn が真偽値でなければ既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: 'yes' }));
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori' });
  });
});

describe('saveSettings', () => {
  it('バージョン付きで保存する', () => {
    saveSettings({ soundOn: false, colorId: 'pink' });
    const raw = localStorage.getItem(SETTINGS_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({
      version: SETTINGS_SCHEMA_VERSION,
      soundOn: false,
      colorId: 'pink',
    });
  });
});
