/* The reference results the native engine is held to (ADR 0147): today's TypeScript pipeline, as the analysis worker
   runs it, on the lossless fixtures and the deterministic demo. crates/glue-audio/tests/golden.rs compares the Rust
   engine with these files.
   - GOLDEN=1 npx vitest run tests/golden.test.ts   writes tests/golden/<name>/*.json
   - otherwise this test checks they're current: a change to the JavaScript analysis must regenerate them, and then the
     Rust engine must follow (its golden test fails until it does). */
import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { blankInfo, parseContainer } from '../src/core/formats/parse';
import { scanClues } from '../src/core/formats/clues';
import { decodeFlac } from '../src/core/formats/flac';
import { monoOf, runJob } from '../src/core/audio/analyze';
import { computeWaveform } from '../src/core/audio/waveform';
import { classify } from '../src/core/audio/verdict';
import { summarize } from '../src/core/library/summary';
import type { AnalysisJob, AnalysisResult, FileInfo } from '../src/core/types';
import { decodeDetails, encodeDetails } from '../src/store/details';
import { makeThumb, makeWaveThumb } from '../src/core/library/thumb';
import { encodeFingerprint } from '../src/store/fingerprints';
import { analysed } from '../src/core/library/analysed';
import { ALL_FORMATS, BufferSource, Input } from 'mediabunny';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

const FIX = join(__dirname, 'fixtures'), OUT = join(__dirname, 'golden');
// flac-id3.flac: flac-cover.flac with an ID3v2 tag before the stream and an ID3v1 tag after it (some taggers do both).
// sound-22k-16.wav: 20 s made for the sound profile (ADR 0197): a quiet intro, then kicks, hats and a chord.
const FILES = ['wav-44k-24.wav', 'aiff-44k-24.aiff', 'flac-96k-24.flac', 'flac-192k-24.flac', 'flac-cover.flac', 'flac-id3.flac', 'sound-22k-16.wav'];
const MTIME = 1_700_000_000_000;

/** The worker's job for a file (analysis.worker.ts materialize), lossless formats only. */
async function jobOf(name: string): Promise<{ job: AnalysisJob; info: FileInfo }> {
  const u8 = new Uint8Array(readFileSync(join(FIX, name)));
  let info: FileInfo;
  try { info = parseContainer(u8); } catch { info = blankInfo(); }
  info.fileName = name; info.fileSize = u8.length;
  info.clues = scanClues(u8, info);
  if (info.pcm) return { job: { type: 'pcm', buffer: u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), pcm: info.pcm, sr: info.sampleRate }, info };
  const d = await decodeFlac(u8.length, async (a, b) => u8.subarray(a, b));
  if (!info.channels) info.channels = d.channels.length;
  return { job: { type: 'float', channels: d.channels, sr: d.sampleRate, bits: info.lossless ? info.bits : 0 }, info };
}

/** The cover's hash as coverOf names it (src/workers/cover.ts): sha256 of the picture it picks, 24 hex digits; '' none. */
async function coverHash(u8: Uint8Array): Promise<string | undefined> {
  const input = new Input({ source: new BufferSource(u8), formats: ALL_FORMATS });
  try {
    const images = (await input.getMetadataTags()).images ?? [];
    const img = images.find(i => i.kind === 'coverFront') ?? images.find(i => i.kind !== 'coverBack') ?? images[0];
    return img && img.data.length >= 64 ? createHash('sha256').update(img.data).digest('hex').slice(0, 24) : '';
  } catch { return undefined; }   // the worker's coverOf(…).catch(() => undefined): not looked for
  finally { input.dispose(); }
}

