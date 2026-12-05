<script lang="ts">
  import Icon from '../Icon.svelte';
  /* The phone's Sets tab (ADR 0212): every playlist mixed as a set (ADR 0199), with its length and style, and a new one
     made from a playlist. A set opens on its own page (#/set/<id>), planned as on the desktop. */
  import { lib } from '../../lib/library.svelte';
  import { router } from '../../lib/route.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { STYLES, setLength } from '../../lib/sets/names';
  import { clock } from '../../core/sets/tracklist';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import type { MenuEntry } from '../../lib/menu.svelte';
  import Mosaic from './Mosaic.svelte';
  import Parts from '../Parts.svelte';

  const playlists = $derived.by(() => { void lib.version; return [...(lib.store?.lists.values() ?? [])].filter(l => l.kind === 'playlist' && !l.discogs && l.id !== TO_BE_SORTED); });
  const sets = $derived(playlists.filter(l => l.set?.items.length));
  const styleName = (s: string) => STYLES.find(x => x[0] === s)?.[1] ?? '';
  /** The playlists that could be mixed: two songs or more, not a set yet. */
  function pick(): MenuEntry[] {
    const can = playlists.filter(l => !l.set && l.items.length > 1).sort((a, b) => a.name.localeCompare(b.name));
    if (!can.length) return [{ label: 'No playlist with two songs or more', disabled: true, run: () => {} }];
    return can.map(l => ({ label: lib.listPath(l), hint: String(l.items.length), color: l.color ?? null, attrs: { 'data-new-set': l.id }, run: () => router.go('#/set/' + l.id) }));
  }
</script>

<div class="sets" id="phone-sets">
  <p class="intro">A set is a playlist mixed: transitions on the beat, levelled, played from your GLUE Home and saved as one file.</p>
  {#if !lib.readOnly}<div class="new"><button type="button" class="make" id="phone-new-set" onclick={() => phone.menu('Mix which playlist?', pick)}>+ New set from a playlist</button></div>{/if}
  {#if sets.length}
    <ul class="cards">
      {#each sets as l (l.id)}
        {@const p = l.set!}
        <li>
          <button type="button" class="card" data-set={l.id} onclick={() => router.go('#/set/' + l.id)}>
            <Mosaic ids={p.items.map(i => i.id)} px={76} color={l.color} sign="mix" />
            <span class="txt">
              <b>{l.name}</b>
              <small><Parts items={[clock(setLength(p)), p.items.length + ' songs']} /></small>
              <span class="tags"><i>{styleName(p.style)}</i><i>{p.decks} decks</i>{#if p.tempo.mode === 'fixed' && p.tempo.bpm}<i>{Math.round(p.tempo.bpm)} BPM</i>{/if}</span>
            </span>
            <span class="chev"><Icon name="chev-right" /></span>
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="empty">No sets yet. Make one from a playlist, here or from a playlist’s ⋯ menu.</p>
  {/if}
</div>

<style>
  .sets { display: grid; gap: 14px; }
  .intro { margin: 0 16px; color: var(--ink-2); font-size: 14.5px; line-height: 1.45; }
  .new { padding: 0 16px; }
  .make { width: 100%; min-height: 48px; border-radius: 14px; border: 0; background: var(--accent); color: var(--accent-ink); font-size: 16px; font-weight: 700; cursor: pointer; }
  .cards { list-style: none; margin: 0; padding: 0 16px; display: grid; gap: 10px; }
  .card { width: 100%; display: flex; align-items: center; gap: 14px; padding: 10px; border-radius: 16px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); text-align: left; cursor: pointer; }
  .card:active { background: var(--raised); }
  .txt { flex: 1; min-width: 0; display: grid; gap: 4px; }
  .txt b { font-size: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .txt small { color: var(--muted); font: 13px var(--font-mono); }
  .tags { display: flex; gap: 6px; flex-wrap: wrap; }
  .tags i { font-style: normal; font-size: 11.5px; font-weight: 650; padding: 2px 8px; border-radius: 10px; background: var(--raised); color: var(--ink-2); }
  .chev { color: var(--muted); font-size: 22px; }
  .empty { margin: 0 16px; color: var(--muted); }
</style>
