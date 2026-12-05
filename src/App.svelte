<script lang="ts">
  import Icon from './ui/Icon.svelte';
  import { onMount, untrack } from 'svelte';
  import { app, analyzeFile } from './lib/app.svelte';
  import { player } from './lib/player.svelte';
  import { lib } from './lib/library.svelte';
  import { view, viewHash } from './lib/view.svelte';
  import { localHome } from './lib/localHome.svelte';
  import { router } from './lib/route.svelte';
  import { importFiles } from './lib/importActions';
  import { AUDIO_EXT } from './core/library/tags';
  import { canKeepFiles } from './platform';
  import Start from './ui/Start.svelte';
  import Results from './ui/Results.svelte';
  import Reference from './ui/Reference.svelte';
  import Welcome from './ui/library/Welcome.svelte';
  import LibraryView from './ui/library/LibraryView.svelte';
  import SetView from './ui/sets/SetView.svelte';
  import TrackSheet from './ui/library/TrackSheet.svelte';
  import LibPlayer from './ui/library/LibPlayer.svelte';
  import DragTag from './ui/library/DragTag.svelte';
  import AutoPlaylist from './ui/library/AutoPlaylist.svelte';
  import DiscogsBuilder from './ui/library/DiscogsBuilder.svelte';
  import { discogsBuild } from './lib/discogsBuild.svelte';
  import TagEditor from './ui/library/TagEditor.svelte';
  import EditInfo from './ui/library/EditInfo.svelte';
  import BinDialog from './ui/library/BinDialog.svelte';
  import ConflictBox from './ui/library/ConflictBox.svelte';
  import JoinBox from './ui/library/JoinBox.svelte';
  import PhoneApp from './ui/phone/PhoneApp.svelte';
  import GuideLayer from './ui/guide/GuideLayer.svelte';
  import HelpPage from './ui/guide/HelpPage.svelte';
  import ActionSheet from './ui/phone/ActionSheet.svelte';
  import AskSheet from './ui/phone/AskSheet.svelte';
  import { phone } from './lib/phone.svelte';
  import GenreEditor from './ui/library/GenreEditor.svelte';
  import NoteEditor from './ui/library/NoteEditor.svelte';
  import SendPanel from './ui/library/SendPanel.svelte';
  import DownloadPanel from './ui/library/DownloadPanel.svelte';
  import StatsDialog from './ui/library/StatsDialog.svelte';
  import CalendarView from './ui/events/CalendarView.svelte';
  import EventPage from './ui/events/EventPage.svelte';
  import { events } from './lib/events.svelte';
  import ContextMenu from './ui/ContextMenu.svelte';
  import GlueStick from './ui/GlueStick.svelte';
  import TopLoading from './ui/TopLoading.svelte';
  import AccountButton from './ui/AccountButton.svelte';
  import AppSignIn from './ui/AppSignIn.svelte';
  import AdminView from './ui/AdminView.svelte';
  import PerfHud from './ui/PerfHud.svelte';
  import { perf } from './lib/perf';
  import './lib/profiles.svelte';        // the account's profiles, its artist aliases (ADR 0113)
  import './lib/anywhere.svelte';        // a device without a library opens the account's (ADR 0077)
  import './lib/covers.svelte';        // songs' covers, kept as they're found (ADR 0072)
  import './lib/remoteFiles.svelte';   // another computer's songs through its GLUE Home (ADR 0045)
  import './lib/homeHandover';         // this computer's analyses, handed to its GLUE Home (ADR 0046)
  import './lib/computer';             // one device per computer: a browser joins its computer's GLUE Home (ADR 0091)
  import { incoming } from './lib/incoming.svelte';
  import { djWatch } from './lib/djWatch.svelte';   // DJ libraries kept in step (ADR 0063)
  import { account } from './lib/account.svelte';
  import './lib/shared.svelte';   // cloud sync hooks (ADR 0101)
  import './lib/engine.svelte';   // GLUE Home is the library's engine, this tab its screen (ADR 0104)
  import { auto } from './lib/auto.svelte';
  import { nowPlaying } from './lib/nowPlaying.svelte';
  import { themes } from './lib/themes.svelte';
  import { tabs } from './lib/tabs.svelte';
  import { inWindow, inApp } from './lib/homeApp';
  import PhoneStart from './ui/phone/PhoneStart.svelte';
  import PhoneSong from './ui/phone/PhoneSong.svelte';
  import PhoneSet from './ui/phone/PhoneSet.svelte';

  // GLUE Home's own window (ADR 0151): noted before anything reads the address.
  inWindow();
  // Opened from GLUE Home's tray icon while a GLUE tab is open: that one comes forward instead.
  onMount(() => { incoming.start(); djWatch.start(); void account.init(); void tabs.fromHome().then(async other => { if (other) { lib.loading = null; return; } lib.loadStep('Looking for GLUE Home on this computer…'); await localHome.find(); void lib.boot(); }); });
  // The admin panel is for admins only: anyone else is sent back to the library (the API checks too).
  $effect(() => { if (route.name === 'admin' && account.ready && account.phase !== 'working' && !account.isAdmin) router.go('#/'); });

  const route = $derived(router.current);
  const inLibrary = $derived(lib.phase === 'library');
  // The phone layout (ADR 0078): the library as a phone app, with its own header, tabs and player; a
  // song's page, the calendar and an event open inside it.
  const phoneLib = $derived(phone.active && inLibrary && ['library', 'track', 'events', 'event', 'set'].includes(route.name) && (lib.onboarding !== 'music' || inApp()) && tabs.state === 'active');
  // The GLUE app (ADR 0212): a companion to a collection, so its start is a login, never the website's front page.
  const appStart = $derived(inApp() && !inLibrary && route.name !== 'help' && route.name !== 'analyze');
  const needing = $derived(inLibrary ? events.needing().length : 0);
  let dragDepth = 0;
  const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types || [])].includes('Files');

  function pick(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    if (f) { if (route.name !== 'analyze') router.go('#/analyze'); void analyzeFile(f); }
    input.value = '';
  }
  function onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (route.name === 'library') {
      if (e.code === 'Space' && inLibrary && nowPlaying.trackId) { e.preventDefault(); nowPlaying.toggle(); }
      return;
    }
    if (app.phase !== 'result') return;
    if (e.code === 'Space') { e.preventDefault(); player.toggle(); }
    else if (player.pending) return;   // the arrows move what's playing, not this page's track
    else if (e.key === 'ArrowRight') { e.preventDefault(); player.seek(player.time + 5); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); player.seek(player.time - 5); }
  }

  /** Library view: dropped folders become music folders, DJ-library files are imported. */
  async function dropIntoLibrary(dt: DataTransfer) {
    const items = [...dt.items].filter(i => i.kind === 'file');
    type WithHandle = DataTransferItem & { getAsFileSystemHandle?: () => Promise<FileSystemHandle | null> };
    // Everything must be taken from the DataTransfer before the first await: it's emptied after the event.
    const files = [...dt.files];
    const handles = await Promise.all(items.map(i => (i as WithHandle).getAsFileSystemHandle?.() ?? Promise.resolve(null)));
    const dirs = handles.filter((h): h is FileSystemDirectoryHandle => h?.kind === 'directory');
    for (const d of dirs) await lib.addFolder(d);
    const libFiles = files.filter(f => !AUDIO_EXT.test(f.name) && f.size > 0);
    if (libFiles.length && !dirs.length) await importFiles(libFiles);
    // Songs: kept by handle where the browser allows it, otherwise copied into GLUE's storage.
    const songHandles = handles.filter((h): h is FileSystemFileHandle => h?.kind === 'file' && AUDIO_EXT.test(h.name));
    const songs = files.filter(f => AUDIO_EXT.test(f.name));
    if (songHandles.length && canKeepFiles()) await lib.addFiles(songHandles);
    else if (songs.length) await lib.addFileCopies(songs);
  }
  function onDrop(e: DragEvent) {
    e.preventDefault(); dragDepth = 0; app.dragging = false;
    if ((e as DragEvent & { glueTaken?: boolean }).glueTaken) return;   // dropped on something that took it (a GLUE Home)
    const dt = e.dataTransfer;
    if (!dt || !hasFiles(e)) return;
    if (route.name === 'analyze' || !inLibrary) { const f = dt.files?.[0]; if (f) { router.go('#/analyze'); void analyzeFile(f); } }
    else void dropIntoLibrary(dt);
  }

  // A file from "Analyze a file" isn't a library track: stop it when going to the library, and stop
  // library playback when going to "Analyze a file".
  $effect(() => {
    const name = route.name;
    untrack(() => {
      if (name === 'library' && !nowPlaying.trackId && !player.paused) player.toggle();
      if (name === 'analyze' && nowPlaying.trackId) { if (!player.paused) player.toggle(); nowPlaying.clear(); player.setSource(null); }
    });
  });
  $effect(() => { document.body.classList.toggle('dragging', app.dragging); });
  $effect(() => { document.body.classList.toggle('live-on', app.liveOn && app.phase === 'result' && route.name !== 'library'); });
