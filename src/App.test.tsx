import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

function createMockCtx() {
  const gradient = { addColorStop: vi.fn() };
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    save: vi.fn(),
    restore: vi.fn(),
    setTransform: vi.fn(),
    canvas: document.createElement('canvas'),
  };
}

describe('App', () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalRaf = window.requestAnimationFrame;
  const originalCancelRaf = window.cancelAnimationFrame;

  beforeEach(() => {
    localStorage.clear();
    HTMLCanvasElement.prototype.getContext = vi.fn(() =>
      createMockCtx(),
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    window.requestAnimationFrame = vi.fn(() => 1) as unknown as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      left: 0,
      top: 0,
      width: 800,
      height: 600,
      right: 800,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }));
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    vi.restoreAllMocks();
  });

  it('タイトルと説明が表示される', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Firefly Lights' })).toBeInTheDocument();
    expect(screen.getByText('ヒカリのモリ')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'ナゾると ホタルが 生まれる キャンバス' }),
    ).toBeInTheDocument();
  });

  it('サウンドのオン・オフを切り替えられる', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'サウンド：オン' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'サウンド：オフ' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('サウンド設定は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'サウンド：オン' }));
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'サウンド：オフ' })).toBeInTheDocument();
  });

  it('ホタルの色を4色とオートから選べる', () => {
    render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホタルの イロ' }));
    expect(group.getByRole('radio', { name: 'ミドリ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'キイロ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'アオ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'ピンク' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'オート' })).toBeInTheDocument();
  });

  it('オートを選ぶと保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('radio', { name: 'オート' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).colorId).toBe('auto');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: 'オート' })).toBeChecked();
  });

  it('選んだ色は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'ホタルの イロ' })).getByRole('radio', {
        name: 'キイロ',
      }),
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).colorId).toBe('kiiro');
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの イロ' })).getByRole('radio', {
        name: 'キイロ',
      }),
    ).toBeChecked();
  });

  it('ホタルの大きさを3段階から選べ、既定はフツウである', () => {
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'チイサイ',
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'フツウ',
      }),
    ).toBeChecked();
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'オオキイ',
      }),
    ).toBeInTheDocument();
  });

  it('選んだ大きさは保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'オオキイ',
      }),
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).sizeId).toBe('ookii');
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'オオキイ',
      }),
    ).toBeChecked();
  });

  it('ホタルの数の上限を3段階から選べ、既定は150である', () => {
    render(<App />);
    expect(screen.getByRole('radio', { name: '60' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '150' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '300' })).toBeInTheDocument();
  });

  it('選んだ上限は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('radio', { name: '60' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).maxCountId).toBe('sukunai');
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: '60' })).toBeChecked();
  });

  it('背景をヨルとユウガタから選べ、既定はヨルである', () => {
    render(<App />);
    expect(screen.getByRole('radio', { name: 'ヨル' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'ユウガタ' })).toBeInTheDocument();
  });

  it('選んだ背景は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('radio', { name: 'ユウガタ' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).backgroundId).toBe('yuugata');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: 'ユウガタ' })).toBeChecked();
  });

  it('ホタルの点滅速度を3段階から選べ、既定はフツウである', () => {
    render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホタルの テンメツ' }));
    expect(group.getByRole('radio', { name: 'ユックリ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'フツウ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'ハヤイ' })).toBeInTheDocument();
  });

  it('選んだ点滅速度は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'ホタルの テンメツ' })).getByRole('radio', {
        name: 'ハヤイ',
      }),
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).blinkSpeedId).toBe('hayai');
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの テンメツ' })).getByRole('radio', {
        name: 'ハヤイ',
      }),
    ).toBeChecked();
  });

  it('ホタルの移動速度を3段階から選べ、既定はフツウである', () => {
    render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホタルの ウゴキ' }));
    expect(group.getByRole('radio', { name: 'ユックリ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'フツウ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'ハヤイ' })).toBeInTheDocument();
  });

  it('選んだ移動速度は保存され、再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'ホタルの ウゴキ' })).getByRole('radio', {
        name: 'ハヤイ',
      }),
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).moveSpeedId).toBe('hayai');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの ウゴキ' })).getByRole('radio', {
        name: 'ハヤイ',
      }),
    ).toBeChecked();
  });

  it('軌跡表示を切り替えられ、既定はオンで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const toggle = screen.getByRole('button', { name: 'キセキ：オン' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'キセキ：オフ' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).trailOn).toBe(false);
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'キセキ：オフ' })).toBeInTheDocument();
  });

  it('月の表示を切り替えられ、既定はオンで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const toggle = screen.getByRole('button', { name: 'ツキ：オン' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'ツキ：オフ' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).moonOn).toBe(false);
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'ツキ：オフ' })).toBeInTheDocument();
  });

  it('月の大きさを3段階から選べ、既定はフツウで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ツキの オオキサ' }));
    expect(group.getByRole('radio', { name: 'チイサイ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'フツウ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'オオキイ' })).toBeInTheDocument();
    await user.click(group.getByRole('radio', { name: 'オオキイ' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).moonSizeId).toBe('ookii');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ツキの オオキサ' })).getByRole('radio', {
        name: 'オオキイ',
      }),
    ).toBeChecked();
  });

  it('点滅ランダムを切り替えられ、既定はオンで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const toggle = screen.getByRole('button', { name: 'テンメツ ランダム：オン' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'テンメツ ランダム：オフ' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).blinkRandomOn).toBe(false);
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'テンメツ ランダム：オフ' })).toBeInTheDocument();
  });

  it('星の数を4段階から選べ、既定はフツウで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホシの カズ' }));
    expect(group.getByRole('radio', { name: 'ナシ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'スクナイ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'フツウ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'オオイ' })).toBeInTheDocument();
    await user.click(group.getByRole('radio', { name: 'ナシ' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).starCountId).toBe('nashi');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホシの カズ' })).getByRole('radio', {
        name: 'ナシ',
      }),
    ).toBeChecked();
  });

  it('星の瞬きを切り替えられ、既定はオンで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const toggle = screen.getByRole('button', { name: 'ホシ マタタキ：オン' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'ホシ マタタキ：オフ' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).starTwinkleOn).toBe(false);
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'ホシ マタタキ：オフ' })).toBeInTheDocument();
  });

  it('星の色を4色から選べ、既定はシロで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホシの イロ' }));
    expect(group.getByRole('radio', { name: 'シロ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'キイロ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'アオ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'ピンク' })).toBeInTheDocument();
    await user.click(group.getByRole('radio', { name: 'アオ' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).starColorId).toBe('ao');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホシの イロ' })).getByRole('radio', {
        name: 'アオ',
      }),
    ).toBeChecked();
  });

  it('星の明るさを3段階から選べ、既定はフツウで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ホシの アカルサ' }));
    expect(group.getByRole('radio', { name: 'ウスイ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'フツウ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'アカルイ' })).toBeInTheDocument();
    await user.click(group.getByRole('radio', { name: 'アカルイ' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).starBrightnessId).toBe('akarui');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホシの アカルサ' })).getByRole('radio', {
        name: 'アカルイ',
      }),
    ).toBeChecked();
  });

  it('月の色を4色から選べ、既定はキイロで、保存されて再読み込みしても残る', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const group = within(screen.getByRole('radiogroup', { name: 'ツキの イロ' }));
    expect(group.getByRole('radio', { name: 'キイロ' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'シロ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'アオ' })).toBeInTheDocument();
    expect(group.getByRole('radio', { name: 'ピンク' })).toBeInTheDocument();
    await user.click(group.getByRole('radio', { name: 'ピンク' }));
    const raw = localStorage.getItem('firefly-lights-settings');
    expect(JSON.parse(raw as string).moonColorId).toBe('pink');
    expect(JSON.parse(raw as string).version).toBe(17);
    unmount();
    render(<App />);
    expect(
      within(screen.getByRole('radiogroup', { name: 'ツキの イロ' })).getByRole('radio', {
        name: 'ピンク',
      }),
    ).toBeChecked();
  });

  it('明滅周期が表示され、点滅速度と点滅ランダムの切替で変わる', async () => {
    const user = userEvent.setup();
    render(<App />);
    // 既定はフツウ・ランダム オン: 1.3〜3.1ビョウ
    expect(screen.getByText('テンメツ シュウキ 1.3〜3.1ビョウ')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'テンメツ ランダム：オン' }));
    expect(screen.getByText('テンメツ シュウキ 1.8ビョウ')).toBeInTheDocument();
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'ホタルの テンメツ' })).getByRole('radio', {
        name: 'ハヤイ',
      }),
    );
    expect(screen.getByText('テンメツ シュウキ 1.0ビョウ')).toBeInTheDocument();
  });

  it('なぞるとホタルの数が増え、クリアで 0 に戻る', () => {
    render(<App />);
    expect(screen.getByText('ホタル 0 ヒキ')).toBeInTheDocument();
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { clientX: 200, clientY: 100 });
    expect(screen.getByText(/ホタル [1-9][0-9]* ヒキ/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'クリア' }));
    expect(screen.getByText('ホタル 0 ヒキ')).toBeInTheDocument();
  });

  it('ガゾウ ホゾン ボタンでキャンバスを PNG として保存できる', () => {
    vi.useFakeTimers();
    const toBlob = vi.fn((callback: BlobCallback) =>
      callback(new Blob(['png'], { type: 'image/png' })),
    );
    HTMLCanvasElement.prototype.toBlob =
      toBlob as unknown as typeof HTMLCanvasElement.prototype.toBlob;
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'ガゾウ ホゾン' }));
    expect(toBlob).toHaveBeenCalledTimes(1);
    expect((toBlob.mock.calls[0] as unknown[])[1]).toBe('image/png');
    expect(click).toHaveBeenCalledTimes(1);
    const anchor = click.mock.instances[0] as HTMLAnchorElement;
    expect(anchor.download).toMatch(/^firefly-lights-\d{8}-\d{6}\.png$/);
    vi.advanceTimersByTime(100);
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('セッテイ リセットで全設定が既定に戻り保存される', async () => {
    localStorage.setItem(
      'firefly-lights-settings',
      JSON.stringify({
        version: 6,
        soundOn: false,
        colorId: 'kiiro',
        sizeId: 'ookii',
        maxCountId: 'sukunai',
        backgroundId: 'yuugata',
        blinkSpeedId: 'hayai',
      }),
    );
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'セッテイ リセット' }));
    expect(screen.getByRole('button', { name: 'サウンド：オン' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'ミドリ' })).toBeChecked();
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの オオキサ' })).getByRole('radio', {
        name: 'フツウ',
      }),
    ).toBeChecked();
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの テンメツ' })).getByRole('radio', {
        name: 'フツウ',
      }),
    ).toBeChecked();
    expect(screen.getByRole('radio', { name: '150' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'ヨル' })).toBeChecked();
    expect(
      within(screen.getByRole('radiogroup', { name: 'ホタルの ウゴキ' })).getByRole('radio', {
        name: 'フツウ',
      }),
    ).toBeChecked();
    expect(JSON.parse(localStorage.getItem('firefly-lights-settings') as string)).toEqual({
      version: 17,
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
    unmount();
    render(<App />);
    expect(screen.getByRole('radio', { name: 'ミドリ' })).toBeChecked();
  });
});
