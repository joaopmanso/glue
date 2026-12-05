<script lang="ts">
  /* GLUE on a phone or a tablet, as an app (ADR 0078, 0079, 0212): a companion to the collection on the user's
     computers. Tabs at the bottom (Home, Library, Playlists, Sets, Search), each keeping its own stack of screens;
     large titles that fold into the bar on scroll; the account and settings in a sheet from the avatar; the player
     above the tabs. A song's page, a set, the calendar and an event open in the same frame. */
  import { lib } from '../../lib/library.svelte';
  import { viewTitle } from '../../lib/view.svelte';
  import { phone, type PhoneTab } from '../../lib/phone.svelte';
  import { router } from '../../lib/route.svelte';
  import { account } from '../../lib/account.svelte';
  import { startEditing, listMenu } from '../../lib/phoneLists';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import { facetInfo } from '../../core/library/browse';
  import type { Snippet } from 'svelte';
  import Icon from '../Icon.svelte';
  import GlueStick from '../GlueStick.svelte';
  import PhoneSongs from './PhoneSongs.svelte';
  import PhonePlayer from './PhonePlayer.svelte';
  import PhoneHome from './PhoneHome.svelte';
  import PhoneLibrary from './PhoneLibrary.svelte';
  import PhoneLists from './PhoneLists.svelte';
  import PhoneSets from './PhoneSets.svelte';
  import PhoneSearch from './PhoneSearch.svelte';
  import AccountSheet from './AccountSheet.svelte';
  import PhoneFilters from './PhoneFilters.svelte';
  import BrowseView from '../library/BrowseView.svelte';

  /** children: another page shown in the shell instead of the tab's screens. */
  let { children }: { children?: Snippet } = $props();
  const TABS: [PhoneTab, string, string][] = [
    ['home', 'Home', 'M3.5 10.5 12 3.5l8.5 7V20a.5.5 0 0 1-.5.5h-5v-6h-6v6H4a.5.5 0 0 1-.5-.5z'],
    ['library', 'Library', 'M4.5 4v16M9 4v16M13.5 4.6l3-.8 3.8 15.6-3 .8'],
    ['playlists', 'Playlists', 'M4 6h11M4 11h11M4 16h7M19 12.5v6a2 2 0 1 1-2-2h2'],
    ['sets', 'Sets', 'M3 7.5h4.5l9 9H21M3 16.5h4.5l9-9H21'],
    ['search', 'Search', 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20.5 20.5'],
  ];
  const top = $derived(phone.top);
  const route = $derived(router.current);
  const title = $derived.by(() => {
    void lib.version;
    if (children) {
      if (route.name === 'set') return lib.store?.lists.get(route.id)?.name ?? 'Set';
      return ({ track: '', events: 'Calendar', event: 'Event' } as Record<string, string>)[route.name] ?? '';
    }
    const t = top;
    // A playlist: its own name (the way back is the folder).
    if (t?.kind === 'songs') return (t.sel.kind === 'list' ? lib.store?.lists.get(t.sel.id)?.name : null) ?? viewTitle(t.sel);
    if (t?.kind === 'values') return facetInfo(t.by).name;
    if (t?.kind === 'folder') return lib.store?.lists.get(t.id)?.name ?? 'Folder';
    return TABS.find(x => x[0] === phone.tab)![1];
  });
  /** A large title at the top of the screen (a tab's first screen, a folder), folding into the bar on scroll. */
  const large = $derived(!children && (!top || top.kind === 'folder'));
  let scrolled = $state(false);
  // The list or folder on screen, for the bar's Edit and ⋯.
  const shownList = $derived.by(() => { void lib.version; const t = top; const id = t?.kind === 'folder' ? t.id : t?.kind === 'songs' && t.sel.kind === 'list' ? t.sel.id : null; return id && id !== TO_BE_SORTED ? lib.store?.lists.get(id) ?? null : null; });
  const canEdit = $derived(!children && !!shownList && shownList.kind === 'playlist' && !lib.readOnly && top?.kind === 'songs');
  const initial = $derived((account.user?.name || account.user?.email || '?').slice(0, 1).toUpperCase());

  function leavePage() { router.go(route.name === 'event' ? '#/events' : '#/'); }
  function tap(k: PhoneTab) {
    if (!children) { phone.go(k); return; }
    router.go('#/');
    phone.show(k);
  }
  // A notice goes by itself after a few seconds, as toasts do on a phone.
  $effect(() => { const n = lib.notice; if (!n) return; const t = setTimeout(() => { if (lib.notice === n) lib.notice = ''; }, 6000); return () => clearTimeout(t); });
  let screen = $state<HTMLElement>();
  // A new screen starts at its top.
  $effect(() => { void route; void top; void phone.tab; screen?.scrollTo(0, 0); scrolled = false; });
</script>

<div class="phone" id="phone" data-page={children ? route.name : undefined} data-tab={phone.tab}>
  <header class="ptop" class:flat={large && !scrolled}>
    <span class="lead">
      {#if children}<button type="button" class="back" id="phone-back" aria-label="Back" onclick={leavePage}><Icon name="chev-left" /></button>
      {:else if top}<button type="button" class="back" id="phone-back" aria-label="Back" onclick={() => phone.back()}><Icon name="chev-left" /></button>
      {:else}<span class="logo" aria-hidden="true"><GlueStick size={24} /></span>{/if}
    </span>
    <h1 id="phone-title" class:hide={large && !scrolled}>{title}</h1>
    <span class="trail">
      {#if canEdit && !phone.selecting}<button type="button" class="act" id="phone-edit" onclick={() => phone.editing ? (phone.editing = null) : startEditing(shownList!.id)}>{phone.editing ? 'Done' : 'Edit'}</button>{/if}
      {#if !children && shownList}<button type="button" class="act more" id="phone-list-more" aria-label={'More: ' + shownList.name} onclick={() => phone.menu(shownList.name, () => listMenu(shownList))}>⋯</button>{/if}
      {#if !children && !top}
        <button type="button" class="avatar" id="phone-account" aria-label="Account and settings" onclick={() => (phone.account = true)}>
          {#if account.user?.picture}<img src={account.user.picture} alt="" referrerpolicy="no-referrer">{:else if account.signedIn}{initial}{:else}<Icon name="user" />{/if}
          {#if account.signedIn}<i class="live" class:on={account.connected} aria-hidden="true"></i>{/if}
        </button>
      {/if}
    </span>
  </header>

  <main class="screen" class:page={!!children} class:fill={!children && (top?.kind === 'songs' || (phone.tab === 'search' && !top))} bind:this={screen} onscroll={() => (scrolled = (screen?.scrollTop ?? 0) > 34)}>
    {#if large}<p class="big" aria-hidden="true">{title}</p>{/if}
    {#if children}
      {@render children()}
    {:else if top?.kind === 'songs'}
      <PhoneSongs />
    {:else if top?.kind === 'values'}
      <div class="pad"><BrowseView by={top.by} onopen={sel => phone.songs(sel)} /></div>
    {:else if top?.kind === 'folder'}
      <PhoneLists parent={top.id} />
    {:else if phone.tab === 'home'}
      <PhoneHome />
    {:else if phone.tab === 'library'}
      <PhoneLibrary />
    {:else if phone.tab === 'playlists'}
      <PhoneLists />
    {:else if phone.tab === 'sets'}
      <PhoneSets />
    {:else if phone.tab === 'search'}
      <PhoneSearch />
    {/if}
  </main>

  {#if phone.undo}<div class="toast" role="status" id="phone-undo-toast"><span>{phone.undo.text}</span><button type="button" class="undo" id="phone-undo" onclick={() => { phone.undo?.run(); phone.undo = null; }}>Undo</button></div>
  {:else if lib.notice}<div class="toast" role="status"><span>{lib.notice}</span><button type="button" aria-label="Dismiss" onclick={() => (lib.notice = '')}>×</button></div>{/if}
  <PhonePlayer />
  <nav class="tabs" aria-label="Sections" data-guide="phone-tabs">
    {#each TABS as [k, label, d] (k)}
      <button type="button" class:on={phone.tab === k && !children} data-tab={k} aria-current={phone.tab === k ? 'page' : undefined} onclick={() => tap(k)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path {d} fill={k === 'home' && phone.tab === k && !children ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>{label}</span>
      </button>
    {/each}
  </nav>
  {#if phone.account}<AccountSheet />{/if}
  {#if phone.filters}<PhoneFilters />{/if}
</div>

<style>
  .phone { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--ground); padding-top: env(safe-area-inset-top, 0px); }
  .ptop { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 48px; padding: 0 8px; flex: none; border-bottom: 1px solid var(--line);
    background: color-mix(in srgb, var(--ground) 92%, transparent); backdrop-filter: blur(12px); transition: border-color .2s; }
  .ptop.flat { border-bottom-color: transparent; }
  .lead { justify-self: start; display: flex; align-items: center; }
  .trail { justify-self: end; display: flex; align-items: center; gap: 2px; }
  .ptop h1 { max-width: 62vw; font-size: 17px; font-weight: 700; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: opacity .15s; }
  .ptop h1.hide { opacity: 0; }
  .back { width: 40px; height: 44px; background: none; border: 0; color: var(--accent); font-size: 34px; line-height: 1; cursor: pointer; display: grid; place-items: center; }
  .logo { display: grid; place-items: center; width: 36px; height: 36px; }
  .avatar { position: relative; width: 34px; height: 34px; margin: 0 4px; border-radius: 50%; border: 0; padding: 0; overflow: visible; display: grid; place-items: center;
    background: var(--accent); color: var(--accent-ink); font-weight: 800; font-size: 15px; cursor: pointer; }
  .avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
  .live { position: absolute; right: -1px; bottom: -1px; width: 10px; height: 10px; border-radius: 50%; background: var(--muted); border: 2px solid var(--ground); }
  .live.on { background: var(--ok); }
  .big { margin: 6px 16px 14px; font: 800 32px/1.1 var(--font-display); letter-spacing: -.01em; }
  .screen { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: calc(60px + 70px + env(safe-area-inset-bottom, 0px)); -webkit-overflow-scrolling: touch; }
  .screen.fill { overflow: hidden; padding-bottom: calc(60px + 64px + env(safe-area-inset-bottom, 0px)); }
  .screen.page { display: block; padding: 12px 14px calc(60px + 70px + env(safe-area-inset-bottom, 0px)); overflow-x: hidden; }
  .pad { padding: 10px 12px; display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .toast { position: fixed; left: 10px; right: 10px; bottom: calc(60px + 70px + env(safe-area-inset-bottom, 0px)); z-index: 40; display: flex; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--accent) 14%, var(--raised)); border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line-2)); font-size: 14px; box-shadow: var(--shadow-pop); }
  .toast span { flex: 1; }
  .toast button { background: none; border: 0; color: var(--muted); font-size: 20px; }
  .toast .undo { color: var(--accent); font-size: 15px; font-weight: 700; padding: 6px 8px; }
  .act { background: none; border: 0; color: var(--accent); font-size: 16px; font-weight: 600; padding: 8px 6px; cursor: pointer; flex: none; }
  .act.more { font-size: 24px; line-height: 1; width: 40px; padding: 4px 0; color: var(--ink-2); }
  .tabs { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; height: calc(58px + env(safe-area-inset-bottom, 0px)); padding-bottom: env(safe-area-inset-bottom, 0px); display: grid; grid-template-columns: repeat(5, 1fr); background: color-mix(in srgb, var(--surface) 92%, transparent); backdrop-filter: blur(14px); border-top: 1px solid var(--line); }
  .tabs button { background: none; border: 0; color: var(--muted); display: grid; place-items: center; align-content: center; gap: 2px; font-size: 10.5px; font-weight: 600; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .tabs button.on { color: var(--accent); }
  .tabs svg { width: 25px; height: 25px; }

  /* The phone's own parts, used by every screen (ADR 0212): section heads, grouped lists, cells. */
  .phone :global(.sh) { display: flex; align-items: baseline; justify-content: space-between; padding: 0 16px; }
  .phone :global(.sh h2) { margin: 0; font-size: 21px; font-weight: 750; }
  .phone :global(.see) { background: none; border: 0; color: var(--accent); font-size: 15px; font-weight: 600; padding: 4px 0; cursor: pointer; }
  .phone :global(.group) { margin: 0 16px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); overflow: hidden; }
  .phone :global(.cell) { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 6px 14px; box-sizing: border-box; margin: 0; background: none; border: 0; border-bottom: 1px solid var(--line);
    color: var(--ink); font-size: 16px; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .phone :global(.cell:last-child) { border-bottom: 0; }
  .phone :global(button.cell:active) { background: var(--raised); }
  .phone :global(.cell .txt) { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .phone :global(.cell .txt b) { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .phone :global(.cell .ico) { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--raised); color: var(--ink-2); font-size: 15px; font-weight: 700; flex: none; }
  .phone :global(.cell .n) { margin-left: auto; color: var(--muted); font: 13px var(--font-mono); }
  .phone :global(.cell .chev) { color: var(--muted); font-size: 22px; line-height: 1; }
  .phone :global(.cell.add) { color: var(--accent); font-weight: 600; }
  .phone :global(.cell.muted) { color: var(--muted); font-size: 14px; cursor: default; }
</style>
