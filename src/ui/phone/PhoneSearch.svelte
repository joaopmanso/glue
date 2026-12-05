<script lang="ts">
  /* The phone's Search tab (ADR 0078, 0212): one box for the whole collection. Playlists, artists and tags that match
     come first, then the songs (title, artist, album, genre, label, tag). The last searches are kept on this device. */
  import { lib } from '../../lib/library.svelte';
  import { view, tracksFor } from '../../lib/view.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { allTags, tagColorOf } from '../../lib/tags.svelte';
  import { facetItems } from '../../core/library/browse';
  import { readPref, writePref } from '../../lib/prefs';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import PhoneSongs from './PhoneSongs.svelte';
  import Mosaic from './Mosaic.svelte';
  import Icon from '../Icon.svelte';
  import Parts from '../Parts.svelte';

  let box = $state<HTMLInputElement>();
  $effect(() => { if (!phone.top) box?.focus(); });
  const q = $derived(view.search.trim().toLowerCase());
  const has = (s: string) => s.toLowerCase().includes(q);
  const lists = $derived.by(() => { void lib.version; if (!q) return []; return [...(lib.store?.lists.values() ?? [])].filter(l => l.kind === 'playlist' && !l.discogs && l.id !== TO_BE_SORTED && has(l.name)).slice(0, 12); });
  const artists = $derived.by(() => { void lib.version; if (q.length < 2) return []; return facetItems(tracksFor({ kind: 'all' }), 'artist').filter(i => i.value && has(i.value)).sort((a, b) => b.tracks - a.tracks).slice(0, 12); });
  const tags = $derived.by(() => { void lib.version; if (!q) return []; return allTags().filter(t => t.tracks && has(t.name)).slice(0, 12); });

  // The last searches (this device only; a convenience).
  const read = (): string[] => { try { const v = JSON.parse(readPref('phone.searches', '[]')); return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 8) : []; } catch { return []; } };
  let recent = $state(read());
  function keep() { const s = view.search.trim(); if (s.length < 2) return; recent = [s, ...recent.filter(x => x.toLowerCase() !== s.toLowerCase())].slice(0, 8); writePref('phone.searches', JSON.stringify(recent)); }
  function forget() { recent = []; writePref('phone.searches', '[]'); }
</script>

<div class="search-tab" id="phone-search-tab">
  <div class="box">
    <input type="search" id="phone-search" bind:this={box} placeholder="Songs, artists, playlists, tags" bind:value={view.search} autocomplete="off" spellcheck="false" enterkeyhint="search" onchange={keep} onblur={keep} />
    {#if view.search}<button type="button" class="clear" aria-label="Clear" onclick={() => { view.search = ''; box?.focus(); }}>×</button>{/if}
  </div>
  {#if q}
    {#if lists.length || artists.length || tags.length}
      <div class="hits" id="phone-hits">
        {#each lists as l (l.id)}<button type="button" class="hit" data-list={l.id} onclick={() => { keep(); phone.songs({ kind: 'list', id: l.id }); }}><Mosaic ids={l.items} px={34} color={l.color} /><span><b>{l.name}</b><small>Playlist</small></span></button>{/each}
        {#each artists as a (a.key)}<button type="button" class="hit" data-artist={a.value} onclick={() => { keep(); phone.songs({ kind: 'facet', by: 'artist', key: a.key, value: a.value }); }}><span class="av">{a.value.slice(0, 1).toUpperCase()}</span><span><b>{a.value}</b><small><Parts items={['Artist', String(a.tracks)]} /></small></span></button>{/each}
        {#each tags as t (t.name)}<button type="button" class="hit" data-tag={t.name} onclick={() => { keep(); phone.songs({ kind: 'tag', name: t.name }); }}><span class="av tag" style:--c={tagColorOf(t.name)}><Icon name="tag" /></span><span><b>{t.name}</b><small><Parts items={['Tag', String(t.tracks)]} /></small></span></button>{/each}
      </div>
    {/if}
    <PhoneSongs empty="No songs match." />
  {:else if recent.length}
    <div class="sh"><h2>Recent searches</h2><button type="button" class="see" onclick={forget}>Clear</button></div>
    <div class="group">
      {#each recent as r (r)}<button type="button" class="cell" onclick={() => (view.search = r)}><span class="ico"><Icon name="search" /></span><span class="txt"><b>{r}</b></span></button>{/each}
    </div>
  {:else}
    <p class="hint">Find songs by title, artist, album, genre, label or tag, and playlists by name.</p>
  {/if}
</div>

<style>
  .search-tab { display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 8px; }
  .box { position: relative; padding: 0 16px; flex: none; }
  .box input { width: 100%; box-sizing: border-box; padding: 11px 38px 11px 14px; border-radius: 12px; border: 0; background: var(--raised); color: var(--ink); font-size: 16px; }
  .clear { position: absolute; right: 22px; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; border-radius: 50%; border: 0; background: var(--line-2); color: var(--ground); font-size: 18px; line-height: 1; cursor: pointer; }
  .hits { display: flex; gap: 8px; overflow-x: auto; padding: 2px 16px 4px; flex: none; scrollbar-width: none; }
  .hits::-webkit-scrollbar { display: none; }
  .hit { flex: none; display: flex; align-items: center; gap: 8px; max-width: 220px; padding: 5px 12px 5px 5px; border-radius: 24px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); text-align: left; cursor: pointer; }
  .hit span:last-child { display: grid; min-width: 0; }
  .hit b { font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hit small { font-size: 11.5px; color: var(--muted); }
  .hit :global(.mos) { border-radius: 50%; }
  .av { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--raised); font-weight: 800; flex: none; }
  .av.tag { background: color-mix(in srgb, var(--c) 30%, var(--surface)); }
  .hint { color: var(--muted); padding: 16px 20px; margin: 0; }
</style>
