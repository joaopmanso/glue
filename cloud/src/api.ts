/* GLUE Cloud API (ADR 0036): Google sign-in, sessions, devices, pairing GLUE Home, and the door to
   the per-user signaling room. Plain request → response, so tests run it against real SQLite. */
import { cleanGuide, guideAdds, mergeGuide, type GuideState } from '../../src/core/guide/state';
import { SyncError } from './limits';
import * as shared from './shared';
import * as profiles from './profiles';
import * as admin from './admin';
import { turnServers, type TurnEnv } from './turn';
import type { UsageEnv } from './usage';
import { b64url, normCode, pairingCode, randomId, randomToken, signAccess, verifyAccess, verifyGoogle, type Access, type JwkSet } from './crypto';
// Stored instead of any secret (tokens, pairing codes): a leaked database holds none that work.
import { sha256 } from '../../src/core/hash';

/** The parts of Cloudflare D1 we use (tests pass a node:sqlite shim with the same shape). */
export interface Stmt { bind(...v: unknown[]): Stmt; first<T = Record<string, unknown>>(): Promise<T | null>; all<T = Record<string, unknown>>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> }
export interface DB { prepare(sql: string): Stmt; batch(s: Stmt[]): Promise<unknown[]> }
export interface SignalNS { idFromName(n: string): unknown; get(id: unknown): { fetch(r: Request): Promise<Response> } }
/** ADMIN_EMAILS: comma-separated; admin only through a Google-verified email (ADR 0041). */
export interface Env extends TurnEnv, UsageEnv { DB: DB; SESSION_KEY: string; GOOGLE_CLIENT_ID: string; ALLOWED_ORIGINS: string; ADMIN_EMAILS?: string; SIGNAL?: SignalNS }
/** fetch: for the relay's credentials (tests stand in for it). */
export interface Deps { now: () => number; googleKeys: () => Promise<JwkSet>; fetch?: typeof fetch }

const DAY = 864e5;
export const REFRESH_TTL = 60 * DAY, DEVICE_TTL = 365 * DAY, CODE_TTL = 10 * 60e3, ACCESS_TTL = 3600, WINDOW_CODE_TTL = 2 * 60e3;
const MAX_CLAIMS = 10, CLAIM_WINDOW = 10 * 60e3;   // pairing attempts per address per 10 minutes

class HttpError extends Error { constructor(readonly status: number, msg: string) { super(msg); } }
const bad = (msg: string) => new HttpError(400, msg);

interface DeviceRow { id: string; user_id: string; kind: 'browser' | 'home'; name: string; platform: string | null; public_key: string | null; created_at: number; last_seen: number | null; revoked_at: number | null; companion_of?: string | null; role?: 'device' | 'browse' }
/** companionOf: the browser on the same computer that a GLUE Home serves (ADR 0045). */
const device = (d: DeviceRow) => ({ id: d.id, kind: d.kind, name: d.name, platform: d.platform, createdAt: d.created_at, lastSeen: d.last_seen, publicKey: d.public_key, companionOf: d.companion_of ?? null, role: d.role ?? 'device' });
const str = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : '';

