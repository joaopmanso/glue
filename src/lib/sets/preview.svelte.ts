/* A set's live preview (ADR 0201): the set worker (setplay.worker.ts) runs the file's mixer a second ahead and sends
   its blocks to a small AudioWorklet here, at the mix rate, through the player's output. Play, pause, seek, the
   playhead; an edit while playing carries on from where it is with the new plan. With this computer's GLUE Home
   (ADR 0204), it mixes and the worker reads its stream instead. With another computer's GLUE Home that has every song
   (ADR 0213), it mixes and streams Opus over the device's connection: decoded here into a second worklet at 48 kHz. */
import { player } from '../player.svelte';
import { lib } from '../library.svelte';
import { answerSong } from './songs';
import { HomeSet } from './home';
import { RemoteSet, REMOTE_RATE, type RemoteStream } from './remote';
import { MIX_RATE, type SetPlan } from '../../core/sets/types';
import type { FromSetPlay, ToSetPlay } from '../../workers/setplay.worker';

/** The worklet: plays the newest generation's blocks in order, says where it is and how much it has played. */
const PROCESSOR = `
class SetPlay extends AudioWorkletProcessor {
  constructor() {
    super();
    this.q = []; this.gen = -1; this.off = 0; this.played = 0; this.frame = -1; this.tick = 0; this.data = null; this.ended = false;
    this.port.onmessage = e => {
      const m = e.data;
      if (m.type === 'data') { this.data = m.port; this.data.onmessage = x => { this.start(x.data.gen, x.data.frame); if (x.data.gen === this.gen) this.q.push(x.data); }; }
      else if (m.type === 'gen') { this.start(m.gen, m.frame); }
      else if (m.type === 'block') { this.start(m.gen, m.frame); if (m.gen === this.gen) this.q.push(m); }
    };
  }
  // Generations only grow: a newer one (from either port, whichever comes first) starts afresh; an older one is let go.
  start(gen, frame) { if (gen > this.gen) { this.gen = gen; this.q = []; this.off = 0; this.played = 0; this.frame = frame; this.ended = false; } }
  process(_in, outputs) {
    const L = outputs[0][0], R = outputs[0][1] || L;
    let k = 0;
    while (k < L.length && this.q.length) {
      const b = this.q[0], n = Math.min(L.length - k, b.l.length - this.off);
      L.set(b.l.subarray(this.off, this.off + n), k); if (R !== L) R.set(b.r.subarray(this.off, this.off + n), k);
      k += n; this.off += n; this.played += n; this.frame = b.frame + this.off;
      if (this.off >= b.l.length) { this.q.shift(); this.off = 0; if (b.end) this.ended = true; }
    }
    if (k < L.length) { L.fill(0, k); if (R !== L) R.fill(0, k); }
    if (k && this.data) this.data.postMessage({ gen: this.gen, played: this.played });
    if (++this.tick % 4 === 0 || this.ended) { this.port.postMessage({ gen: this.gen, frame: this.frame, ended: this.ended && !this.q.length }); if (this.ended && !this.q.length) this.ended = false; }
    return true;
  }
}
registerProcessor('glue-setplay', SetPlay);
`;

class Preview {
  playing = $state(false);
  /** Where the playhead is (frames at the mix rate). */
  frame = $state(0);
  /** Songs being decoded before it can play on. */
  loading = $state(false);
  error = $state('');
  /** Who mixes what's heard: this computer's GLUE Home, or the browser (and why not GLUE Home, when it runs). */
  by = $state<'home' | 'browser'>('browser');
  why = $state('');
  /** The computer whose GLUE Home mixes it, when it's another one (ADR 0213). */
  computer = $state('');
  private home = new HomeSet();
  private remote = new RemoteSet();
  private mode: 'local' | 'remote' | 'browser' = 'browser';
  /** Another computer's mix: its own context at Opus's rate, the stream playing, where it started (both rates). */
  private r: { ctx: AudioContext; node: AudioWorkletNode; out: GainNode } | null = null;
  private stream: RemoteStream | null = null;
  private rFrom = 0;
  private r48 = 0;
  private synced: Promise<void> = Promise.resolve();
  private ctx: AudioContext | null = null;
  private node: AudioWorkletNode | null = null;
  private out: GainNode | null = null;
  private w: Worker | null = null;
  private gen = 0;
  private plan: SetPlan | null = null;
  private length = 0;

