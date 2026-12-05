<script lang="ts">
  /* The Filter sheet of a list of songs on the phone (ADR 0212): the desktop's filters (quality, format, tags, genre,
     device: lib/view), each value a chip with its count. Counted as the desktop's Filter menu counts them. */
  import { view, valuesOf, FILTER_GROUPS, manyDevices, type FilterGroup } from '../../lib/view.svelte';
  import { app } from '../../lib/app.svelte';
  import { lib } from '../../lib/library.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { tagColorOf } from '../../lib/tags.svelte';

  const groups = $derived(FILTER_GROUPS.filter(x => x.g !== 'device' || manyDevices()));
  function counts(g: FilterGroup): [string, number][] {
    void lib.version; void view.filters;
    const m = new Map<string, number>();
    for (const r of view.rows(app.keyNotation, g === 'tag' && !view.tagAny ? {} : { except: g })) for (const v of valuesOf(g, r)) m.set(v, (m.get(v) ?? 0) + 1);
    for (const v of view.filters[g]) if (!m.has(v)) m.set(v, 0);
    return [...m].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 40);
  }
  const shown = $derived.by(() => groups.map(({ g, title }) => ({ g, title, vals: counts(g) })).filter(x => x.vals.length));
  const n = $derived.by(() => { void view.filters; return view.rows(app.keyNotation).length; });
  const close = () => (phone.filters = false);
</script>

<div class="scrim" role="presentation" onclick={close}></div>
<div class="sheet" id="phone-filters" role="dialog" aria-modal="true" aria-label="Filter">
  <header>
    <button type="button" class="side" id="phone-filters-clear" disabled={!view.filtering} onclick={() => view.clearFilters()}>Clear</button>
    <h2>Filter</h2>
    <button type="button" class="side done" id="phone-filters-done" onclick={close}>Show {n.toLocaleString()}</button>
  </header>
  <div class="body">
    {#each shown as grp (grp.g)}
      <section data-group={grp.g}>
        <h3>{grp.title}</h3>
        <div class="chips">
          {#each grp.vals as [v, c] (v)}
            {@const on = view.filters[grp.g].includes(v)}
            <button type="button" class="chip" class:on data-v={v} aria-pressed={on} style:--c={grp.g === 'tag' ? tagColorOf(v) : 'var(--accent)'} onclick={() => view.toggleFilter(grp.g, v)}>{v}<small>{c}</small></button>
          {/each}
        </div>
      </section>
    {:else}<p class="none">Nothing to filter by in these songs.</p>{/each}
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; z-index: 60; background: var(--scrim); }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; max-height: 82vh; z-index: 61; display: flex; flex-direction: column; background: var(--ground); border-radius: 16px 16px 0 0; box-shadow: var(--shadow-pop); animation: rise .25s ease-out; }
  header { display: flex; align-items: center; height: 54px; padding: 0 6px; flex: none; border-bottom: 1px solid var(--line); }
  h2 { flex: 1; text-align: center; font-size: 17px; margin: 0; }
  .side { min-width: 84px; background: none; border: 0; color: var(--accent); font-size: 15.5px; padding: 10px; cursor: pointer; }
  .side:disabled { color: var(--muted); }
  .done { font-weight: 700; text-align: right; }
  .body { overflow-y: auto; padding: 8px 16px calc(env(safe-area-inset-bottom, 0px) + 20px); display: grid; gap: 18px; }
  h3 { margin: 0 0 8px; font-size: 13px; color: var(--muted); font-weight: 650; text-transform: uppercase; letter-spacing: .04em; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: 18px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 14.5px; cursor: pointer; }
  .chip small { color: var(--muted); font: 12px var(--font-mono); }
  .chip.on { background: color-mix(in srgb, var(--c) 24%, var(--surface)); border-color: var(--c); font-weight: 650; }
  .none { color: var(--muted); }
  @keyframes rise { from { transform: translateY(100%); } }
  @media (prefers-reduced-motion: reduce) { .sheet { animation: none; } }
</style>
