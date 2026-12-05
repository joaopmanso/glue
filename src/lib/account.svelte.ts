/* GLUE Cloud account (ADR 0036), optional: Google sign-in, this browser as a device, the device list,
   pairing codes for GLUE Home, and live presence over the signaling room. Nothing here touches the
   local library; signing out changes nothing on this computer. */
import { readPref, writePref } from './prefs';
import { passwordKey } from '../core/password';
import { appChallenge, appSignedInLink, inApp, inWindow } from './homeApp';

export const API_BASE = readPref('apiBase', 'https://glue-api.joaopmanso.workers.dev');
export const GOOGLE_CLIENT_ID = '486502590189-93o8r488c7gst4bviqvbsuflke7ujd06.apps.googleusercontent.com';
const GIS_URL = 'https://accounts.google.com/gsi/client';

export type Tier = 'free' | 'paid' | 'admin';
export interface CloudUser { id: string; email: string | null; name: string | null; picture: string | null; tier?: Tier; providers?: string[]; createdAt?: number; guide?: import('../core/guide/state').GuideState }

export { passwordKey } from '../core/password';
/** companionOf: for a GLUE Home, the browser on the same computer that it serves (ADR 0045). */
/** role 'browse': a sign-in only to browse (a session), not a device that holds music (ADR 0091). */
export interface CloudDevice { id: string; kind: 'browser' | 'home'; name: string; platform: string | null; createdAt: number; lastSeen: number | null; companionOf?: string | null; role?: 'device' | 'browse' }
/** This tab's connection to the signaling room (the browsers of one computer share its device, ADR 0091). */
export const tabConn = (() => { try { let c = sessionStorage.getItem('mco.conn'); if (!c) { c = crypto.randomUUID(); sessionStorage.setItem('mco.conn', c); } return c; } catch { return crypto.randomUUID(); } })();
interface Session { access: string; refresh: string; deviceId: string }

type GoogleId = { accounts: { id: { initialize(o: Record<string, unknown>): void; renderButton(el: HTMLElement, o: Record<string, unknown>): void; disableAutoSelect(): void } } };

/** "Edge on Windows", from the user agent: how this browser is named in the device list. */
export function browserName(ua = navigator.userAgent): string {
  const b = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'Mac' : /Android/.test(ua) ? 'Android' : /Linux/.test(ua) ? 'Linux' : '';
  return os ? b + ' on ' + os : b;
}
/** This device's name in the account: the phone app is named as the app, not as Safari. */
const deviceName = () => inApp() ? 'GLUE app on ' + (/iPad/.test(navigator.userAgent) ? 'iPad' : 'iPhone') : browserName();
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const challengeOf = async (verifier: string) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));

/** The room silent this long (two missed pongs and a margin): its socket is gone. */
const SILENT = 75_000;

class Account {
  user = $state<CloudUser | null>(null);
  devices = $state<CloudDevice[]>([]);
  /** The account's sign-ins that only browse (not devices): shown in the account menu and the admin panel. */
  sessions = $state<CloudDevice[]>([]);
  thisDevice = $state<string | null>(null);
  online = $state.raw<Set<string>>(new Set());
  phase = $state<'signed-out' | 'working' | 'signed-in'>('signed-out');
  error = $state('');
  /** The live connection to the signaling room. */
  connected = $state(false);
  /** GLUE Cloud answered: the Sign in button shows only then (and while signed in). */
  available = $state(false);
  private access = ''; private accessExp = 0;
  private ws: WebSocket | null = null; private retry = 0; private pingTimer = 0; private closing = false;
  /** When the room last said anything (its pong answers each ping, every 30 s). Silent for longer than `SILENT`: the
      socket died without closing (2026-10-13: the Desktop shown online, offers to it never answered, until a reload),
      and a new one is opened. Counted once the room has answered a ping (`ponged`): one that never does is left be. */
  private heard = 0; private ponged = false;
  private gis: Promise<GoogleId> | null = null;

  get signedIn() { return this.phase === 'signed-in' && !!this.user; }
  get isAdmin() { return this.signedIn && this.user?.tier === 'admin'; }
  private get refreshToken() { return readPref('cloud.refresh', ''); }
  private set refreshToken(v: string) { writePref('cloud.refresh', v); }

