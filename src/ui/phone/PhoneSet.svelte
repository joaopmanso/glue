<script lang="ts">
  /* A set on the phone (ADR 0199, 0212): the same plan as the desktop's set page (lib/sets/set), shaped by touch.
     Its style, length and decks; the running order with each song's time, dragged by its handle or moved with ⋯, each
     song's level and key lock, songs taken out or added (ADR 0214); between songs the hand-over (its style, whose bass,
     its length, the next song earlier or later), heard from there; an overview of the decks to seek in; play; and the
     mix saved as one file. GLUE Home mixes it when it can (ADR 0204, 0213), and draws the waveforms planning needs. */
  import { onDestroy } from 'svelte';
  import { lib } from '../../lib/library.svelte';
  import { app } from '../../lib/app.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { sets } from '../../lib/sets/set.svelte';
  import { setExport } from '../../lib/sets/export.svelte';
  import { preview } from '../../lib/sets/preview.svelte';
  import { STYLES, FXN, LENGTHS, setLength } from '../../lib/sets/names';
  import { tempoOf } from '../../core/sets/tempo';
  import { clock, timesOf } from '../../core/sets/tracklist';
  import { edited, moveEnd, moveSong } from '../../core/sets/edit';
  import { MIX_RATE, type BassChoice, type FxStyle, type SetItem } from '../../core/sets/types';
  import { keyLabel } from '../../core/audio/keys';
  import { fmtBpm } from '../../lib/bpm';
  import { tidy, type MenuEntry } from '../../lib/menu.svelte';
  import { router, trackHref } from '../../lib/route.svelte';
  import CoverArt from '../library/CoverArt.svelte';
  import Icon from '../Icon.svelte';
  import Parts from '../Parts.svelte';

  let { id }: { id: string } = $props();
  $effect(() => { void lib.version; if (lib.store) void sets.open(id); });
  onDestroy(() => { preview.close(); sets.close(); });

  const list = $derived.by(() => { void lib.version; return lib.store?.lists.get(id) ?? null; });
  const plan = $derived(sets.plan);
  const tm = $derived(plan ? tempoOf(plan) : null);
  const length = $derived(setLength(plan));
  const times = $derived(plan ? timesOf(plan) : []);
  const ends = $derived(plan && tm ? plan.items.map(it => tm.time(it.start + it.beats)) : []);
  const tr = (x: string) => lib.store?.tracks.get(x);
  const name = (x: string) => { const t = tr(x); return t ? t.title || t.fileName : x; };
  const lenOf = (x: string) => tr(x)?.duration ?? undefined;
  const now = $derived(preview.frame / MIX_RATE);
  const playingIdx = $derived.by(() => { let k = -1; times.forEach((t, i) => { if (t <= now + 0.01) k = i; }); return k; });

  // The preview follows the plan, a moment after the last change.
  $effect(() => {
    const p = plan, n = Math.ceil((length + 3) * MIX_RATE);
    if (!p) return;
    const t = setTimeout(() => preview.setPlan(p, n), 120);
    return () => clearTimeout(t);
  });

  const FX: [FxStyle, string][] = (Object.entries(FXN) as [FxStyle, string][]);
  const BASS: [BassChoice, string][] = [['auto', 'Auto'], ['out', 'Outgoing'], ['in', 'Incoming'], ['both', 'Both']];
  function apply(items: SetItem[]) { if (plan) sets.apply(edited(plan, items)); }
  function setFx(i: number, style: FxStyle) { if (plan) apply(plan.items.map((it, j) => j === i ? { ...it, fx: { ...(it.fx ?? {}), style } } : it)); }
  function setBass(i: number, bass: BassChoice) {
    if (!plan) return;
    apply(plan.items.map((it, j) => {
      if (j !== i) return it;
      const { bass: _, ...rest } = it.fx ?? { style: 'blend' as FxStyle };
      void _;
      return { ...it, fx: bass === 'auto' ? rest : { ...rest, bass } };
    }));
  }
  function nudge(f: typeof moveEnd, i: number, beats: number) { if (!plan) return; const r = f(plan.items, i, beats, lenOf); if (r.d) apply(r.items); }
  const bars = (i: number) => plan && plan.items[i + 1] ? Math.max(0, (plan.items[i].start + plan.items[i].beats - plan.items[i + 1].start) / 4) : 0;
  const hear = (i: number) => { if (plan && tm) void preview.play(Math.max(0, tm.time(plan.items[i + 1].start - 32)) * MIX_RATE); };
  const keyOf = (x: string) => { const k = lib.store?.analysis.get(x)?.key; return k ? keyLabel(k, app.keyNotation) : null; };
  const fromSong = (i: number) => { if (plan && tm) void preview.play(Math.max(0, tm.time(plan.items[i].start)) * MIX_RATE); };

  /** The hand-over open in its sheet (after song `ho`). */
  let ho = $state<number | null>(null);
  function setItem(i: number, patch: Partial<SetItem>) { if (plan) apply(plan.items.map((it, j) => j === i ? { ...it, ...patch } : it)); }
  function level(i: number, by: number) { const t = plan?.items[i]?.trim ?? 0; setItem(i, { trim: Math.max(-12, Math.min(12, Math.round((t + by) * 10) / 10)) }); }
  const lvl = (it: SetItem) => ((it.trim ?? 0) > 0 ? '+' : '') + (it.trim ?? 0) + ' dB';
  function songMenu(i: number): MenuEntry[] {
    const n = plan?.items.length ?? 0, it = plan?.items[i];
    if (!it) return [];
    return tidy([
      { label: 'Play from here', attrs: { 'data-m': 'set-from' }, run: () => fromSong(i) },
      { label: 'Louder', hint: lvl(it), attrs: { 'data-m': 'set-louder' }, run: () => level(i, 1) },
      { label: 'Quieter', hint: lvl(it), attrs: { 'data-m': 'set-quieter' }, run: () => level(i, -1) },
      { label: 'Key lock', checked: it.keyLock, attrs: { 'data-m': 'set-keylock' }, run: () => setItem(i, { keyLock: !it.keyLock }) },
      { label: 'Its page', attrs: { 'data-m': 'set-page' }, run: () => router.go(trackHref(it.id, 'details')) },
      i > 0 && { label: 'Move up', attrs: { 'data-m': 'set-up' }, run: () => { preview.pause(); sets.reorder(i, i - 1); } },
      i < n - 1 && { label: 'Move down', attrs: { 'data-m': 'set-down' }, run: () => { preview.pause(); sets.reorder(i, i + 1); } },
      i > 0 && { label: 'First', attrs: { 'data-m': 'set-first' }, run: () => { preview.pause(); sets.reorder(i, 0); } },
      i < n - 1 && { label: 'Last', attrs: { 'data-m': 'set-last' }, run: () => { preview.pause(); sets.reorder(i, n - 1); } },
      n > 1 && { label: 'Take out of the set', attrs: { 'data-m': 'set-remove' }, danger: true, run: () => { preview.pause(); void sets.remove(it.id); } },
    ]);
  }

  // The overview: each song a block in its deck's lane, the playhead; a tap seeks.
  let strip = $state<HTMLDivElement>();
  function seek(e: PointerEvent) {
    if (!strip || !length) return;
    const r = strip.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const at = f * length * MIX_RATE;
    if (preview.playing) preview.seek(at); else void preview.play(at);
  }
  const hue = (i: number) => (i * 47 + 200) % 360;

  // Dragging a song by its handle (≡): the others make room; dropped, the set is planned in that order.
  let ord = $state<HTMLOListElement>();
  let dragI = $state<number | null>(null), dragTo = $state<number | null>(null), dragDy = $state(0);
  let dragY0 = 0, mids: number[] = [];
  function gripDown(e: PointerEvent, i: number) {
    if (!ord || sets.busy) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    mids = [...ord.querySelectorAll<HTMLElement>('li.song')].map(el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
    dragI = i; dragTo = i; dragY0 = e.clientY; dragDy = 0;
  }
  function gripMove(e: PointerEvent) {
    if (dragI == null) return;
    dragDy = e.clientY - dragY0;
    const y = mids[dragI] + dragDy;
    let k = 0;
    for (let j = 0; j < mids.length; j++) if (j !== dragI && y > mids[j]) k++;
    dragTo = k;
  }
  function gripUp() {
    const from = dragI, to = dragTo;
    dragI = dragTo = null; dragDy = 0;
    if (from != null && to != null && from !== to) { preview.pause(); void sets.reorder(from, to); }
  }

  // Adding songs: a search over the collection; each tapped goes at the end, and the set is planned again.
  let picking = $state(false), q = $state('');
  const found = $derived.by(() => {
    void lib.version;
    if (!picking || !plan) return [];
    const inSet = new Set(list?.items ?? []), words = q.toLowerCase().split(/\s+/).filter(Boolean), out: { id: string; title: string; by: string }[] = [];
    for (const t of lib.store?.tracks.values() ?? []) {
      if (inSet.has(t.id) || t.status === 'missing') continue;
      const hay = ((t.title || t.fileName) + ' ' + t.artist + ' ' + t.album).toLowerCase();
      if (words.every(w => hay.includes(w))) out.push({ id: t.id, title: t.title || t.fileName, by: t.artist });
      if (out.length >= 60) break;
    }
    return out;
  });
  let chooseLen = $state(false);
</script>

<div class="pset" id="phone-set" data-set={id}>
  {#if !list}
    <p class="muted">This playlist isn’t in the open collection.</p>
  {:else if !plan}
    <div class="wait" role="status"><span class="spin" aria-hidden="true"></span><p>{sets.message || (sets.status === 'error' ? 'Couldn’t plan this set.' : 'Planning the set…')}</p></div>
  {:else}
    {#if sets.busy || sets.notice}<p class="note" class:warn={!sets.busy} id="set-notice" role="status">{#if sets.busy}<span class="spin" aria-hidden="true"></span>{/if}{sets.busy ? sets.message || 'Planning the set again…' : sets.notice}</p>{/if}
    <header class="head">
      <p class="sum"><b class="mono" id="set-length-shown">{clock(length)}</b><Parts items={[plan.items.length + ' songs', plan.decks + ' decks']} /></p>
      <div class="seg" role="radiogroup" aria-label="Style">
        {#each STYLES as [v, l] (v)}<button type="button" role="radio" id={'set-style-' + v} aria-checked={plan.style === v} onclick={() => sets.replan({ style: v })}>{l}</button>{/each}
      </div>
      <div class="opts">
        <button type="button" class="opt" id="set-length" onclick={() => (chooseLen = !chooseLen)}>Length: {LENGTHS.find(x => x[0] === (plan.length ?? null))?.[1] ?? clock(plan.length ?? 0)}</button>
        <button type="button" class="opt" id="set-decks" onclick={() => sets.replan({ decks: plan.decks === 2 ? 3 : 2 })}>{plan.decks} decks</button>
        <button type="button" class="opt ic" aria-label="Undo" disabled={!sets.canUndo} onclick={() => sets.undo()}><Icon name="undo" /></button>
        <button type="button" class="opt ic" aria-label="Redo" disabled={!sets.canRedo} onclick={() => sets.redo()}><Icon name="redo" /></button>
      </div>
      {#if chooseLen}
        <div class="lens">{#each LENGTHS as [v, l] (l)}<button type="button" class:on={(plan.length ?? null) === v} onclick={() => { chooseLen = false; sets.replan({ length: v }); }}>{l}</button>{/each}</div>
      {/if}
    </header>

    <!-- The overview: tap to play from there. -->
    <div class="strip" bind:this={strip} role="slider" tabindex="0" aria-label="Where in the set" aria-valuemin={0} aria-valuemax={Math.round(length)} aria-valuenow={Math.round(now)} style:--decks={plan.decks}
      onpointerdown={seek} onkeydown={e => { if (e.key === 'ArrowRight') preview.seek(preview.frame + 10 * MIX_RATE); if (e.key === 'ArrowLeft') preview.seek(preview.frame - 10 * MIX_RATE); }}>
      {#each plan.items as it, i (it.id + ':' + i)}
        {#if length}<span class="blk" class:now={i === playingIdx && preview.frame > 0} style:left={(times[i] / length) * 100 + '%'} style:width={((ends[i] - times[i]) / length) * 100 + '%'} style:top={(it.deck / plan.decks) * 100 + '%'} style:height={100 / plan.decks + '%'} style:--h={hue(i)}></span>{/if}
      {/each}
      {#if length}<span class="head-line" style:left={(now / length) * 100 + '%'}></span>{/if}
    </div>

    <div class="transport">
      <button type="button" class="playbtn" id="set-play" aria-label={preview.playing ? 'Pause' : 'Play'} onclick={() => preview.toggle()}><Icon name={preview.playing ? 'pause' : 'play'} size="20px" /></button>
      <span class="time mono">{clock(now)} / {clock(length)}</span>
      <span class="by" id="set-by">{preview.loading ? 'Getting ready…' : preview.error ? preview.error : preview.by === 'home' ? 'Mixed by GLUE Home' + (preview.computer ? ' on ' + preview.computer : '') : preview.why || 'Mixed on this device'}</span>
    </div>

    <div class="sh"><h3>Running order</h3><button type="button" class="see" id="set-add" disabled={sets.busy} onclick={() => { q = ''; picking = true; }}><Icon name="plus" /> Add songs</button></div>
    <ol class="order" id="set-order" bind:this={ord}>
      {#each plan.items as it, i (it.id + ':' + i)}
        {@const t = tr(it.id)}
        <li class="song" class:now={i === playingIdx && preview.frame > 0} class:dragged={dragI === i} class:gap-before={dragI != null && dragI !== i && dragTo === i && dragTo < dragI} class:gap-after={dragI != null && dragI !== i && dragTo === i && dragTo > dragI} style:--dy={dragI === i ? dragDy + 'px' : '0px'} data-i={i}>
          <span class="grip" role="button" tabindex="-1" aria-label={'Drag to move ' + name(it.id)} onpointerdown={e => gripDown(e, i)} onpointermove={gripMove} onpointerup={gripUp} onpointercancel={gripUp}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5h10M3 8h10M3 11h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>
          <span class="when mono">{clock(times[i] ?? 0)}</span>
          {#if t}<CoverArt {t} px={42} />{/if}
          <button type="button" class="txt" onclick={() => fromSong(i)}>
            <b>{name(it.id)}</b>
            <small><Parts items={[t?.artist, fmtBpm(it.bpm), keyOf(it.id)]} /></small>
          </button>
          <button type="button" class="dots" aria-label={'More: ' + name(it.id)} onclick={() => phone.menu(name(it.id), () => songMenu(i))}>⋯</button>
        </li>
        {#if plan.items[i + 1]}
          <li class="over"><button type="button" class="chip" id={'set-ho-' + i} onclick={() => (ho = i)}><Parts items={[FXN[it.fx?.style ?? 'blend'], bars(i) + ' bars', it.fx?.bass && it.fx.bass !== 'auto' && 'bass ' + BASS.find(b => b[0] === it.fx?.bass)?.[1].toLowerCase()]} /></button></li>
        {/if}
      {/each}
    </ol>

    <section class="save">
      <h3>Save the mix</h3>
      {#if setExport.busy}
        <div class="bar"><span style:transform={'scaleX(' + (setExport.total ? setExport.done / setExport.total : 0) + ')'}></span></div>
        <button type="button" class="opt" onclick={() => setExport.cancel()}>Stop</button>
      {:else}
        <div class="opts">
          <button type="button" class="opt" id="set-export-wav" onclick={() => void setExport.start(plan, list.name, 'wav')}>WAV 24-bit</button>
          <button type="button" class="opt" id="set-export-mp3" onclick={() => void setExport.start(plan, list.name, 'mp3')}>MP3 320</button>
        </div>
        {#if setExport.error}<p class="err">{setExport.error}</p>{:else if setExport.result}<p class="fine">{setExport.result}</p>{/if}
      {/if}
    </section>
  {/if}
</div>

{#if picking}
  <div class="scrim" role="presentation" onclick={() => (picking = false)}></div>
  <div class="sheet pick" id="set-picker" role="dialog" aria-modal="true" aria-label="Add songs to the set">
    <header><span class="grab" aria-hidden="true"></span><p class="who"><b>Add songs</b></p><button type="button" class="done" onclick={() => (picking = false)}>Done</button></header>
    <!-- svelte-ignore a11y_autofocus (the sheet is for typing) -->
    <input type="search" id="set-pick-q" placeholder="Title, artist or album" bind:value={q} autofocus>
    {#if sets.busy}<p class="sum">{sets.message || 'Planning the set again…'}</p>{/if}
    <ul class="found">
      {#each found as f (f.id)}<li><button type="button" data-add={f.id} disabled={sets.busy} onclick={() => void sets.add([f.id])}><span><b>{f.title}</b><small>{f.by}</small></span><Icon name="plus" /></button></li>
      {:else}<li class="none">{q ? 'No songs match.' : 'Every song is in the set.'}</li>{/each}
    </ul>
  </div>
{/if}

{#if ho != null && plan?.items[ho + 1]}
  {@const i = ho}
  {@const a = plan.items[i]}
  <div class="scrim" role="presentation" onclick={() => (ho = null)}></div>
  <div class="sheet" id="set-pop-fx" role="dialog" aria-modal="true" aria-label="Hand-over">
    <header><span class="grab" aria-hidden="true"></span><p class="who"><b>{name(a.id)}</b> → <b>{name(plan.items[i + 1].id)}</b></p><button type="button" class="done" onclick={() => (ho = null)}>Done</button></header>
    <p class="sum mono"><span id="set-bars">{bars(i)} bars</span><span>at {clock(times[i + 1] ?? 0)}</span></p>
    <h4>Style</h4>
    <div class="grid" role="radiogroup" aria-label="How it hands over">
      {#each FX as [v, l] (v)}<button type="button" role="radio" id={'set-hfx-' + v} aria-checked={(a.fx?.style ?? 'blend') === v} onclick={() => setFx(i, v)}>{l}</button>{/each}
    </div>
    <h4>Whose bass plays</h4>
    <div class="seg" role="radiogroup" aria-label="Whose bass plays">
      {#each BASS as [v, l] (v)}<button type="button" role="radio" id={'set-bass-' + v} aria-checked={(a.fx?.bass ?? 'auto') === v} onclick={() => setBass(i, v)}>{l}</button>{/each}
    </div>
    <h4>Length and timing</h4>
    <div class="grid two">
      <button type="button" id="set-shorter" onclick={() => nudge(moveEnd, i, -16)}>4 bars shorter</button>
      <button type="button" id="set-longer" onclick={() => nudge(moveEnd, i, 16)}>4 bars longer</button>
      <button type="button" id="set-earlier" onclick={() => nudge(moveSong, i + 1, -16)}>Next in earlier</button>
      <button type="button" id="set-later" onclick={() => nudge(moveSong, i + 1, 16)}>Next in later</button>
    </div>
    <button type="button" class="hear" id="set-hear" onclick={() => hear(i)}><Icon name="play" /> Hear it</button>
  </div>
{/if}

<style>
  .sh { display: flex; align-items: center; justify-content: space-between; margin: 16px 16px 4px; }
  .sh h3 { margin: 0; font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
  .sh .see { display: inline-flex; align-items: center; gap: 4px; background: none; border: 0; color: var(--accent); font-size: 15px; cursor: pointer; }
  .sh .see:disabled { color: var(--muted); }
  .grip { display: grid; place-items: center; width: 30px; height: 44px; flex: none; color: var(--muted); touch-action: none; cursor: grab; }
  .grip svg { width: 18px; height: 18px; }
  .song.dragged { transform: translateY(var(--dy)); z-index: 3; position: relative; background: var(--raised); box-shadow: var(--shadow-pop); }
  .song.gap-before { box-shadow: inset 0 3px 0 var(--accent); }
  .song.gap-after { box-shadow: inset 0 -3px 0 var(--accent); }
  .pick input { margin: 0; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 16px; }
  .found { list-style: none; margin: 0; padding: 0 0 20px; overflow-y: auto; min-height: 0; }
  .found button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 8px; background: none; border: 0; border-bottom: 1px solid var(--line); color: var(--ink); text-align: left; cursor: pointer; }
  .found button > span { flex: 1; min-width: 0; display: grid; }
  .found b { font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .found small { color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .found :global(svg) { color: var(--accent); width: 18px; height: 18px; }
  .found .none { color: var(--muted); padding: 12px 8px; }
  .note { display: flex; align-items: center; gap: 8px; margin: 8px 16px 0; padding: 10px 12px; border-radius: 10px; background: var(--surface); color: var(--ink-2); font-size: 13.5px; }
  .note.warn { color: var(--warn, var(--ink)); border: 1px solid var(--line-2); }
  .note .spin { width: 14px; height: 14px; flex: none; }
  .pset { display: grid; gap: 16px; margin: 0 -14px; padding-bottom: 8px; }
  .muted { color: var(--muted); padding: 20px; }
  .wait { display: grid; justify-items: center; gap: 12px; padding: 40px 20px; color: var(--ink-2); text-align: center; }
  .spin { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--line-2); border-top-color: var(--accent); animation: turn .9s linear infinite; }
  @keyframes turn { to { transform: rotate(360deg); } }
  .head { display: grid; gap: 10px; padding: 0 16px; }
  .sum { margin: 0; display: flex; align-items: baseline; gap: 10px; color: var(--ink-2); font-size: 14px; }
  .sum b { color: var(--ink); font-size: 24px; }
  .mono { font-family: var(--font-mono); }
  .seg { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 3px; gap: 3px; border-radius: 12px; background: var(--raised); }
  .seg button { min-height: 36px; border: 0; border-radius: 9px; background: none; color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; }
  .seg button[aria-checked='true'] { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / .3); }
  .opts { display: flex; gap: 8px; flex-wrap: wrap; }
  .opt { min-height: 36px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 14px; font-weight: 600; cursor: pointer; }
  .opt.ic { width: 40px; padding: 0; font-size: 18px; }
  .opt:disabled { color: var(--muted); }
  .lens { display: flex; flex-wrap: wrap; gap: 6px; }
  .lens button { min-height: 34px; padding: 0 12px; border-radius: 17px; border: 1px solid var(--line); background: var(--surface); color: var(--ink-2); cursor: pointer; }
  .lens button.on { border-color: var(--accent); color: var(--accent); font-weight: 700; }
  .strip { position: relative; height: calc(var(--decks) * 16px + 8px); margin: 0 16px; border-radius: 10px; background: var(--surface); border: 1px solid var(--line); overflow: hidden; touch-action: none; cursor: pointer; }
  .blk { position: absolute; box-sizing: border-box; border: 1px solid var(--ground); border-radius: 4px; background: hsl(var(--h) 60% 48% / .75); }
  .blk.now { background: hsl(var(--h) 80% 58%); }
  .head-line { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--ink); }
  .transport { display: flex; align-items: center; gap: 12px; padding: 0 16px; }
  .playbtn { width: 52px; height: 52px; border-radius: 50%; border: 0; background: var(--accent); color: var(--accent-ink); font-size: 18px; cursor: pointer; flex: none; }
  .time { font-size: 14px; }
  .by { margin-left: auto; color: var(--muted); font-size: 12.5px; text-align: right; }
  .order { list-style: none; margin: 0; padding: 0 16px; display: grid; }
  .song { display: flex; align-items: center; gap: 10px; min-height: 58px; border-bottom: 1px solid var(--line); }
  .song.now .txt b { color: var(--accent); }
  .song :global(.cov) { border-radius: 6px; background: var(--raised); }
  .when { width: 44px; font-size: 12.5px; color: var(--muted); flex: none; }
  .txt { flex: 1; min-width: 0; display: grid; gap: 2px; background: none; border: 0; padding: 6px 0; color: var(--ink); text-align: left; cursor: pointer; }
  .txt b { font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .txt small { color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dots { width: 44px; height: 44px; flex: none; background: none; border: 0; color: var(--muted); font-size: 22px; cursor: pointer; }
  .over { display: flex; padding: 6px 0 6px 54px; border-bottom: 1px solid var(--line); }
  .chip { min-height: 30px; padding: 0 12px; border-radius: 15px; border: 1px dashed color-mix(in srgb, var(--accent) 55%, var(--line)); background: color-mix(in srgb, var(--accent) 8%, transparent); color: var(--ink-2); font-size: 13px; font-weight: 600; cursor: pointer; }
  .save { display: grid; gap: 10px; padding: 0 16px; }
  .save h3 { margin: 6px 0 0; font-size: 18px; }
  .bar { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--accent); transform-origin: left; }
  .err { color: var(--bad); margin: 0; }
  .fine { color: var(--muted); margin: 0; font-size: 13px; }
  .scrim { position: fixed; inset: 0; z-index: 60; background: var(--scrim); }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 61; display: grid; gap: 10px; padding: 0 16px calc(env(safe-area-inset-bottom, 0px) + 18px); max-height: 85vh; overflow-y: auto;
    background: var(--ground); border-radius: 16px 16px 0 0; box-shadow: var(--shadow-pop); animation: rise .25s ease-out; }
  .sheet header { position: relative; display: flex; align-items: center; gap: 8px; min-height: 54px; padding-top: 6px; }
  .sheet .grab { position: absolute; top: 6px; left: 50%; width: 38px; height: 5px; margin-left: -19px; border-radius: 3px; background: var(--line-2); }
  .who { flex: 1; margin: 0; font-size: 14px; color: var(--ink-2); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .done { background: none; border: 0; color: var(--accent); font-size: 16px; font-weight: 700; padding: 10px 4px; cursor: pointer; }
  h4 { margin: 6px 0 0; font-size: 12.5px; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 6px; }
  .grid.two { grid-template-columns: 1fr 1fr; }
  .grid button { min-height: 40px; border-radius: 10px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 14px; font-weight: 600; cursor: pointer; }
  .grid button[aria-checked='true'] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
  .hear { min-height: 46px; border-radius: 12px; border: 0; background: var(--accent); color: var(--accent-ink); font-size: 16px; font-weight: 700; cursor: pointer; margin-top: 6px; }
  @keyframes rise { from { transform: translateY(100%); } }
  @media (prefers-reduced-motion: reduce) { .sheet, .spin { animation: none; } }
</style>
