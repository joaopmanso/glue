/* The set open at #/set/<id> (ADR 0199, 0200): a playlist laid out as a mix, planned from its songs' grids and sound
   profiles, kept on the playlist (List.set). One set on every device (ADR 0214): opened as kept while the playlist is
   as it was planned from (planFits), planned again only when the playlist changed or the user asks. What planning needs
   of a song on another computer (its waveform) comes from GLUE Home there, never the song itself. */
import { lib } from '../library.svelte';
import { mainOf } from '../cues';
import { bpmOf } from '../bpm';
import { keptWave, waveFor } from '../waves';
import { gridFor } from '../../core/sets/grid';
import { planSet, type PlanSong } from '../../core/sets/plan';
import { planFits } from '../../core/sets/fits';
import { curveOf } from '../../core/audio/sound';
import { likeness } from '../../core/library/energy';
import { auto } from '../auto.svelte';
import type { Waveform } from '../../core/audio/waveform';
import type { SetPlan, SetStyle } from '../../core/sets/types';
import type { List, Track } from '../../store/types';

interface Snap { plan: SetPlan; order: string[] }
type Choices = Parameters<typeof planSet>[1];
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

class Sets {
  listId = $state<string | null>(null);
  plan = $state.raw<SetPlan | null>(null);
  status = $state<'idle' | 'planning' | 'ready' | 'error'>('idle');
  /** What's happening while planning ("Getting the waveforms from GLUE Home on Desktop: 3 of 12"), or why it failed. */
  message = $state('');
  /** Said over a set that's open: why it can't be planned again now. */
  notice = $state('');
  /** Planning again (a style chosen, a song moved) is waiting for the songs' waveforms. */
  busy = $state(false);
  /** Each song's waveform, for the lanes (and the grids placed on it). */
  waves = $state.raw(new Map<string, Waveform>());
  /** Waveforms still being had, in the background ("3 of 12"), or ''. */
  drawing = $state('');
  /** Earlier and undone versions: the plan and the playlist's order with it. */
  private past = $state.raw<Snap[]>([]);
  private future = $state.raw<Snap[]>([]);
  /** The version before a drag, recorded when it ends. */
  private grabbed: Snap | null = null;
  private gen = 0;
  private asked = new Map<string, Promise<Waveform>>();

  list(): List | null { return this.listId ? lib.store?.lists.get(this.listId) ?? null : null; }

  /** Open a playlist's set: as kept while it fits the playlist (at once: its songs' grids are in it), else planned (the
      kept one's choices, or Continuous, 2 decks, each song's tempo, key lock). */
  async open(listId: string) {
    if (this.listId === listId && this.status !== 'idle') return;
    this.listId = listId; this.plan = null; this.waves = new Map(); this.status = 'planning'; this.message = ''; this.notice = ''; this.busy = false; this.past = []; this.future = []; this.grabbed = null;
    const g = ++this.gen;
    const l = this.list();
    if (!l) { this.status = 'error'; this.message = 'This playlist isn’t here.'; return; }
    try {
      if (l.set && planFits(l.set, l.items)) { this.plan = l.set; this.status = 'ready'; void this.loadWaves(l.items, false, g); return; }
      // Planned (again): every song's waveform first, its grid placed on it and its drops read from it.
      const why = await this.loadWaves(l.items, true, g);
      if (g !== this.gen) return;
      if (why) {
        if (!l.set) throw new Error('This set can’t be planned yet: ' + lower(why));
        // The kept one, as it was: planned again once the songs' waveforms can be had.
        this.plan = l.set; this.status = 'ready'; this.notice = 'The playlist changed since this set was planned, and it can’t be planned again yet: ' + lower(why);
        void this.loadWaves(l.items, false, g);
        return;
      }
      this.plan = this.make(l, l.set ? this.choicesOf(l.set) : { style: 'blend', decks: 2, tempo: { mode: 'songs' }, keyLock: true });
      this.save();
      this.status = 'ready';
      void this.loadWaves(l.items, false, g);
    } catch (e) { if (g === this.gen) { this.status = 'error'; this.message = (e as Error).message; } }
  }
  close() { this.gen++; this.listId = null; this.plan = null; this.status = 'idle'; this.waves = new Map(); this.drawing = ''; this.notice = ''; this.busy = false; this.past = []; this.future = []; }