  /** On start: resume a session kept from before (quietly; offline or signed out is fine). */
  /** The saved session has been tried (signed in or not): pages that depend on the account can decide. */
  ready = $state(false);
  async init() {
    void this.probe();
    if (inApp()) {
      // Safari's code, handed in by the app (ADR 0211): now, or kept from before the page started.
      const w = window as unknown as { __glueAppSignIn?: (c: string) => void; __glueAppCode?: string };
      w.__glueAppSignIn = c => void this.fromApp(c);
      const code = w.__glueAppCode; delete w.__glueAppCode;
      if (code && await this.fromApp(code)) { this.ready = true; return; }
    }
    if (!this.refreshToken) { await this.fromHome(); this.ready = true; return; }
    this.phase = 'working';
    try { await this.renew(); await this.loadMe(); this.connect(); }
    catch (e) { if ((e as { status?: number }).status === 401) this.forget(); else { this.phase = 'signed-out'; this.error = 'GLUE Cloud is unreachable right now.'; } }
    finally { this.ready = true; }
  }

  /** In GLUE Home's own window (ADR 0159): signed in by GLUE Home, already connected to the account, as this computer.
      GLUE Home puts a single-use code into its window when it opens it; it's traded once for a session here. Not after
      signing out in the window (until a sign-in there). */
  private async fromHome() {
    const w = window as unknown as { __glueHomeSignIn?: string };
    const code = inWindow() ? w.__glueHomeSignIn : undefined;
    delete w.__glueHomeSignIn;
    if (!code || readPref('cloud.windowOut', '') === '1') return false;
    this.phase = 'working';
    try {
      const s = await this.post<Session & { user: CloudUser }>('/v1/auth/window', { code, deviceName: deviceName(), platform: navigator.platform || '' });
      this.keep(s);
      this.user = s.user;
      await this.loadMe();
      this.connect();
      return true;
    } catch { this.phase = 'signed-out'; return false; }
  }

  /** In Safari for the phone app (ADR 0211): the app's challenge, until the app has its code. */
  appChallenge = $state(appChallenge());
  /** The link back to the app with its code, once made (shown in case Safari doesn't follow it by itself). */
  appLink = $state('');
  /** In the phone app: Google's sign-in refuses app web views, so the app's sign-in happens in Safari. A secret stays
      here; Safari gets only its hash, and hands back a code that is useless without the secret. */
  async signInInSafari() {
    const verifier = b64(crypto.getRandomValues(new Uint8Array(32)));
    writePref('cloud.appVerifier', verifier);
    const u = new URL(location.href);
    u.search = '?app=signin&challenge=' + await challengeOf(verifier);
    u.hash = '#/';
    location.href = u.toString();
  }
  /** In the phone app: Safari's code and the kept secret, traded for this app's own session. */
  private async fromApp(code: string) {
    const verifier = readPref('cloud.appVerifier', '');
    if (!verifier) return false;
    this.phase = 'working'; this.error = '';
    try {
      const s = await this.post<Session & { user: CloudUser }>('/v1/auth/app', { code, verifier, deviceId: readPref('cloud.device', '') || undefined, deviceName: deviceName(), platform: navigator.platform || '' });
      writePref('cloud.appVerifier', '');
      this.keep(s);
      this.user = s.user;
      await this.loadMe();
      this.connect();
      return true;
    } catch (e) { this.phase = 'signed-out'; this.error = (e as Error).message; return false; }
  }
  /** In Safari, signed in: the app's code, and back to the app with it. */
  private async handOff() {
    const challenge = this.appChallenge;
    if (!challenge) return;
    try {
      const { code } = await this.call<{ code: string }>('POST', '/v1/auth/app-code', { challenge });
      sessionStorage.removeItem('glue.appChallenge');
      this.appChallenge = '';
      this.appLink = appSignedInLink(code);
      location.href = this.appLink;
    } catch (e) { this.error = (e as Error).message; }
  }

  private async probe() {
    try {
      const r = await fetch(API_BASE + '/v1/health', { signal: AbortSignal.timeout(5000) });
      this.available = r.ok;
    } catch { this.available = false; }
  }