export async function handle(req: Request, env: Env, deps: Deps): Promise<Response> {
  const origin = req.headers.get('Origin');
  const allowed = env.ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean);
  const cors: Record<string, string> = origin && allowed.includes(origin)
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS', 'Access-Control-Max-Age': '600', Vary: 'Origin' }
    : { Vary: 'Origin' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  try {
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ''), m = req.method;
    const body = async () => { try { return await req.json() as Record<string, unknown>; } catch { throw bad('expected a JSON body'); } };
    const now = deps.now();

    if (m === 'GET' && path === '/v1/health') return reply({ ok: true });
    if (m === 'POST' && path === '/v1/auth/google') return reply(await signInGoogle(env, deps, await body(), now));
    if (m === 'POST' && path === '/v1/auth/register') return reply(await register(env, await body(), now, req.headers.get('CF-Connecting-IP') ?? 'local'));
    if (m === 'POST' && path === '/v1/auth/password') return reply(await signInPassword(env, await body(), now, req.headers.get('CF-Connecting-IP') ?? 'local'));
    if (m === 'POST' && path === '/v1/auth/refresh') return reply(await refresh(env, await body(), now));
    if (m === 'POST' && path === '/v1/auth/device') return reply(await deviceSignIn(env, await body(), now));
    if (m === 'POST' && path === '/v1/pairing/claim') return reply(await claim(env, await body(), now, req.headers.get('CF-Connecting-IP') ?? 'local'));
    // GLUE Home's window signs in with the code GLUE Home put into it (ADR 0159).
    if (m === 'POST' && path === '/v1/auth/window') return reply(await windowSignIn(env, await body(), now, req.headers.get('CF-Connecting-IP') ?? 'local'));
    if (m === 'POST' && path === '/v1/auth/app') return reply(await appSignIn(env, await body(), now, req.headers.get('CF-Connecting-IP') ?? 'local'));
    if (m === 'POST' && path === '/v1/auth/logout') {
      const b = await body();
      if (typeof b.refresh === 'string') await env.DB.prepare('DELETE FROM credentials WHERE hash = ?').bind(await sha256(b.refresh)).run();
      return reply({ ok: true });
    }
    // The signaling room: a WebSocket, authorised by an access token in the query (browsers can't set headers).
    if (m === 'GET' && path === '/v1/signal') {
      const a = await authed(env, url.searchParams.get('token') ?? '', now);
      if (!env.SIGNAL) throw new HttpError(503, 'signaling unavailable');
      const stub = env.SIGNAL.get(env.SIGNAL.idFromName(a.sub));
      const fwd = new Request('https://signal/connect?device=' + encodeURIComponent(a.dev) + '&user=' + encodeURIComponent(a.sub) + '&conn=' + encodeURIComponent((url.searchParams.get('conn') ?? '').slice(0, 40)), req);
      return stub.fetch(fwd);
    }

    // Everything else needs a signed-in device.
    const a = await authed(env, (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, ''), now);
    if (m === 'GET' && path === '/v1/me') return reply(await me(env, a));
    if (m === 'POST' && path === '/v1/auth/window-code') return reply(await windowCode(env, a, now));
    if (m === 'POST' && path === '/v1/auth/app-code') return reply(await appCode(env, a, await body(), now));
    // Gluey's tours and tips seen (ADR 0126): merged, never replaced.
    if (m === 'PATCH' && path === '/v1/me/guide') return reply({ guide: await guideOf(env, a, await body()) });
    // The relay's credentials (ADR 0081): a failure leaves devices to connect directly.
    if (m === 'GET' && path === '/v1/turn') return reply(await turnServers(env, deps.fetch ?? ((u, i) => fetch(u, i))).catch(e => ({ iceServers: [], ttl: 0, error: (e as Error).message })));
    if (path.startsWith('/v1/admin/')) return reply(await admin.route(env, a, m, path, url.searchParams, m === 'GET' || m === 'DELETE' ? {} : await body(), now, deps.fetch));
    if (m === 'POST' && path === '/v1/pairing') {
      await env.DB.prepare('DELETE FROM pairing_codes WHERE expires_at < ?').bind(now).run();
      const open = await env.DB.prepare('SELECT COUNT(*) AS n FROM pairing_codes WHERE user_id = ? AND used_at IS NULL').bind(a.sub).first<{ n: number }>();
      if ((open?.n ?? 0) >= 5) throw new HttpError(429, 'too many open pairing codes; wait a few minutes');
      const code = pairingCode();
      // The browser that makes the code: the GLUE Home that claims it becomes its companion (ADR 0045).
      await env.DB.prepare('INSERT INTO pairing_codes (hash, user_id, expires_at, device_id) VALUES (?, ?, ?, ?)').bind(await sha256(normCode(code)), a.sub, now + CODE_TTL, a.dev).run();
      return reply({ code, expiresAt: now + CODE_TTL });
    }
    // A browser on a GLUE Home's computer joins that computer (ADR 0091): asked by the GLUE Home, which only a
    // browser on the same computer can reach (its local link on 127.0.0.1).
    if (m === 'POST' && path === '/v1/computer/attach') return reply(await attach(env, a, str((await body()).browser, 40), now));
    // Which computer a GLUE Home is on (ADR 0108): its companion, the device a computer's shared parts are under.
    if (m === 'GET' && path === '/v1/computer') return reply(await computerOf(env, a));
    // By hand, without GLUE Home: this browser is the same computer as another of the account's devices.
    const sc = /^\/v1\/devices\/([\w-]+)\/same-computer$/.exec(path);
    if (m === 'POST' && sc) return reply(await join(env, a.sub, a.dev, sc[1], now));
    const dm = /^\/v1\/devices\/([\w-]+)$/.exec(path);
    if (dm && (m === 'PATCH' || m === 'DELETE')) {
      const d = await env.DB.prepare('SELECT * FROM devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL').bind(dm[1], a.sub).first<DeviceRow>();
      if (!d) throw new HttpError(404, 'no such device');
      if (m === 'PATCH') {
        const name = str((await body()).name, 60);
        if (!name) throw bad('a name is needed');
        await env.DB.prepare('UPDATE devices SET name = ? WHERE id = ?').bind(name, d.id).run();
        return reply({ device: device({ ...d, name }) });
      }
      await revokeDevice(env, a.sub, d.id, now);
      return reply({ ok: true });
    }
    // The account's profiles, its artist aliases (ADR 0113): the account's online devices hear of each change.
    if (path === '/v1/profiles' || path.startsWith('/v1/profiles/')) {
      const told = async <T>(r: T) => { if (env.SIGNAL && m !== 'GET') await env.SIGNAL.get(env.SIGNAL.idFromName(a.sub)).fetch(new Request('https://signal/broadcast', { method: 'POST', body: JSON.stringify({ type: 'profiles', from: a.dev }) })).catch(() => {}); return reply(r); };
      const pm = /^\/v1\/profiles\/([\w-]+)$/.exec(path);
      if (m === 'GET' && path === '/v1/profiles') return reply(await profiles.list(env, a));
      if (m === 'POST' && path === '/v1/profiles') return told(await profiles.create(env, a, await body(), now, randomId));
      // Every device's aliases the account doesn't have yet (`/seed`: the name tabs from before used).
      if (m === 'POST' && (path === '/v1/profiles/merge' || path === '/v1/profiles/seed')) return told(await profiles.merge(env, a, await body(), now));
      if (m === 'PATCH' && pm) return told(await profiles.update(env, a, pm[1], await body(), now));
      if (m === 'DELETE' && pm) return told(await profiles.remove(env, a, pm[1], now));
    }
    // The shared collection (ADR 0094): one copy for all the account's devices.
    if (m === 'GET' && path === '/v1/shared') return reply(await shared.list(env, a));
    if (m === 'POST' && path === '/v1/shared') return reply(await shared.create(env, a, await body(), now, randomId));
    const fs = /^\/v1\/shared\/([\w-]+)\/stats\/([\w-]+)$/.exec(path);
    if (m === 'DELETE' && fs) return reply(await shared.forgetStats(env, a, fs[1], fs[2]));
    const sh = /^\/v1\/shared\/([\w-]+)(\/changes|\/bundle|\/push|\/log|\/append|\/touched|\/checkpoint|\/bin|\/leave|\/stats)?$/.exec(path);
    if (sh) {
      const cid = sh[1];
      if (m === 'GET' && sh[2] === '/changes') return reply(await shared.changes(env, a, cid, Number(url.searchParams.get('since') ?? 0)));
      if (m === 'POST' && sh[2] === '/bundle') return new Response(await shared.bundle(env, a, cid, await body()), { headers: { ...cors, 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
      // The account's online devices hear of it at once (the signaling room), and pull.
      const notify = async (seq: number, gone = false) => { if (env.SIGNAL) await env.SIGNAL.get(env.SIGNAL.idFromName(a.sub)).fetch(new Request('https://signal/broadcast', { method: 'POST', body: JSON.stringify({ type: 'shared', collection: cid, seq, from: a.dev, ...(gone ? { gone: true } : {}) }) })); };
      if (m === 'POST' && sh[2] === '/push') shared.oldPush();
      if (m === 'GET' && sh[2] === '/log') return reply(await shared.log(env, a, cid, Number(url.searchParams.get('since') ?? 0)));
      if (m === 'POST' && sh[2] === '/append') {
        // A sign-in pushing from a computer with its own songs holds music: it's a device (ADR 0091).
        if (url.searchParams.get('music') === '1') await env.DB.prepare("UPDATE devices SET role = 'device' WHERE id = ? AND role = 'browse'").bind(a.dev).run();
        return reply(await shared.append(env, a, cid, await req.text(), now, notify));
      }
      if (m === 'GET' && sh[2] === '/touched') return reply(await shared.touched(env, a, cid, Number(url.searchParams.get('to') ?? 0)));
      if (m === 'POST' && sh[2] === '/checkpoint') return reply(await shared.checkpoint(env, a, cid, Number(url.searchParams.get('at')), await req.text(), url.searchParams.get('done') === '1', now));
      if (m === 'GET' && sh[2] === '/bin') return reply(await shared.bin(env, a, cid, now));
      if (m === 'POST' && sh[2] === '/leave') return reply(await shared.leave(env, a, cid, await body(), now));
      // The account's collections (ADR 0112): each computer's numbers, a new name, deleted for every device.
      if (m === 'POST' && sh[2] === '/stats') return reply(await shared.stats(env, a, cid, await body(), now));
      if (m === 'PATCH' && !sh[2]) return reply(await shared.rename(env, a, cid, await body()));
      if (m === 'DELETE' && !sh[2]) return reply(await shared.remove(env, a, cid, now, url.searchParams.get('cloudOnly') === '1', () => notify(-1, true)));
    }
    if (m === 'DELETE' && path === '/v1/me') {
      // Delete the account: user, identities, devices, credentials and codes (cascades).
      await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(a.sub).run();
      return reply({ ok: true });
    }
    throw new HttpError(404, 'not found');
  } catch (e) {
    if (e instanceof HttpError || e instanceof SyncError || e instanceof admin.AdminError) return reply({ error: e.message }, e.status);
    console.error(e);
    return reply({ error: 'server error' }, 500);
  }
}

async function authed(env: Env, token: string, now: number): Promise<Access> {
  const a = token ? await verifyAccess(token, env.SESSION_KEY, now) : null;
  if (!a) throw new HttpError(401, 'sign in again');
  const d = await env.DB.prepare('SELECT revoked_at FROM devices WHERE id = ? AND user_id = ?').bind(a.dev, a.sub).first<{ revoked_at: number | null }>();
  if (!d || d.revoked_at) throw new HttpError(401, 'this device was removed');
  return a;
}

async function session(env: Env, userId: string, deviceId: string, now: number) {
  const refreshToken = randomToken();
  await env.DB.prepare('INSERT INTO credentials (hash, user_id, device_id, kind, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)').bind(await sha256(refreshToken), userId, deviceId, 'refresh', now, now + REFRESH_TTL).run();
  return { access: await signAccess({ sub: userId, dev: deviceId }, env.SESSION_KEY, now, ACCESS_TTL), refresh: refreshToken, deviceId };
}

async function signInGoogle(env: Env, deps: Deps, b: Record<string, unknown>, now: number) {
  if (typeof b.credential !== 'string') throw bad('credential missing');
  let c;
  try { c = await verifyGoogle(b.credential, env.GOOGLE_CLIENT_ID, await deps.googleKeys(), now); }
  catch (e) { throw new HttpError(401, 'Google sign-in not accepted: ' + (e as Error).message); }
  if (c.email && c.email_verified === false) throw new HttpError(401, 'verify your Google email first');
  const ident = await env.DB.prepare('SELECT user_id FROM identities WHERE provider = ? AND subject = ?').bind('google', c.sub).first<{ user_id: string }>();
  let userId = ident?.user_id;
  if (!userId) {
    userId = randomId();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (id, email, name, picture, created_at) VALUES (?, ?, ?, ?, ?)').bind(userId, c.email ?? null, c.name ?? null, c.picture ?? null, now),
      env.DB.prepare('INSERT INTO identities (provider, subject, user_id, email, created_at) VALUES (?, ?, ?, ?, ?)').bind('google', c.sub, userId, c.email ?? null, now),
    ]);
  } else await env.DB.prepare('UPDATE users SET email = ?, name = ?, picture = ? WHERE id = ?').bind(c.email ?? null, c.name ?? null, c.picture ?? null, userId).run();
  // The admin: only a Google-verified email on the list (a password account can't claim it).
  if (c.email && c.email_verified !== false && (env.ADMIN_EMAILS ?? '').toLowerCase().split(',').map(s => s.trim()).includes(c.email.toLowerCase()))
    await env.DB.prepare("UPDATE users SET tier = 'admin' WHERE id = ?").bind(userId).run();
  return browserSession(env, userId, b, now);
}

