/* A song's full waveform (ADR 0052, 0214), wherever one is needed (Prepare, sets, the phone's player): this device's
   cache, else, for a song on another computer, GLUE Home there makes it (the song never crosses), else made here from
   the file. Kept in this device's cache. */
import { lib } from './library.svelte';
import { remoteFiles } from './remoteFiles.svelte';
import { waveformOf } from './analysis';
import { jobOf } from './audioJob';
import { loadWaveform, writeWaveform } from '../store/waveform';
import * as platform from '../platform';
import type { Waveform } from '../core/audio/waveform';
import type { Track } from '../store/types';

/** The kept one only (no work): null when there's none. */
export async function keptWave(t: Track): Promise<Waveform | null> {
  const s = lib.store, dir = await platform.cacheDir();
  return s && dir ? loadWaveform(dir, s.meta.id, t.id, { size: t.size, mtime: t.mtime }).catch(() => null) : null;
}

/** Kept, else asked of GLUE Home (another computer's song), else made from the file here. Throws why it can't. */
export async function waveFor(t: Track): Promise<Waveform> {
  const kept = await keptWave(t);
  if (kept) return kept;
  const w = t.remote ? await remoteFiles.wave(t) : await waveformOf(jobOf(await lib.fileFor(t)));
  const s = lib.store, dir = await platform.cacheDir();
  if (s && dir) void writeWaveform(dir, s.meta.id, t.id, { size: t.size, mtime: t.mtime }, w).catch(e => console.warn('Couldn’t keep the waveform', e));
  return w;
}