  /** Google's sign-in button, drawn into `el`. */
  async renderGoogle(el: HTMLElement, dark: boolean) {
    if (inApp()) return this.renderAppButton(el);
    const g = await this.loadGis();
    g.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r: { credential: string }) => void this.withGoogle(r.credential), ux_mode: 'popup', auto_select: false, itp_support: true });
    g.accounts.id.renderButton(el, { type: 'standard', theme: dark ? 'filled_black' : 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: 260 });
  }
  /** In the phone app, a button of GLUE's own in place of Google's: it signs in through Safari. */
  private renderAppButton(el: HTMLElement) {
    el.replaceChildren();
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn app-google'; b.textContent = 'Sign in with Google';
    b.title = 'Opens Safari to sign in, then comes back here';
    b.onclick = () => void this.signInInSafari();
    el.append(b);
  }
  private loadGis(): Promise<GoogleId> {
    const w = window as unknown as { google?: GoogleId };
    if (w.google?.accounts?.id) return Promise.resolve(w.google);
    return this.gis ??= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = GIS_URL; s.async = true;
      s.onload = () => w.google ? resolve(w.google) : reject(new Error('Google sign-in didn’t load'));
      s.onerror = () => { this.gis = null; reject(new Error('Couldn’t reach Google sign-in')); };
      document.head.appendChild(s);
    });
  }

  /** Email + password: sign in, or make an account (no email check for now). */
  async withPassword(email: string, password: string, register?: { name: string }) {
    this.phase = 'working'; this.error = '';
    try {
      const key = await passwordKey(email, password);
      const s = await this.post<Session & { user: CloudUser }>(register ? '/v1/auth/register' : '/v1/auth/password', { email: email.trim(), key, name: register?.name, deviceId: readPref('cloud.device', '') || undefined, deviceName: deviceName(), platform: navigator.platform || '' });
      this.keep(s);
      this.user = s.user;
      await this.loadMe();
      this.connect();
    } catch (e) { this.phase = 'signed-out'; this.error = (e as Error).message; throw e; }
  }

  async withGoogle(credential: string) {
    this.phase = 'working'; this.error = '';
    try {
      const s = await this.post<Session & { user: CloudUser }>('/v1/auth/google', { credential, deviceId: readPref('cloud.device', '') || undefined, deviceName: deviceName(), platform: navigator.platform || '' });
      this.keep(s);
      this.user = s.user;
      await this.loadMe();
      this.connect();
    } catch (e) { this.phase = 'signed-out'; this.error = (e as Error).message; }
  }

  async signOut() {
    const r = this.refreshToken;
    if (inWindow()) writePref('cloud.windowOut', '1');
    this.forget();
    this.onSignedOut?.();
    try { (window as unknown as { google?: GoogleId }).google?.accounts.id.disableAutoSelect(); } catch { /* not loaded */ }
    if (r) await fetch(API_BASE + '/v1/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: r }) }).catch(() => {});
  }
  async deleteAccount() {
    await this.call('DELETE', '/v1/me');
    this.forget();
    this.onSignedOut?.();
  }

  /** A single-use code (10 minutes) that GLUE Home enters to join this account. */
  pair() { return this.call<{ code: string; expiresAt: number }>('POST', '/v1/pairing', {}); }
  /** This sign-in now belongs to another device (it joined its computer, ADR 0091): take it on. True when it changed. */
  async takeOnDevice(): Promise<boolean> {
    const before = this.thisDevice;
    await this.renew();
    return this.thisDevice !== before;
  }
  /** By hand, without GLUE Home: this browser is the same computer as device `id` (ADR 0091). */
  async sameComputer(id: string) {
    await this.call('POST', '/v1/devices/' + id + '/same-computer', {});
    if (await this.takeOnDevice()) location.reload();
  }
  async rename(id: string, name: string) { await this.call('PATCH', '/v1/devices/' + id, { name }); await this.loadMe(); }
  async remove(id: string) { await this.call('DELETE', '/v1/devices/' + id); await this.loadMe(); }
  /** Told once per sign-in (sync starts then). */
  onSignedIn: (() => void) | null = null;
  /** Told when the user signs out (or deletes the account): the other devices' data leaves the library. */
  onSignedOut: (() => void) | null = null;
  async loadMe() {
    const r = await this.call<{ user: CloudUser; thisDevice: string; devices: CloudDevice[]; sessions?: CloudDevice[] }>('GET', '/v1/me');
    const first = this.phase !== 'signed-in';
    this.user = r.user; this.devices = r.devices; this.sessions = r.sessions ?? []; this.thisDevice = r.thisDevice; this.phase = 'signed-in';
    if (first) this.onSignedIn?.();
    if (this.appChallenge) void this.handOff();
  }

  /** Signed-in request to GLUE Cloud (sync uses it). `text` sends a plain-text body; `raw` returns the body as text. */
  async request<T = unknown>(method: string, path: string, opts: { json?: unknown; text?: string; raw?: boolean } = {}): Promise<T> {
    if (!this.access || Date.now() > this.accessExp) await this.renew();
    const go = () => fetch(API_BASE + path, { method, headers: { Authorization: 'Bearer ' + this.access, ...(opts.json !== undefined ? { 'Content-Type': 'application/json' } : opts.text !== undefined ? { 'Content-Type': 'text/plain' } : {}) }, body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.text });
    let r = await go();
    if (r.status === 401) { try { await this.renew(); } catch (e) { this.forget(); throw e; } r = await go(); }
    if (!r.ok) { const j = await r.json().catch(() => ({})) as { error?: string }; throw Object.assign(new Error(j.error || 'GLUE Cloud said no (' + r.status + ')'), { status: r.status }); }
    return (opts.raw ? await r.text() : await r.json()) as T;
  }

  // ---- plumbing -----------------------------------------------------------------------------------
  private keep(s: Session) {
    writePref('cloud.windowOut', '');
    this.access = s.access; this.accessExp = Date.now() + 55 * 60e3;
    this.refreshToken = s.refresh; writePref('cloud.device', s.deviceId); this.thisDevice = s.deviceId;
  }
  private forget() {
    this.closing = true; this.ws?.close(); this.ws = null; clearInterval(this.pingTimer);
    this.access = ''; this.accessExp = 0; this.refreshToken = '';
    this.user = null; this.devices = []; this.sessions = []; this.online = new Set(); this.connected = false; this.phase = 'signed-out';
  }
  private async renew() {
    const s = await this.post<Session>('/v1/auth/refresh', { refresh: this.refreshToken });
    this.keep(s);
  }
  private async post<T>(path: string, body: unknown): Promise<T> {
    const r = await fetch(API_BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})) as T & { error?: string };
    if (!r.ok) throw Object.assign(new Error(j.error || 'GLUE Cloud said no (' + r.status + ')'), { status: r.status });
    return j;
  }
  private async call<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
    if (!this.access || Date.now() > this.accessExp) await this.renew();
    const go = () => fetch(API_BASE + path, { method, headers: { Authorization: 'Bearer ' + this.access, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let r = await go();
    if (r.status === 401) {
      try { await this.renew(); } catch (e) { this.forget(); throw e; }
      r = await go();
    }
    const j = await r.json().catch(() => ({})) as T & { error?: string };
    if (!r.ok) { if (r.status === 401) this.forget(); throw Object.assign(new Error(j.error || 'GLUE Cloud said no (' + r.status + ')'), { status: r.status }); }
    return j;
  }

  /** What Gluey has shown the person (ADR 0126), merged into the account's: the account's after. */
  async addGuide(g: import('../core/guide/state').GuideState) {
    const r = await this.call<{ guide: import('../core/guide/state').GuideState }>('PATCH', '/v1/me/guide', g);
    if (this.user) this.user = { ...this.user, guide: r.guide };
    return r.guide;
  }

  /** WebRTC handshakes with the account's other devices (sending songs to GLUE Home, ADR 0044). */
  private signalListeners = new Set<(from: string, data: unknown) => void>();
  onSignal(f: (from: string, data: unknown) => void) { this.signalListeners.add(f); return () => this.signalListeners.delete(f); }
  /** A shared collection moved on in GLUE Cloud (ADR 0094), or was deleted from the account (`gone`, ADR 0112). */
  private sharedListeners = new Set<(m: { collection: string; seq: number; from: string; gone?: boolean }) => void>();
  onShared(f: (m: { collection: string; seq: number; from: string; gone?: boolean }) => void) { this.sharedListeners.add(f); return () => this.sharedListeners.delete(f); }
  /** The account’s profiles (its artist aliases) changed on another device (ADR 0113). */
  private profilesListeners = new Set<() => void>();
  onProfiles(f: () => void) { this.profilesListeners.add(f); return () => this.profilesListeners.delete(f); }
  signal(to: string, data: unknown): boolean {
    const ws = this.ws;
    if (!ws || ws.readyState !== 1) return false;
    ws.send(JSON.stringify({ type: 'signal', to, data }));
    return true;
  }

  /** The room open now, or within `ms` (a handshake waits for it, rather than failing while it reconnects). */
  roomOpen(ms: number): Promise<boolean> {
    if (this.ws?.readyState === 1) return Promise.resolve(true);
    return new Promise(res => {
      const t0 = Date.now(), tick = () => { if (this.ws?.readyState === 1) res(true); else if (Date.now() - t0 > ms) res(false); else setTimeout(tick, 100); };
      tick();
    });
  }
  /** Back from a while in the background (ADR 0175): a phone kills its sockets there, often without saying, and the
      room's retries grow meanwhile. Connected again at once: a new socket, not one that only looks open. */
  wake() {
    if (this.phase !== 'signed-in' || !this.refreshToken) return;
    const old = this.ws;
    if (old) { old.onclose = null; old.onmessage = null; try { old.close(); } catch { /* gone */ } this.ws = null; this.connected = false; clearInterval(this.pingTimer); }
    this.retry = 0;
    this.connect();
  }

  /** The signaling room: presence now, WebRTC offers / answers later (ADR 0037). Reconnects with backoff. */
  private connect() {
    if (this.ws) return;
    this.closing = false;
    void (async () => {
      try { if (!this.access || Date.now() > this.accessExp) await this.renew(); } catch { return this.later(); }
      const ws = new WebSocket(API_BASE.replace(/^http/, 'ws') + '/v1/signal?token=' + encodeURIComponent(this.access) + '&conn=' + encodeURIComponent(tabConn));
      this.ws = ws;
      ws.onopen = () => {
        this.retry = 0; this.connected = true; this.heard = Date.now(); this.ponged = false; clearInterval(this.pingTimer);
        this.pingTimer = window.setInterval(() => {
          if (this.ws !== ws) return;
          if (this.ponged && Date.now() - this.heard > SILENT) { this.wake(); return; }
          if (ws.readyState === 1) ws.send('{"type":"ping"}');
        }, 30_000);
      };
      ws.onmessage = e => {
        if (this.ws === ws) this.heard = Date.now();
        let m: { type: string; online?: string[] };
        try { m = JSON.parse(String(e.data)); } catch { return; }
        if (m.type === 'pong') { if (this.ws === ws) this.ponged = true; return; }
        if (m.type === 'removed') { this.forget(); this.error = 'This browser was removed from your GLUE account.'; return; }
        // Another tab of this browser took over. Act now: the close handshake may never complete.
        if (m.type === 'replaced') { this.closing = true; ws.onclose = null; ws.close(); this.ws = null; this.connected = false; clearInterval(this.pingTimer); return; }
        if (m.type === 'profiles') { for (const f of this.profilesListeners) f(); return; }
        if (m.type === 'shared') { for (const f of this.sharedListeners) f(m as unknown as { collection: string; seq: number; from: string; gone?: boolean }); return; }
        if (m.type === 'signal') { for (const f of this.signalListeners) f((m as unknown as { from: string }).from, (m as unknown as { data: unknown }).data); return; }
        if (m.type === 'presence' && m.online) {
          const before = this.online;
          this.online = new Set(m.online);
          // A device we don't know yet (a GLUE Home that just paired): refresh the list.
          if (m.online.some(id => !before.has(id) && !this.devices.some(d => d.id === id) && !this.sessions.some(d => d.id === id))) void this.loadMe().catch(() => {});
        }
      };
      ws.onclose = e => {
        this.ws = null; this.connected = false; clearInterval(this.pingTimer); this.online = new Set();
        if (e.code === 4001) { this.forget(); this.error = 'This browser was removed from your GLUE account.'; return; }
        if (!this.closing && e.code !== 4000) this.later();
      };
    })();
  }
  private later() {
    if (this.closing || !this.refreshToken) return;
    const wait = Math.min(60_000, 1000 * 2 ** this.retry++);
    setTimeout(() => { if (!this.ws && this.phase === 'signed-in') this.connect(); }, wait);
  }
}

export const account = new Account();
