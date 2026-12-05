<script lang="ts">
  import Icon from '../Icon.svelte';
  /* A song's page on the phone (ADR 0212), in place of the desktop's: its cover, play, the facts a DJ looks at (tempo,
     key, length, quality), the rating, tags, genre, the playlists it's in, notes, its info edited, where its file is,
     and what the DJ apps say. The full analysis and Prepare stay on the computer. Swipe sideways for the next song. */
  import { lib } from '../../lib/library.svelte';
  import { app } from '../../lib/app.svelte';
  import { view } from '../../lib/view.svelte';
  import { phone } from '../../lib/phone.svelte';
  import { router, trackHref } from '../../lib/route.svelte';
  import { nowPlaying } from '../../lib/nowPlaying.svelte';
  import { player } from '../../lib/player.svelte';
  import { remoteFiles } from '../../lib/remoteFiles.svelte';
  import { auto } from '../../lib/auto.svelte';
  import { asShown, MARKED_FINE } from '../../core/library/summary';
  import { tagsOf } from '../../core/library/tagging';
  import { tagColorOf } from '../../lib/tags.svelte';
  import { bpmShown, fmtBpm } from '../../lib/bpm';
  import { keyLabel } from '../../core/audio/keys';
  import { fmtTime } from '../../core/format';
  import { facetKey, facetValue } from '../../core/library/browse';
  import { trackMenu } from '../../lib/trackMenu';
  import { addMenu } from '../../lib/phoneLists';
  import CoverArt from '../library/CoverArt.svelte';
  import { covers } from '../../lib/covers.svelte';
  import Stars from '../library/Stars.svelte';
  import Parts from '../Parts.svelte';
  import PhoneWave from './PhoneWave.svelte';

  let { id }: { id: string } = $props();
  const APP_NAMES: Record<string, string> = { rekordbox: 'rekordbox', engine: 'Engine DJ', serato: 'Serato', traktor: 'Traktor', apple: 'Apple Music', m3u: 'M3U' };
  const t = $derived.by(() => { void lib.version; return lib.store?.tracks.get(id) ?? null; });
  const raw = $derived.by(() => { void lib.version; return lib.store?.analysis.get(id) ?? null; });
  const sum = $derived(asShown(t, raw));
  const lists = $derived.by(() => { void lib.version; return lib.listsContaining(id); });
  const imported = $derived.by(() => {
    void lib.version;
    const out: { app: string; st: { bpm: number | null; key: string | null; rating: number | null; playCount: number | null; cues: number } }[] = [];
    for (const s of lib.store?.sources.values() ?? []) { const st = s.tracks.find(x => x.trackId === id); if (st) out.push({ app: APP_NAMES[s.app] ?? s.app, st }); }
    return out;
  });
  const bpm = $derived(t ? bpmShown(t, sum) : null);
  const key = $derived(sum?.key ? keyLabel(sum.key, app.keyNotation) : imported.find(x => x.st.key)?.st.key ?? null);
  const plays = $derived(!!t && lib.playsHere(t));
  const why = $derived(t ? remoteFiles.whyNot(t) : null);
  const where = $derived(t?.remote ? t.remote.name : t?.relPath ? (lib.rootState(t.rootId)?.root.name ?? 'This device') : t?.fileKey ? 'This device' : null);
  const current = $derived(nowPlaying.trackId === id && !!player.url);
  const playing = $derived(current && !player.paused);
  const ext = $derived(t?.fileName.split('.').pop()?.toUpperCase() ?? '—');
  const edit = $derived(!!t && !lib.readOnly && lib.canEditInfo(t));

  // Next and previous: the list it was opened from.
  const order = $derived(view.rows(app.keyNotation).map(r => r.t.id));
  const pos = $derived(order.indexOf(id));
  const go = (d: number) => { const n = order[pos + d]; if (pos >= 0 && n) router.replace(trackHref(n, 'details')); };
  let x0 = 0, y0 = 0;
  function swipe(e: TouchEvent) {
    const c = e.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(dx < 0 ? 1 : -1);
  }
  function play() {
    if (!t) return;
    if (!plays) { lib.notice = 'This song can’t play here: ' + (why ?? 'its file isn’t reachable') + '.'; return; }
    if (nowPlaying.trackId === id && player.url) { player.toggle(); return; }
    void nowPlaying.play(id, pos >= 0 ? order : [id]);
  }
