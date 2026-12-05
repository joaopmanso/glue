/* Sets on the phone (ADR 0212): the Sets tab, a new set made from a playlist, the phone's set page (style, the running
   order, a hand-over's sheet with whose bass plays), the set listed on the tab and on Home. */
import { test as base, expect, type Page } from '@playwright/test';
import { launch } from './launch';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setSong as song } from './setSongs';

const test = base.extend<{ page: Page }>({
  page: async ({ baseURL }, use) => {
    const dir = mkdtempSync(join(tmpdir(), 'mco-phoneset-'));
    const ctx = await launch(dir, { channel: process.env.PW_CHANNEL || 'msedge', baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
    try { await use(ctx.pages()[0] ?? await ctx.newPage()); }
    finally { await ctx.close(); rmSync(dir, { recursive: true, force: true }); }
  },
});
const shots = process.env.SHOTS;

test('a set made and shaped on the phone', async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    (window as unknown as { showDirectoryPicker: (o: { id?: string }) => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker = async o =>
      (await navigator.storage.getDirectory()).getDirectoryHandle(o.id === 'mco-home' ? 'MCO' : 'Music', { create: true });
  });
  await page.goto('./#/analyze');
  const files = [['set-a.wav', song(124, 220)], ['set-b.wav', song(126, 196)], ['set-c.wav', song(125, 247)]].map(([n, b]) => ({ n, b: (b as Buffer).toString('base64') }));
  await page.evaluate(async files => {
    const dir = await (await (await navigator.storage.getDirectory()).getDirectoryHandle('Music', { create: true })).getDirectoryHandle('Sets', { create: true });
    for (const f of files) { const w = await (await dir.getFileHandle(f.n as string, { create: true })).createWritable(); await w.write(Uint8Array.from(atob(f.b as string), c => c.charCodeAt(0))); await w.close(); }
  }, files);
  await page.goto('./');
  await page.click('#choose-home');
  await page.fill('#profile-name', 'DJ Test');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await page.click('#onb-skip');
  const tab = (k: string) => page.locator('.tabs [data-tab="' + k + '"]');
  await tab('library').click();
  await page.click('#phone-add-folder');
  await expect(page.locator('#phone-library [data-view="all"]')).toContainText('3', { timeout: 30_000 });
  await expect(page.locator('#phone-library')).not.toContainText('Not analysed yet', { timeout: 90_000 });

  // A playlist with the three songs.
  const sheet = page.locator('#phone-sheet');
  await tab('playlists').click();
  await page.click('#phone-new-playlist');
  await page.fill('#phone-ask-input', 'Friday set');
  await page.click('#phone-ask-ok');
  await tab('library').click();
  await page.locator('#phone-library [data-view="all"]').click();
  await page.click('#phone-select');
  await page.click('#phone-select-all');
  await page.click('#phone-sel-add');
  await sheet.locator('.item', { hasText: 'Friday set' }).click();

  // The Sets tab: none yet; a new one from the playlist.
  await tab('sets').click();
  await expect(page.locator('#phone-sets [data-set]')).toHaveCount(0);
  await page.click('#phone-new-set');
  await sheet.locator('[data-new-set]', { hasText: 'Friday set' }).click();
  await expect(page.locator('#phone')).toHaveAttribute('data-page', 'set');
  await expect(page.locator('#phone-title')).toHaveText('Friday set');
  await expect(page.locator('#set-order .song')).toHaveCount(3, { timeout: 30_000 });
  await expect(page.locator('#set-order .over .chip')).toHaveCount(2);
  await expect(page.locator('#phone-set .strip .blk')).toHaveCount(3);
  await expect(page.locator('#set-style-blend')).toHaveAttribute('aria-checked', 'true');

  // A hand-over: both basses at once.
  await page.click('#set-ho-0');
  await expect(page.locator('#set-pop-fx')).toBeVisible();
  await page.click('#set-bass-both');
  await expect(page.locator('#set-bass-both')).toHaveAttribute('aria-checked', 'true');
  if (shots) await page.screenshot({ path: shots + '/phone-set-handover.png' });
  await page.locator('#set-pop-fx .done').click();
  await expect(page.locator('#set-ho-0')).toContainText('bass both');

  // Another style, and a song moved down.
  await page.click('#set-style-single');
  await expect(page.locator('#set-style-single')).toHaveAttribute('aria-checked', 'true');
  const first = await page.locator('#set-order .song').first().locator('.txt b').textContent();
  await page.locator('#set-order .song').first().locator('.dots').click();
  await sheet.locator('[data-m="set-down"]').click();
  await expect(page.locator('#set-order .song').nth(1).locator('.txt b')).toHaveText(first!);
  // Basic edits (ADR 0214): a song louder, dragged by its handle, taken out, and added back.
  const songs = page.locator('#set-order .song');
  const dB = async () => Number((await sheet.locator('[data-m="set-louder"]').textContent())!.match(/([+-]?\d+(\.\d+)?) dB/)![1]);
  await songs.first().locator('.dots').click();
  const was = await dB();
  await sheet.locator('[data-m="set-louder"]').click();
  await songs.first().locator('.dots').click();
  expect(await dB()).toBeCloseTo(was + 1, 5);
  await sheet.getByRole('button', { name: 'Close' }).click();
  await expect(sheet).toHaveCount(0);
  const last = (await songs.nth(2).locator('.txt b').textContent())!;
  const grip = (await songs.nth(2).locator('.grip').boundingBox())!, top = (await songs.first().boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2, top.y + 4, { steps: 8 });
  await page.mouse.up();
  await expect(songs.first().locator('.txt b')).toHaveText(last);
  await songs.first().locator('.dots').click();
  await sheet.locator('[data-m="set-remove"]').click();
  await expect(songs).toHaveCount(2);
  await page.click('#set-add');
  await page.fill('#set-pick-q', last.slice(0, 6));
  await page.locator('#set-picker [data-add]', { hasText: last }).click();
  await expect(songs).toHaveCount(3);
  await expect(songs.nth(2).locator('.txt b')).toHaveText(last);
  await page.locator('#set-picker .done').click();
  // Opened again, it's the set as left: kept, not planned again.
  await tab('sets').click();
  await page.locator('#phone-sets [data-set]').click();
  await expect(songs).toHaveCount(3);
  await expect(songs.nth(2).locator('.txt b')).toHaveText(last);
  await expect(page.locator('#set-style-single')).toHaveAttribute('aria-checked', 'true');
  if (shots) await page.screenshot({ path: shots + '/phone-set.png', fullPage: true });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(wide).toBe(0);

  // Listed on the Sets tab and on Home.
  await tab('sets').click();
  await expect(page.locator('#phone-sets [data-set]')).toHaveCount(1);
  await expect(page.locator('#phone-sets [data-set]')).toContainText('One at a time');
  await tab('home').click();
  await expect(page.locator('#phone-home [data-set]')).toHaveCount(1);
  if (shots) await page.screenshot({ path: shots + '/phone-home-sets.png' });
  expect(errors).toEqual([]);
});