</script>

<svelte:window
  onkeydown={onKey}
  ondragenter={e => { if (hasFiles(e)) { dragDepth++; app.dragging = true; } }}
  ondragleave={() => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) app.dragging = false; }}
  ondragover={e => e.preventDefault()}
  ondrop={onDrop}
/>

<!-- A page shown inside the phone layout. -->
{#snippet page()}
  {#if route.name === 'track'}{#key route.id}<PhoneSong id={route.id} />{/key}
  {:else if route.name === 'events'}<CalendarView />
  {:else if route.name === 'event'}{#key route.id}<EventPage id={route.id} />{/key}
  {:else if route.name === 'set'}{#key route.id}<PhoneSet id={route.id} />{/key}{/if}
{/snippet}

<div class="wrap" class:app={inLibrary && ['library', 'track', 'events', 'event', 'set'].includes(route.name)}>
  {#if !phoneLib && !appStart}
  <header class="top">
    <div class="brand">
      <h1><a href="#/" id="home-link" aria-label="GLUE, Global Library Unified Exporter" onclick={() => { if (lib.phase === 'profiles') lib.backToLibrary(); }}><GlueStick /><b>G</b><span>lobal</span><b>L</b><span>ibrary</span><b>U</b><span>nified</span><b>E</b><span>xporter</span></a></h1>
      <nav class="tabs" aria-label="Sections">
        <a href={viewHash(view.sel)} class:on={route.name === 'library' || route.name === 'track'}>Library</a>
        <a href="#/events" id="calendar-tab" class:on={route.name === 'events' || route.name === 'event'}>Calendar{#if inLibrary && needing}<i class="badge" title={needing + ' event' + (needing === 1 ? '' : 's') + ' coming with no music yet'}>{needing}</i>{/if}</a>
        <a href="#/analyze" class:on={route.name === 'analyze'}>Analyze a file</a>
        <a href="#/help" id="help-tab" class:on={route.name === 'help'}>Help</a>
        {#if account.isAdmin}<a href="#/admin" id="admin-tab" class:on={route.name === 'admin'}>Admin</a>{/if}
      </nav>
    </div>
    <div class="open">
      {#if route.name === 'analyze'}
        <small>or drop a file anywhere · nothing leaves your computer</small>
        <button type="button" class="btn" data-guide="analyze-open" onclick={() => document.getElementById('file-input')?.click()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 5v7h12V5M8 1.5v8M5 4.5l3-3 3 3"/></svg>
          Open audio file
        </button>
      {:else if lib.profile}
        {@const who = lib.alias ?? lib.profile}
        <small id="saving" class:hidden={!(lib.saving || lib.unsaved)} aria-hidden={!(lib.saving || lib.unsaved)}>Saving…</small>
        <small title={'Your library is stored in ' + lib.homeName}><Icon name="folder-open" /> {lib.homeName}</small>
        <button type="button" class="who" data-guide="profile" title="Switch profile" onclick={() => lib.switchProfile()}>
          <span class="dot" style:background={who.color}>{who.name.slice(0, 1).toUpperCase()}</span>{who.name}
        </button>
      {/if}
      <AccountButton />
      <button type="button" class="modebtn" id="mode-toggle" data-guide="mode" title={themes.resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={themes.resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onclick={() => themes.toggleMode()}>
        {#if themes.resolved === 'dark'}
          <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        {:else}
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a5.8 5.8 0 1 0 7.7 7.7z" fill="currentColor"/></svg>
        {/if}
      </button>
      <input type="file" id="file-input" tabindex="-1" aria-hidden="true" accept="audio/*,.flac,.wav,.aif,.aiff,.aifc,.m4a,.mp4,.alac,.mp3,.aac,.ogg,.oga,.opus,.webm,.mka" onchange={pick}>
    </div>
  </header>

  {/if}
  {#if tabs.state !== 'active'}
    <section class="elsewhere" id="tab-elsewhere">
      <h2>GLUE is open in another tab</h2>
      <p>{tabs.state === 'yielded' ? 'Your library moved to another tab. Only one tab works on it at a time.' : 'Switch to that tab (its title is flashing), or use this one instead.'}</p>
      <button type="button" class="btn" id="use-this-tab" onclick={() => tabs.state === 'yielded' ? location.reload() : tabs.takeOver()}>Use this tab instead</button>
    </section>
  {:else if route.name === 'analyze'}
    {#if app.busy}
      <div id="status" class="status">
        <div class="row"><span id="status-text">{app.busy.text}</span><span id="status-pct" class="mono">{app.busy.p != null ? Math.round(app.busy.p * 100) + '%' : ''}</span></div>
        <div class="bar"><span id="status-bar" style:transform={'scaleX(' + (app.busy.p ?? 0) + ')'}></span></div>
      </div>
    {/if}
    {#if app.error}
      <div id="error" class="error"><b>Couldn’t analyze {app.error.name}.</b> {app.error.message}</div>
    {/if}
    {#if app.phase === 'start'}<Start />{:else}<Results />{/if}
    <Reference />
    <footer>Decoding uses your browser’s audio engine (WAV and AIFF are read directly). Chrome and Firefox can’t decode ALAC or DSD; Safari handles ALAC.</footer>
  {:else if route.name === 'admin'}
    <AdminView />
  {:else if route.name === 'help'}
    <HelpPage id={route.id} />
  {:else if appStart}
    <PhoneStart />
  {:else if !inLibrary || (lib.onboarding === 'music' && !phoneLib)}
    <Welcome />
  {:else if phoneLib}
    <PhoneApp children={route.name === 'library' ? undefined : page} />
  {:else if route.name === 'events'}
    <CalendarView />
  {:else if route.name === 'event'}
    {#key route.id}<EventPage id={route.id} />{/key}
  {:else if route.name === 'set'}
    {#key route.id}<SetView id={route.id} />{/key}
  {:else}
    <!-- A song's page is a sheet over the library, which stays as it was underneath (2026-10-08). -->
    <LibraryView />
    {#if route.name === 'track'}<TrackSheet id={route.id} tab={route.tab} />{/if}
  {/if}
</div>
{#if inLibrary && !phone.active && (route.name === 'library' || route.name === 'track' || route.name === 'events' || route.name === 'event') && lib.onboarding !== 'music'}<LibPlayer />{/if}
<DragTag />
<TopLoading />
{#if account.appChallenge || account.appLink}<AppSignIn />{/if}
{#if perf.on}<PerfHud />{/if}
{#if auto.open && inLibrary}<AutoPlaylist />{/if}
{#if discogsBuild.open && inLibrary}<DiscogsBuilder />{/if}
{#if inLibrary}<TagEditor /><GenreEditor /><NoteEditor /><SendPanel /><DownloadPanel />{/if}
{#if inLibrary && view.infoFor}{#key view.infoFor}<EditInfo />{/key}{/if}
{#if inLibrary && view.binOpen && lib.store}<BinDialog />{/if}
{#if inLibrary && lib.store?.shared}<ConflictBox />{/if}
{#if inLibrary}<JoinBox />{/if}
<GuideLayer />
{#if inLibrary && view.statsFor}{#key view.statsFor}<StatsDialog />{/key}{/if}
<!-- Menus: at the pointer, or on a phone a sheet from the bottom (ADR 0078). -->
{#if phone.active}<ActionSheet /><AskSheet />{:else}<ContextMenu />{/if}

{#if app.dragging && (route.name === 'analyze' ? app.phase === 'result' : inLibrary)}
  <div class="drop-overlay" id="drop"><div>{route.name === 'analyze' ? 'Drop the audio file to analyze it' : 'Drop songs or a music folder to add them, or a DJ library file to import it'}</div></div>
{/if}

<style>
  .hidden { visibility: hidden; }
  .elsewhere { max-width: 480px; margin: 12vh auto 0; display: grid; gap: 14px; justify-items: center; text-align: center; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 30px; }
  .elsewhere p { color: var(--ink-2); }
  .modebtn { order: 10; background: none; border: 1px solid var(--line); border-radius: 50%; width: 30px; height: 30px; display: grid; place-items: center; color: var(--ink-2); cursor: pointer; padding: 0; }
  .modebtn:hover { color: var(--accent); border-color: var(--accent); }
  .modebtn svg { width: 15px; height: 15px; }
  .brand h1 a { color: inherit; text-decoration: none; }
  .tabs { display: flex; flex-wrap: wrap; gap: 4px; }
  .tabs a { color: var(--muted); text-decoration: none; font-size: 13.5px; font-weight: 600; padding: 4px 10px; border-radius: 4px; white-space: nowrap; }
  .tabs a:hover { color: var(--ink); }
  .tabs a.on { color: var(--ink); background: var(--raised); }
  .badge { display: inline-block; margin-left: 5px; min-width: 16px; padding: 0 4px; border-radius: 8px; background: var(--warn); color: var(--accent-ink); font: 700 10.5px/16px var(--font-sans); font-style: normal; text-align: center; }
  .who { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 3px 12px 3px 3px; cursor: pointer; font-weight: 600; font-size: 13px; }
  .who:hover { border-color: var(--accent); }
  .dot { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; color: var(--accent-ink); font-weight: 800; font-size: 12px; }
</style>