  /** The plan to play (sent on to the worker); while playing, it goes on from here with it. */
  setPlan(plan: SetPlan, length: number) {
    this.plan = plan; this.length = length;
    // Who mixes it is known before it plays (the page says so; GLUE Home starts reading the songs).
    this.synced = this.sync();
    if (!this.w) return;
    if (this.playing) void this.synced.then(() => { if (this.playing) this.go(this.frame); });
  }
  /** The worker told the plan, and who mixes it (GLUE Home kept to it first). */
  private async sync() {
    const plan = this.plan;
    if (!plan) return;
    const via = await this.home.ready(plan);
    if (plan !== this.plan) return;
    const far = via ? null : await this.remote.ready(plan);
    if (plan !== this.plan) return;
    this.mode = via ? 'local' : far ? 'remote' : 'browser';
    this.by = via || far ? 'home' : 'browser'; this.why = via || far ? '' : this.remote.why || this.home.why;
    this.computer = far ? this.remote.computer : '';
    this.send({ kind: 'plan', plan: $state.snapshot(plan) as SetPlan, home: via?.base ?? null });
  }

  private send(m: ToSetPlay, t: Transferable[] = []) { this.w?.postMessage(m, t); }

  /** A context at `rate` with the worklet, through the player's output. */
  private async output(rate: number) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC({ sampleRate: rate, latencyHint: 'playback' });
    const url = URL.createObjectURL(new Blob([PROCESSOR], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const node = new AudioWorkletNode(ctx, 'glue-setplay', { numberOfInputs: 0, outputChannelCount: [2] });
    const out = ctx.createGain(); out.gain.value = player.volume;
    node.connect(out).connect(ctx.destination);
    const sink = player.sinkId as string;
    if (sink && 'setSinkId' in ctx) void (ctx as unknown as { setSinkId(id: string): Promise<void> }).setSinkId(sink).catch(() => {});
    return { ctx, node, out };
  }

  private async ensure() {
    if (this.ctx) return;
    const { ctx, node, out } = await this.output(MIX_RATE);
    this.ctx = ctx;
    const w = new Worker(new URL('../../workers/setplay.worker.ts', import.meta.url), { type: 'module' });
    const ch = new MessageChannel();
    node.port.postMessage({ type: 'data', port: ch.port1 }, [ch.port1]);
    w.postMessage({ kind: 'port', port: ch.port2 } satisfies ToSetPlay, [ch.port2]);
    w.onmessage = (e: MessageEvent<FromSetPlay>) => {
      const m = e.data;
      if (m.kind === 'want' || m.kind === 'pagedecode') void answerSong(m, (a, t) => this.send(a, t));
      else if (m.kind === 'loading') this.loading = m.ids.length > 0;
      else if (m.kind === 'error') { const t = m.id ? lib.store?.tracks.get(m.id) : null; this.error = (t ? '“' + (t.title || t.fileName) + '” is silent: ' : '') + m.message; }
    };
    node.port.onmessage = (e: MessageEvent<{ gen: number; frame: number; ended: boolean }>) => {
      if (e.data.gen !== this.gen || !this.playing) return;
      if (e.data.frame >= 0) this.frame = e.data.frame;
      if (e.data.ended) this.pause();
    };
    this.node = node; this.out = out; this.w = w;
    this.synced = this.sync();
  }

  /** Play from `frame` (where it is, else). From a click: the AudioContext may start. */
  async play(frame = this.frame) {
    if (!this.plan) return;
    if (!player.paused) player.el.pause();
    this.error = '';
    // Another computer mixing (known once the plan was given): its context made now, in the tap itself (iOS starts audio
    // only from one).
    const far = this.mode === 'remote' && !this.r ? this.remoteOut() : null;
    try { await this.ensure(); } catch (e) { this.error = 'The preview can’t play here: ' + (e as Error).message; return; }
    if (this.out) this.out.gain.value = player.volume;
    void this.ctx?.resume();
    this.playing = true;
    await this.synced;
    // Who mixes is known now (a plan just given): another computer's output, if it wasn't made in the tap.
    try { await (far ?? (this.mode === 'remote' && !this.r ? this.remoteOut() : null)); } catch (e) { this.error = 'The preview can’t play here: ' + (e as Error).message; this.playing = false; return; }
    if (this.r) { this.r.out.gain.value = player.volume; void this.r.ctx.resume(); }
    if (this.playing) this.go(frame >= this.length ? 0 : frame);
  }
  private remoteOut() {
    return this.output(REMOTE_RATE).then(r => { this.r = r; r.node.port.onmessage = e => this.heard(e.data); });
  }
  private go(frame: number) {
    const f = Math.max(0, Math.min(this.length, Math.round(frame)));
    this.gen++; this.frame = f;
    this.stream?.stop(); this.stream = null;
    if (this.mode === 'remote') { if (this.r) this.goRemote(f, this.gen); else void this.play(f); return; }
    this.node?.port.postMessage({ type: 'gen', gen: this.gen, frame: f });
    this.send({ kind: 'play', frame: f, gen: this.gen });
  }
  /** Another computer's mix from `f`: its blocks into the 48 kHz worklet as they're decoded. */
  private goRemote(f: number, gen: number) {
    const r = this.r!;
    this.rFrom = f; this.r48 = Math.round(f * REMOTE_RATE / MIX_RATE);
    let at = this.r48;
    r.node.port.postMessage({ type: 'gen', gen, frame: at });
    this.loading = true;
    this.stream = this.remote.play(f, (l, rr) => {
      if (gen !== this.gen) return;
      this.loading = false;
      // (Counted before it's sent: sending hands its buffer over, leaving it empty here.)
      const n = l.length;
      r.node.port.postMessage({ type: 'block', gen, frame: at, l, r: rr }, [l.buffer, rr.buffer]);
      at += n;
    }, err => {
      if (gen !== this.gen) return;
      this.loading = false;
      if (err) this.error = err;
      r.node.port.postMessage({ type: 'block', gen, frame: at, l: new Float32Array(0), r: new Float32Array(0), end: true });
    });
    if (!this.stream) { this.loading = false; this.error = 'GLUE Home isn’t mixing this set any more.'; }
  }
  /** Where the 48 kHz worklet is, as mix frames; more credit as it plays. */
  private heard(m: { gen: number; frame: number; ended: boolean }) {
    if (m.gen !== this.gen || !this.playing) return;
    if (m.frame >= 0) this.frame = Math.min(this.length, Math.round(this.rFrom + (m.frame - this.r48) * MIX_RATE / REMOTE_RATE));
    this.stream?.credit(this.frame);
    if (m.ended) this.pause();
  }

  pause() {
    if (!this.playing) return;
    this.stream?.stop(); this.stream = null;
    this.r?.node.port.postMessage({ type: 'gen', gen: this.gen + 1, frame: 0 });
    this.playing = false; this.loading = false; this.gen++;
    this.node?.port.postMessage({ type: 'gen', gen: this.gen, frame: this.frame });
    this.send({ kind: 'stop' });
  }
  toggle() { if (this.playing) this.pause(); else void this.play(); }
  /** Move the playhead (playing on from there, when playing). */
  seek(frame: number) { if (this.playing) this.go(frame); else this.frame = Math.max(0, Math.min(this.length, Math.round(frame))); }

  close() {
    this.pause();
    this.w?.terminate(); this.w = null;
    this.node?.disconnect(); this.node = null; this.out = null;
    void this.ctx?.close().catch(() => {}); this.ctx = null;
    this.r?.node.disconnect(); void this.r?.ctx.close().catch(() => {}); this.r = null;
    this.frame = 0; this.plan = null; this.error = ''; this.by = 'browser'; this.why = ''; this.computer = ''; this.mode = 'browser';
    void this.home.close();
    void this.remote.close();
  }
}
export const preview = new Preview();