/** This browser: reuse its device record when it has one (and it's still ours), else register it. */
async function browserSession(env: Env, userId: string, b: Record<string, unknown>, now: number) {
  const want = str(b.deviceId, 40);
  let dev = want ? await env.DB.prepare('SELECT * FROM devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL AND kind = ?').bind(want, userId, 'browser').first<DeviceRow>() : null;
  if (!dev) {
    const id = randomId(), name = str(b.deviceName, 60) || 'Browser';
    // A session until it holds music (it uploads a collection with songs, or gets a GLUE Home: ADR 0091).
    await env.DB.prepare('INSERT INTO devices (id, user_id, kind, name, platform, public_key, created_at, last_seen, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, userId, 'browser', name, str(b.platform, 60) || null, str(b.publicKey, 2000) || null, now, now, 'browse').run();
    dev = { id } as DeviceRow;
  }
  const u = await env.DB.prepare('SELECT id, email, name, picture, tier FROM users WHERE id = ?').bind(userId).first<{ id: string; email: string | null; name: string | null; picture: string | null; tier: string }>();
  return { ...(await session(env, userId, dev.id, now)), user: u };
}

// ---- Email + password (ADR 0041): no email check yet, so an email proves nothing ------------------
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/, KEY = /^[\w-]{40,60}$/;
async function limit(env: Env, key: string, max: number, now: number) {
  const row = await env.DB.prepare('SELECT count, window_start FROM attempts WHERE key = ?').bind(key).first<{ count: number; window_start: number }>();
  if (row && now - row.window_start < CLAIM_WINDOW && row.count >= max) throw new HttpError(429, 'too many attempts; wait 10 minutes');
  if (!row || now - row.window_start >= CLAIM_WINDOW) await env.DB.prepare('INSERT OR REPLACE INTO attempts (key, count, window_start) VALUES (?, 1, ?)').bind(key, now).run();
  else await env.DB.prepare('UPDATE attempts SET count = count + 1 WHERE key = ?').bind(key).run();
}
const pwHash = (salt: string, key: string) => sha256(salt + ':' + key);
function same(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

async function register(env: Env, b: Record<string, unknown>, now: number, ip: string) {
  await limit(env, 'reg:' + ip, 10, now);
  const email = str(b.email, 254).toLowerCase(), key = str(b.key, 60), name = str(b.name, 60);
  if (!EMAIL.test(email)) throw bad('that doesn’t look like an email address');
  if (!KEY.test(key)) throw bad('password missing');
  if (await env.DB.prepare('SELECT 1 FROM password_logins WHERE email = ?').bind(email).first()) throw new HttpError(409, 'there’s already an account with this email: sign in instead');
  const userId = randomId(), salt = randomToken(16);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO users (id, email, name, picture, created_at) VALUES (?, ?, ?, NULL, ?)').bind(userId, email, name || email.split('@')[0], now),
    env.DB.prepare('INSERT INTO identities (provider, subject, user_id, email, created_at) VALUES (?, ?, ?, ?, ?)').bind('password', email, userId, email, now),
    env.DB.prepare('INSERT INTO password_logins (email, user_id, salt, hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').bind(email, userId, salt, await pwHash(salt, key), now, now),
  ]);
  return browserSession(env, userId, b, now);
}
async function signInPassword(env: Env, b: Record<string, unknown>, now: number, ip: string) {
  const email = str(b.email, 254).toLowerCase(), key = str(b.key, 60);
  await limit(env, 'pw:' + email, 10, now);
  await limit(env, 'pwip:' + ip, 30, now);
  const row = email && KEY.test(key) ? await env.DB.prepare('SELECT user_id, salt, hash FROM password_logins WHERE email = ?').bind(email).first<{ user_id: string; salt: string; hash: string }>() : null;
  if (!row || !same(await pwHash(row.salt, key), row.hash)) throw new HttpError(401, 'wrong email or password');
  return browserSession(env, row.user_id, b, now);
}

