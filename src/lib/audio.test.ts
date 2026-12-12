import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { createTonePlayer } from './audio';

function makeFakeAudioContext(state: string) {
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
    state = state;
    destination = {};
    resume = vi.fn();
    createOscillator = vi.fn(() => osc);
    createGain = vi.fn(() => gainNode);
  }
  return { FakeAudioContext, osc, gainNode };
}

describe('createTonePlayer', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('指定した周波数のトーンを鳴らす', () => {
    const { FakeAudioContext, osc, gainNode } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const player = createTonePlayer();
    player.play(440);
    expect(osc.frequency.value).toBe(440);
    expect(osc.type).toBe('sine');
    expect(osc.connect).toHaveBeenCalledWith(gainNode);
    expect(osc.start).toHaveBeenCalled();
    expect(osc.stop).toHaveBeenCalled();
    expect(gainNode.gain.linearRampToValueAtTime).toHaveBeenCalled();
  });

  it('ミュート中は音を鳴らさない', () => {
    const { FakeAudioContext, osc } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const player = createTonePlayer();
    player.setMuted(true);
    player.play(440);
    expect(osc.start).not.toHaveBeenCalled();
  });

  it('ミュートを解除すればまた鳴る', () => {
    const { FakeAudioContext, osc } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const player = createTonePlayer();
    player.setMuted(true);
    player.setMuted(false);
    player.play(440);
    expect(osc.start).toHaveBeenCalled();
  });

  it('AudioContext が動作中なら resume は何もしない', () => {
    const { FakeAudioContext } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const player = createTonePlayer();
    expect(() => player.resume()).not.toThrow();
    player.play(440);
  });

  it('AudioContext が停止中なら resume で再開する', () => {
    const { FakeAudioContext } = makeFakeAudioContext('suspended');
    const resume = vi.fn();
    class SuspendedContext extends FakeAudioContext {
      override resume = resume;
    }
    vi.stubGlobal('AudioContext', SuspendedContext);
    const player = createTonePlayer();
    player.resume();
    expect(resume).toHaveBeenCalled();
  });

  it('2 回鳴らすときは同じ AudioContext を使い回す', () => {
    const { FakeAudioContext, osc } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const player = createTonePlayer();
    player.play(440);
    player.play(523.25);
    expect(osc.start).toHaveBeenCalledTimes(2);
  });

  it('AudioContext がなく webkitAudioContext があればそちらを使う', () => {
    const { FakeAudioContext, osc } = makeFakeAudioContext('running');
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', FakeAudioContext);
    const player = createTonePlayer();
    player.play(440);
    expect(osc.start).toHaveBeenCalled();
  });

  it('AudioContext がない環境でも例外を投げない', () => {
    vi.stubGlobal('AudioContext', undefined);
    const player = createTonePlayer();
    expect(() => player.play(440)).not.toThrow();
    expect(() => player.resume()).not.toThrow();
  });
});
