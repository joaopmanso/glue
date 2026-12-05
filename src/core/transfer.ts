/* Sending songs to GLUE Home (ADR 0044): a WebRTC data channel between the website and GLUE Home,
   set up through the account's signaling room (which only relays the handshake, never the audio).
   Shared by both ends. Pure: message shapes, names and sizes. */

/** Direct connections (LAN or internet); a relay (TURN) comes later (ADR 0037). */
export const ICE_SERVERS = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
export const CHUNK = 64 * 1024;              // bytes per data-channel message
export const HIGH_WATER = 4 * 1024 * 1024;   // pause sending while this much is queued
export const MAX_FILE = 4 * 1024 ** 3;       // 4 GB per song is plenty

/** Handshake messages, carried as the room's opaque `data`. */
export type Handshake =
  /** `tab` and `name` (ADR 0133): which session this is (a browser tab of a device), and who, for GLUE Home's list. */
  | { app: 'glue-send'; t: 'offer'; id: string; sdp: string; tab?: string; name?: string }
  | { app: 'glue-send'; t: 'answer'; id: string; sdp: string }
  | { app: 'glue-send'; t: 'ice'; id: string; candidate: RTCIceCandidateInit | null }
  | { app: 'glue-send'; t: 'bye'; id: string; reason?: string };

/** On the data channel: JSON text messages; a file's bytes follow its `file` message as binary ones. */
export type Ctrl =
  | { t: 'ready'; name: string }                                   // GLUE Home: ready to receive
  | { t: 'file'; n: number; name: string; size: number }           // website: a file starts
  | { t: 'end'; n: number }                                        // website: all its bytes are sent
  | { t: 'saved'; n: number; name: string }                        // GLUE Home: written (final name)
  | { t: 'failed'; n: number; error: string };                     // GLUE Home: couldn't write it

/** On a 'stream' channel (ADR 0045, 0046): the website asks a GLUE Home, one request at a time.
    Every answer is a `meta` (with its `data`, and the size of the bytes that follow as binary
    messages), then `eof`; or an `error`. */
export type StreamReq =
  | { t: 'get'; n: number; profile: string; collection: string; track: string }          // a song's file
  /** Part of a song's file, for streaming (ADR 0076): a song of a collection, or one in the incoming folder.
      data: { total, type } (the file's size and type); the bytes follow. GLUE Home 0.14 and later. */
  | { t: 'range'; n: number; start: number; len: number; profile?: string; collection?: string; track?: string; incoming?: string }
  /** `wave` (GLUE Home 0.17): the waveforms instead (ADR 0085). */
  | { t: 'thumbs'; n: number; profile: string; collection: string; tracks: string[]; wave?: boolean }   // mini spectrograms (data: [id, size][])
  | { t: 'details'; n: number; profile: string; collection: string; track: string }     // the full analysis (data: its header)
  | { t: 'wave'; n: number; profile: string; collection: string; track: string }        // its full waveform (ADR 0214; bytes: the browser's waveform file)
  | { t: 'incoming'; n: number }                                                        // what's in the incoming folder (data: IncomingFile[])
  | { t: 'get-incoming'; n: number; name: string }                                      // a song there
  | { t: 'move-incoming'; n: number; name: string; folder: string }                     // into a music folder (data: its new path)
  | { t: 'folders'; n: number }                                                         // the music folders GLUE Home found (data: HomeFolder[])
  /** Covers looked up on public services for songs without one (GLUE Home 0.18, ADR 0086): per item its
      cover's hash, '?' while it's being looked up, '' none; `refuse`: the user said it's the wrong one. */
  | { t: 'find-art'; n: number; px: 64 | 320; items: { id: string; artist: string; album: string; title: string }[]; refuse?: boolean }   // data: [id, hash, size][]
  | { t: 'have'; n: number; profile: string; collection: string }                       // what it keeps (data: { thumbs, details } ids, art: the covers' hashes from 0.15, waves from 0.17)
  /** kind 'art' (GLUE Home 0.15): a cover the website made (ADR 0082), `hash` and `px` (64 or 320); `track` names a song that has it. */
  | { t: 'put'; n: number; kind: 'thumb' | 'wave' | 'details' | 'art'; profile: string; collection: string; track: string; size: number; header?: unknown; hash?: string; px?: 64 | 320 }   // the bytes follow, then `end`
  /** Songs' covers (ADR 0082, GLUE Home 0.15): `hash` when the asker knows it; GLUE Home reads the song's tags for the rest.
      data: [track, hash ('': none), size][]; the JPEGs follow. */
  | { t: 'art'; n: number; profile: string; collection: string; px: 64 | 320; items: { track: string; hash?: string }[] }
  | { t: 'end'; n: number }
  /** Edits were sent for this computer (GLUE Home 0.18, ADR 0087): its GLUE Home applies them now, or tells the open tab. */
  // GLUE Home's analysis of its computer's songs (ADR 0103), data: { state, waiting: ids }. `take`: the tab on its
  // computer takes the results in (it delegates the analysis); `now`: analyse these first; `taken`: taken in.
  | { t: 'analysis'; n: number; profile: string; collection: string; take?: boolean; pause?: boolean; now?: string[]; names?: Record<string, string>; taken?: string[] }
  | { t: 'local'; n: number }                                                           // the local link (data: { port, token }), for the website on the same computer (ADR 0048)
  | { t: 'cache'; n: number; keys: string[] }                                           // files of GLUE Home's cache (data: [key, size][])
  | { t: 'ping'; n: number }                                                            // a session's heartbeat (ADR 0133, GLUE Home 0.41): answered at once
  // A set mixed by that GLUE Home (ADR 0213, GLUE Home 0.86): its session for a plan (data: { id, length, missing }),
  // the plan changed, let go; the mix from a frame as Opus (meta size -1, data: { codec, rate, channels, frame, skip,
  // from }; each message's bytes are packets, a u16 length and its bytes; eof at the end), how far it may render, stop.
  | { t: 'set-open'; n: number; profile: string; collection: string; plan: unknown }
  | { t: 'set-plan'; n: number; set: string; plan: unknown }
  | { t: 'set-close'; n: number; set: string }
  | { t: 'set-play'; n: number; set: string; from: number; upto: number }
  | { t: 'set-credit'; n: number; set: string; upto: number }
  | { t: 'set-stop'; n: number; set: string };
