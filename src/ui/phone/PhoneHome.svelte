<script lang="ts">
  import { player } from '../../lib/player.svelte';
  import Icon from '../Icon.svelte';
  /* The phone's Home (ADR 0212): where the collection is played from (each computer's GLUE Home, on or off), what's
     coming up, what came in lately, the sets, the playlists changed lately, and what needs looking at. */
  import { lib } from '../../lib/library.svelte';
  import { account } from '../../lib/account.svelte';
  import { events } from '../../lib/events.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { router, trackHref } from '../../lib/route.svelte';
  import { tracksFor } from '../../lib/view.svelte';
  import { deviceColor } from '../../lib/devices';
  import { nowPlaying } from '../../lib/nowPlaying.svelte';
  import { setLength } from '../../lib/sets/names';
  import { clock } from '../../core/sets/tracklist';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import CoverArt from '../library/CoverArt.svelte';
  import Mosaic from './Mosaic.svelte';
  import Parts from '../Parts.svelte';

  const homes = $derived(account.devices.filter(d => d.kind === 'home'));
  const ago = (ms: number | null) => {
    if (!ms) return 'not seen yet';
    const m = Math.round((Date.now() - ms) / 60000);
    return m < 2 ? 'seen just now' : m < 60 ? 'seen ' + m + ' min ago' : m < 1440 ? 'seen ' + Math.round(m / 60) + ' h ago' : 'seen ' + Math.round(m / 1440) + ' d ago';
  };
  const stats = $derived.by(() => {
    void lib.version;
    const all = tracksFor({ kind: 'all' });
    let here = 0;
    for (const t of all) if (lib.playsHere(t)) here++;
    return { all: all.length, here, attention: tracksFor({ kind: 'attention' }).length, pending: tracksFor({ kind: 'pending' }).length, unlinked: tracksFor({ kind: 'unlinked' }).length };
  });
  const coming = $derived(events.upcoming().slice(0, 3));
  const needing = $derived(new Set(events.needing().map(e => e.id)));
  const recent = $derived.by(() => { void lib.version; return tracksFor({ kind: 'recent' }).slice(0, 16); });
  const lists = $derived.by(() => { void lib.version; return [...(lib.store?.lists.values() ?? [])].filter(l => l.kind === 'playlist' && !l.discogs && l.id !== TO_BE_SORTED); });
  const sets = $derived(lists.filter(l => l.set?.items.length).slice(0, 10));
  const latest = $derived([...lists].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6));
  const day = (s: string) => { const d = new Date(s.length === 10 ? s + 'T12:00' : s); return { d: d.getDate(), m: d.toLocaleString(undefined, { month: 'short' }) }; };
  const recentIds = $derived(recent.map(t => t.id));
</script>

