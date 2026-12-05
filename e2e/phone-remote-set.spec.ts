/* A set played on a phone, mixed by the desktop's GLUE Home (ADR 0213): the desktop's engine mixes it from its own
   files and streams it as Opus over the phone's connection; the phone decodes it (WebCodecs) and plays it. No song
   crosses the link. Against a stand-in GLUE Cloud and the test's GLUE Home (its real engine, e2e/fakeHome.ts). */
import { test as base, expect, type Page } from '@playwright/test';
import { launch } from './launch';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TAURI_MOCK } from './tauri-mock';
import { homeDisk } from './homeDisk';
import { setSong } from './setSongs';
import { SharedCloudServer } from '../tests/sharedCloud';

const test = base.extend<{ page: Page }>({
  page: async ({ baseURL }, use) => {
    const dir = mkdtempSync(join(tmpdir(), 'mco-remoteset-'));
    const ctx = await launch(dir, { channel: process.env.PW_CHANNEL || 'msedge', baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
    try { await use(ctx.pages()[0] ?? await ctx.newPage()); }
    finally { await ctx.close(); rmSync(dir, { recursive: true, force: true }); }
  },
});

test('a set on the phone is mixed by the desktop’s GLUE Home and streamed as Opus @heavy', async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const user = { id: 'u1', email: 'dj@example.com', name: 'DJ', picture: null };
  const devices = [
    { id: 'ph', kind: 'browser', name: 'iPhone', platform: 'iPhone', createdAt: 3, lastSeen: 3 },
    { id: 'desk', kind: 'browser', name: 'Desktop', platform: 'Win32', createdAt: 1, lastSeen: 1 },
    { id: 'hdesk', kind: 'home', name: 'Desktop', platform: 'win32', createdAt: 2, lastSeen: 2, companionOf: 'desk' },
  ];
  // Two songs on the desktop, each with its grid from Prepare (so the set needs no analysis here), and a playlist
  // kept as a set: the first song, then the second over it for two bars (a minute in all).
  const pid = 'pdesk', cid = 'cdesk';
  const song = (id: string, title: string, file: string) => ({ id, fileName: file, title, artist: 'Set Test', album: '', genre: '', label: '', comment: '', year: '', duration: 40, format: null, addedAt: '2026-09-01T00:00:00Z',
    prep: { bpm: 120, beat0: 0 }, copies: { desk: { status: 'linked', rootId: 'deskroot', relPath: file, importPath: null, size: 5, mtime: 1, sources: [] } } });
  const tracks = { sa1: song('sa1', 'Set A', 'set-a.wav'), sa2: song('sa2', 'Set B', 'set-b.wav') };
  const plan = { v: 1, decks: 2, style: 'single', tempo: { mode: 'songs' }, at: '2026-12-05T00:00:00Z', items: [
    { id: 'sa1', deck: 0, bpm: 120, beat0: 0, in: 0, start: 0, beats: 64, keyLock: false, fx: { style: 'blend' } },
    { id: 'sa2', deck: 1, bpm: 120, beat0: 0, in: 0, start: 56, beats: 64, keyLock: false },
  ] };
  const meta = { schemaVersion: 1, id: cid, name: 'My collection', createdAt: '', shared: true, rootsBy: { desk: [{ id: 'deskroot', name: 'Music', absPath: null, handleKey: 'x', addedAt: '' }] }, members: { desk: { profile: pid, name: 'Desktop' } } };
  const server = new SharedCloudServer();
  await server.seed(cid, 'My collection', {
    'collection.json': { text: JSON.stringify(meta), rev: 1 },
    'tracks/sa.json': { text: JSON.stringify({ schemaVersion: 1, items: tracks }), rev: 2 },
    'lists/l1.json': { text: JSON.stringify({ schemaVersion: 1, id: 'l1', kind: 'playlist', name: 'Friday set', parentId: null, position: 0, notes: '', items: ['sa1', 'sa2'], origin: null, createdAt: '', set: plan }), rev: 3 },
  }, 'desk', 3);
  await server.seedProfiles([{ id: pid, name: '404', color: '#7cc7ff' }]);
  await page.route('https://accounts.google.com/gsi/client', r => r.fulfill({ contentType: 'text/javascript', body: `
    window.google = { accounts: { id: { initialize(o) { window.__gcb = o.callback; }, disableAutoSelect() {},
      renderButton(el) { const b = document.createElement('button'); b.className = 'fake-google'; b.textContent = 'Sign in with Google'; b.onclick = () => window.__gcb({ credential: 'fake' }); el.appendChild(b); } } } };` }));
  await page.route('https://glue-api.joaopmanso.workers.dev/v1/**', async r => {
    const req = r.request(), u = new URL(req.url()), m = req.method(), p = u.pathname;
    const json = (b: unknown, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) });
    if (p === '/v1/health') return json({ ok: true });
    if (p === '/v1/auth/google') return json({ access: 'a', refresh: 'r', deviceId: 'ph', user });
    if (p === '/v1/auth/refresh') return json({ access: 'a', refresh: 'r', deviceId: 'ph' });
    if (p === '/v1/me') return json({ user, thisDevice: 'ph', devices, sessions: [] });
    if (p === '/v1/turn') return json({ iceServers: [], ttl: 86400 });
    const a = await server.answer(m, u, req.postData(), 'ph');
    if (a) return r.fulfill({ status: a.status, contentType: a.type, body: a.body });
    return json({ error: 'not found' }, 404);
  });
  const socks: Record<string, import('@playwright/test').WebSocketRoute | null> = {};
  const presence = () => { const online = Object.keys(socks).filter(k => socks[k]); for (const w of Object.values(socks)) w?.send(JSON.stringify({ type: 'presence', online })); };
  const room = (me: string) => (ws: import('@playwright/test').WebSocketRoute) => {
    socks[me] = ws; presence();
    ws.onMessage(raw => { const j = JSON.parse(String(raw)); if (j.type === 'signal') socks[j.to]?.send(JSON.stringify({ type: 'signal', from: me, data: j.data })); });
  };
  await page.routeWebSocket(/glue-api\.joaopmanso\.workers\.dev\/v1\/signal/, room('ph'));

  // The desktop's GLUE Home, with the songs' files on its disk.
  const home = await page.context().newPage();
  await home.route('https://glue-api.joaopmanso.workers.dev/v1/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(new URL(r.request().url()).pathname === '/v1/turn' ? { iceServers: [], ttl: 86400 } : { access: 'h' }) }));
  await home.routeWebSocket(/glue-api\.joaopmanso\.workers\.dev\/v1\/signal/, room('hdesk'));
  await home.addInitScript(TAURI_MOCK);
  const glue = {
    'mco.json': JSON.stringify({ schemaVersion: 1, profiles: [{ id: pid, name: 'DJ', color: '#fff' }], lastProfile: pid }),
    [`profiles/${pid}/profile.json`]: JSON.stringify({ schemaVersion: 1, id: pid, name: 'DJ', color: '#fff', createdAt: '', collections: [{ id: cid, name: 'My collection' }], lastCollection: cid }),
    [`profiles/${pid}/collections/${cid}/collection.json`]: JSON.stringify(meta),
    [`profiles/${pid}/collections/${cid}/tracks/sa.json`]: JSON.stringify({ schemaVersion: 1, items: tracks }),
  };
  const deskHome = await homeDisk(glue, { 'set-a.wav': setSong(120, 220), 'set-b.wav': setSong(120, 196) });
  await deskHome.wire(home);
  await home.addInitScript(({ glue }) => {
    (window as unknown as Record<string, unknown>).__glue = glue;
    localStorage.setItem('home-config', JSON.stringify({ deviceId: 'hdesk', token: 't', name: 'Desktop', user: { email: 'dj@example.com', name: 'DJ' }, incoming: null, running: true, askedAutostart: true, glue: 'C:\\Users\\dj\\Documents\\GLUE' }));
  }, { glue });
  await home.goto('http://localhost:5176/__e2e/home.html');
  await expect(home.locator('#state')).toContainText('Online as Desktop');

  // The phone signs in; the set is on the Sets tab.
  await page.goto('./');
  await page.locator('#cloud-panel .fake-google').click();
  await expect(page.locator('#phone-home')).toBeVisible({ timeout: 30_000 });
  await page.locator('.tabs [data-tab="sets"]').click();
  await page.locator('#phone-sets [data-set="l1"]').click();
  await expect(page.locator('#set-order .song')).toHaveCount(2, { timeout: 30_000 });
  // GLUE Home mixes it: named, and nothing of the songs is fetched here.
  await expect(page.locator('#set-by')).toHaveText('Mixed by GLUE Home on Desktop', { timeout: 30_000 });
  await page.click('#set-play');
  await expect(page.locator('#set-play')).toHaveAttribute('aria-label', 'Pause');
  // It plays on past the first 20 s GLUE Home was let render: the page asked for more as it played (set-credit).
  await expect.poll(async () => (await page.locator('#phone-set .time').textContent())?.split(' / ')[0], { timeout: 45_000, intervals: [1000] }).toMatch(/^0:(2[3-9]|[3-5]d)$/);
  await page.click('#set-play');
  await expect(page.locator('#set-play')).toHaveAttribute('aria-label', 'Play');
  // Planned again on the phone (ADR 0214): from the songs' waveforms, made by GLUE Home on the desktop (kept in its
  // cache); the songs stay there.
  await page.click('#set-style-blend');
  await expect(page.locator('#set-style-blend')).toHaveAttribute('aria-checked', 'true', { timeout: 30_000 });
  await expect(page.locator('#set-notice')).toHaveCount(0);
  for (const id of ['sa1', 'sa2']) expect(existsSync(join(deskHome.fake.cacheDir, 'v', pid, cid, 'sa', id + '.bin')), id).toBe(true);
  const served = await home.evaluate(() => Object.keys((window as unknown as { __status?: { served?: Record<string, unknown> } }).__status?.served ?? {}));
  expect(served).toContain('wave');
  expect(served).not.toContain('get');
  expect(served).not.toContain('range');
  expect(errors).toEqual([]);
  await home.close();
  await deskHome.done();
});