  private choicesOf(p: SetPlan): Choices { return { style: p.style, decks: p.decks, tempo: p.tempo, keyLock: p.items[0]?.keyLock ?? true, length: p.length ?? null }; }

  /** Every song's waveform before planning again: false, with the notice saying why, when one can't be had. */
  private async readyToPlan(ids: string[]): Promise<boolean> {
    if (this.busy) return false;
    const g = this.gen;
    this.busy = true; this.notice = '';
    try {
      const why = await this.loadWaves(ids, true, g);
      if (g !== this.gen) return false;
      if (why) { this.notice = 'Can’t plan the set again: ' + lower(why); return false; }
      return true;
    } finally { if (g === this.gen) this.busy = false; }
  }

  /** Plan it again in another way (style, decks, tempo, key lock, length); the playlist's order as it is now. */
  async replan(o: Partial<{ style: SetStyle; decks: 2 | 3; tempo: SetPlan['tempo']; keyLock: boolean; length: number | null }>) {
    const l0 = this.list();
    if (!l0 || !this.plan || !await this.readyToPlan(l0.items)) return;
    const l = this.list(), p = this.plan;
    if (!l || !p) return;
    this.record();
    this.plan = this.make(l, { style: o.style ?? p.style, decks: o.decks ?? p.decks, tempo: o.tempo ?? p.tempo, keyLock: o.keyLock ?? (p.items[0]?.keyLock ?? true), length: o.length !== undefined ? o.length : p.length ?? null });
    this.save();
  }

  private make(l: List, o: Choices): SetPlan {
    const songs = l.items.map(id => lib.store?.tracks.get(id)).filter((t): t is Track => !!t).map(t => this.songOf(t)).filter((s): s is PlanSong => !!s);
    if (!songs.length) throw new Error('None of these songs has a tempo yet: they need their analysis first.');
    const sp = auto.sound();
    return { ...planSet(songs, { ...o, like: (a, b) => likeness(sp.timbre.get(a), sp.timbre.get(b)) }), of: [...l.items] };
  }
  /** How alike two songs sound, 0 … 1 (null: not known). */
  like(a: string, b: string): number | null { const sp = auto.sound(); return likeness(sp.timbre.get(a), sp.timbre.get(b)); }

  /** What planning needs of a song: its tempo and grid, length, loudness over time, key, its waveform's lows (drops). */
  songOf(t: Track): PlanSong | null {
    const a = lib.store?.analysis.get(t.id), main = mainOf(t.id)?.grid ?? null;
    const bpm = bpmOf(t, a, lib.djOf(t.id)?.bpm ?? null), g = gridFor(t.prep, bpm, main, this.waves.get(t.id) ?? null);
    if (!g || !t.duration) return null;
    return {
      id: t.id, bpm: g.bpm, beat0: g.beat0, bar: g.bar, duration: t.duration, guessed: g.guessed,
      low: (w => w ? { data: w.low, rate: w.rate } : null)(this.waves.get(t.id)),
      curve: a?.sound ? curveOf(a.sound) : null, step: a?.sound?.step, lufs: a?.sound?.lufs ?? null, key: a?.key ? { tonic: a.key.tonic, mode: a.key.mode } : null,
    };
  }

