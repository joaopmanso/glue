<script lang="ts">
  /* GLUE Home's settings (ADR 0044, 0045): the service's state and Start / Stop / Restart; connecting
     with a code from the website on this computer; this computer's GLUE folder and music folders (to
     play its songs on your other computers); the incoming folder; start with this computer; the songs
     received lately; the duplicates folder (ADR 0070). A desktop window: pages on the left, one pane
     that scrolls (2026-09-27). */
  import { onMount } from 'svelte';
  import { API, WEBSITE, askYesNo, autoPool, autostart, bridge, onPairLink, openFolder, openUrl, pickFolder, type Activity, type HomeConfig, type Status } from './bridge';
  import { claim, type Joined } from './cloud';
  import { collectionKey, describe, shared, type LibraryInfo } from './library';
  import { findUpdate, install, version } from './updates';
  import type { Update } from '@tauri-apps/plugin-updater';
  import GlueStick from '../../src/ui/GlueStick.svelte';
  import { fmtBytes } from '../../src/core/format';

  let cfg = $state<HomeConfig | null>(null);
  let status = $state<Status | null>(null);
  let code = $state('');
  let lib = $state<LibraryInfo | null>(null);
  let busy = $state(''), error = $state('');
  let atLogin = $state(false);
  // Updates: this version, a check on demand, installing (with progress).
  let current = $state('');
  let update = $state<Update | null>(null);
  let upd = $state('');
  async function checkUpdates() {
    upd = 'Checking…'; update = null;
    try { update = await findUpdate(); upd = update ? 'Version ' + update.version + ' is available.' : 'You have the latest version.'; }
    catch (e) { upd = 'Couldn’t check for updates: ' + ((e as Error).message || e); }
  }
  async function installUpdate() {
    if (!update) return;
    const u = update;
    upd = 'Downloading ' + u.version + '…';
    try { await install(u, (got, total) => (upd = 'Downloading ' + u.version + '… ' + (total ? Math.round(got / total * 100) + '%' : Math.round(got / 1e6) + ' MB'))); }
    catch (e) { upd = 'Couldn’t install the update: ' + ((e as Error).message || e); }
  }

  const blank = async (): Promise<HomeConfig> => ({ deviceId: null, token: null, name: await bridge.deviceName().catch(() => 'GLUE Home'), user: null, incoming: await bridge.defaultIncoming().catch(() => null), running: true, askedAutostart: false, received: [] });
  const paired = $derived(!!cfg?.deviceId && !!cfg?.token);
  const api = $derived(cfg?.api || API);

  async function save(patch: Partial<HomeConfig>) {
    // The service writes too (songs received): start from what's saved now.
    const now = (await bridge.config()) ?? cfg ?? await blank();
    const next = { ...$state.snapshot(now), ...patch } as HomeConfig;
    cfg = next;
    await bridge.saveConfig(next);
  }
  /** The music players' settings (ADR 0215), changed by one field. */
  const savePlayers = async (patch: NonNullable<HomeConfig['subsonic']>) => save({ subsonic: { ...$state.snapshot((await bridge.config())?.subsonic ?? cfg?.subsonic ?? {}), ...patch } });
  async function joined(j: Joined) {
    await save({ deviceId: j.deviceId, token: j.token, name: j.name, user: j.user, running: true });
    code = ''; error = '';
  }
  async function run(label: string, f: () => Promise<void>) {
    busy = label; error = '';
    try { await f(); } catch (e) { error = (e as Error).message || String(e); } finally { busy = ''; }
  }
  // Connecting again (a new code) replaces this GLUE Home's previous device in the account.
  const withCode = (c = code) => run('Connecting…', async () => joined(await claim(api, c, cfg?.name || 'GLUE Home', cfg?.deviceId && cfg?.token ? { deviceId: cfg.deviceId, token: cfg.token } : null)));

  // This computer's GLUE library: every collection is shared, its music folders found by the service. A new (empty) GLUE
  // folder is set up when the library first opens it (ADR 0159).
  let glueNew = $state(false);
  async function scan() {
    lib = cfg?.glue ? await describe() : null;
    glueNew = !!cfg?.glue && !lib && (await bridge.folderState(cfg.glue).catch(() => ({ glue: false, empty: false }))).empty;
  }
  async function chooseGlue() {
    const f = await pickFolder(cfg?.glue ?? null);
    if (!f) return;
    // A GLUE folder, or an empty one (a new library); never a folder of other things.
    const st = await bridge.folderState(f).catch(() => ({ glue: false, empty: false }));
    if (!st.glue && !st.empty) { error = 'That folder has other things in it and isn’t a GLUE folder. Choose the folder GLUE uses on this computer, an empty folder, or make a new one.'; return; }
    error = '';
    await save({ glue: f });
    await scan();
  }
  /** Documents\GLUE, made and chosen. */
  const newGlue = () => run('Making the GLUE folder…', async () => { await save({ glue: await bridge.newGlueFolder() }); await scan(); });

  // The first run (ADR 0159): a guide to what GLUE Home needs, until it's finished or put away. GLUE Homes set up before
  // it never see it.
  const guiding = $derived(!!cfg && cfg.setupDone !== true);
  async function finishSetup(open: boolean) {
    await save({ setupDone: true, askedAutostart: true });
    if (open) await bridge.openLibrary();
  }
  async function setShared(p: string, c: string, on: boolean) { await save({ serve: { ...(cfg?.serve ?? {}), [collectionKey(p, c)]: on } }); }
  /** Only if a music folder can't be found by itself (it's checked with one of its songs). */
  async function chooseFolder2(id: string) {
    const f = await pickFolder(cfg?.folders?.[id] ?? null);
    if (f) await save({ folders: { ...(cfg?.folders ?? {}), [id]: f } });
  }
  const folderCount = (roots: { id: string }[]) => roots.filter(r => cfg?.folders?.[r.id]).length;
  async function disconnect() {
    if (!(await askYesNo('Disconnect this computer from ' + (cfg?.user?.email ?? 'the GLUE account') + '? Songs can’t be sent to it until you connect again. Remove it from the website’s device list too (sidebar › Devices › ⋯ › Remove).', 'GLUE Home', 'Disconnect', 'Cancel'))) return;
    await save({ deviceId: null, token: null, user: null });
  }
  async function chooseFolder() {
    const f = await pickFolder(cfg?.incoming);
    if (f) await save({ incoming: f });
  }
  // Where duplicates put aside by the website go (ADR 0070): the setting, else "GLUE duplicates" in the
  // user's folder (Music is often a music folder).
  let defaultDup = $state('');
  const dupFolder = $derived(cfg?.duplicates || defaultDup);
  const norm = (x: string) => x.replace(/[\\/]+$/, '').toLowerCase() + '/';
  const dupInside = $derived(!!dupFolder && [...Object.values(cfg?.folders ?? {}), cfg?.incoming ?? ''].filter(Boolean).some(f => norm(dupFolder.replace(/\\/g, '/')).startsWith(norm(f.replace(/\\/g, '/')))));
  async function chooseDuplicates() {
    const f = await pickFolder(dupFolder || null);
    if (f) await save({ duplicates: f });
  }

  // The pages on the left jump to their section; the one in view is marked.
  const PAGES = [{ id: 'service', name: 'Service' }, { id: 'now', name: 'Activity' }, { id: 'account', name: 'Account' }, { id: 'library', name: 'Library' }, { id: 'players', name: 'Music players' }, { id: 'folders', name: 'Folders' }, { id: 'updates', name: 'Updates' }, { id: 'received', name: 'Received' }];
  let page = $state('service'), pane = $state<HTMLElement>();
  // A page chosen stays chosen while the pane scrolls to it (the spy would pick the one above a short last
  // section on the way).
  let jumpUntil = 0;
  function go(id: string) { page = id; jumpUntil = Date.now() + 1500; pane?.querySelector('#sec-' + id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  function spy() {
    if (!pane || Date.now() < jumpUntil) return;
    const top = pane.getBoundingClientRect().top + 40;
    // Scrolled to the end: the last section shown (Received only when there is some), even when it's too short to
    // reach the top.
    if (pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2) { const last = [...PAGES].reverse().find(pg => pane!.querySelector('#sec-' + pg.id)); if (last) { page = last.id; return; } }
    let cur = PAGES[0].id;
    for (const pg of PAGES) { const el = pane.querySelector('#sec-' + pg.id); if (el && el.getBoundingClientRect().top <= top) cur = pg.id; }
    page = cur;
  }
  // What GLUE Home is doing (ADR 0103): the analysis, and each new event as a toast for a few seconds.
  const an = $derived(status?.analysing);
  /** Songs at a time now (as cache.poolSize): the places the meter counts. */
  const poolNow = $derived(Math.max(1, Math.min(32, Math.round(cfg?.analysisWorkers || 0) || autoPool())));
  let toasts = $state<{ at: number; text: string }[]>([]);
  let seenEvents = 0;
  $effect(() => {
    const ev = status?.events ?? [];
    if (!seenEvents) { seenEvents = ev[0]?.at ?? Date.now(); return; }   // not what happened before the window opened
    const fresh = ev.filter(e => e.at > seenEvents).reverse();
    if (!fresh.length) return;
    seenEvents = fresh[fresh.length - 1].at;
    toasts = [...toasts, ...fresh].slice(-4);
    for (const t of fresh) setTimeout(() => { toasts = toasts.filter(x => x !== t); }, 6000);
  });
  const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? 'now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };
  async function setAtLogin(on: boolean) {
    const a = await autostart();
    try { if (on) await a.enable(); else await a.disable(); atLogin = await a.isEnabled(); } catch (e) { error = (e as Error).message; }
  }

  onMount(() => {
    void (async () => {
      cfg = (await bridge.config()) ?? await blank();
      if (!cfg.incoming) cfg = { ...cfg, incoming: await bridge.defaultIncoming().catch(() => null) };
      defaultDup = await bridge.defaultDuplicates().catch(() => '');
      await bridge.onConfig(c => { const glueChanged = c.glue !== cfg?.glue; cfg = c; if (glueChanged) void scan(); });
      // The website's GLUE folder, if it's in a usual place.
      if (!cfg.glue) { const g = await bridge.findGlue().catch(() => null); if (g) await save({ glue: g }); }
      // Set up before the first-run guide (connected, with a GLUE folder): it never shows.
      if (cfg.setupDone === undefined && cfg.deviceId && cfg.token && cfg.glue) await save({ setupDone: true });
      await scan().catch(() => {});
      await bridge.onStatus(s => (status = s));
      status = await bridge.askStatus().catch(() => status);
      atLogin = await (await autostart()).isEnabled().catch(() => false);
      current = await version().catch(() => '');
      // gluehome://pair?code=… from the website's "Open GLUE Home".
      await onPairLink(c => { void bridge.showSettings(); void withCode(c); }).catch(() => {});
      // The first time: start with this computer? (The first-run guide asks it as one of its steps.)
      if (!cfg.askedAutostart && cfg.setupDone) {
        const yes = await askYesNo('Start GLUE Home when this computer starts? It then stays ready to receive songs from your other computers.', 'GLUE Home', 'Yes, start with the computer', 'Not now');
        await setAtLogin(yes);
        await save({ askedAutostart: true });
      }
    })().catch(e => (error = (e as Error).message));
  });
  // What GLUE Home was asked since it started (ADR 0083): its own side (the local link, file reads) and
  // what other devices asked its service page. To see what keeps it busy.
  let own = $state<{ seconds: number; counts: Record<string, Activity> } | null>(null);
  async function loadActivity() { status = await bridge.askStatus().catch(() => status); own = await bridge.activity().catch(() => null); }
  const activity = $derived.by(() => {
    const rows: { what: string; calls: number; ms: number; bytes: number }[] = [];
    for (const [k, a] of Object.entries(own?.counts ?? {})) rows.push({ what: k.startsWith('local ') ? 'This computer’s GLUE website: ' + k.slice(6) : k.startsWith('bridge ') ? 'Reading files: ' + k.slice(7) : k, ...a });
    for (const [k, a] of Object.entries(status?.served ?? {})) rows.push({ what: 'Other devices: ' + k, ...a });
    return rows.sort((a, b) => b.ms - a.ms);
  });
  const mb = (b: number) => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b >= 1e3 ? Math.round(b / 1e3) + ' kB' : b ? b + ' B' : '';
  const secs = (ms: number) => ms >= 60_000 ? (ms / 60_000).toFixed(1) + ' min' : ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : Math.round(ms) + ' ms';
  /** The speed's numbers (ADR 0136): a read rate, and a time per song. */
  const rate = (mbs: number) => (mbs >= 10 ? Math.round(mbs) : mbs.toFixed(1)) + ' MB/s';
  // The native engine check (ADR 0147).
  let verifyN = $state(1000);
  const vf = $derived(status?.verify);
  const sec = (ms: number) => ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : Math.round(ms) + ' ms';
  function copyActivity() {
    const text = 'GLUE Home ' + current + ', running ' + Math.round((own?.seconds ?? 0) / 60) + ' min\n' + activity.map(r => [r.what, r.calls, secs(r.ms), mb(r.bytes)].join('\t')).join('\n');
    void navigator.clipboard.writeText(text);
  }

  const pill = $derived(status?.state === 'online' ? 'Online' : status?.state === 'connecting' ? 'Connecting' : status?.state === 'offline' ? 'Offline' : status?.state === 'stopped' ? 'Stopped' : 'Not connected');
</script>

<div class="app">
  <header>
    <GlueStick size={30} />
    <div class="ttl"><h1>GLUE Home</h1><p id="state">{status?.text ?? 'Starting…'}</p></div>
    <span class="pill" id="state-pill" data-state={status?.state ?? 'connecting'}>{pill}</span>
    <button type="button" class="primary" id="open-library" onclick={() => bridge.openLibrary()}>Open GLUE library</button>
  </header>
  <div class="body">
    <nav aria-label="Settings">
      {#each PAGES.filter(x => x.id !== 'received' || status?.receiving || status?.received.length) as pg (pg.id)}
        <button type="button" class:on={page === pg.id} data-page={pg.id} onclick={() => go(pg.id)}>{pg.name}</button>
      {/each}
      <button type="button" class="helplink" id="home-help" title="How GLUE Home works (the GLUE website's help)" onclick={() => openUrl(WEBSITE + '#/help/glue-home')}>Help</button>
      <p class="ver">GLUE Home {current}</p>
    </nav>
    <main bind:this={pane} onscroll={spy}>
      {#if guiding}
        <!-- The first run (ADR 0159): what GLUE Home needs, in order; each step says when it's done. -->
        <section id="setup" class="setup" aria-labelledby="setup-h">
          <div class="hello"><GlueStick size={34} /><div><h2 id="setup-h" class="big">Welcome to GLUE Home</h2>
            <p class="fine">It keeps your library working when GLUE is closed: it plays this computer’s songs on your other devices, analyses them, and receives the songs you send here. Set it up in a minute:</p></div></div>
          <ol class="steps">
            <li class:done={paired} data-step="account">
              <b>Your GLUE account</b>
              {#if paired}<span class="ok">Connected as {cfg?.user?.email ?? cfg?.name}.</span>
              {:else}
                <span class="fine">Open GLUE, sign in and choose “This computer, with GLUE Home”: one click connects GLUE Home. Or type a code from GLUE (sidebar › Devices › <b>+ GLUE Home</b>). Optional: without an account, GLUE works on this computer only.</span>
                <div class="row"><button type="button" id="setup-open-glue" onclick={() => bridge.openLibrary()}>Open GLUE</button></div>
                <form class="code" onsubmit={e => { e.preventDefault(); void withCode(); }}>
                  <input id="setup-code" placeholder="ABCD-EFGH" aria-label="Code from GLUE" autocomplete="off" spellcheck="false" bind:value={code} required>
                  <button type="submit" disabled={!!busy}>Connect</button>
                </form>
              {/if}
            </li>
            <li class:done={!!cfg?.glue && (!!lib || glueNew)} data-step="glue">
              <b>Where GLUE keeps your library</b>
              {#if cfg?.glue && (lib || glueNew)}<span class="ok">{glueNew ? 'A new GLUE folder: set up when you open the library.' : 'Your GLUE folder.'}</span> <span class="path" id="setup-glue" title={cfg.glue}>{cfg.glue}</span>
                <button type="button" class="link" onclick={chooseGlue}>Use another folder…</button>
              {:else}
                <span class="fine">A small folder of GLUE’s own (your profiles, playlists, ratings and analyses; never your music). Used GLUE on this computer before? Choose its folder.</span>
                <div class="row">
                  <button type="button" class="primary" id="setup-new-glue" disabled={!!busy} onclick={newGlue}>Make a GLUE folder in Documents</button>
                  <button type="button" id="setup-choose-glue" onclick={chooseGlue}>Choose a folder…</button>
                </div>
              {/if}
            </li>
            <li class="done" data-step="incoming">
              <b>Songs sent to this computer</b>
              <span class="fine">They arrive in <code id="setup-incoming" title={cfg?.incoming ?? ''}>{cfg?.incoming ?? '…'}</code> and show in GLUE’s TO BE SORTED. <button type="button" class="link" onclick={chooseFolder}>Change…</button></span>
            </li>
            <li class:done={atLogin} data-step="start">
              <label class="check"><input type="checkbox" id="setup-autostart" checked={atLogin} onchange={e => void setAtLogin(e.currentTarget.checked)}> <b>Start with this computer</b></label>
              <span class="fine">So it’s ready to receive songs and play to your other devices without opening it first.</span>
            </li>
          </ol>
          {#if error}<p class="err">{error}</p>{/if}
          <div class="row end">
            <button type="button" class="link" id="setup-later" onclick={() => void finishSetup(false)}>Hide this guide</button>
            <button type="button" class="primary" id="setup-done" disabled={!cfg?.glue} title={cfg?.glue ? '' : 'Choose where GLUE keeps your library first'} onclick={() => void finishSetup(true)}>Open GLUE library</button>
          </div>
        </section>
      {/if}
      <section id="sec-service">
        <h2>Service</h2>
        <p class="fine">While it runs, GLUE on this computer uses it for your library, and your other computers can send songs here and play this computer’s. Stopped, it does nothing, and GLUE in the browser carries on by itself.</p>
        <div class="row">
          <button type="button" id="svc-start" disabled={!paired || status?.running} onclick={() => bridge.control('start')}>Start</button>
          <button type="button" id="svc-stop" disabled={!paired || !status?.running} onclick={() => bridge.control('stop')}>Stop</button>
          <button type="button" id="svc-restart" disabled={!paired} onclick={() => bridge.control('restart')}>Restart</button>
        </div>
        <label class="check"><input type="checkbox" id="at-login" checked={atLogin} onchange={e => setAtLogin(e.currentTarget.checked)}> Start GLUE Home when this computer starts</label>
        <h3>Devices connected</h3>
        <p class="fine">Your other devices keep a private connection with GLUE Home while GLUE is open on them (one per browser tab): songs, waveforms and covers go through it, encrypted end to end.</p>
        {#if status?.sessions?.list.length}
          <ul class="sessions" id="sessions">
            {#each status.sessions.list as s (s.key)}
              <li><span>{s.name}{s.open ? '' : ' (connecting)'}</span><small>since {ago(s.since)}{s.calls ? ' · ' + s.calls.toLocaleString() + ' asked' : ''}</small><button type="button" class="mini" onclick={() => void bridge.disconnect(s.key)}>Disconnect</button></li>
            {/each}
          </ul>
        {:else}<p class="fine" id="sessions">None right now.</p>{/if}
        <div class="row">
          <label>Most at once
            <select id="max-sessions" value={String(cfg?.maxSessions || 5)} onchange={e => void save({ maxSessions: Number((e.currentTarget as HTMLSelectElement).value) })}>
              {#each [1, 2, 3, 5, 8, 10, 20] as n (n)}<option value={String(n)}>{n}</option>{/each}
            </select>
          </label>
        </div>
        <p class="fine">When that many are connected, another device is told GLUE Home is full. Disconnecting one refuses it for an hour.</p>
        <details id="activity" ontoggle={e => { if (e.currentTarget.open) void loadActivity(); }}>
          <summary>What GLUE Home was asked</summary>
          <p class="fine">Since it started{own ? ' ' + Math.round(own.seconds / 60) + ' min ago' : ''}, the most time first: what keeps GLUE Home busy.</p>
          {#if activity.length}
            <table class="act">
              <thead><tr><th>What</th><th>Times</th><th>Time</th><th>Data</th></tr></thead>
              <tbody>{#each activity as r (r.what)}<tr><td>{r.what}</td><td>{r.calls.toLocaleString()}</td><td>{secs(r.ms)}</td><td>{mb(r.bytes)}</td></tr>{/each}</tbody>
            </table>
          {:else}<p class="fine">Nothing yet.</p>{/if}
          <div class="row"><button type="button" id="activity-refresh" onclick={() => void loadActivity()}>Refresh</button><button type="button" id="activity-copy" disabled={!activity.length} onclick={copyActivity}>Copy</button></div>
        </details>
      </section>

      <section id="sec-now">
        <h2>Activity</h2>
        {#if status?.computer}<p class="fine" id="computer-state">{status.computer.id ? 'This computer’s songs are its own in shared collections (known from ' + status.computer.why + ').' : 'Which computer this is isn’t known yet' + (status.computer.why ? ' (' + status.computer.why + ')' : '') + ': shared collections are read, and nothing is written for this computer.'}</p>{/if}
        {#if an}
          <p id="an-state">
            <!-- "left" is what isn't done: queued and running, the same number GLUE in the browser shows (2026-10-01). -->
            {#if an.running}Analysing {an.running} at a time · {(an.left + an.running).toLocaleString()} left
            {:else if an.paused && an.left}Paused · {an.left.toLocaleString()} song{an.left === 1 ? '' : 's'} to analyse
            {:else if an.paused}Paused
            {:else if an.left}{an.left.toLocaleString()} song{an.left === 1 ? '' : 's'} to analyse{an.by === 'tab-self' ? ' (the GLUE tab here is analysing them)' : ''}
            {:else}All this computer’s songs are analysed{/if}
          </p>
          {#if an.current.length}<ul class="now" id="an-current">{#each an.current as n, i (n + i)}<li>{n}</li>{/each}</ul>{/if}
          <p class="fine">Analysed since GLUE Home started: {an.done.toLocaleString()}{an.failed ? ' · ' + an.failed + ' couldn’t be read' : ''}{an.away ? ' · ' + an.away.toLocaleString() + ' wait for a music folder that isn’t reachable right now (a network folder not connected?)' : ''}{an.waiting ? ' · ' + an.waiting.toLocaleString() + ' waiting to go into the library' + (an.why ? ': ' + an.why : an.by === 'tab' ? ' (the GLUE tab here takes them)' : '') : ''}</p>
          <div class="row">
            <button type="button" id="an-pause" onclick={() => void save({ analysisPaused: !cfg?.analysisPaused })}>{cfg?.analysisPaused ? 'Resume analysis' : 'Pause analysis'}</button>
            <label>Songs at a time
              <select id="an-workers" value={String(cfg?.analysisWorkers || 0)} onchange={e => void save({ analysisWorkers: Number((e.currentTarget as HTMLSelectElement).value) })}>
                <option value="0">Automatic ({autoPool()})</option>
                {#each [1, 2, 4, 6, 8, 12, 16, 24] as n (n)}<option value={String(n)}>{n}</option>{/each}
              </select>
            </label>
          </div>
          <p class="fine">More at a time is faster and uses more of this computer’s processor and memory. Analysis runs on the processor, not the graphics card.</p>
          <div class="row">
            <label>From each network folder at a time
              <select id="net-workers" value={String(cfg?.networkAtOnce || 0)} onchange={e => void save({ networkAtOnce: Number((e.currentTarget as HTMLSelectElement).value) })}>
                <option value="0">No limit</option>
                {#each [1, 2, 4, 6, 8, 12, 16] as n (n)}<option value={String(n)}>{n}</option>{/each}
              </select>
            </label>
          </div>
          <p class="fine">A song on a network folder (a NAS) is read over the network before it’s analysed: fewer at once from each one leaves places for songs on this computer’s drives.</p>
          <!-- How fast, over the last two minutes, and what might make it faster (ADR 0136). -->
          {#if an.speed}
            {@const sp = an.speed}
            {@const top = Math.max(1, ...sp.history)}
            {@const read = Math.max(sp.localReadMs, sp.netReadMs)}
            {@const st = an.steps ?? { reading: 0, analysing: 0 }}
            <div class="speed" id="an-speed">
              <h3>Speed <small>· the last two minutes</small></h3>
              <div class="tiles">
                <div class="tile" data-k="per-min">
                  <b>{Math.round(sp.perMin)}</b><span>songs a minute</span>
                  <span class="spark" aria-hidden="true" title="Songs a minute, the last ten minutes">{#each sp.history as h, i (i)}<i style:height={Math.max(4, (h / top) * 100) + '%'} class:none={!h}></i>{/each}</span>
                </div>
                <div class="tile" data-k="local"><b>{sp.songs > sp.netSongs ? rate(sp.localMBs) : '—'}</b><span>read from this computer’s drives</span></div>
                <div class="tile" data-k="net"><b>{sp.netSongs ? rate(sp.netMBs) : '—'}</b><span>read from network folders</span></div>
              </div>
              <div class="meter" data-k="places" title="The songs being analysed now: reading their file, or analysing it. Mostly reading: the drive or network is the limit. Mostly analysing: the processor.">
                <span class="ml">Places in use</span>
                <span class="mbar" aria-hidden="true"><i class="rd" style:width={(st.reading / Math.max(1, poolNow)) * 100 + '%'}></i><i class="an" style:width={(st.analysing / Math.max(1, poolNow)) * 100 + '%'}></i></span>
                <span class="mv"><em class="rd">{st.reading} reading</em> · <em class="an">{st.analysing} analysing</em> · of {poolNow}</span>
              </div>
              <div class="meter" data-k="time" title="A song's average time over the last two minutes: reading its file, then analysing it.">
                <span class="ml">A song’s time</span>
                <span class="mbar" aria-hidden="true"><i class="rd" style:width={(read / Math.max(1, read + sp.analyseMs)) * 100 + '%'}></i><i class="an" style:width={(sp.analyseMs / Math.max(1, read + sp.analyseMs)) * 100 + '%'}></i></span>
                <span class="mv"><em class="rd">{sec(read)} reading</em> · <em class="an">{sec(sp.analyseMs)} analysing</em></span>
              </div>
            </div>
          {/if}
          {#if an.suggestion}<p class="fine tip" id="an-suggest">{an.suggestion}</p>{/if}
        {:else}<p class="fine">Starting…</p>{/if}
        <!-- The native engine checked against this computer's analyses (ADR 0147): nothing is saved. -->
        <h3>Native engine check</h3>
        <p class="fine">GLUE Home analyses with its own native engine (since 0.46). This checks it against what the service page made before: it analyses those songs again, natively, saves nothing, and compares. Each song’s outcome goes in <code>verify.jsonl</code>, in <code>%LOCALAPPDATA%\io.github.joaopmanso.gluehome\library\x</code> (on a Mac, <code>~/Library/Caches/io.github.joaopmanso.gluehome/library/x</code>).</p>
        <div class="row">
          <label>Songs <select id="vf-n" bind:value={verifyN}>{#each [100, 1000, 5000, 100000] as n (n)}<option value={n}>{n === 100000 ? 'All' : n.toLocaleString()}</option>{/each}</select></label>
          {#if vf?.running}<button type="button" id="vf-stop" onclick={() => bridge.verify(0)}>Stop</button>
          {:else}<button type="button" id="vf-start" disabled={!paired} onclick={() => bridge.verify(verifyN)}>Check</button>{/if}
        </div>
        {#if vf && (vf.running || vf.done)}
          {@const k = vf.counts}
          <p id="vf-state">{vf.running ? 'Checking' : 'Checked'} {vf.done.toLocaleString()} of {vf.total.toLocaleString()} · <b>{(k.same ?? 0).toLocaleString()}</b> the same · {(k.close ?? 0).toLocaleString()} close (lossy) · <b>{(k.differs ?? 0).toLocaleString()}</b> differ · {(k.failed ?? 0).toLocaleString()} failed natively · {(k.fixed ?? 0).toLocaleString()} only native could · {(k.skipped ?? 0).toLocaleString()} skipped{vf.timed ? ' · ' + sec(vf.ms / vf.timed) + ' a song natively' : ''}</p>
          {#if Object.keys(vf.skips ?? {}).length}<p class="fine" id="vf-skips">Skipped: {Object.entries(vf.skips).sort((a, b) => b[1] - a[1]).map(([why, n]) => why + ' (' + n.toLocaleString() + ')').join(' · ')}</p>{/if}
          {#if vf.odd.length}<ul class="events" id="vf-odd">{#each vf.odd as o, i (i)}<li><span>{o.name}: {o.why}</span><small>{o.kind}</small></li>{/each}</ul>{/if}
        {/if}
        {#if status?.events?.length}
          <h3>Lately</h3>
          <ul class="events" id="events">{#each status.events.slice(0, 12) as e (e.at + e.text)}<li><span>{e.text}</span><small>{ago(e.at)}</small></li>{/each}</ul>
        {/if}
      </section>

      <section id="sec-account">
        <h2>GLUE account</h2>
        {#if paired}
          <p id="account">Connected to <b>{cfg?.user?.email ?? 'your account'}</b> as <b>{cfg?.name}</b>.</p>
          <details><summary>Connect again with a new code</summary>
            <form class="code" onsubmit={e => { e.preventDefault(); void withCode(); }}>
              <label>Code <input id="code-again" placeholder="ABCD-EFGH" autocomplete="off" spellcheck="false" bind:value={code} required></label>
              <button type="submit" disabled={!!busy}>Connect</button>
            </form>
          </details>
          <button type="button" class="link" onclick={disconnect}>Disconnect this computer</button>
        {:else}
          <p class="fine">On the GLUE website <b>on this computer</b>: sidebar › Devices › <b>+ GLUE Home</b>. Then press “Open GLUE Home on this computer”, or type the code here. GLUE Home becomes this computer’s companion.</p>
          <div class="row"><button type="button" id="get-code" onclick={() => openUrl(WEBSITE)}>Open the GLUE website</button></div>
          <form class="code" onsubmit={e => { e.preventDefault(); void withCode(); }}>
            <label>Code from the website <small>(sidebar › Devices › + GLUE Home)</small>
              <input id="code" placeholder="ABCD-EFGH" autocomplete="off" spellcheck="false" bind:value={code} required></label>
            <button type="submit" id="use-code" disabled={!!busy}>Connect</button>
          </form>
          <label class="name">This computer’s name <input id="device-name" value={cfg?.name ?? ''} onchange={e => { if (cfg) cfg = { ...cfg, name: e.currentTarget.value.trim() || cfg.name }; }}></label>
        {/if}
        {#if busy}<p class="fine" role="status">{busy}</p>{/if}
        {#if error}<p class="err" id="error">{error}</p>{/if}
      </section>

      <section id="sec-library">
        <h2>This computer’s library</h2>
        <!-- ADR 0151: the library in GLUE Home's own window, or in the browser. -->
        <div class="row"><label>Open the library in
          <select id="library-in" value={cfg?.libraryIn ?? 'window'} onchange={e => void save({ libraryIn: (e.currentTarget as HTMLSelectElement).value as 'window' | 'browser' })}>
            <option value="window">GLUE Home’s window</option>
            <option value="browser">My browser</option>
          </select></label></div>
        {#if cfg?.glue && glueNew}
          <p class="fine" id="glue-new">A new GLUE folder: GLUE sets it up the first time you open the library (your profile, then your music). <span class="path" title={cfg.glue}>{cfg.glue}</span></p>
          <div class="row"><button type="button" class="primary" onclick={() => bridge.openLibrary()}>Open GLUE library</button><button type="button" class="link" onclick={chooseGlue}>Use another folder…</button></div>
        {:else if !cfg?.glue || (cfg?.glue && !lib)}
          <p class="fine">GLUE Home shares the library the GLUE website uses on this computer. It didn’t find it in the usual places: choose the website’s GLUE folder, or make a new one.</p>
          <div class="row"><button type="button" id="choose-glue" onclick={chooseGlue}>Choose the GLUE folder…</button><button type="button" id="new-glue" onclick={newGlue}>Make one in Documents</button></div>
        {:else}
          <p class="fine">Every collection of this computer’s GLUE is shared with your other computers (read only: GLUE Home never changes it). <span class="path" id="glue-folder" title={cfg.glue}>{cfg.glue}</span></p>
          <ul id="collections">
            {#each lib?.profiles ?? [] as p (p.id)}
              {#each p.collections as c (c.id)}
                {@const n = folderCount(c.roots)}
                <li data-collection={c.id}>
                  <label class="check"><input type="checkbox" checked={shared(cfg, p.id, c.id)} onchange={e => setShared(p.id, c.id, e.currentTarget.checked)}>
                    <span><b>{c.name}</b> <small>{p.name}{c.roots.length ? ' · ' + (status?.library?.searching && n < c.roots.length ? 'finding its music folders…' : n + ' of ' + c.roots.length + ' music folder' + (c.roots.length === 1 ? '' : 's') + ' found') : ''}</small></span></label>
                </li>
              {/each}
            {/each}
          </ul>
          {#if status?.library?.missing.length && !status.library.searching}
            <details id="missing-folders"><summary>{status.library.missing.length} music folder{status.library.missing.length === 1 ? '' : 's'} not found on this computer</summary>
              <ul>
                {#each status.library.missing as m (m.id)}
                  <li data-root={m.id}><span><b>{m.name}</b> <small>{m.collection}</small></span><button type="button" class="mini" onclick={() => chooseFolder2(m.id)}>Choose…</button></li>
                {/each}
              </ul>
            </details>
          {/if}
          {#if status?.analysis && (status.analysis.running || status.analysis.total)}
            <p class="fine" id="analysis-state">Waveforms and analyses for your other computers: {status.analysis.running ? status.analysis.done.toLocaleString() + ' of ' + status.analysis.total.toLocaleString() + ' made here (the website on this computer hands over what it has)' : 'ready'}</p>
          {/if}
          <button type="button" class="link" onclick={chooseGlue}>Use another GLUE folder…</button>
          <div class="remind">
            <label class="check"><input type="checkbox" id="reminders" checked={cfg?.reminders !== false} onchange={e => save({ reminders: e.currentTarget.checked })}> Remind me of events that need music</label>
            <button type="button" class="mini" id="remind-now" disabled={cfg?.reminders === false} onclick={() => void bridge.remindNow()}>Check now</button>
          </div>
          <div class="discogs" id="discogs">
            <label for="discogs-token"><b>Discogs</b><small>Covers from Discogs for records the other services don’t have (vinyl, white labels). Paste a personal access token from <button type="button" class="link inline" onclick={() => openUrl('https://www.discogs.com/settings/developers')}>Discogs › Settings › Developers</button>; it stays on this computer and goes only to Discogs.</small></label>
            <input id="discogs-token" type="password" autocomplete="off" spellcheck="false" placeholder="Personal access token" value={cfg?.discogsToken ?? ''} onchange={e => save({ discogsToken: e.currentTarget.value.trim() })}>
            {#if cfg?.discogsToken}<p class="fine" id="discogs-state" class:bad={!!cfg.discogsError}>{cfg.discogsUser ? 'Connected as ' + cfg.discogsUser : cfg.discogsError ? cfg.discogsError : 'Checking the token with Discogs…'}</p>{/if}
          </div>
          <p class="fine" id="remind-state">A notification once a day for each event coming within its reminder days (set on the event in GLUE’s Calendar) with no songs in its playlists.{#if status?.reminders} Last look {new Date(status.reminders.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}: {status.reminders.coming ? status.reminders.coming + ' event' + (status.reminders.coming === 1 ? '' : 's') + ' need' + (status.reminders.coming === 1 ? 's' : '') + ' music' + (status.reminders.sent.length ? ' (notified now)' : '') : 'none needs music'}.{/if}</p>
        {/if}
      </section>

      <!-- ADR 0215: GLUE as an OpenSubsonic server for Music Assistant and Subsonic apps on this network. -->
      <section id="sec-players">
        <h2>Music players</h2>
        <p class="fine">Music Assistant (in Home Assistant) and Subsonic apps on your network can play your GLUE library: its songs, playlists, favourites and ratings, and your sets mixed by GLUE Home. Music goes only from this computer to them.</p>
        <label class="check"><input type="checkbox" id="players-on" checked={!!cfg?.subsonic?.on} onchange={e => void savePlayers({ on: e.currentTarget.checked })}> Let music players on this network use GLUE</label>
        <div class="players">
          <label>User name<input id="players-user" autocomplete="off" spellcheck="false" value={cfg?.subsonic?.user ?? ''} onchange={e => void savePlayers({ user: e.currentTarget.value.trim() })}></label>
          <label>Password<input id="players-password" type="password" autocomplete="new-password" spellcheck="false" value={cfg?.subsonic?.password ?? ''} onchange={e => void savePlayers({ password: e.currentTarget.value })}></label>
          <label>Port<input id="players-port" type="number" min="1024" max="65535" value={cfg?.subsonic?.port ?? 4040} onchange={e => void savePlayers({ port: Number(e.currentTarget.value) || 4040 })}></label>
        </div>
        {#if cfg?.subsonic?.on}
          {@const sv = status?.subsonic}
          <p class="fine" id="players-state" class:bad={!!sv?.error || !cfg.subsonic.user || !cfg.subsonic.password}>
            {#if !cfg.subsonic.user || !cfg.subsonic.password}Choose a user name and a password: the players log in with them.
            {:else if sv?.error}{sv.error}
            {:else if sv?.port}On. In Music Assistant: Settings › Music providers › Add › <b>Open Subsonic</b>; server <code>http://{sv.addresses[0] ?? 'this-computer'}</code>, port <code>{sv.port}</code>, and this user name and password.
            {:else if status && !status.running}Off while GLUE Home is stopped.
            {:else}Starting…{/if}
          </p>
        {/if}
      </section>

      <section id="sec-folders">
        <h2>Folders</h2>
        <div class="frow">
          <div><b>Incoming</b><small>Songs sent to this computer. In GLUE on this computer, add it as a music folder once: new songs then show up in your library.</small></div>
          <code id="incoming" title={cfg?.incoming ?? ''}>{cfg?.incoming ?? '…'}</code>
          <div class="row">
            <button type="button" class="mini" id="choose-incoming" onclick={chooseFolder}>Choose…</button>
            {#if cfg?.incoming}<button type="button" class="mini" onclick={() => openFolder(cfg!.incoming!).catch(e => (error = (e as Error).message))}>Open</button>{/if}
          </div>
        </div>
        <div class="frow">
          <div><b>Duplicates</b><small>Where the GLUE website puts duplicates aside (Duplicates › Move the others), under their music folder’s name and path. They leave your library; nothing is deleted.</small></div>
          <code id="duplicates" title={dupFolder}>{dupFolder || '…'}</code>
          <div class="row">
            <button type="button" class="mini" id="choose-duplicates" onclick={chooseDuplicates}>Choose…</button>
            {#if dupFolder}<button type="button" class="mini" onclick={() => openFolder(dupFolder).catch(e => (error = (e as Error).message))}>Open</button>{/if}
          </div>
        </div>
        <div class="frow" id="dj-drive-row">
          <div><b>Engine DJ</b><small>The playlists you keep in Engine DJ (in GLUE, right-click a playlist › Keep in Engine DJ) go into a library of GLUE’s own while Engine DJ is closed, shown to it as a drive. Engine DJ takes them into its GLUE folder each time it starts: nothing to do there. GLUE never writes Engine DJ’s own files.</small></div>
          <code id="dj-drive" title={status?.djDrive?.path ?? ''}>{cfg?.djDrive === false ? 'Off' : status?.djDrive?.path ? (status.djDrive.letter ? 'Drive ' + status.djDrive.letter + ' · ' : '') + status.djDrive.path : status?.djDrive ? 'Not on this computer' : '…'}</code>
          <div class="row">
            {#if cfg?.djDrive !== false && status?.djDrive?.path}<button type="button" class="mini" onclick={() => openFolder(status!.djDrive!.path!).catch(e => (error = (e as Error).message))}>Open</button>{/if}
            <button type="button" class="mini" id="dj-drive-toggle" onclick={() => save({ djDrive: cfg?.djDrive === false ? null : false })}>{cfg?.djDrive === false ? 'Turn on' : 'Turn off'}</button>
          </div>
        </div>
        {#if cfg?.djDrive !== false && status?.djDrive?.path}
          <p class="fine" id="dj-drive-state" class:bad={!!status.djDrive.error}>{status.djDrive.error ? 'Couldn’t write it: ' + status.djDrive.error : !status.djDrive.lists ? 'No playlist kept in Engine DJ yet.' : status.djDrive.lists + ' playlist' + (status.djDrive.lists === 1 ? '' : 's') + ', ' + (status.djDrive.songs ?? 0) + ' song' + (status.djDrive.songs === 1 ? '' : 's') + (status.djDrive.left ? '; ' + status.djDrive.left + ' not on this computer left out' : '') + (status.djDrive.waiting ? '. Changes wait for Engine DJ to close.' : '')}</p>
        {/if}
        <div class="frow" id="dj-xml-row">
          <div><b>rekordbox XML</b><small>The same playlists as a rekordbox XML, for rekordbox (File › Import) or for Engine DJ’s rekordbox library (Preferences › Library › rekordbox › this file, then Update Rekordbox Library).</small></div>
          <code id="dj-xml" title={status?.djXml?.path ?? ''}>{cfg?.djXml === false ? 'Off' : status?.djXml?.path ?? '…'}</code>
          <div class="row">
            {#if cfg?.djXml !== false && status?.djXml?.path}<button type="button" class="mini" onclick={() => openFolder(status!.djXml!.path!.replace(/[\\/][^\\/]*$/, '')).catch(e => (error = (e as Error).message))}>Open</button>{/if}
            <button type="button" class="mini" id="dj-xml-toggle" onclick={() => save({ djXml: cfg?.djXml === false ? null : false })}>{cfg?.djXml === false ? 'Turn on' : 'Turn off'}</button>
          </div>
        </div>
        {#if cfg?.djXml !== false && status?.djXml?.path}
          <p class="fine" id="dj-xml-state" class:bad={!!status.djXml.error}>{status.djXml.error ? 'Couldn’t write it: ' + status.djXml.error : status.djXml.lists ? status.djXml.lists + ' playlist' + (status.djXml.lists === 1 ? '' : 's') + ', ' + (status.djXml.songs ?? 0) + ' song' + (status.djXml.songs === 1 ? '' : 's') + (status.djXml.left ? '; ' + status.djXml.left + ' not on this computer left out' : '') : 'No playlist kept in Engine DJ yet.'}</p>
        {/if}
        {#if dupInside}<p class="err" id="dup-inside">The duplicates folder is inside a music folder, so GLUE would find those songs again. Choose another one.</p>{/if}
      </section>

      <section id="sec-updates">
        <h2>Updates</h2>
        <p class="fine" id="version">GLUE Home {current}</p>
        <div class="row">
          <button type="button" id="check-updates" onclick={checkUpdates}>Check for updates</button>
          {#if update}<button type="button" class="primary" id="install-update" onclick={installUpdate}>Install and restart</button>{/if}
        </div>
        {#if upd}<p class="fine" id="update-state" role="status">{upd}</p>{/if}
        <label class="check"><input type="checkbox" id="auto-update" checked={cfg?.autoUpdate !== false} onchange={e => save({ autoUpdate: e.currentTarget.checked })}> Install updates by itself</label>
      </section>

      {#if status?.receiving || status?.received.length}
        <section id="sec-received">
          <h2>Received</h2>
          {#if status.receiving}<p class="now">Receiving {status.receiving.name}… {Math.round(status.receiving.size ? status.receiving.got / status.receiving.size * 100 : 0)}%</p>{/if}
          <ul id="received">
            {#each status.received.slice(0, 8) as r (r.path + r.at)}
              <li><span title={r.path}>{r.name}</span><small>{fmtBytes(r.size)} · {new Date(r.at).toLocaleString()}</small></li>
            {/each}
          </ul>
        </section>
      {/if}
    </main>
  {#if toasts.length}<div class="toasts" role="status" aria-live="polite">{#each toasts as t (t.at + t.text)}<div class="toast">{t.text}</div>{/each}</div>{/if}
  </div>
</div>

<style>
  /* A desktop window (the user's list, 2026-09-27): a header, the pages on the left, one pane that
     scrolls; the window itself never shows scroll bars. */
  .app { height: 100vh; display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; }
  header { display: flex; gap: 12px; align-items: center; padding: 10px 16px; border-bottom: 1px solid var(--line); background: var(--surface); }
  .ttl { flex: 1; min-width: 0; }
  h1 { font-size: 17px; margin: 0; letter-spacing: -.01em; }
  header p { margin: 0; color: var(--muted); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill { font: 600 10.5px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; padding: 3px 9px; border-radius: 999px; border: 1px solid currentColor; color: var(--muted); flex: none; }
  .pill[data-state="online"] { color: var(--ok); }
  .pill[data-state="connecting"], .pill[data-state="offline"] { color: var(--warn); }
  .body { display: grid; grid-template-columns: 160px minmax(0, 1fr); min-height: 0; }
  nav { display: flex; flex-direction: column; gap: 2px; padding: 12px 8px; border-right: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 55%, var(--ground)); }
  nav button { background: none; border: 0; text-align: left; padding: 6px 10px; border-radius: 6px; color: var(--ink-2); font-size: 13px; }
  nav button:hover { background: var(--raised); border: 0; }
  nav button.on { background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--ink); font-weight: 600; }
  .ver { margin-top: auto; padding: 6px 10px 0; color: var(--muted); font-size: 11px; }
  main { overflow-y: auto; padding: 14px 18px 40vh; display: grid; gap: 12px; align-content: start; }
  .now { margin: 0; padding-left: 18px; font-size: 13px; color: var(--ink-2); }
  .events { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 13px; }
  .events li { display: flex; justify-content: space-between; gap: 10px; }
  .sessions { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 4px; font-size: 13px; }
  .sessions li { display: flex; align-items: center; gap: 10px; }
  .sessions li span { flex: 1; }
  .sessions small { color: var(--muted); white-space: nowrap; }
  .events small { color: var(--muted); white-space: nowrap; }
  h3 { font-size: 13px; margin: 6px 0 0; color: var(--muted); font-weight: 600; }
  .toasts { position: fixed; right: 14px; bottom: 14px; z-index: 50; display: grid; gap: 6px; max-width: min(340px, calc(100vw - 28px)); }
  .toast { background: var(--raised, var(--surface)); border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; font-size: 13px; box-shadow: 0 8px 24px rgb(0 0 0 / .35); }
  section { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; display: grid; gap: 8px; scroll-margin-top: 14px; }
  h2 { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 0; }
  p { margin: 0; }
  .fine { color: var(--muted); font-size: 12.5px; }
  /* How fast it analyses (ADR 0136): tiles, a ten-minute chart, and two meters, like the website's admin stats. */
  .speed { display: grid; gap: 8px; margin: 6px 0 4px; }
  .tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .tile { background: var(--raised); border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; display: grid; gap: 2px; min-width: 0; align-content: start; }
  .speed h3 small { font-weight: 400; }
  .tile b { font-size: 20px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
  .tile span { font-size: 11.5px; color: var(--muted); }
  .spark { display: flex; align-items: flex-end; gap: 2px; height: 22px; margin-top: 4px; }
  .spark i { flex: 1; background: var(--accent); border-radius: 1px; opacity: .85; }
  .spark i.none { background: var(--line-2); opacity: .5; }
  .meter { display: grid; grid-template-columns: 110px minmax(80px, 1fr) auto; gap: 10px; align-items: center; font-size: 12.5px; }
  .meter .ml { color: var(--ink-2); }
  .mbar { height: 8px; border-radius: 4px; background: var(--line); overflow: hidden; display: flex; }
  .mbar i { height: 100%; }
  .mbar i.rd, .mv em.rd::before { background: var(--warn); }
  .mbar i.an, .mv em.an::before { background: var(--ok); }
  .mv { color: var(--muted); white-space: nowrap; }
  .mv em { font-style: normal; }
  .mv em::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; vertical-align: 0; }
  @media (max-width: 560px) { .tiles { grid-template-columns: 1fr; } .meter { grid-template-columns: 1fr; gap: 4px; } }
  .fine.tip { color: var(--text, inherit); border-left: 3px solid var(--accent, #7cc7ff); padding-left: 8px; }
  #activity { margin-top: 10px; }
  #activity summary { cursor: pointer; color: var(--ink-2); font-size: 13px; }
  .act { width: 100%; border-collapse: collapse; font-size: 12px; margin: 6px 0; }
  .act th { text-align: left; color: var(--muted); font-weight: 600; padding: 2px 6px 4px 0; }
  .act td { padding: 3px 6px 3px 0; border-top: 1px solid var(--line); font-variant-numeric: tabular-nums; }
  .act td:not(:first-child), .act th:not(:first-child) { text-align: right; white-space: nowrap; }
  .err { color: var(--bad); font-size: 12.5px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
  button { background: var(--raised); border: 1px solid var(--line-2); border-radius: 6px; padding: 5px 12px; cursor: pointer; font-size: 13px; }
  button:hover:not(:disabled) { border-color: var(--accent); }
  button:disabled { opacity: .45; cursor: default; }
  button.primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); font-weight: 600; flex: none; }
  .helplink { background: none; border: 0; color: var(--muted); text-decoration: underline; cursor: pointer; padding: 4px 10px; text-align: left; font-size: 12.5px; }
  button.link { background: none; border: 0; padding: 0; color: var(--muted); text-decoration: underline; justify-self: start; font-size: 12.5px; }
  button.mini { padding: 2px 10px; font-size: 12px; flex: none; }
  form { display: grid; gap: 8px; }
  label { display: grid; gap: 4px; font-size: 12.5px; color: var(--ink-2); }
  label small { color: var(--muted); }
  input:not([type="checkbox"]) { background: var(--ground); border: 1px solid var(--line-2); border-radius: 6px; padding: 6px 10px; font-size: 13.5px; }
  input:focus { outline: none; border-color: var(--accent); }
  .code { grid-template-columns: 1fr auto; align-items: end; }
  #code { font-family: var(--font-mono); letter-spacing: .12em; text-transform: uppercase; }
  .check { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink); }
  /* The first-run guide (ADR 0159). */
  .setup { border-color: color-mix(in srgb, var(--accent) 50%, var(--line)); gap: 12px; }
  .setup .hello { display: flex; gap: 12px; align-items: center; }
  .setup h2.big { font-size: 17px; letter-spacing: 0; text-transform: none; color: var(--ink); }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; counter-reset: step; }
  .steps > li { display: grid; gap: 5px; justify-content: stretch; padding: 8px 10px 8px 38px; position: relative; border: 1px solid var(--line); border-radius: 8px; background: var(--raised); counter-increment: step; }
  .steps > li::before { content: counter(step); position: absolute; left: 10px; top: 9px; width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 700; background: var(--line-2); color: var(--ink); }
  .steps > li.done::before { content: '✓'; background: color-mix(in srgb, var(--ok) 35%, var(--raised)); color: var(--ok); }
  .steps .ok { color: var(--ok); font-size: 12.5px; }
  .steps > li span { white-space: normal; overflow: visible; }
  .steps code { font: 11.5px var(--font-mono); }
  .row.end { justify-content: flex-end; gap: 14px; }
  .discogs { display: grid; gap: 6px; padding-top: 10px; margin-top: 4px; border-top: 1px solid var(--line); }
  .discogs label { display: grid; gap: 2px; font-size: 13px; }
  .discogs label small { color: var(--muted); font-size: 12px; }
  .discogs input { background: var(--ground); border: 1px solid var(--line-2); border-radius: 4px; color: var(--ink); padding: 5px 8px; font: 12.5px var(--font-mono); }
  .discogs .bad, #dj-xml-state.bad { color: var(--warn); }
  .link.inline { padding: 0; font-size: inherit; }
  .players { display: grid; grid-template-columns: 1fr 1fr 90px; gap: 8px; margin: 8px 0 4px; }
  .players label { display: grid; gap: 3px; font-size: 12.5px; color: var(--muted); }
  #players-state.bad { color: var(--warn); }
  .remind { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 10px; margin-top: 4px; border-top: 1px solid var(--line); }
  .frow { display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; padding: 8px 0; border-top: 1px solid var(--line); }
  .frow:first-of-type { border-top: 0; padding-top: 0; }
  .frow > div:first-child { display: grid; gap: 2px; }
  .frow b { font-size: 13px; }
  .frow small { color: var(--muted); font-size: 12px; }
  .frow code { display: block; font: 12px var(--font-mono); background: var(--ground); border: 1px solid var(--line); border-radius: 6px; padding: 5px 9px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  li { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; align-items: center; }
  li span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  li small { color: var(--muted); white-space: nowrap; margin-left: 6px; }
  .now { color: var(--accent); font-size: 13px; }
  .path { display: block; font: 11.5px var(--font-mono); color: var(--muted); margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  details summary { cursor: pointer; color: var(--muted); font-size: 12.5px; }
  details form { margin-top: 8px; }
  @media (max-width: 560px) { .body { grid-template-columns: minmax(0, 1fr); } nav { display: none; } }
</style>