</script>

{#if !t}
  <p class="gone">This song isn’t in the open collection.</p>
{:else}
<article class="song" id="phone-song" data-track={id}>
  <!-- svelte-ignore a11y_no_static_element_interactions (a swipe; Previous and Next are the buttons below) -->
  <div class="hero" ontouchstart={e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }} ontouchend={swipe}>
    <CoverArt {t} size={320} px={240} />
    <h2>{t.title || t.fileName}</h2>
    {#if t.artist}<button type="button" class="artist" onclick={() => { router.go('#/'); phone.show('library'); phone.songs({ kind: 'facet', by: 'artist', key: facetKey(facetValue(t, 'artist')), value: facetValue(t, 'artist') }); }}>{t.artist}</button>{/if}
    {#if t.album || t.year}<p class="album"><Parts items={[t.album, t.year]} /></p>{/if}
    <!-- A cover looked up on public music services (the tags have none): not this one, and GLUE won't show it again. -->
    {#if (void covers.version, covers.isFound(t))}<button type="button" class="wrong" id="wrong-cover" onclick={() => void covers.refuse(t)}>Wrong cover</button>{/if}
  </div>

  <div class="acts">
    <button type="button" class="play" id="song-play" class:off={!plays} onclick={play}><Icon name={playing ? 'pause' : 'play'} /> {playing ? 'Pause' : 'Play'}</button>
    <button type="button" class="round" aria-label="Play next" title="Play next" onclick={() => { nowPlaying.enqueue([id], 'next'); lib.notice = 'Plays next.'; }}><Icon name="play-next" /></button>
    <button type="button" class="round" id="song-add" aria-label="Add to playlist" onclick={() => phone.menu('Add to', () => addMenu([id]))}><Icon name="plus" /></button>
    <button type="button" class="round" id="song-more" aria-label="More" onclick={() => phone.menu(t.title || t.fileName, () => trackMenu([id], { order }))}>⋯</button>
  </div>

  <div class="tiles">
    <div class="tile"><small>BPM</small><b>{bpm ? fmtBpm(bpm) : '—'}</b></div>
    <div class="tile"><small>Key</small><b>{key ?? '—'}</b></div>
    <div class="tile"><small>Length</small><b>{t.duration ? fmtTime(t.duration) : '—'}</b></div>
    <div class="tile q" data-grade={sum?.error ? 'bad' : sum?.grade ?? 'info'}><small>Quality</small><b>{sum ? (sum.error ? 'Error' : sum.label) : 'Not yet'}</b></div>
  </div>
  <!-- Its waveform and cue points (ADR 0214); seeks while it's the song playing. -->
  <div class="wave"><PhoneWave {t} id="song-wave" time={current ? player.time : null} duration={current ? player.duration || 0 : 0} onseek={current ? x => player.seek(x) : undefined} /></div>
  {#if sum && !sum.error && (sum.grade !== 'ok' || sum.label === MARKED_FINE)}
    <div class="verdict" data-grade={sum.grade}>
      <p>{sum.headline}</p>
      {#if raw && raw.grade !== 'ok' && !t.remote && !lib.readOnly}
        {#if sum.label === MARKED_FINE}<button type="button" class="link" id="undo-fine" onclick={() => lib.markFine([id], false)}>Show GLUE’s verdict again</button>
        {:else}<button type="button" class="link" id="not-a-problem" onclick={() => lib.markFine([id], true)}>Not a problem</button>{/if}
      {/if}
    </div>
  {/if}

  <div class="group">
    <div class="cell"><span class="lbl">Rating</span><span class="rate"><Stars value={t.rating ?? imported.find(x => x.st.rating)?.st.rating ?? null} dim={t.rating == null} size={22} onset={v => lib.rateTracks([id], v)} /><span class="sr">{t.rating != null ? t.rating + ' / 5' : 'not rated'}</span></span></div>
    <button type="button" class="cell" id="track-genre" disabled={!edit} onclick={e => { const b = e.currentTarget.getBoundingClientRect(); view.genreFor = { ids: [id], x: b.left, y: b.bottom }; }}><span class="lbl">Genre</span><span class="val">{t.genre || 'Add'}</span><span class="chev"><Icon name="chev-right" /></span></button>
    {#if t.label}<div class="cell"><span class="lbl">Label</span><span class="val">{t.label}</span></div>{/if}
    <div class="cell"><span class="lbl">Format</span><span class="val">{ext}</span></div>
    <div class="cell"><span class="lbl">Added</span><span class="val">{new Date(t.addedAt).toLocaleDateString()}</span></div>
  </div>

  <div class="sh"><h2>Tags</h2><button type="button" class="see" id="track-tags" data-tags-open onclick={e => view.editTags(e.currentTarget, { ids: [id] })}>{tagsOf(t).length ? 'Edit' : 'Add'}</button></div>
  <div class="chips">
    {#each tagsOf(t) as g (g)}<button type="button" class="chip" style:--c={tagColorOf(g)} onclick={() => { router.go('#/'); phone.show('library'); phone.songs({ kind: 'tag', name: g }); }}>{g}</button>{:else}<span class="none">No tags yet.</span>{/each}
  </div>

  <div class="sh"><h2>In playlists</h2><button type="button" class="see" onclick={() => phone.menu('Add to', () => addMenu([id]))}>Add</button></div>
  <div class="group">
    {#each lists as l (l.id)}<button type="button" class="cell" onclick={() => { router.go('#/'); phone.show('playlists'); phone.songs({ kind: 'list', id: l.id }); }}><span class="dot" style:background={l.color ?? 'var(--line-2)'}></span><span class="txt"><b>{lib.listPath(l)}</b></span><span class="chev"><Icon name="chev-right" /></span></button>
    {:else}<p class="cell muted">In no playlist yet.</p>{/each}
  </div>

  <div class="sh"><h2>Notes</h2></div>
  <textarea class="notes" id="track-notes" rows="3" placeholder="Cue ideas, mix-in points, where it works in a set…" value={t.notes ?? ''} onchange={e => lib.setTrackNotes(id, e.currentTarget.value.trim() ? e.currentTarget.value : '')}></textarea>

  <div class="sh"><h2>File</h2></div>
  <div class="group">
    <div class="cell"><span class="lbl">On</span><span class="val">{where ?? '—'}</span><span class="dot" class:ok={plays}></span></div>
    {#if why}<p class="cell muted">{why}</p>{/if}
    {#if edit}<button type="button" class="cell" id="edit-info-btn" onclick={() => (view.infoFor = { ids: [id] })}><span class="txt"><b>Edit info</b></span><span class="chev"><Icon name="chev-right" /></span></button>{/if}
    <button type="button" class="cell" onclick={() => auto.show(id)}><span class="txt"><b>Build a playlist from this</b></span><span class="chev"><Icon name="chev-right" /></span></button>
  </div>
  {#if t.unwritten?.length}<p class="fine">Edited in GLUE, not in the file yet ({t.unwritten.join(', ')}): GLUE Home writes it there.</p>{/if}

  {#if imported.length}
    <details class="dj">
      <summary>In your DJ apps</summary>
      <div class="group">
        {#each imported as d (d.app)}<div class="cell"><span class="lbl">{d.app}</span><span class="val mono"><Parts items={[d.st.bpm ? +d.st.bpm.toFixed(2) + ' BPM' : '', d.st.key ?? '', d.st.cues ? d.st.cues + ' cues' : '', d.st.playCount ? d.st.playCount + ' plays' : '']} /></span></div>{/each}
      </div>
    </details>
  {/if}
  <p class="fine">The full analysis and Prepare (cues, the grid) are on GLUE on your computer.</p>
  <nav class="nextprev">
    <button type="button" disabled={pos <= 0} onclick={() => go(-1)}><Icon name="chev-left" /> Previous</button>
    <button type="button" disabled={pos < 0 || pos >= order.length - 1} onclick={() => go(1)}>Next <Icon name="chev-right" /></button>
  </nav>
</article>
{/if}

<style>
  .wave { margin: 4px 16px 10px; }
  .song { display: grid; gap: 14px; margin: 0 -14px; }
  .gone { color: var(--muted); padding: 20px; }
  .hero { display: grid; justify-items: center; gap: 4px; padding: 6px 16px 0; text-align: center; touch-action: pan-y; }
  .hero :global(.cov) { border-radius: 14px; background: var(--raised); box-shadow: 0 18px 40px -18px rgb(0 0 0 / .7); margin-bottom: 14px; }
  .hero :global(.cov:not(.has)) { display: grid; place-items: center; }
  .hero :global(.cov:not(.has)::before) { content: '♪'; font-size: 72px; color: var(--muted); }
  h2 { margin: 0; font-size: 22px; line-height: 1.2; }
  .artist { background: none; border: 0; color: var(--accent); font-size: 17px; font-weight: 600; padding: 2px; cursor: pointer; }
  .album { margin: 0; color: var(--muted); font-size: 14px; }
  .wrong { background: none; border: 0; color: var(--muted); font-size: 12.5px; text-decoration: underline; padding: 4px; cursor: pointer; }
  .acts { display: flex; gap: 10px; padding: 0 16px; }
  .play { flex: 1; min-height: 48px; border-radius: 14px; border: 0; background: var(--accent); color: var(--accent-ink); font-size: 17px; font-weight: 750; cursor: pointer; }
  .play.off { opacity: .5; }
  .round { width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--line-2); background: var(--surface); color: var(--ink); font-size: 20px; cursor: pointer; flex: none; }
  .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 0 16px; }
  .tile { display: grid; gap: 2px; padding: 10px 8px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); text-align: center; min-width: 0; }
  .tile small { color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: .05em; font-weight: 650; }
  .tile b { font: 700 16px var(--font-mono); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tile.q b { font: 700 13px var(--font-sans); }
  .q[data-grade='ok'] b { color: var(--ok); } .q[data-grade='warn'] b { color: var(--warn); } .q[data-grade='bad'] b { color: var(--bad); }
  .verdict { margin: 0 16px; padding: 10px 14px; border-radius: 12px; background: color-mix(in srgb, var(--warn) 12%, var(--surface)); border: 1px solid color-mix(in srgb, var(--warn) 35%, var(--line)); display: grid; gap: 6px; }
  .verdict[data-grade='bad'] { background: color-mix(in srgb, var(--bad) 12%, var(--surface)); border-color: color-mix(in srgb, var(--bad) 35%, var(--line)); }
  .verdict p { margin: 0; font-size: 14px; color: var(--ink-2); }
  .link { justify-self: start; background: none; border: 0; padding: 0; color: var(--accent); font-weight: 650; font-size: 14px; cursor: pointer; }
  .lbl { color: var(--muted); font-size: 14.5px; min-width: 72px; }
  .val { flex: 1; text-align: right; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rate { flex: 1; display: flex; justify-content: flex-end; align-items: center; gap: 8px; }
  .sr { color: var(--muted); font-size: 12.5px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px; }
  .chip { min-height: 34px; padding: 0 12px; border-radius: 17px; border: 1px solid color-mix(in srgb, var(--c) 45%, var(--line)); background: color-mix(in srgb, var(--c) 14%, var(--surface)); color: var(--ink); font-size: 14.5px; font-weight: 600; cursor: pointer; }
  .none { color: var(--muted); font-size: 14px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--muted); flex: none; }
  .dot.ok { background: var(--ok); }
  .notes { margin: 0 16px; padding: 12px 14px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: 16px var(--font-sans); resize: vertical; }
  .fine { margin: 0 20px; color: var(--muted); font-size: 12.5px; }
  .dj summary { padding: 0 16px 8px; font-weight: 650; cursor: pointer; }
  .mono { font-family: var(--font-mono); font-size: 13px; }
  .nextprev { display: flex; justify-content: space-between; padding: 0 16px; }
  .nextprev button { background: none; border: 0; color: var(--accent); font-size: 15px; font-weight: 600; padding: 10px 0; cursor: pointer; }
  .nextprev button:disabled { color: var(--muted); }
</style>