/** What's compared: the file info, the summary, the verdict and the numbers behind it; and the stored files. */
async function golden(info: FileInfo, out: AnalysisResult, size: number, art?: string) {
  if (!info.sampleRate) info.sampleRate = out.sr;
  const v = classify(info, out), s = summarize(info, out, v, { size, mtime: MTIME });
  const { pcm: _p, ...plain } = info;
  const { at: _a, ...summary } = s;
  const { sm: _s, ...cut } = v.cut;
  const colSums: number[] = [];
  for (let c = 0; c < out.cols; c++) { let t = 0; for (let r = 0; r < out.rows; r++) t += out.spec[c * out.rows + r]; colSums.push(t); }
  const d = await encodeDetails(info, out, { size, mtime: MTIME }), raw = inflateSync(Buffer.from(d.bin));
  const b64 = (u: Uint8Array) => Buffer.from(u).toString('base64');
  return {
    'files.json': {
      details: { header: d.header, rawSha256: createHash('sha256').update(raw).digest('hex'), rawLength: raw.length },
      thumb: b64(makeThumb(out)), wave: b64(makeWaveThumb(out)), waveFromDetails: b64(makeWaveThumb((await decodeDetails(d.header, d.bin)).res)), fingerprint: out.fp ? b64(encodeFingerprint(out.fp)) : null,
      analysed: (() => { const a = analysed({ summary: { ...s, fp: !!out.fp }, info: plain, duration: out.duration, art: art === undefined ? undefined : art ? { hash: art } : null }, size, MTIME); const { at: _x, ...sum } = a.summary; return { ...a, summary: sum }; })(),
    },
    // The verdict made again from the stored details (`recheckVerdicts`, GLUE Home's `recheck`, ADR 0166): the rules on
    // what's kept.
    'recheck.json': await (async () => { const k = await decodeDetails(d.header, d.bin); const rs = summarize(k.info, k.res, classify(k.info, k.res), { size, mtime: MTIME }); const { at: _r, ...rest } = rs; return rest; })(),
    'info.json': plain,
    'summary.json': summary,
    'verdict.json': { ...v, cut },
    'result.json': {
      stats: out.stats, music: out.music, sr: out.sr, duration: out.duration, channels: out.channels, containerBits: out.containerBits,
      N: out.N, binHz: out.binHz, cols: out.cols, rows: out.rows, ltas: Array.from(out.ltas), colSums,
    },
  };
}

async function all(): Promise<Record<string, Record<string, unknown>>> {
  const r: Record<string, Record<string, unknown>> = {};
  for (const name of FILES) {
    const { job, info } = await jobOf(name);
    const art = await coverHash(new Uint8Array(readFileSync(join(FIX, name))));
    r[name] = await golden(info, runJob(job, () => {}, { fingerprint: true }), info.fileSize!, art);
    // The waveform (ADR 0214): GLUE Home makes it for devices without the song.
    if (job.type !== 'demo') { const { mono, sr } = monoOf(job), w = computeWaveform(mono, sr), b = (u: Uint8Array) => Buffer.from(u).toString('base64'); r[name]['waveform.json'] = { rate: w.rate, envRate: w.envRate, envT0: w.envT0, duration: w.duration, low: b(w.low), mid: b(w.mid), high: b(w.high), peak: b(w.peak), env: b(w.env) }; }
  }
  const demo = runJob({ type: 'demo' }, () => {});
  r['demo'] = await golden({ ...blankInfo(), container: 'Example', codec: 'PCM', lossless: true, sampleRate: 96000, bits: 24, channels: 2, example: true }, demo, 0);
  return r;
}

describe('golden results for the native engine (ADR 0147)', () => {
  it(process.env.GOLDEN ? 'writes them' : 'are current', async () => {
    const r = await all();
    for (const [name, files] of Object.entries(r)) {
      const dir = join(OUT, name);
      for (const [f, v] of Object.entries(files)) {
        const text = JSON.stringify(v, null, 1) + '\n', path = join(dir, f);
        if (process.env.GOLDEN) { mkdirSync(dir, { recursive: true }); writeFileSync(path, text); }
        else {
          expect(existsSync(path), path + ' missing: GOLDEN=1 npx vitest run tests/golden.test.ts').toBe(true);
          expect(JSON.parse(readFileSync(path, 'utf8')), name + '/' + f + ' is stale: GOLDEN=1 npx vitest run tests/golden.test.ts, then the Rust engine').toEqual(JSON.parse(text));
        }
      }
    }
  }, 120_000);
});
