// 背景の明るさのプリセット。ラベルはカタカナのみ（表示ラベルに漢字を使わないルール）。
// sky は空グラデーションの上・中・下、tree は木々のシルエット、
// vignetteAlpha は周囲を暗くするヴィネットの濃さ、pageBackground はキャンバス外側の背景色。
export const BACKGROUND_IDS = ['yoru', 'yuugata'] as const;
export type BackgroundId = (typeof BACKGROUND_IDS)[number];

export type Background = {
  label: string;
  sky: readonly [string, string, string];
  tree: string;
  vignetteAlpha: number;
  pageBackground: string;
};

export const BACKGROUNDS: Record<BackgroundId, Background> = {
  yoru: {
    label: 'ヨル',
    sky: ['#0a2e1a', '#04140a', '#010604'],
    tree: '#02120a',
    vignetteAlpha: 0.55,
    pageBackground: '#010604',
  },
  yuugata: {
    label: 'ユウガタ',
    sky: ['#4a3a5e', '#2a3a4a', '#101a14'],
    tree: '#0a1a12',
    vignetteAlpha: 0.35,
    pageBackground: '#101a14',
  },
};

export const DEFAULT_BACKGROUND_ID: BackgroundId = 'yoru';

export function isBackgroundId(value: unknown): value is BackgroundId {
  return typeof value === 'string' && (BACKGROUND_IDS as readonly string[]).includes(value);
}