/** Refresh tokens rotate: each is good once, and a new one comes back. */
async function refresh(env: Env, b: Record<string, unknown>, now: number) {
  if (typeof b.refresh !== 'string') throw bad('refresh missing');
  const h = await sha256(b.refresh);
  const c = await env.DB.prepare("SELECT c.user_id, c.device_id, c.expires_at FROM credentials c JOIN devices d ON d.id = c.device_id WHERE c.hash = ? AND c.kind = 'refresh' AND d.revoked_at IS NULL").bind(h).first<{ user_id: string; device_id: string; expires_at: number }>();
  if (!c || c.expires_at < now) throw new HttpError(401, 'sign in again');
  await env.DB.prepare('DELETE FROM credentials WHERE hash = ?').bind(h).run();
  return session(env, c.user_id, c.device_id, now);
}

/** GLUE Home trades its device token for a short access token. */
async function deviceSignIn(env: Env, b: Record<string, unknown>, now: number) {
  if (typeof b.deviceId !== 'string' || typeof b.token !== 'string') throw bad('deviceId and token needed');
  const c = await env.DB.prepare("SELECT c.user_id, c.expires_at FROM credentials c JOIN devices d ON d.id = c.device_id WHERE c.hash = ? AND c.device_id = ? AND c.kind = 'device' AND d.revoked_at IS NULL").bind(await sha256(b.token), b.deviceId).first<{ user_id: string; expires_at: number }>();
  if (!c || c.expires_at < now) throw new HttpError(401, 'this GLUE Home isn’t paired any more: pair it again');
  await env.DB.prepare('UPDATE devices SET last_seen = ? WHERE id = ?').bind(now, b.deviceId).run();
  return { access: await signAccess({ sub: c.user_id, dev: b.deviceId }, env.SESSION_KEY, now, ACCESS_TTL), expiresIn: ACCESS_TTL };
}