export type StreamReply =
  /** Sent first by GLUE Home 0.41 and later on a session's channel (ADR 0133): it answers pings, takes songs on the
      session's own 'files' channel, and says what happened (`event`). */
  | { t: 'session'; version: string; max: number }
  /** What happened on GLUE Home, said to every session at once (ADR 0133): no asking again in a loop. */
  /** These songs were analysed there: their mini spectrogram, waveform, full analysis and cover are ready. */
  | { t: 'event'; kind: 'made'; profile: string; collection: string; tracks: string[] }
  | { t: 'event'; kind: 'incoming' }
  | { t: 'meta'; n: number; size: number; name?: string; type?: string; data?: unknown }
  | { t: 'eof'; n: number; type?: string }
  | { t: 'error'; n: number; error: string };
export type StreamCtrl = StreamReq | StreamReply;
/** summary: the analysis GLUE Home made when the song arrived (ADR 0048), once it's done. */
export interface IncomingFile { name: string; size: number; mtime: number; summary?: import('../store/types').AnalysisSummary | null }
/** Where GLUE Home keeps what it made of a song in its incoming folder. */
export const incomingKey = (name: string, what: 'summary.json' | 'thumb.bin' | 'wave.bin' | 'details.json' | 'details.bin') => 'i/' + name + '.' + what;
export interface HomeFolder { id: string; name: string; collection: string }

/** On a stream channel every binary message starts with its request's number (4 bytes, little
    endian), so several requests can run at once without their bytes mixing (ADR 0047). */
export function frame(n: number, payload: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(4 + payload.length);
  new DataView(out.buffer).setUint32(0, n >>> 0, true);
  out.set(payload, 4);
  return out;
}
export function unframe(buf: ArrayBuffer): { n: number; data: Uint8Array } {
  return { n: new DataView(buf).getUint32(0, true), data: new Uint8Array(buf, 4) };
}
/** Stream answers: a GLUE Home still making an analysis says so, and the page asks again. */
export const PENDING = 'pending';

export const isHandshake = (d: unknown): d is Handshake => !!d && typeof d === 'object' && (d as { app?: unknown }).app === 'glue-send';

/** A file name that's safe in any folder on Windows and macOS (no paths, no reserved names). */
export function safeName(name: string): string {
  let n = name.split(/[\\/]/).pop() ?? '';
  n = n.replace(/[\u0000-\u001f<>:"|?*]/g, '_').replace(/[. ]+$/, '').trim();
  if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(n)) n = '_' + n;
  if (!n || n === '.' || n === '..') n = 'song';
  return n.length > 180 ? n.slice(0, 150) + n.slice(n.lastIndexOf('.')).slice(0, 30) : n;
}
/** "Song.mp3" → "Song (2).mp3" when the name is taken. */
export function nextName(name: string, taken: (n: string) => boolean): string {
  if (!taken(name)) return name;
  const dot = name.lastIndexOf('.'), base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '';
  for (let i = 2; ; i++) { const n = base + ' (' + i + ')' + ext; if (!taken(n)) return n; }
}
/** The name `nextName` started from: "Song (2).mp3" → "Song.mp3" (a song saved where its name was taken). */
export const firstName = (name: string) => name.replace(/ \(\d+\)(\.[^.]*)$/, '$1');

/** The kind of an ICE candidate: named for people: 'local' (this network), 'public' (seen from outside), 'relay'. */
export function candidateType(c: string | undefined | null): string | null {
  const m = c && / typ (\w+)/.exec(c);
  return m ? ({ host: 'local', srflx: 'public', prflx: 'public', relay: 'relay' } as Record<string, string>)[m[1]] ?? m[1] : null;
}
