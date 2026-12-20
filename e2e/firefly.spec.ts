import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('タイトルとキャンバスが表示される', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Firefly Lights' })).toBeVisible();
  await expect(page.getByText('ヒカリのモリ')).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'ナゾると ホタルが 生まれる キャンバス' }),
  ).toBeVisible();
});

test('サウンドのオン・オフを切り替えられる', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'サウンド：オン' })).toBeVisible();
  await page.getByRole('button', { name: 'サウンド：オン' }).click();
  await expect(page.getByRole('button', { name: 'サウンド：オフ' })).toBeVisible();
});

test('なぞるとホタルの数が増え、クリアで 0 に戻る', async ({ page }) => {
  const canvas = page.getByRole('img', { name: 'ナゾると ホタルが 生まれる キャンバス' });
  await expect(page.getByText('ホタル 0 ヒキ')).toBeVisible();
  const box = await canvas.boundingBox();
  if (box === null) throw new Error('canvas bounding box not found');
  await page.mouse.move(box.x + 100, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + 200, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByText(/ホタル [1-9][0-9]* ヒキ/)).toBeVisible();
  await page.getByRole('button', { name: 'クリア' }).click();
  await expect(page.getByText('ホタル 0 ヒキ')).toBeVisible();
});

test('マニフェストが読み込まれている', async ({ page }) => {
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toContain('manifest.webmanifest');
});

test('セッテイ リセットで設定が既定に戻る', async ({ page }) => {
  await page.getByRole('button', { name: 'サウンド：オン' }).click();
  await expect(page.getByRole('button', { name: 'サウンド：オフ' })).toBeVisible();
  await page.getByRole('button', { name: 'セッテイ リセット' }).click();
  await expect(page.getByRole('button', { name: 'サウンド：オン' })).toBeVisible();
});