/** GLUE Home, as it opens its own window (ADR 0159): a single-use code, two minutes, that it puts into that window only. */
async function windowCode(env: Env, a: Access, now: number) {
  const home = await env.DB.prepare("SELECT id FROM devices WHERE id = ? AND user_id = ? AND kind = 'home' AND revoked_at IS NULL").bind(a.dev, a.sub).first<{ id: string }>();
  if (!home) throw new HttpError(403, 'only a GLUE Home asks for its window’s code');
  await env.DB.prepare('DELETE FROM window_codes WHERE expires_at < ?').bind(now).run();
  const code = randomToken();
  await env.DB.prepare('INSERT INTO window_codes (hash, user_id, home_id, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(code), a.sub, home.id, now + WINDOW_CODE_TTL).run();
  return { code, expiresIn: WINDOW_CODE_TTL / 1000 };
}
/** The page in GLUE Home's window trades the code for a session as this computer: the GLUE Home's companion (ADR 0091,
    0108), or, when it has none yet, a new browser device that becomes it. Once, within two minutes, while the GLUE
    Home is in the account. */
async function windowSignIn(env: Env, b: Record<string, unknown>, now: number, ip: string) {
  await limit(env, 'win:' + ip, 30, now);
  const code = str(b.code, 100);
  if (!code) throw bad('code missing');
  const h = await sha256(code);
  const wc = await env.DB.prepare('SELECT user_id, home_id, expires_at, used_at FROM window_codes WHERE hash = ?').bind(h).first<{ user_id: string; home_id: string; expires_at: number; used_at: number | null }>();
  if (!wc || wc.used_at || wc.expires_at < now) throw new HttpError(401, 'that code isn’t valid any more: sign in');
  const used = await env.DB.prepare('UPDATE window_codes SET used_at = ? WHERE hash = ? AND used_at IS NULL').bind(now, h).run();
  if (!used.meta.changes) throw new HttpError(401, 'that code was just used');
  const home = await env.DB.prepare("SELECT * FROM devices WHERE id = ? AND user_id = ? AND kind = 'home' AND revoked_at IS NULL").bind(wc.home_id, wc.user_id).first<DeviceRow>();
  if (!home) throw new HttpError(401, 'this GLUE Home isn’t in the account any more: sign in');
  let dev = home.companion_of ? await env.DB.prepare("SELECT id FROM devices WHERE id = ? AND user_id = ? AND kind = 'browser' AND revoked_at IS NULL").bind(home.companion_of, wc.user_id).first<{ id: string }>() : null;
  if (!dev) {
    // This computer, from now on (a GLUE Home holds music: a device, not a session).
    const id = randomId();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO devices (id, user_id, kind, name, platform, public_key, created_at, last_seen, role) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?)').bind(id, wc.user_id, 'browser', home.name, str(b.platform, 60) || null, now, now, 'device'),
      env.DB.prepare('UPDATE devices SET companion_of = ? WHERE id = ?').bind(id, home.id),
    ]);
    dev = { id };
  }
  const u = await env.DB.prepare('SELECT id, email, name, picture, tier FROM users WHERE id = ?').bind(wc.user_id).first<{ id: string; email: string | null; name: string | null; picture: string | null; tier: string }>();
  return { ...(await session(env, wc.user_id, dev.id, now)), user: u };
}

