<script lang="ts">
  import Icon from '../Icon.svelte';
  /* One level of the playlists' tree on the phone (ADR 0078, 0212): the top, or a folder's. Each with its covers; ⋯ for
     its menu (rename, colour, move, mix as a set, delete); new playlists and folders made here. */
  import { lib } from '../../lib/library.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { auto } from '../../lib/auto.svelte';
  import { tracksFor } from '../../lib/view.svelte';
  import { listMenu, newList } from '../../lib/phoneLists';
  import { TO_BE_SORTED } from '../../lib/incoming.svelte';
  import type { List } from '../../store/types';
  import Mosaic from './Mosaic.svelte';
  import Parts from '../Parts.svelte';

  let { parent = null }: { parent?: string | null } = $props();
  const level = $derived.by(() => { void lib.version; return lib.childLists(parent).filter(l => l.id !== TO_BE_SORTED); });
  const inside = (f: List) => { void lib.version; return lib.childLists(f.id).length; };
  function open(l: List) { if (l.kind === 'folder') phone.push({ kind: 'folder', id: l.id }); else phone.songs({ kind: 'list', id: l.id }); }
</script>

<div class="lists" id={parent ? 'phone-folder' : 'phone-playlists'}>
  {#if parent}
    <div class="group"><button type="button" class="cell" onclick={() => phone.songs({ kind: 'list', id: parent })}><span class="ico acc"><Icon name="note" /></span><span class="txt"><b>All its songs</b></span><span class="n">{tracksFor({ kind: 'list', id: parent }).length}</span><span class="chev"><Icon name="chev-right" /></span></button></div>
  {/if}
  {#if !lib.readOnly}
    <div class="new">
      <button type="button" class="pill" id={parent ? 'phone-new-inside' : 'phone-new-playlist'} onclick={() => void newList('playlist', parent ?? undefined)}>+ Playlist</button>
      <button type="button" class="pill" id={parent ? 'phone-new-folder-inside' : 'phone-new-folder'} onclick={() => void newList('folder', parent ?? undefined)}>+ Folder</button>
      {#if !parent}<button type="button" class="pill acc" id="phone-new-auto" onclick={() => auto.show(null)}>✦ Build one…</button>{/if}
    </div>
  {/if}
  <ul class="rows">
    {#each level as l (l.id)}
      <li class="lrow">
        <button type="button" class="ent" data-list={l.id} onclick={() => open(l)}>
          {#if l.kind === 'folder'}<span class="folder" style:--c={l.color ?? 'var(--ink-2)'}><Icon name="folder" size="22px" /></span>
          {:else}<Mosaic ids={l.items} px={52} color={l.color} sign={l.set ? 'mix' : 'note'} />{/if}
          <span class="txt"><b>{l.name}</b><small><Parts items={l.kind === 'folder' ? [inside(l) + ' inside'] : [l.items.length + ' song' + (l.items.length === 1 ? '' : 's'), l.set && 'a set']} /></small></span>
        </button>
        <button type="button" class="dots" aria-label={'More: ' + l.name} onclick={() => phone.menu(l.name, () => listMenu(l))}>⋯</button>
      </li>
    {:else}<li class="empty">No playlists here yet.</li>{/each}
  </ul>
</div>

<style>
  .lists { display: grid; gap: 12px; }
  .new { display: flex; gap: 8px; padding: 0 16px; flex-wrap: wrap; }
  .pill { min-height: 36px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 14.5px; font-weight: 600; cursor: pointer; }
  .pill.acc { color: var(--accent); }
  .rows { list-style: none; margin: 0; padding: 0 0 0 16px; }
  .lrow { display: flex; align-items: center; border-bottom: 1px solid var(--line); }
  .ent { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; min-height: 68px; padding: 8px 0; background: none; border: 0; color: var(--ink); text-align: left; cursor: pointer; }
  .ent:active { opacity: .7; }
  .folder { width: 52px; height: 52px; border-radius: 10px; flex: none; display: grid; place-items: center; font-size: 20px; color: var(--c); background: color-mix(in srgb, var(--c) 14%, var(--surface)); border: 1px solid var(--line); }
  .txt { display: grid; gap: 3px; min-width: 0; }
  .txt b { font-size: 16.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .txt small { color: var(--muted); font-size: 13px; }
  .dots { width: 52px; height: 52px; flex: none; background: none; border: 0; color: var(--muted); font-size: 22px; cursor: pointer; }
  .empty { color: var(--muted); padding: 20px 0; list-style: none; }
  .ico.acc { background: var(--accent); color: var(--accent-ink); }
</style>
