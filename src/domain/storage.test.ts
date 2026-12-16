import { describe, expect, it, beforeEach } from 'vitest';
import { SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, loadSettings, saveSettings } from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('loadSettings', () => {
  it('何も保存されていないときはサウンド・オンとミドリが既定になる', () => {
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('保存した設定を読み込める', () => {
    saveSettings({ soundOn: false, colorId: 'ao', sizeId: 'ookii' });
    expect(loadSettings()).toEqual({ soundOn: false, colorId: 'ao', sizeId: 'ookii' });
  });

  it('壊れた JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '{壊れた');
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('バージョンが違うデータは既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 99, soundOn: false }));
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('soundOn が真偽値でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: 'yes', colorId: 'ao', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('colorId が4色でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: false, colorId: 'aka', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('スキーマ v1 のデータはサウンド設定を引き継いで色は既定（ミドリ）になる', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: false }));
    expect(loadSettings()).toEqual({ soundOn: false, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('スキーマ v1 のデータで soundOn が真偽値でなければ既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: 'yes' }));
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });
  it('スキーマ v2 のデータはサウンドと色を引き継いで大きさは既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: false, colorId: 'ao' }),
    );
    expect(loadSettings()).toEqual({ soundOn: false, colorId: 'ao', sizeId: 'futsuu' });
  });

  it('スキーマ v2 のデータで colorId が不正なら既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: false, colorId: 'aka' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('オブジェクトでない JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '42');
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
    localStorage.setItem(SETTINGS_KEY, 'null');
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('未知のバージョンで項目が揃っていても既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 99, soundOn: false, colorId: 'ao', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });

  it('sizeId が3段階でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: false, colorId: 'ao', sizeId: 'kyodai' }),
    );
    expect(loadSettings()).toEqual({ soundOn: true, colorId: 'midori', sizeId: 'futsuu' });
  });
});

describe('saveSettings', () => {
  it('バージョン付きで保存する', () => {
    saveSettings({ soundOn: false, colorId: 'pink', sizeId: 'chiisai' });
    const raw = localStorage.getItem(SETTINGS_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({
      version: SETTINGS_SCHEMA_VERSION,
      soundOn: false,
      colorId: 'pink',
      sizeId: 'chiisai',
    });
  });
});
