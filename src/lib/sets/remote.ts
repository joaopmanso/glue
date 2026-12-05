/* A set mixed by another computer's GLUE Home (ADR 0213): on a phone or a laptop away from the songs, the computer
   that has every song of the set mixes it (the website's mixer, ported: crates/glue-sets) and streams it over the
   device's connection as Opus at 48 kHz, only as far ahead as this page lets it (`set-credit`). The page decodes the
   packets (WebCodecs) and plays them; nothing of the songs crosses the link. */
import { lib } from '../library.svelte';
import { remoteFiles } from '../remoteFiles.svelte';
import { localHome } from '../localHome.svelte';
import { account } from '../account.svelte';
import { MIX_RATE, type SetPlan } from '../../core/sets/types';

/** Opus's rate, and how far ahead of the playhead GLUE Home may render (s), asked again every few seconds. */
export const REMOTE_RATE = 48_000;
const AHEAD = 20, AGAIN = 5;

/** The packets in one of the stream's messages: each a u16 length (little endian), then its bytes. */
export function packets(b: Uint8Array): Uint8Array[] {
  const out: Uint8Array[] = [];
  for (let at = 0; at + 2 <= b.length;) {
    const n = b[at] | (b[at + 1] << 8);
    if (at + 2 + n > b.length) break;
    out.push(b.subarray(at + 2, at + 2 + n));
    at += 2 + n;
  }
  return out;
}

interface Where { home: string; profile: string; collection: string; ids: Map<string, string>; back: Map<string, string> }

/** One playing of the stream: more credit as it plays, stopped. */
export interface RemoteStream { credit: (frame: number) => void; stop: () => void }

export class RemoteSet {
  private id: string | null = null;
  private where: Where | null = null;
  private sent: SetPlan | null = null;
  /** The mix's length (frames at the mix rate). */
  length = 0;
  /** Why no GLUE Home mixes it, or ''; the computer that does. */
  why = '';
  computer = '';

  /** Every song of the plan on one other computer whose GLUE Home is online (not this computer's: that one mixes over
      the local link, lib/sets/home.ts). */
  private locate(plan: SetPlan): Where | null {
    if (typeof AudioDecoder === 'undefined') { this.why = 'This browser can’t play GLUE Home’s stream (no WebCodecs).'; return null; }
    let w: Where | null = null;
    for (const it of plan.items) {
      const t = lib.store?.tracks.get(it.id), r = t?.remote;
      if (!t || !r?.id || !r.profile || !r.collection) { this.why = ''; return null; }
      const home = remoteFiles.homeOf(t);
      if (!home || home === localHome.link?.home) { this.why = home ? '' : (r.name ?? 'Its computer') + '’s GLUE Home isn’t online: mixed here instead.'; return null; }
      if (!w) w = { home, profile: r.profile, collection: r.collection, ids: new Map(), back: new Map() };
      else if (w.home !== home || w.profile !== r.profile || w.collection !== r.collection) { this.why = 'The set’s songs are on more than one computer: mixed here instead.'; return null; }
      w.ids.set(it.id, r.id); w.back.set(r.id, it.id);
    }
    return w;
  }
  /** The plan as that GLUE Home knows its songs. */
  private theirs(plan: SetPlan, w: Where) {
    const p = JSON.parse(JSON.stringify(plan)) as SetPlan;
    for (const it of p.items) it.id = w.ids.get(it.id) ?? it.id;
    return p;
  }

