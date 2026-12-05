<script lang="ts">
  /* A playlist's or a set's picture on the phone (ADR 0212): its first four covers in a square, or its colour with a
     sign (a note, or a set's mix) when it has none. */
  import { lib } from '../../lib/library.svelte';
  import CoverArt from '../library/CoverArt.svelte';
  import Icon from '../Icon.svelte';
  import type { Track } from '../../store/types';

  let { ids, px = 56, color = null, sign = 'note' }: { ids: string[]; px?: number; color?: string | null; sign?: 'note' | 'mix' } = $props();
  const four = $derived.by(() => {
    void lib.version;
    const out: Track[] = [];
    for (const id of ids) { const t = lib.store?.tracks.get(id); if (t && !out.some(o => o.id === id)) out.push(t); if (out.length === 4) break; }
    return out;
  });
  const big = $derived(px > 64 ? 320 : 64);
</script>

<span class="mos" style:width={px + 'px'} style:height={px + 'px'} style:--tint={color ?? 'var(--accent)'} aria-hidden="true">
  {#if four.length >= 4}
    {#each four as t (t.id)}<CoverArt {t} size={big} px={px / 2} />{/each}
  {:else if four.length}
    <CoverArt t={four[0]} size={big} {px} />
  {/if}
  <i><Icon name={sign} size={Math.round(px * 0.4) + 'px'} /></i>
</span>

<style>
  .mos { position: relative; display: grid; grid-template-columns: 1fr 1fr; border-radius: 10px; overflow: hidden; flex: none;
    background: linear-gradient(140deg, color-mix(in srgb, var(--tint) 55%, var(--raised)), color-mix(in srgb, var(--tint) 18%, var(--surface))); }
  .mos :global(.cov) { border-radius: 0; }
  .mos :global(.cov:only-of-type) { grid-column: 1 / -1; }
  i { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal; color: color-mix(in srgb, var(--ink) 70%, transparent); pointer-events: none; }
  .mos:has(:global(.cov.has)) i { display: none; }
</style>
