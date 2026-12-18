import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FireflyCanvas } from './FireflyCanvas';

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

describe('FireflyCanvas', () => {
  let mockCtx: ReturnType<typeof createMockCtx>;
  let rafCallback: ((t: number) => void) | null = null;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalRaf = window.requestAnimationFrame;
  const originalCancelRaf = window.cancelAnimationFrame;

  beforeEach(() => {
    mockCtx = createMockCtx();
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    rafCallback = null;
    window.requestAnimationFrame = vi.fn((cb: FrameRequestCallback) => {
      rafCallback = cb as (t: number) => void;
      return 1;
    }) as unknown as typeof window.requestAnimationFrame;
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
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    vi.restoreAllMocks();
  });

  it('キャンバスが表示される', () => {
    render(<FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={true} clearSignal={0} />);
    expect(
      screen.getByRole('img', { name: 'ナゾると ホタルが 生まれる キャンバス' }),
    ).toBeInTheDocument();
  });

  it('アニメーションのフレームで背景が描かれる', () => {
    render(<FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={true} clearSignal={0} />);
    expect(rafCallback).not.toBeNull();
    rafCallback?.(1000);
    expect(mockCtx.fillRect).toHaveBeenCalled();
  });

  it('ユウガタを指定すると明るい背景で描かれ、切替も次のフレームに反映される', () => {
    const { rerender } = render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        backgroundId="yuugata"
        soundOn={true}
        clearSignal={0}
      />,
    );
    rafCallback?.(1000);
    const gradient = mockCtx.createLinearGradient.mock.results[0].value as {
      addColorStop: ReturnType<typeof vi.fn>;
    };
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, '#4a3a5e');
    gradient.addColorStop.mockClear();
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        backgroundId="yoru"
        soundOn={true}
        clearSignal={0}
      />,
    );
    rafCallback?.(2000);
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, '#0a2e1a');
  });

  it('生まれたホタルは次のフレームで移動して描かれる', () => {
    render(<FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={false} clearSignal={0} />);
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    mockCtx.fillRect.mockClear();
    expect(rafCallback).not.toBeNull();
    // performance.now() より先の時刻でフレームを進める（生まれた直後の時刻だと fadeIn で暗いため）
    rafCallback?.(performance.now() + 1000);
    expect(mockCtx.fillRect).toHaveBeenCalled();
    // ホタルの光の輪が描かれている（背景のヴィネット以外にも円がある）
    expect(mockCtx.arc.mock.calls.length).toBeGreaterThan(0);
  });

  it('色を変えた後に生まれたホタルは新しい色になる', () => {
    const { rerender } = render(
      <FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={false} clearSignal={0} />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    rerender(<FireflyCanvas colorId="pink" sizeId="futsuu" soundOn={false} clearSignal={0} />);
    fireEvent.pointerDown(canvas, { clientX: 300, clientY: 100 });
    expect(rafCallback).not.toBeNull();
    // 1フレーム進めると両方のホタルの軌跡が2点になり、後に生まれたホタルの色で線が描かれる
    rafCallback?.(performance.now() + 1000);
    expect(mockCtx.strokeStyle).toContain('255, 170, 220');
  });

  it('選んだ色でホタルが生まれる', () => {
    render(<FireflyCanvas colorId="ao" sizeId="futsuu" soundOn={false} clearSignal={0} />);
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(rafCallback).not.toBeNull();
    // 1フレーム進めると軌跡が2点になり、選んだ色で線が描かれる
    rafCallback?.(performance.now() + 1000);
    expect(mockCtx.strokeStyle).toContain('120, 200, 255');
  });

  it('なぞるとホタルが生まれ、数が通知される', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { clientX: 200, clientY: 100 });
    expect(onCountChange).toHaveBeenCalled();
    const lastCall = onCountChange.mock.calls[onCountChange.mock.calls.length - 1];
    expect(lastCall[0]).toBeGreaterThan(0);
  });

  it('ホタルの数が上限を超えない', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        maxCount={3}
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { clientX: 500, clientY: 100 });
    const lastCall = onCountChange.mock.calls[onCountChange.mock.calls.length - 1];
    expect(lastCall[0]).toBe(3);
  });

  it('上限を下げると超過分が消える', () => {
    const onCountChange = vi.fn();
    const { rerender } = render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        maxCount={150}
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvas, { clientX: 500, clientY: 100 });
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        maxCount={2}
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    expect(onCountChange).toHaveBeenLastCalledWith(2);
  });

  it('タップだけでもホタルが生まれる', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(onCountChange).toHaveBeenCalledWith(1);
  });

  it('なぞる距離が短いときは新しく生まれない', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(onCountChange).toHaveBeenCalledWith(1);
    onCountChange.mockClear();
    fireEvent.pointerMove(canvas, { clientX: 105, clientY: 100 });
    expect(onCountChange).not.toHaveBeenCalled();
  });

  it('コンテキストが取れない環境でも例外を投げない', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => null,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    render(<FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={false} clearSignal={0} />);
    expect(rafCallback).not.toBeNull();
    expect(() => rafCallback?.(performance.now() + 1000)).not.toThrow();
    expect(mockCtx.fillRect).not.toHaveBeenCalled();
  });

  it('サウンドがオンのとき、なぞると音が鳴る', () => {
    const osc = {
      type: '',
      frequency: { value: 0 },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    const gainNode = {
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    };
    class FakeAudioContext {
      currentTime = 10;
      state = 'running';
      destination = {};
      resume = vi.fn();
      createOscillator = vi.fn(() => osc);
      createGain = vi.fn(() => gainNode);
    }
    vi.stubGlobal('AudioContext', FakeAudioContext);
    render(<FireflyCanvas colorId="midori" sizeId="futsuu" soundOn={true} clearSignal={0} />);
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(osc.start).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('ポインターを離した後の移動では生まれない', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    fireEvent.pointerUp(canvas, { clientX: 100, clientY: 100 });
    onCountChange.mockClear();
    fireEvent.pointerMove(canvas, { clientX: 300, clientY: 100 });
    expect(onCountChange).not.toHaveBeenCalled();
  });

  it('クリア信号が増えるとホタルが消えて数が 0 になる', () => {
    const onCountChange = vi.fn();
    const { rerender } = render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(onCountChange).toHaveBeenCalledWith(1);
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={1}
        onCountChange={onCountChange}
      />,
    );
    expect(onCountChange).toHaveBeenLastCalledWith(0);
  });

  it('寿命を迎えてホタルが消えると、減った数が通知される', () => {
    const onCountChange = vi.fn();
    render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={onCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(onCountChange).toHaveBeenCalledWith(1);
    onCountChange.mockClear();
    expect(rafCallback).not.toBeNull();
    // 寿命は最大12秒のため、13秒先のフレームではホタルは消えている
    rafCallback?.(performance.now() + 13000);
    expect(onCountChange).toHaveBeenLastCalledWith(0);
  });

  it('クリア後に onCountChange の関数が変わってもホタルは消えない', () => {
    const firstOnCountChange = vi.fn();
    const secondOnCountChange = vi.fn();
    const { rerender } = render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={firstOnCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={1}
        onCountChange={firstOnCountChange}
      />,
    );
    expect(firstOnCountChange).toHaveBeenLastCalledWith(0);
    // クリア後に1ヒキ生む
    fireEvent.pointerDown(canvas, { clientX: 200, clientY: 100 });
    expect(firstOnCountChange).toHaveBeenLastCalledWith(1);
    // clearSignal は同じままでコールバックの関数だけを差し替える
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={1}
        onCountChange={secondOnCountChange}
      />,
    );
    expect(secondOnCountChange).not.toHaveBeenCalled();
    // さらに1ヒキ生むと、消えずに残った1ヒキと合わせて2ヒキになる
    fireEvent.pointerDown(canvas, { clientX: 300, clientY: 100 });
    expect(secondOnCountChange).toHaveBeenLastCalledWith(2);
  });

  it('onCountChange が変わった後に生まれたホタルの数が、新しいコールバックに通知される', () => {
    const firstOnCountChange = vi.fn();
    const secondOnCountChange = vi.fn();
    const { rerender } = render(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={firstOnCountChange}
      />,
    );
    const canvas = screen.getByRole('img');
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100 });
    expect(firstOnCountChange).toHaveBeenCalledWith(1);
    rerender(
      <FireflyCanvas
        colorId="midori"
        sizeId="futsuu"
        soundOn={false}
        clearSignal={0}
        onCountChange={secondOnCountChange}
      />,
    );
    fireEvent.pointerDown(canvas, { clientX: 200, clientY: 100 });
    expect(secondOnCountChange).toHaveBeenLastCalledWith(2);
    expect(firstOnCountChange).not.toHaveBeenCalledTimes(2);
  });
});
