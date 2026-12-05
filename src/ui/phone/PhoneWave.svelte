<script lang="ts">
  /* A song's whole waveform on the phone (ADR 0214): the player's seek bar and the song page's picture of it. The three
     bands as Prepare draws them, its cue points (hot cues lettered on a rail above, tapped to jump), what's been played
     lit and a playhead; tap or drag to seek. The waveform is this device's, else GLUE Home's on the song's computer
     (lib/waves); without one, a plain bar seeks. */
  import { untrack } from 'svelte';
  import { lib } from '../../lib/library.svelte';
  import { remoteFiles } from '../../lib/remoteFiles.svelte';
  import { keptWave, waveFor } from '../../lib/waves';
  import { cuesFor } from '../../lib/cues';
  import { readPref } from '../../lib/prefs';
  import { drawWave, type Scheme } from '../render/wave';
  import { fitCanvas, theme, withAlpha } from '../render/canvas';
  import { fmtTime } from '../../core/format';
  import type { Waveform } from '../../core/audio/waveform';
  import type { Track } from '../../store/types';

  /** `wait`: a song is starting; GLUE Home isn't asked to draw one until it plays (the song comes first). */
  let { t, time = null, duration = 0, onseek, id, wait = false }: { t: Track; time?: number | null; duration?: number; onseek?: (s: number) => void; id?: string; wait?: boolean } = $props();

  let w = $state.raw<Waveform | null>(null);
  let loading = $state(false);
  let shown = '';
  $effect(() => {
    const tr = t, key = tr.id + ':' + tr.size + ':' + tr.mtime, held = wait;
    // Read without depending on it: this effect sets it.
    if (shown === key && untrack(() => w)) return;
    if (shown !== key) { w = null; shown = key; }
    loading = true;
    let live = true;
    void (async () => {
      let got = await keptWave(tr);
      // Made only where it's cheap for this device: GLUE Home on the song's computer, or this device's own file.
      if (!got && !held && (tr.remote ? !!remoteFiles.homeOf(tr) : lib.playsHere(tr))) got = await waveFor(tr).catch(() => null);
      if (live && (got || !held)) { w = got; loading = false; }
    })();
    return () => { live = false; };
  });
  const cues = $derived.by(() => { void lib.version; return cuesFor(t.id); });
  const hot = $derived(cues.filter(c => c.num != null && c.kind !== 'load' && c.kind !== 'fade'));
  const d = $derived(duration || w?.duration || t.duration || 0);
  let scrub = $state<number | null>(null);
  const at = $derived(scrub ?? time);
  const scheme = readPref('prepScheme', 'rgb') as Scheme;

  let cv = $state<HTMLCanvasElement>();
  let size = $state(0);
  $effect(() => { if (!cv) return; const ro = new ResizeObserver(() => size++); ro.observe(cv); return () => ro.disconnect(); });
  // The song drawn once (with its cues) to an image; the playhead over it on each move.
  let img: HTMLCanvasElement | null = null;
  let drawn = $state(0);
  $effect(() => {
    const wave = w, cs = cues; void size;
    if (!cv || !wave) { img = null; return; }
    const { w: W, h: H } = fitCanvas(cv), dpr = Math.min(2, window.devicePixelRatio || 1);
    img ??= document.createElement('canvas');
    img.width = Math.round(W * dpr); img.height = Math.round(H * dpr);
    const c = img.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWave(c, W, H, wave, { scheme, clear: true, t0: 0, t1: wave.duration, grid: null, playhead: null, cues: cs.map(x => ({ ...x, num: null })) });
    untrack(() => drawn++);
  });
  $effect(() => {
    const p = at, len = d; void drawn; void size;
    if (!cv || !img || !w) return;
    const { ctx, w: W, h: H } = fitCanvas(cv);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    if (p == null || !len) return;
    // What's still to come, dimmed; the playhead.
    const x = Math.max(0, Math.min(W, p / len * W));
    ctx.fillStyle = withAlpha(theme().raised, 0.55); ctx.fillRect(x, 0, W - x, H);
    ctx.fillStyle = theme().ink; ctx.fillRect(Math.round(x) - 1, 0, 2, H);
  });

  function frac(e: PointerEvent) { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); }
  function down(e: PointerEvent) { if (!onseek || !d) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); scrub = frac(e) * d; }
  function move(e: PointerEvent) { if (scrub != null) scrub = frac(e) * d; }
  function up() { if (scrub == null) return; const s = scrub; scrub = null; onseek?.(s); }
  function key(e: KeyboardEvent) {
    if (!onseek || !d || time == null) return;
    const step = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0;
    if (step) { e.preventDefault(); onseek(Math.max(0, Math.min(d, time + step))); }
  }
  const LETTERS = 'ABCDEFGH';
</script>

<div class="pw" class:none={!w} {id} data-wave={w ? 'ready' : loading ? 'loading' : 'none'}>
  {#if hot.length && d}
    <div class="rail" aria-label="Hot cues">
      {#each hot as c (c.num + ':' + c.t)}
        <button type="button" class="flag" data-cue={LETTERS[c.num!]} style:left={(c.t / d * 100) + '%'} style:--c={c.color ?? '#e91a2d'} disabled={!onseek}
          aria-label={'Hot cue ' + LETTERS[c.num!] + (c.name ? ' ' + c.name : '') + ' at ' + fmtTime(c.t)} onclick={() => onseek?.(c.t)}>{LETTERS[c.num!]}</button>
      {/each}
    </div>
  {/if}
  <div class="track" role="slider" tabindex={onseek ? 0 : -1} aria-label="Playback position" aria-valuemin={0} aria-valuemax={Math.round(d)} aria-valuenow={Math.round(at ?? 0)} aria-valuetext={fmtTime(at ?? 0)}
    onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={() => (scrub = null)} onkeydown={key}>
    {#if w}<canvas bind:this={cv}></canvas>
    {:else}<span class="bar"><span class="fill" style:width={(d && at != null ? Math.min(1, at / d) * 100 : 0) + '%'}></span></span>{/if}
  </div>
</div>

<style>
  .pw { position: relative; display: grid; gap: 2px; }
  .rail { position: relative; height: 24px; margin: 0 6px; }
  .flag { position: absolute; top: 0; transform: translateX(-50%); min-width: 22px; height: 22px; padding: 0 4px; border: 0; border-radius: 5px; background: var(--c); color: #000; font: 700 11.5px var(--font-mono); cursor: pointer; }
  .flag::after { content: ''; position: absolute; left: 50%; bottom: -4px; width: 2px; height: 4px; margin-left: -1px; background: var(--c); }
  .flag:disabled { cursor: default; opacity: .85; }
  .track { touch-action: none; cursor: pointer; border-radius: 8px; outline-offset: 2px; }
  canvas { display: block; width: 100%; height: 72px; border-radius: 8px; background: var(--surface); }
  .none .track { padding: 12px 0; }
  .bar { display: block; height: 4px; border-radius: 2px; background: var(--line-2); overflow: hidden; }
  .fill { display: block; height: 100%; background: var(--accent); }
</style>
