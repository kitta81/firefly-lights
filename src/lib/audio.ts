// Web Audio で短いトーンを鳴らす。AudioContext はユーザー操作のタイミングで作る。
export type TonePlayer = {
  play: (freqHz: number) => void;
  setMuted: (muted: boolean) => void;
  resume: () => void;
};

export function createTonePlayer(): TonePlayer {
  let ctx: AudioContext | null = null;
  let muted = false;

  const getContext = (): AudioContext | null => {
    if (ctx !== null) return ctx;
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  };

  return {
    play(freqHz: number): void {
      if (muted) return;
      const ac = getContext();
      if (ac === null) return;
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freqHz;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 1.3);
    },
    setMuted(value: boolean): void {
      muted = value;
    },
    resume(): void {
      const ac = getContext();
      if (ac !== null && ac.state === 'suspended') {
        void ac.resume();
      }
    },
  };
}
