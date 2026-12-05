<script lang="ts">
  import Icon from '../Icon.svelte';
  /* The phone's Library tab (ADR 0078, 0212): every song, browsed by a field (artists, albums, genres, labels, years),
     the tags, the songs that need a look, and the music folders. */
  import { lib } from '../../lib/library.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { tracksFor, type ViewSel } from '../../lib/view.svelte';
  import { allTags, tagColorOf } from '../../lib/tags.svelte';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import { FACETS } from '../../core/library/browse';
  import { canKeepFiles, canPickFolders, pickAudioFiles } from '../../platform';

  const counts = $derived.by(() => {
    void lib.version;
    const n = (sel: ViewSel) => tracksFor(sel).length;
    // As the desktop's All tracks counts them: one per song, without the copies of duplicates (the user, 2026-09-30).
    return { all: n({ kind: 'all' }), recent: n({ kind: 'recent' }), attention: n({ kind: 'attention' }), pending: n({ kind: 'pending' }), unlinked: n({ kind: 'unlinked' }) };
  });
  const tags = $derived.by(() => { void lib.version; return allTags().filter(t => t.tracks > 0); });
  const roots = $derived(lib.roots.filter(r => !r.root.hidden));
  const sorting = $derived.by(() => { void lib.version; return lib.store?.lists.get(TO_BE_SORTED) ?? null; });
  const FACET_ICON = { artist: 'user', album: 'disc', genre: 'note', label: 'tag', year: 'calendar' } as const;

  let songInput = $state<HTMLInputElement>();
  async function addSongs() {
    if (!canKeepFiles()) { songInput?.click(); return; }
    try { await lib.addFiles(await pickAudioFiles()); }
    catch (e) { if ((e as DOMException).name !== 'AbortError') lib.notice = (e as Error).message; }
  }
</script>

<div class="lib" id="phone-library" data-guide="phone-library">
  <div class="group">
    <button type="button" class="cell" data-view="all" onclick={() => phone.songs({ kind: 'all' })}><span class="ico acc"><Icon name="note" /></span><span class="txt"><b>All tracks</b></span><span class="n">{counts.all.toLocaleString()}</span><span class="chev"><Icon name="chev-right" /></span></button>
    <button type="button" class="cell" data-view="recent" onclick={() => phone.songs({ kind: 'recent' })}><span class="ico"><Icon name="spark" /></span><span class="txt"><b>Recently added</b></span><span class="chev"><Icon name="chev-right" /></span></button>
    {#if sorting}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'list', id: TO_BE_SORTED })}><span class="ico"><Icon name="inbox" /></span><span class="txt"><b>To be sorted</b></span><span class="n">{sorting.items.length}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
  </div>

  <div class="sh"><h2>Browse</h2></div>
  <div class="group" id="phone-browse">
    {#each FACETS as f (f.by)}<button type="button" class="cell" data-browse={f.by} onclick={() => phone.push({ kind: 'values', by: f.by })}><span class="ico"><Icon name={FACET_ICON[f.by]} /></span><span class="txt"><b>{f.name}</b></span><span class="chev"><Icon name="chev-right" /></span></button>{/each}
  </div>

  {#if tags.length}
    <div class="sh"><h2>Tags</h2></div>
    <div class="chips" id="phone-tags">
      {#each tags as t (t.name)}<button type="button" class="chip" data-tag={t.name} style:--c={tagColorOf(t.name)} onclick={() => phone.songs({ kind: 'tag', name: t.name })}>{t.name}<small>{t.tracks}</small></button>{/each}
    </div>
  {/if}

  {#if counts.attention || counts.pending || counts.unlinked}
    <div class="sh"><h2>Quality</h2></div>
    <div class="group">
      {#if counts.attention}<button type="button" class="cell" data-view="attention" onclick={() => phone.songs({ kind: 'attention' })}><span class="ico warn"><Icon name="alert" /></span><span class="txt"><b>Lower quality</b></span><span class="n">{counts.attention}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
      {#if counts.pending}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'pending' })}><span class="ico"><Icon name="clock" /></span><span class="txt"><b>Not analysed yet</b></span><span class="n">{counts.pending}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
      {#if counts.unlinked}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'unlinked' })}><span class="ico"><Icon name="unlink" /></span><span class="txt"><b>No file linked</b></span><span class="n">{counts.unlinked}</span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
    </div>
  {/if}

  <div class="sh"><h2>Music folders</h2></div>
  <div class="group">
    {#each roots as r (r.root.id)}<button type="button" class="cell" onclick={() => phone.songs({ kind: 'root', id: r.root.id })}><span class="ico"><Icon name="folder" /></span><span class="txt"><b>{r.root.name}</b></span><span class="chev"><Icon name="chev-right" /></span></button>{/each}
    {#if canPickFolders() && !lib.readOnly}<button type="button" class="cell add" id="phone-add-folder" onclick={() => void lib.addFolder()}>+ Add a music folder</button>{/if}
    {#if !lib.readOnly}<button type="button" class="cell add" id="phone-add-songs" onclick={addSongs}>+ Add songs from this device</button>{/if}
    {#if !roots.length}<p class="cell muted">None on this device: the songs are on your computers.</p>{/if}
  </div>
  <input type="file" multiple accept="audio/*,.flac,.wav,.aif,.aiff,.m4a,.mp3,.aac,.ogg,.opus" hidden bind:this={songInput} onchange={e => { const f = [...(e.currentTarget.files ?? [])]; e.currentTarget.value = ''; if (f.length) void lib.addFileCopies(f); }} />
</div>

<style>
  .lib { display: grid; gap: 10px; padding-bottom: 8px; }
  .sh { margin-top: 14px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px; }
  .chip { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: 18px; border: 1px solid color-mix(in srgb, var(--c) 45%, var(--line)); background: color-mix(in srgb, var(--c) 14%, var(--surface)); color: var(--ink); font-size: 14.5px; font-weight: 600; cursor: pointer; }
  .chip small { color: var(--muted); font: 12px var(--font-mono); }
  .ico.acc { background: var(--accent); color: var(--accent-ink); }
  .ico.warn { color: var(--warn); }
</style>