  /** The songs' waveforms: kept, else from GLUE Home (another computer's song), else made here from the file, each shown
      as it comes. `needed`: planning waits on them (the message counts); else in the background (`drawing`). Resolves
      to why a song on another computer couldn't be had (planning can't do without it), or null. */
  private async loadWaves(ids: string[], needed: boolean, g = this.gen): Promise<string | null> {
    const s = lib.store;
    const tracks = ids.map(id => s?.tracks.get(id)).filter((t): t is Track => !!t && t.status === 'linked' && !this.waves.has(t.id));
    const put = (id: string, w: Waveform) => { if (g === this.gen) { const m = new Map(this.waves); m.set(id, w); this.waves = m; } };
    // The kept ones first (quick), then the rest one by one.
    const make: Track[] = [];
    for (const t of tracks) {
      const w = await keptWave(t);
      if (g !== this.gen) return null;
      if (w) put(t.id, w); else make.push(t);
    }
    let i = 0, why: string | null = null;
    for (const t of make) {
      if (g !== this.gen) return null;
      i++;
      if (this.waves.has(t.id)) continue;
      if (needed) this.message = (t.remote ? 'Getting the waveforms from GLUE Home on ' + t.remote.name : 'Reading the songs') + ': ' + i + ' of ' + make.length;
      else this.drawing = i + ' of ' + make.length;
      try { put(t.id, await this.wave(t)); }
      catch (e) {
        // A song this device reads itself that can't be: drawn as a line, its first beat guessed. One on another
        // computer: its GLUE Home must draw it.
        if (t.remote && !why) { why = (e as Error).message || 'GLUE Home on ' + t.remote.name + ' couldn’t draw ' + (t.title || t.fileName) + '.'; if (needed) break; }
      }
    }
    if (g === this.gen) { if (needed) this.message = ''; else this.drawing = ''; }
    return why;
  }
  /** One song's waveform, asked for once while it's on its way. */
  private wave(t: Track): Promise<Waveform> {
    let p = this.asked.get(t.id);
    if (!p) { p = waveFor(t).finally(() => this.asked.delete(t.id)); this.asked.set(t.id, p); }
    return p;
  }

  // ---- shaping it by hand, with undo ----

  private snap(): Snap | null { const l = this.list(); return this.plan && l ? { plan: this.plan, order: [...l.items] } : null; }
  private record() { const x = this.snap(); if (x) { this.past = [...this.past.slice(-99), x]; this.future = []; } }
  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  /** A new version of the plan (a style chosen, a song moved): recorded for undo, kept on the playlist. */
  apply(plan: SetPlan) { this.record(); this.plan = plan; this.save(); }
  /** A drag: `grab` before it, `drag` as it goes (shown, not kept), `drop` at the end (recorded and kept). */
  grab() { this.grabbed = this.snap(); }
  drag(plan: SetPlan) { this.plan = plan; }
  drop() {
    const was = this.grabbed; this.grabbed = null;
    if (!was || was.plan === this.plan) return;
    this.past = [...this.past.slice(-99), was]; this.future = [];
    this.save();
  }
  undo() { this.step(this.past, this.future, x => { this.past = x.from; this.future = x.to; }); }
  redo() { this.step(this.future, this.past, x => { this.future = x.from; this.past = x.to; }); }
  private step(from: Snap[], to: Snap[], set: (x: { from: Snap[]; to: Snap[] }) => void) {
    const now = this.snap(), x = from[from.length - 1], l = this.list();
    if (!now || !x || !l) return;
    set({ from: from.slice(0, -1), to: [...to, now] });
    this.plan = x.plan;
    lib.store?.putList({ ...l, items: x.order, set: x.plan });
  }

  /** The playlist's songs in another order (song `from` put at `to`): the set planned again in that order. */
  async reorder(from: number, to: number) {
    const p0 = this.plan;
    if (!p0 || from === to) return;
    const ids = p0.items.map(i => i.id), [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    await this.reshape(l => [...ids, ...l.items.filter(id => !ids.includes(id))]);
  }
  /** A song taken out of the set: out of the playlist too (the set is the playlist mixed), planned again. */
  async remove(id: string) { await this.reshape(l => l.items.filter(x => x !== id)); }
  /** Songs added at the end of the set (and the playlist), planned again. */
  async add(ids: string[]) { await this.reshape(l => [...l.items, ...ids.filter(id => !l.items.includes(id))]); }
  /** The playlist's songs in a new order or set of songs, and the set planned again from them (its choices kept). */
  private async reshape(order: (l: List) => string[]) {
    const l0 = this.list();
    if (!l0 || !this.plan) return;
    const want = order(l0);
    if (!await this.readyToPlan(want)) return;
    const l = this.list(), p = this.plan;
    if (!l || !p) return;
    const next = { ...l, items: order(l) };
    let plan: SetPlan;
    try { plan = this.make(next, this.choicesOf(p)); } catch (e) { this.notice = (e as Error).message; return; }
    this.record();
    this.plan = plan;
    lib.store?.putList({ ...next, set: plan });
  }

  save() {
    const l = this.list();
    if (l && this.plan) lib.store?.putList({ ...l, set: this.plan });
  }
}
export const sets = new Sets();
