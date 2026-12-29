import { describe, expect, it, beforeEach } from 'vitest';
import { SETTINGS_KEY, SETTINGS_SCHEMA_VERSION, loadSettings, saveSettings } from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('loadSettings', () => {
  it('何も保存されていないときはサウンド・オンとミドリが既定になる', () => {
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('保存した設定を読み込める', () => {
    saveSettings({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: false,
      moonOn: false,
      starCountId: 'ooi',
      blinkRandomOn: false,
      moveSpeedId: 'hayai',
      starTwinkleOn: false,
      moonSizeId: 'ookii',
      starColorId: 'ao',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: false,
      moonOn: false,
      starCountId: 'ooi',
      blinkRandomOn: false,
      moveSpeedId: 'hayai',
      starTwinkleOn: false,
      moonSizeId: 'ookii',
      starColorId: 'ao',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('壊れた JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '{壊れた');
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('バージョンが違うデータは既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 99, soundOn: false }));
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('soundOn が真偽値でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: 'yes', colorId: 'ao', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('colorId が4色でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: false, colorId: 'aka', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('スキーマ v1 のデータはサウンド設定を引き継いで色は既定（ミドリ）になる', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: false }));
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('スキーマ v1 のデータで soundOn が真偽値でなければ既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, soundOn: 'yes' }));
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
  it('スキーマ v2 のデータはサウンドと色を引き継いで大きさは既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: false, colorId: 'ao' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('スキーマ v2 のデータで colorId が不正なら既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 2, soundOn: false, colorId: 'aka' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('オブジェクトでない JSON は既定に戻る', () => {
    localStorage.setItem(SETTINGS_KEY, '42');
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
    localStorage.setItem(SETTINGS_KEY, 'null');
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('未知のバージョンで項目が揃っていても既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 99, soundOn: false, colorId: 'ao', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('sizeId が3段階でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: false, colorId: 'ao', sizeId: 'kyodai' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
  it('スキーマ v3 のデータは設定を引き継いで上限は既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 3, soundOn: false, colorId: 'ao', sizeId: 'ookii' }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('maxCountId が3段階でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 4,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'mugen',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
  it('スキーマ v4 のデータは設定を引き継いで背景は既定（ヨル）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 4,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('backgroundId が2段階でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 6,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'hiru',
        blinkSpeedId: 'hayai',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
});

describe('loadSettings（点滅速度）', () => {
  it('スキーマ v5 のデータは設定を引き継いで点滅速度は既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 5,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('blinkSpeedId が3段階でないデータは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 6,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'bakusoku',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: true,
      colorId: 'midori',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
});

describe('loadSettings（色オート）', () => {
  it('スキーマ v6 のデータは全て引き継ぐ', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 6,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'ao',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('v7 のオートは読み込め、v6 のオートは既定に戻る', () => {
    const base = {
      soundOn: true,
      colorId: 'auto',
      sizeId: 'futsuu',
      maxCountId: 'futsuu',
      backgroundId: 'yoru',
      blinkSpeedId: 'futsuu',
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 7, ...base }));
    expect(loadSettings().colorId).toBe('auto');
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 6, ...base }));
    expect(loadSettings().colorId).toBe('midori');
  });
});

describe('loadSettings（軌跡表示）', () => {
  it('スキーマ v7 のデータは設定を引き継いで軌跡表示は既定（オン）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 7,
        soundOn: false,
        colorId: 'auto',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'auto',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: true,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('trailOn が真偽値でない v8 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 8,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: 'yes',
      }),
    );
    expect(loadSettings().trailOn).toBe(true);
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（月の表示）', () => {
  it('スキーマ v8 のデータは設定を引き継いで月は既定（オン）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 8,
        soundOn: false,
        colorId: 'auto',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'auto',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: false,
      moonOn: true,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('moonOn が真偽値でない v9 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 9,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: 'yes',
      }),
    );
    expect(loadSettings().moonOn).toBe(true);
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（星の数）', () => {
  it('スキーマ v9 のデータは設定を引き継いで星の数は既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 9,
        soundOn: false,
        colorId: 'auto',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
      }),
    );
    expect(loadSettings()).toEqual({
      soundOn: false,
      colorId: 'auto',
      sizeId: 'ookii',
      maxCountId: 'ooi',
      backgroundId: 'yuugata',
      blinkSpeedId: 'hayai',
      trailOn: false,
      moonOn: false,
      starCountId: 'futsuu',
      blinkRandomOn: true,
      moveSpeedId: 'futsuu',
      starTwinkleOn: true,
      moonSizeId: 'futsuu',
      starColorId: 'shiro',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });

  it('starCountId が不正な v10 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 10,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'mugen',
      }),
    );
    expect(loadSettings().starCountId).toBe('futsuu');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（点滅ランダム）', () => {
  it('スキーマ v10 のデータは設定を引き継いで点滅ランダムは既定（オン）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 10,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
      }),
    );
    const settings = loadSettings();
    expect(settings.blinkRandomOn).toBe(true);
    expect(settings.soundOn).toBe(false);
    expect(settings.starCountId).toBe('nashi');
  });
  it('blinkRandomOn が真偽値でない v11 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 11,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: 'yes',
      }),
    );
    expect(loadSettings().blinkRandomOn).toBe(true);
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（移動速度）', () => {
  it('スキーマ v11 のデータは設定を引き継いで移動速度は既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 11,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
      }),
    );
    const settings = loadSettings();
    expect(settings.moveSpeedId).toBe('futsuu');
    expect(settings.soundOn).toBe(false);
    expect(settings.blinkRandomOn).toBe(false);
  });

  it('moveSpeedId が3段階でない v12 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 12,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'bakusoku',
      }),
    );
    expect(loadSettings().moveSpeedId).toBe('futsuu');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（星の瞬き）', () => {
  it('スキーマ v12 のデータは設定を引き継いで星の瞬きは既定（オン）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 12,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
      }),
    );
    const settings = loadSettings();
    expect(settings.starTwinkleOn).toBe(true);
    expect(settings.soundOn).toBe(false);
    expect(settings.moveSpeedId).toBe('hayai');
  });

  it('starTwinkleOn が真偽値でない v13 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 13,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: 'yes',
      }),
    );
    expect(loadSettings().starTwinkleOn).toBe(true);
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（月の大きさ）', () => {
  it('スキーマ v13 のデータは設定を引き継いで月の大きさは既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 13,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
      }),
    );
    const settings = loadSettings();
    expect(settings.moonSizeId).toBe('futsuu');
    expect(settings.soundOn).toBe(false);
    expect(settings.starTwinkleOn).toBe(false);
  });

  it('moonSizeId が3段階でない v14 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 14,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'kyodai',
      }),
    );
    expect(loadSettings().moonSizeId).toBe('futsuu');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（星の色）', () => {
  it('スキーマ v14 のデータは設定を引き継いで星の色は既定（シロ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 14,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
      }),
    );
    const settings = loadSettings();
    expect(settings.starColorId).toBe('shiro');
    expect(settings.soundOn).toBe(false);
    expect(settings.moonSizeId).toBe('ookii');
  });

  it('starColorId が4色でない v15 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 15,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
        starColorId: 'midori',
      }),
    );
    expect(loadSettings().starColorId).toBe('shiro');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（星の明るさ）', () => {
  it('スキーマ v15 のデータは設定を引き継いで星の明るさは既定（フツウ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 15,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
        starColorId: 'ao',
      }),
    );
    const settings = loadSettings();
    expect(settings.starBrightnessId).toBe('futsuu');
    expect(settings.soundOn).toBe(false);
    expect(settings.starColorId).toBe('ao');
  });

  it('starBrightnessId が3段階でない v16 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 16,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
        starColorId: 'ao',
        starBrightnessId: 'mabushii',
      }),
    );
    expect(loadSettings().starBrightnessId).toBe('futsuu');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('loadSettings（月の色）', () => {
  it('スキーマ v16 のデータは設定を引き継いで月の色は既定（キイロ）になる', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 16,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
        starColorId: 'ao',
        starBrightnessId: 'akarui',
      }),
    );
    const settings = loadSettings();
    expect(settings.moonColorId).toBe('kiiro');
    expect(settings.soundOn).toBe(false);
    expect(settings.starBrightnessId).toBe('akarui');
  });

  it('moonColorId が4色でない v17 データは既定に戻る', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: 17,
        soundOn: false,
        colorId: 'ao',
        sizeId: 'ookii',
        maxCountId: 'ooi',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
        trailOn: false,
        moonOn: false,
        starCountId: 'nashi',
        blinkRandomOn: false,
        moveSpeedId: 'hayai',
        starTwinkleOn: false,
        moonSizeId: 'ookii',
        starColorId: 'ao',
        starBrightnessId: 'akarui',
        moonColorId: 'midori',
      }),
    );
    expect(loadSettings().moonColorId).toBe('kiiro');
    expect(loadSettings().soundOn).toBe(true);
  });
});

describe('saveSettings', () => {
  it('バージョン付きで保存する', () => {
    saveSettings({
      soundOn: false,
      colorId: 'pink',
      sizeId: 'chiisai',
      maxCountId: 'sukunai',
      backgroundId: 'yuugata',
      blinkSpeedId: 'yukkuri',
      trailOn: false,
      moonOn: false,
      starCountId: 'nashi',
      blinkRandomOn: true,
      moveSpeedId: 'yukkuri',
      starTwinkleOn: false,
      moonSizeId: 'ookii',
      starColorId: 'ao',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
    const raw = localStorage.getItem(SETTINGS_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({
      version: SETTINGS_SCHEMA_VERSION,
      soundOn: false,
      colorId: 'pink',
      sizeId: 'chiisai',
      maxCountId: 'sukunai',
      backgroundId: 'yuugata',
      blinkSpeedId: 'yukkuri',
      trailOn: false,
      moonOn: false,
      starCountId: 'nashi',
      blinkRandomOn: true,
      moveSpeedId: 'yukkuri',
      starTwinkleOn: false,
      moonSizeId: 'ookii',
      starColorId: 'ao',
      starBrightnessId: 'futsuu',
      moonColorId: 'kiiro',
    });
  });
});