<div class="home" id="phone-home" data-guide="phone-home">
  <!-- Where the songs play from. -->
  <section class="status" id="phone-status" data-guide="phone-status">
    {#if !account.signedIn}
      <p class="line"><span class="dot"></span>This device only. <button type="button" class="link" onclick={() => (phone.account = true)}>Sign in</button> to reach the music on your computers.</p>
    {:else if !homes.length}
      <p class="line"><span class="dot"></span>No GLUE Home yet: songs play here only when this device has them. Add GLUE Home on your computer to play its songs anywhere.</p>
    {:else}
      {#each homes as h (h.id)}
        {@const on = account.online.has(h.id)}
        <div class="home-row" data-home={h.id} class:on>
          <span class="pc" style:background={deviceColor(h.name)}>{h.name.slice(0, 1).toUpperCase()}</span>
          <span class="txt"><b>{h.name}</b><small>{on ? 'GLUE Home is on: its songs play here' : 'GLUE Home is off (' + ago(h.lastSeen) + ')'}</small></span>
          <span class="dot" class:on></span>
        </div>
      {/each}
    {/if}
    <p class="count"><b>{stats.here.toLocaleString()}</b> of {stats.all.toLocaleString()} songs can play now</p>
  </section>

  {#if coming.length || lib.store}
    <section>
      <div class="sh"><h2>Coming up</h2><button type="button" class="see" onclick={() => router.go('#/events')}>Calendar</button></div>
      {#if coming.length}
        <div class="group">
          {#each coming as e (e.id)}
            {@const d = day(e.starts)}
            <button type="button" class="cell ev" data-event={e.id} onclick={() => router.go('#/events/' + e.id)}>
              <span class="date"><b>{d.d}</b><small>{d.m}</small></span>
              <span class="txt"><b>{e.name || 'Event'}</b><small>{#if e.venue || e.city}<Parts items={[e.venue, e.city]} />{:else}No venue yet{/if}</small></span>
              {#if needing.has(e.id)}<span class="badge">No music yet</span>{/if}
            </button>
          {/each}
        </div>
      {:else}
        <div class="group"><button type="button" class="cell muted" onclick={() => router.go('#/events')}>Nothing coming up. Add a gig to the calendar</button></div>
      {/if}
    </section>
  {/if}

  {#if recent.length}
    <section>
      <div class="sh"><h2>Recently added</h2><button type="button" class="see" onclick={() => phone.songs({ kind: 'recent' })}>See all</button></div>
      <div class="rail" id="phone-recent">
        {#each recent as t (t.id)}
          <button type="button" class="tile" data-track={t.id} onclick={() => { if (!lib.playsHere(t)) { router.go(trackHref(t.id, 'details')); return; } if (nowPlaying.trackId !== t.id || !player.url) void nowPlaying.play(t.id, recentIds); phone.full = true; }} oncontextmenu={e => { e.preventDefault(); router.go(trackHref(t.id, 'details')); }}>
            <CoverArt {t} size={320} px={132} />
            <b>{t.title || t.fileName}</b><small>{t.artist || 'Unknown artist'}</small>
          </button>
        {/each}
      </div>
    </section>
  {/if}

  <section>
    <div class="sh"><h2>Your sets</h2><button type="button" class="see" onclick={() => phone.go('sets')}>{sets.length ? 'See all' : 'Make one'}</button></div>
    {#if sets.length}
      <div class="rail">
        {#each sets as l (l.id)}
          <button type="button" class="tile set" data-set={l.id} onclick={() => router.go('#/set/' + l.id)}>
            <Mosaic ids={l.set!.items.map(i => i.id)} px={132} color={l.color} sign="mix" />
            <b>{l.name}</b><small><Parts items={[clock(setLength(l.set)), l.set!.items.length + ' songs']} /></small>
          </button>
        {/each}
      </div>
    {:else}
      <div class="group"><button type="button" class="cell muted" onclick={() => phone.go('sets')}>Mix a playlist as a set: transitions on the beat, played from GLUE Home</button></div>
    {/if}
  </section>

  {#if latest.length}
    <section>
      <div class="sh"><h2>Playlists</h2><button type="button" class="see" onclick={() => phone.go('playlists')}>See all</button></div>
      <div class="grid">
        {#each latest as l (l.id)}
          <button type="button" class="card" data-list={l.id} onclick={() => { phone.show('playlists'); phone.songs({ kind: 'list', id: l.id }); }}>
            <Mosaic ids={l.items} px={44} color={l.color} />
            <span class="txt"><b>{l.name}</b><small>{l.items.length} songs</small></span>
          </button>
        {/each}
      </div>
    </section>
  {/if}

  {#if stats.attention || stats.pending || stats.unlinked}
    <section>
      <div class="sh"><h2>Needs a look</h2></div>
      <div class="group">
        {#if stats.attention}<button type="button" class="cell" data-view="attention" onclick={() => phone.songs({ kind: 'attention' })}><span class="ico warn"><Icon name="alert" /></span><span class="txt"><b>Lower quality</b></span><span class="n">{stats.attention}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
        {#if stats.pending}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'pending' })}><span class="ico"><Icon name="clock" /></span><span class="txt"><b>Not analysed yet</b></span><span class="n">{stats.pending}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
        {#if stats.unlinked}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'unlinked' })}><span class="ico"><Icon name="unlink" /></span><span class="txt"><b>No file linked</b></span><span class="n">{stats.unlinked}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
      </div>
    </section>
  {/if}
</div>

<style>
  .home { display: grid; gap: 26px; padding: 4px 0 8px; }
  section { display: grid; gap: 10px; min-width: 0; }
  .status { margin: 0 16px; padding: 12px 14px; border-radius: 16px; gap: 8px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--surface)), var(--surface)); border: 1px solid color-mix(in srgb, var(--accent) 22%, var(--line)); }
  .line { margin: 0; font-size: 14px; color: var(--ink-2); line-height: 1.4; }
  .link { background: none; border: 0; padding: 0; color: var(--accent); font: inherit; font-weight: 650; cursor: pointer; }
  .home-row { display: flex; align-items: center; gap: 12px; }
  .pc { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; color: #111; font-weight: 800; flex: none; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--muted); flex: none; display: inline-block; margin-right: 6px; }
  .dot.on { background: var(--ok); box-shadow: 0 0 0 4px color-mix(in srgb, var(--ok) 22%, transparent); }
  .count { margin: 2px 0 0; font-size: 13px; color: var(--muted); }
  .count b { color: var(--ink); font-variant-numeric: tabular-nums; }
  .rail { display: flex; gap: 12px; overflow-x: auto; padding: 0 16px 4px; scroll-snap-type: x mandatory; scroll-padding: 0 16px; scrollbar-width: none; }
  .rail::-webkit-scrollbar { display: none; }
  .tile { flex: none; width: 132px; display: grid; gap: 3px; text-align: left; background: none; border: 0; padding: 0; color: var(--ink); scroll-snap-align: start; cursor: pointer; }
  .tile :global(.cov) { border-radius: 10px; background: var(--raised); margin-bottom: 4px; }
  .tile :global(.cov:not(.has)) { display: grid; place-items: center; background: linear-gradient(140deg, color-mix(in srgb, var(--accent) 22%, var(--raised)), var(--surface)); }
  .tile :global(.cov:not(.has)::before) { content: '♪'; font-size: 44px; color: color-mix(in srgb, var(--ink) 55%, transparent); }
  .tile :global(.mos) { margin-bottom: 4px; }
  .tile b, .card b { font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tile small, .card small { font-size: 12.5px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 16px; }
  .card { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 6px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); color: var(--ink); text-align: left; cursor: pointer; }
  .txt { display: grid; gap: 2px; min-width: 0; flex: 1; }
  .txt b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .txt small { color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ev .date { width: 42px; height: 46px; border-radius: 10px; background: var(--raised); display: grid; place-content: center; text-align: center; flex: none; }
  .ev .date b { font-size: 18px; line-height: 1; }
  .ev .date small { font-size: 11px; color: var(--accent); text-transform: uppercase; font-weight: 700; }
  .badge { flex: none; font-size: 11.5px; font-weight: 700; padding: 3px 8px; border-radius: 10px; background: color-mix(in srgb, var(--warn) 22%, transparent); color: var(--warn); }
  .ico { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--raised); color: var(--ink-2); font-weight: 800; flex: none; }
  .ico.warn { color: var(--warn); }
  .muted { color: var(--ink-2) !important; font-size: 14.5px !important; }
</style>
