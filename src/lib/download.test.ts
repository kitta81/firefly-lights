import { afterEach, describe, expect, it, vi } from 'vitest';
import { canvasPngFilename, downloadCanvasPng } from './download';

describe('canvasPngFilename', () => {
  it('日時入りの PNG ファイル名を作る', () => {
    expect(canvasPngFilename(new Date(2026, 11, 20, 7, 5, 9))).toBe(
      'firefly-lights-20261220-070509.png',
    );
  });
});

describe('downloadCanvasPng', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('キャンバスを PNG 化してダウンロードする', () => {
    vi.useFakeTimers();
    const blob = new Blob(['png'], { type: 'image/png' });
    const toBlob = vi.fn((callback: BlobCallback, type?: string) => {
      expect(type).toBe('image/png');
      callback(blob);
    });
    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const canvas = { toBlob } as unknown as HTMLCanvasElement;

    expect(downloadCanvasPng(canvas, new Date(2026, 11, 20, 7, 5, 9))).toBe(true);
    expect(toBlob).toHaveBeenCalledTimes(1);
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledTimes(1);
    const anchor = click.mock.instances[0] as HTMLAnchorElement;
    expect(anchor.download).toBe('firefly-lights-20261220-070509.png');
    expect(anchor.href).toContain('blob:mock-url');
    // revoke はダウンロード開始を妨げないよう遅延される
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('Blob が得られなければダウンロードせず、例外も投げない', () => {
    const toBlob = vi.fn((callback: BlobCallback) => callback(null));
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const canvas = { toBlob } as unknown as HTMLCanvasElement;
    expect(downloadCanvasPng(canvas)).toBe(true);
    expect(click).not.toHaveBeenCalled();
  });

  it('toBlob がない環境では false を返す', () => {
    const canvas = {} as HTMLCanvasElement;
    expect(downloadCanvasPng(canvas)).toBe(false);
  });
});