/** GLUE Home turns a pairing code (made on the signed-in website) into its own device credential. */
/** The website, signed in in Safari, for GLUE's phone app (ADR 0211): a single-use code, two minutes, bound to the app's
    challenge (base64url SHA-256 of a secret the app keeps). The page hands it to the app by its glueapp:// link. */
const CHALLENGE = /^[\w-]{43}$/, VERIFIER = /^[\w-]{43,128}$/;
async function appCode(env: Env, a: Access, b: Record<string, unknown>, now: number) {
  const challenge = str(b.challenge, 50);
  if (!CHALLENGE.test(challenge)) throw bad('challenge missing');
  await env.DB.prepare('DELETE FROM app_codes WHERE expires_at < ?').bind(now).run();
  const code = randomToken();
  await env.DB.prepare('INSERT INTO app_codes (hash, user_id, challenge, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(code), a.sub, challenge, now + WINDOW_CODE_TTL).run();
  return { code, expiresIn: WINDOW_CODE_TTL / 1000 };
}
/** The app trades the code and its secret, once, within two minutes, for a session as its own device (the one it had,
    when it says which and it's still the account's). A code seen by another app is useless without the secret. */
async function appSignIn(env: Env, b: Record<string, unknown>, now: number, ip: string) {
  await limit(env, 'app:' + ip, 30, now);
  const code = str(b.code, 100), verifier = str(b.verifier, 130);
  if (!code || !VERIFIER.test(verifier)) throw bad('code and verifier needed');
  const h = await sha256(code);
  const ac = await env.DB.prepare('SELECT user_id, challenge, expires_at, used_at FROM app_codes WHERE hash = ?').bind(h).first<{ user_id: string; challenge: string; expires_at: number; used_at: number | null }>();
  if (!ac || ac.used_at || ac.expires_at < now) throw new HttpError(401, 'that code isn’t valid any more: sign in again');
  const proof = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  if (proof !== ac.challenge) throw new HttpError(401, 'that code was made for another sign-in');
  const used = await env.DB.prepare('UPDATE app_codes SET used_at = ? WHERE hash = ? AND used_at IS NULL').bind(now, h).run();
  if (!used.meta.changes) throw new HttpError(401, 'that code was just used');
  return browserSession(env, ac.user_id, b, now);
}

async function claim(env: Env, b: Record<string, unknown>, now: number, ip: string) {
  // Rate limit per address: codes are short, guesses must be few.
  const key = 'claim:' + ip, row = await env.DB.prepare('SELECT count, window_start FROM attempts WHERE key = ?').bind(key).first<{ count: number; window_start: number }>();
  if (row && now - row.window_start < CLAIM_WINDOW && row.count >= MAX_CLAIMS) throw new HttpError(429, 'too many attempts; wait 10 minutes');
  if (!row || now - row.window_start >= CLAIM_WINDOW) await env.DB.prepare('INSERT OR REPLACE INTO attempts (key, count, window_start) VALUES (?, 1, ?)').bind(key, now).run();
  else await env.DB.prepare('UPDATE attempts SET count = count + 1 WHERE key = ?').bind(key).run();

  const code = normCode(str(b.code, 20));
  if (code.length !== 8) throw bad('the code has 8 letters and digits, like ABCD-EFGH');
  const h = await sha256(code);
  const pc = await env.DB.prepare('SELECT user_id, expires_at, used_at, device_id FROM pairing_codes WHERE hash = ?').bind(h).first<{ user_id: string; expires_at: number; used_at: number | null; device_id: string | null }>();
  if (!pc || pc.used_at || pc.expires_at < now) throw new HttpError(401, 'that code isn’t valid (codes work once, for 10 minutes)');
  const used = await env.DB.prepare('UPDATE pairing_codes SET used_at = ? WHERE hash = ? AND used_at IS NULL').bind(now, h).run();
  if (!used.meta.changes) throw new HttpError(401, 'that code was just used');
  const of = pc.device_id ? await env.DB.prepare("SELECT id, name FROM devices WHERE id = ? AND user_id = ? AND kind = 'browser' AND revoked_at IS NULL").bind(pc.device_id, pc.user_id).first<{ id: string; name: string }>() : null;
  // Connecting again (a new code): the GLUE Home's previous device goes, if it proves it's its own.
  const prev = b.replaces as { deviceId?: unknown; token?: unknown } | undefined;
  if (prev && typeof prev.deviceId === 'string' && typeof prev.token === 'string') {
    const own = await env.DB.prepare("SELECT 1 FROM credentials WHERE hash = ? AND device_id = ? AND user_id = ? AND kind = 'device'").bind(await sha256(prev.token), prev.deviceId, pc.user_id).first();
    if (own) await revokeDevice(env, pc.user_id, prev.deviceId, now);
  }
  // One GLUE Home per browser: an older companion of the same browser is replaced.
  if (of) for (const r of (await env.DB.prepare("SELECT id FROM devices WHERE user_id = ? AND companion_of = ? AND revoked_at IS NULL").bind(pc.user_id, of.id).all<{ id: string }>()).results) await revokeDevice(env, pc.user_id, r.id, now);
  if (of) await env.DB.prepare("UPDATE devices SET role = 'device' WHERE id = ?").bind(of.id).run();
  return newHome(env, pc.user_id, b, now, of);
}
/** A new GLUE Home device of the account, with its own long-lived credential. */
async function newHome(env: Env, userId: string, b: Record<string, unknown>, now: number, of: { id: string; name: string } | null = null) {
  const id = randomId(), token = randomToken(), name = str(b.name, 60) || of?.name || 'GLUE Home';
  await env.DB.batch([
    env.DB.prepare('INSERT INTO devices (id, user_id, kind, name, platform, public_key, created_at, last_seen, companion_of) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, userId, 'home', name, str(b.platform, 60) || null, str(b.publicKey, 2000) || null, now, now, of?.id ?? null),
    env.DB.prepare('INSERT INTO credentials (hash, user_id, device_id, kind, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)').bind(await sha256(token), userId, id, 'device', now, now + DEVICE_TTL),
  ]);
  const user = await env.DB.prepare('SELECT email, name FROM users WHERE id = ?').bind(userId).first<{ email: string | null; name: string | null }>();
  return { deviceId: id, token, name, user, companionOf: of ? { id: of.id, name: of.name } : null };
}
/** Revoke a device: it can't refresh or reconnect, and is dropped from the signaling room at once.
    Its synced collections go too (ADR 0040). */
async function revokeDevice(env: Env, userId: string, id: string, now: number) {
  await env.DB.batch([
    env.DB.prepare('UPDATE devices SET revoked_at = ? WHERE id = ? AND user_id = ?').bind(now, id, userId),
    env.DB.prepare('DELETE FROM credentials WHERE device_id = ?').bind(id),
    env.DB.prepare('DELETE FROM sync_files WHERE device_id = ?').bind(id),
    env.DB.prepare('DELETE FROM sync_profiles WHERE device_id = ?').bind(id),
    env.DB.prepare('DELETE FROM sync_links WHERE device_id = ?').bind(id),
    env.DB.prepare('DELETE FROM sync_ops WHERE device_id = ?').bind(id),
  ]);
  if (env.SIGNAL) await env.SIGNAL.get(env.SIGNAL.idFromName(userId)).fetch(new Request('https://signal/kick?device=' + encodeURIComponent(id), { method: 'POST' })).catch(() => null);
}

/** GLUE Home asks for a browser on its computer to join it (ADR 0091): the browser takes on the computer's
    device (the GLUE Home's companion), so both are one device everywhere (sync, edits, presence, Devices).
    The first browser to attach becomes the companion. */
async function attach(env: Env, a: Access, browser: string, now: number) {
  const home = await env.DB.prepare("SELECT * FROM devices WHERE id = ? AND user_id = ? AND kind = 'home' AND revoked_at IS NULL").bind(a.dev, a.sub).first<DeviceRow>();
  if (!home) throw new HttpError(403, 'only a GLUE Home attaches browsers');
  const b = await env.DB.prepare("SELECT * FROM devices WHERE id = ? AND user_id = ? AND kind = 'browser' AND revoked_at IS NULL").bind(browser, a.sub).first<DeviceRow>();
  if (!b) throw new HttpError(404, 'no such browser');
  const primary = home.companion_of ? await env.DB.prepare("SELECT * FROM devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL").bind(home.companion_of, a.sub).first<DeviceRow>() : null;
  if (!primary) {
    await env.DB.batch([
      env.DB.prepare('UPDATE devices SET companion_of = ? WHERE id = ?').bind(b.id, home.id),
      env.DB.prepare("UPDATE devices SET role = 'device' WHERE id = ?").bind(b.id),
    ]);
    return { device: b.id };
  }
  return join(env, a.sub, b.id, primary.id, now);
}
/** The device a GLUE Home's computer is (ADR 0108): its companion while that's a live device, else none (it
    learns it again: a browser on its computer attaches, or it vouches for the one its music folders show). */
async function computerOf(env: Env, a: Access) {
  const home = await env.DB.prepare("SELECT * FROM devices WHERE id = ? AND user_id = ? AND kind = 'home' AND revoked_at IS NULL").bind(a.dev, a.sub).first<DeviceRow>();
  if (!home) throw new HttpError(403, 'only a GLUE Home asks which computer it is on');
  const c = home.companion_of ? await env.DB.prepare('SELECT id FROM devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL').bind(home.companion_of, a.sub).first<{ id: string }>() : null;
  return { computer: c?.id ?? null };
}
/** Browser `from` becomes device `into` (same account): its sign-ins move over, and its own record goes.
    Refused when it holds music of its own (a device, not a session). */
async function join(env: Env, userId: string, from: string, into: string, now: number) {
  if (from === into) return { device: into };
  const t = await env.DB.prepare("SELECT id FROM devices WHERE id = ? AND user_id = ? AND revoked_at IS NULL").bind(into, userId).first<{ id: string }>();
  if (!t) throw new HttpError(404, 'no such device');
  // A browser holding music of its own is a computer of its own (ADR 0091): its songs' copies are its.
  const role = (await env.DB.prepare('SELECT role FROM devices WHERE id = ? AND user_id = ?').bind(from, userId).first<{ role: string | null }>())?.role;
  if (role === 'device') throw new HttpError(409, 'this browser has a library of its own: it stays a device of its own');
  await env.DB.batch([
    env.DB.prepare("UPDATE credentials SET device_id = ? WHERE device_id = ? AND user_id = ? AND kind = 'refresh'").bind(into, from, userId),
    env.DB.prepare("UPDATE devices SET role = 'device' WHERE id = ?").bind(into),
    env.DB.prepare('UPDATE devices SET revoked_at = ? WHERE id = ? AND user_id = ?').bind(now, from, userId),
    // A GLUE Home that served the browser now serves the device it became (ADR 0108): its computer stays known.
    env.DB.prepare('UPDATE devices SET companion_of = ? WHERE companion_of = ? AND user_id = ?').bind(into, from, userId),
    env.DB.prepare('DELETE FROM sync_files WHERE device_id = ?').bind(from),
    env.DB.prepare('DELETE FROM sync_profiles WHERE device_id = ?').bind(from),
    env.DB.prepare('DELETE FROM sync_links WHERE device_id = ?').bind(from),
    env.DB.prepare('DELETE FROM sync_ops WHERE device_id = ?').bind(from),
  ]);
  return { device: into };
}

/** What Gluey has shown the person (ADR 0126), merged with what a device sends: a union, so no device undoes another. */
async function guideOf(env: Env, a: Access, add?: unknown) {
  const row = await env.DB.prepare('SELECT guide FROM users WHERE id = ?').bind(a.sub).first<{ guide: string | null }>();
  if (!row) throw new HttpError(401, 'sign in again');
  let had: unknown = null;
  try { had = row.guide ? JSON.parse(row.guide) : null; } catch { /* a bad value: started again */ }
  const cur = cleanGuide(had);
  if (add === undefined) return cur;
  const next = mergeGuide(cur, add as Partial<GuideState>);
  if (guideAdds(cur, next)) await env.DB.prepare('UPDATE users SET guide = ? WHERE id = ?').bind(JSON.stringify(next), a.sub).run();
  return next;
}

async function me(env: Env, a: Access) {
  const u = await env.DB.prepare('SELECT id, email, name, picture, created_at, tier, guide FROM users WHERE id = ?').bind(a.sub).first<{ id: string; email: string | null; name: string | null; picture: string | null; created_at: number; tier: string; guide: string | null }>();
  if (!u) throw new HttpError(401, 'sign in again');
  const ds = await env.DB.prepare('SELECT * FROM devices WHERE user_id = ? AND revoked_at IS NULL ORDER BY kind DESC, created_at').bind(a.sub).all<DeviceRow>();
  const ids = (await env.DB.prepare('SELECT provider FROM identities WHERE user_id = ?').bind(a.sub).all<{ provider: string }>()).results.map(r => r.provider);
  // Devices are computers that hold music; sessions are sign-ins only to browse (ADR 0091).
  const all = ds.results.map(device);
  let guide: GuideState;
  try { guide = cleanGuide(u.guide ? JSON.parse(u.guide) : null); } catch { guide = cleanGuide(null); }
  return { user: { id: u.id, email: u.email, name: u.name, picture: u.picture, createdAt: u.created_at, tier: u.tier, providers: ids, guide }, thisDevice: a.dev, devices: all.filter(d => d.role !== 'browse'), sessions: all.filter(d => d.role === 'browse') };
}
