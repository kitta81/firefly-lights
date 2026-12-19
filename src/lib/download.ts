// キャンバスの画像保存。現在の描画を PNG 化してダウンロードする。

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

// 日時入りのファイル名。連続保存でも上書き衝突しにくいようにする。
export function canvasPngFilename(now: Date): string {
  const date = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const time = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `firefly-lights-${date}-${time}.png`;
}

// キャンバスを PNG としてダウンロードする。toBlob がない環境では false を返し、
// Blob が得られなかった場合は何もせずに終える（アプリは止めない）。
export function downloadCanvasPng(canvas: HTMLCanvasElement, now: Date = new Date()): boolean {
  if (typeof canvas.toBlob !== 'function') return false;
  canvas.toBlob((blob) => {
    if (blob === null) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = canvasPngFilename(now);
    anchor.click();
    // 一部ブラウザでは click 直後の revoke でダウンロードが始まる前に
    // URL が無効化されることがあるため、少し遅らせて解放する
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
  }, 'image/png');
  return true;
}