  /** A session for this plan on the GLUE Home that has its songs (kept to the plan as it changes), or null. */
  async ready(plan: SetPlan): Promise<{ length: number } | null> {
    const w = this.locate(plan);
    if (!w) { await this.close(); return null; }
    if (this.where && this.where.home !== w.home) await this.close();
    try {
      if (this.id && this.sent !== plan) {
        const r = await remoteFiles.ask(w.home, { t: 'set-plan', set: this.id, plan: this.theirs(plan, w) }).catch(() => null);
        if (r) { this.sent = plan; this.length = (r.data as { length: number }).length; }
        else this.id = null;
      }
      if (!this.id) {
        const r = (await remoteFiles.ask(w.home, { t: 'set-open', profile: w.profile, collection: w.collection, plan: this.theirs(plan, w) })).data as { id: string; length: number; missing: { id: string }[] };
        if (r.missing.length) {
          void remoteFiles.ask(w.home, { t: 'set-close', set: r.id }).catch(() => {});
          const t = lib.store?.tracks.get(w.back.get(r.missing[0].id) ?? '');
          this.why = (t ? '“' + (t.title || t.fileName) + '”' : 'A song') + (r.missing.length > 1 ? ' and ' + (r.missing.length - 1) + ' more aren’t' : ' isn’t') + ' reachable for GLUE Home: mixed here instead.';
          return null;
        }
        this.id = r.id; this.sent = plan; this.length = r.length;
      }
    } catch (e) { this.why = 'GLUE Home couldn’t mix it (' + (e as Error).message + '): mixed here instead.'; this.id = null; return null; }
    this.where = w; this.why = '';
    this.computer = account.devices.find(d => d.id === w.home)?.name ?? 'GLUE Home';
    return { length: this.length };
  }

  /** The mix from `from` (mix frames): each decoded block at 48 kHz as it comes, then the end (or why it stopped). */
  play(from: number, onBlock: (l: Float32Array, r: Float32Array) => void, onEnd: (error?: string) => void): RemoteStream | null {
    const w = this.where, id = this.id;
    if (!w || !id) return null;
    let stopped = false, skip = 0, ts = 0, credited = from + AHEAD * MIX_RATE;
    const dec = new AudioDecoder({
      output: d => {
        const n = d.numberOfFrames, l = new Float32Array(n), r = new Float32Array(n);
        d.copyTo(l, { planeIndex: 0, format: 'f32-planar' });
        d.copyTo(r, { planeIndex: d.numberOfChannels > 1 ? 1 : 0, format: 'f32-planar' });
        d.close();
        if (stopped) return;
        // The encoder's look-ahead first: dropped, so the mix starts where it was asked to.
        const cut = Math.min(skip, n); skip -= cut;
        if (cut < n) onBlock(cut ? l.subarray(cut) : l, cut ? r.subarray(cut) : r);
      },
      error: e => { if (!stopped) { stopped = true; onEnd('GLUE Home’s stream couldn’t be decoded here (' + e.message + ')'); } },
    });
    dec.configure({ codec: 'opus', sampleRate: REMOTE_RATE, numberOfChannels: 2 });
    void remoteFiles.ask(w.home, { t: 'set-play', set: id, from: Math.round(from), upto: Math.round(credited) }, {
      onMeta: d => { skip = (d as { skip?: number } | null)?.skip ?? 0; },
      onChunk: b => {
        if (stopped) return;
        for (const p of packets(b)) { dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: ts, duration: 20_000, data: p })); ts += 20_000; }
      },
    }).then(async () => { if (stopped) return; await dec.flush().catch(() => {}); if (!stopped) onEnd(); }, e => { if (!stopped) onEnd((e as Error).message); })
      .finally(() => { stopped = true; try { dec.close(); } catch { /* closed */ } });
    return {
      credit: frame => {
        if (stopped || frame + (AHEAD - AGAIN) * MIX_RATE < credited) return;
        credited = frame + AHEAD * MIX_RATE;
        void remoteFiles.ask(w.home, { t: 'set-credit', set: id, upto: Math.round(credited) }).catch(() => {});
      },
      stop: () => {
        if (stopped) return;
        stopped = true;
        try { dec.close(); } catch { /* closed */ }
        void remoteFiles.ask(w.home, { t: 'set-stop', set: id }).catch(() => {});
      },
    };
  }

  async close() {
    const id = this.id, w = this.where;
    this.id = null; this.sent = null; this.where = null; this.computer = '';
    if (id && w) await remoteFiles.ask(w.home, { t: 'set-close', set: id }).catch(() => {});
  }
}
