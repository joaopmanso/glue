/* GLUE's phone app signs in through Safari (ADR 0211): in the app (`?app=ios`), Google's button is GLUE's own, which
   opens the sign-in for the app with a challenge; Safari, signed in, gets a code for that challenge and links back to
   the app; the app trades the code with its kept secret. The three pages are played here by one browser in turn,
   against a stand-in GLUE Cloud. */
import { test, expect, type Page } from '@playwright/test';

const user = { id: 'u1', email: 'dj@example.com', name: 'DJ', picture: null };
async function cloud(page: Page, seen: { path: string; body: Record<string, unknown> }[]) {
  await page.route(/^http:\/\/127\.0\.0\.1:4740\d\//, r => r.abort());
  await page.route('https://accounts.google.com/gsi/client', r => r.fulfill({ contentType: 'text/javascript', body: 'window.google = { accounts: { id: { initialize() {}, disableAutoSelect() {}, renderButton(el) { const b = document.createElement("button"); b.id = "fake-google"; el.appendChild(b); } } } };' }));
  await page.route('https://glue-api.joaopmanso.workers.dev/v1/**', r => {
    const path = new URL(r.request().url()).pathname, json = (b: unknown) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(b) });
    seen.push({ path, body: r.request().postDataJSON() ?? {} });
    if (path === '/v1/health') return json({ ok: true });
    if (path === '/v1/auth/refresh' || path === '/v1/auth/app') return json({ access: 'a', refresh: 'r-' + path.split('/').pop(), deviceId: 'd1', user });
    if (path === '/v1/me') return json({ user, thisDevice: 'd1', devices: [], sessions: [] });
    if (path === '/v1/auth/app-code') return json({ code: 'code-1', expiresIn: 120 });
    return json({});
  });
  await page.routeWebSocket(/glue-api\.joaopmanso\.workers\.dev\/v1\/signal/, () => {});
}

test('in the app, “Sign in with Google” opens the sign-in for the app, with a challenge for a secret it keeps', async ({ page }) => {
  await cloud(page, []);
  await page.goto('./?app=ios');
  await page.click('#account-btn');
  await expect(page.locator('#fake-google')).toHaveCount(0);   // not Google's button: it refuses app web views
  const go = page.waitForRequest(r => r.isNavigationRequest() && r.url().includes('app=signin'));
  await page.locator('#account-pop').getByRole('button', { name: 'Sign in with Google' }).click();
  const opened = new URL((await go).url());
  const verifier = await page.evaluate(() => localStorage.getItem('mco.cloud.appVerifier'));
  expect(verifier).toMatch(/^[\w-]{43}$/);
  const want = await page.evaluate(async v => {
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v!)));
    return btoa(String.fromCharCode(...h)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }, verifier);
  expect(opened.searchParams.get('challenge')).toBe(want);
});

test('in Safari, signed in: a code for the app’s challenge, and the link back to the app', async ({ page }) => {
  const seen: { path: string; body: Record<string, unknown> }[] = [];
  await cloud(page, seen);
  await page.addInitScript(() => { if (!localStorage.getItem('mco.cloud.refresh')) localStorage.setItem('mco.cloud.refresh', 'r0'); });
  // Safari leaves for the app's link; here the page stays, with the link shown.
  await page.goto('./?app=signin&challenge=' + 'c'.repeat(43), { waitUntil: 'commit' });
  await expect(page.locator('#app-signin-back')).toHaveAttribute('href', 'glueapp://signed-in?code=code-1');
  expect(seen.find(s => s.path === '/v1/auth/app-code')?.body).toEqual({ challenge: 'c'.repeat(43) });
  expect(new URL(page.url()).search).toBe('');                                 // the challenge is off the address
});

test('in Safari, not signed in: the card offers Google’s sign-in', async ({ page }) => {
  await cloud(page, []);
  await page.goto('./?app=signin&challenge=' + 'c'.repeat(43));
  await expect(page.locator('#app-signin')).toBeVisible();
  await expect(page.locator('#app-signin #fake-google')).toHaveCount(1);
  await page.locator('#app-signin').getByRole('button', { name: 'Not now' }).click();
  await expect(page.locator('#app-signin')).toHaveCount(0);
});

test('back in the app: the code and the kept secret become the app’s own session, named as the app', async ({ page }) => {
  const seen: { path: string; body: Record<string, unknown> }[] = [];
  await cloud(page, seen);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('t')) return;
    sessionStorage.setItem('t', '1');
    localStorage.setItem('mco.cloud.appVerifier', 'v'.repeat(43));
    (window as unknown as { __glueAppCode: string }).__glueAppCode = 'code-1';   // what the app puts in (lib.rs)
  });
  await page.goto('./?app=ios');
  await expect(page.locator('#account-btn')).toHaveText(/D/);
  const traded = seen.find(s => s.path === '/v1/auth/app')!.body;
  expect(traded).toMatchObject({ code: 'code-1', verifier: 'v'.repeat(43) });
  expect(traded.deviceName).toMatch(/^GLUE app on (iPhone|iPad)$/);
  expect(await page.evaluate(() => localStorage.getItem('mco.cloud.appVerifier'))).toBe('');
});
