//! A set's mix for another device (ADR 0213): resampled from the mix rate (44.1 kHz) to 48 kHz as it comes, and encoded
//! as Opus at about 192 kbps in 20 ms packets (libopus, as `unsafe-libopus` has it: libopus itself translated to Rust,
//! BSD, so no C toolchain on any computer that builds GLUE Home).
//!
//! What goes on the wire, in each binary message: packets, each a u16 (little endian) length and the packet's bytes.
use unsafe_libopus::{
  opus_encode_float, opus_encoder_create, opus_encoder_ctl, opus_encoder_destroy, OpusEncoder, OPUS_APPLICATION_AUDIO, OPUS_GET_LOOKAHEAD_REQUEST,
  OPUS_OK, OPUS_SET_BITRATE_REQUEST, OPUS_SET_SIGNAL_REQUEST, OPUS_SIGNAL_MUSIC,
};

/// The rate Opus works at, the frames in a packet (20 ms), the bit rate.
pub const RATE: usize = 48_000;
pub const FRAME: usize = 960;
pub const BITRATE: i32 = 192_000;

/// Half the resampler's taps, and its window's shape.
const HALF: usize = 16;

/// The fractional positions the taps are worked out for (the nearest is used).
const PHASES: usize = 1024;

/// One channel from `from` Hz to `to` Hz, a block at a time, with nothing lost or doubled at the blocks' seams: a
/// windowed sinc (32 taps, Blackman), cut just under the lower rate's Nyquist, its taps worked out once per phase.
/// The position is exact: a whole input sample (`at`) and a fraction `frac / to`, so blocks of any size give the same
/// samples.
pub struct Resampler { from: usize, to: usize, at: usize, frac: usize, hist: Vec<f32>, taps: Vec<[f32; 2 * HALF]> }

impl Resampler {
  pub fn new(from: usize, to: usize) -> Self {
    let cut = (to.min(from) as f64 / from as f64) * 0.97;
    let tap = |x: f64| {
      if x.abs() >= HALF as f64 { return 0.0; }
      let s = if x == 0.0 { 1.0 } else { let p = std::f64::consts::PI * x * cut; p.sin() / p };
      let w = 0.42 + 0.5 * (std::f64::consts::PI * x / HALF as f64).cos() + 0.08 * (2.0 * std::f64::consts::PI * x / HALF as f64).cos();
      s * w * cut
    };
    // For a phase f (0 … 1): tap j weighs the input sample at floor(at) - HALF + 1 + j, at distance f + HALF - 1 - j.
    let taps = (0..PHASES).map(|ph| { let f = ph as f64 / PHASES as f64; let mut t = [0f32; 2 * HALF]; for (j, v) in t.iter_mut().enumerate() { *v = tap(f + HALF as f64 - 1.0 - j as f64) as f32; } t }).collect();
    // HALF samples of silence before the first: the output starts with the input's first sample, not before it.
    Resampler { from, to, at: HALF, frac: 0, hist: vec![0.0; HALF], taps }
  }
  /// The output for these input samples (as many as the input allows so far; the rest comes with the next block).
  pub fn push(&mut self, input: &[f32], out: &mut Vec<f32>) {
    self.hist.extend_from_slice(input);
    // An output sample needs HALF input samples after it.
    while self.at + HALF < self.hist.len() {
      let c = self.at;
      let t = &self.taps[self.frac * PHASES / self.to];
      let x = &self.hist[c + 1 - HALF..=c + HALF];
      let mut acc = 0f32;
      for j in 0..2 * HALF { acc += x[j] * t[j]; }
      out.push(acc);
      self.frac += self.from;
      self.at += self.frac / self.to;
      self.frac %= self.to;
    }
    // Keep only what the next samples need.
    let drop = self.at.saturating_sub(HALF);
    if drop > 0 { self.hist.drain(..drop); self.at -= drop; }
  }
  /// The last samples (the input's end followed by silence).
  pub fn finish(&mut self, out: &mut Vec<f32>) { self.push(&[0.0; 2 * HALF], out); }
}

/// The Opus encoder for a stereo stream at 48 kHz.
pub struct Encoder { st: *mut OpusEncoder, buf: Vec<f32>, packet: Vec<u8>, pub lookahead: usize }
// The encoder's state is only ever used by the one thread that owns it.
unsafe impl Send for Encoder {}

impl Encoder {
  pub fn new() -> Result<Self, String> {
    let mut err = 0;
    let st = unsafe { opus_encoder_create(RATE as i32, 2, OPUS_APPLICATION_AUDIO, &mut err) };
    if err != OPUS_OK || st.is_null() { return Err(format!("Opus: couldn’t start the encoder ({err})")); }
    let mut look = 0i32;
    unsafe {
      opus_encoder_ctl!(st, OPUS_SET_BITRATE_REQUEST, BITRATE);
      opus_encoder_ctl!(st, OPUS_SET_SIGNAL_REQUEST, OPUS_SIGNAL_MUSIC);
      opus_encoder_ctl!(st, OPUS_GET_LOOKAHEAD_REQUEST, &mut look);
    }
    Ok(Encoder { st, buf: Vec::with_capacity(FRAME * 4), packet: vec![0; 4000], lookahead: look.max(0) as usize })
  }
  /// Interleaved stereo in; whole packets out, appended to `wire` as (u16 length, bytes). The packets written.
  pub fn push(&mut self, lr: &[f32], wire: &mut Vec<u8>) -> Result<usize, String> {
    self.buf.extend_from_slice(lr);
    let mut n = 0;
    while self.buf.len() >= FRAME * 2 {
      let len = unsafe { opus_encode_float(self.st, self.buf.as_ptr(), FRAME as i32, self.packet.as_mut_ptr(), self.packet.len() as i32) };
      if len < 0 { return Err(format!("Opus: couldn’t encode ({len})")); }
      wire.extend_from_slice(&(len as u16).to_le_bytes());
      wire.extend_from_slice(&self.packet[..len as usize]);
      self.buf.drain(..FRAME * 2);
      n += 1;
    }
    Ok(n)
  }
  /// The end: what's left and the encoder's look-ahead, padded with silence into whole packets.
  pub fn finish(&mut self, wire: &mut Vec<u8>) -> Result<usize, String> {
    let tail = self.buf.len() + self.lookahead * 2;
    let z = vec![0f32; self.lookahead * 2 + (FRAME * 2 - tail % (FRAME * 2)) % (FRAME * 2)];
    self.push(&z, wire)
  }
}
impl Drop for Encoder { fn drop(&mut self) { unsafe { opus_encoder_destroy(self.st) } } }

#[cfg(test)]
mod tests {
  use super::*;
  use unsafe_libopus::{opus_decode_float, opus_decoder_create, opus_decoder_destroy};

  /// A tone through the resampler keeps its pitch and level, and blocks of any size give the same samples.
  #[test]
  fn resampler_keeps_the_tone_and_the_seams() {
    let n = 44_100;
    let x: Vec<f32> = (0..n).map(|i| (2.0 * std::f64::consts::PI * 1000.0 * i as f64 / 44_100.0).sin() as f32 * 0.5).collect();
    let (mut a, mut b) = (Resampler::new(44_100, 48_000), Resampler::new(44_100, 48_000));
    let (mut ya, mut yb) = (vec![], vec![]);
    a.push(&x, &mut ya); a.finish(&mut ya);
    for c in x.chunks(777) { b.push(c, &mut yb); }
    b.finish(&mut yb);
    assert_eq!(ya.len(), yb.len());
    assert!(ya.iter().zip(&yb).all(|(p, q)| (p - q).abs() < 1e-6));
    assert!((ya.len() as i64 - 48_000).abs() < 40, "{}", ya.len());
    // Against the tone at 48 kHz, away from the ends.
    let err = (2000..46_000).map(|i| { let want = (2.0 * std::f64::consts::PI * 1000.0 * i as f64 / 48_000.0).sin() as f32 * 0.5; (ya[i] - want).abs() }).fold(0f32, f32::max);
    assert!(err < 0.01, "{err}");
  }

  /// Opus packets decode back to the tone, and the wire's lengths frame them.
  #[test]
  fn packets_decode_back() {
    let mut e = Encoder::new().unwrap();
    let secs = 2;
    let lr: Vec<f32> = (0..RATE * secs).flat_map(|i| { let s = (2.0 * std::f64::consts::PI * 440.0 * i as f64 / RATE as f64).sin() as f32 * 0.4; [s, s] }).collect();
    let mut wire = vec![];
    let n = e.push(&lr, &mut wire).unwrap() + e.finish(&mut wire).unwrap();
    assert!(n >= RATE * secs / FRAME);
    let mut err = 0;
    let d = unsafe { opus_decoder_create(RATE as i32, 2, &mut err) };
    let (mut at, mut out) = (0, vec![]);
    let mut pcm = vec![0f32; FRAME * 2];
    while at < wire.len() {
      let len = u16::from_le_bytes([wire[at], wire[at + 1]]) as usize;
      let got = unsafe { opus_decode_float(d, wire[at + 2..].as_ptr(), len as i32, pcm.as_mut_ptr(), FRAME as i32, 0) };
      assert_eq!(got, FRAME as i32);
      out.extend_from_slice(&pcm);
      at += 2 + len;
    }
    unsafe { opus_decoder_destroy(d) };
    // The look-ahead first, then the tone.
    let skip = e.lookahead;
    let rms = |v: &[f32]| (v.iter().map(|x| (*x as f64).powi(2)).sum::<f64>() / v.len() as f64).sqrt();
    let body: Vec<f32> = out[(skip + 4800) * 2..(skip + RATE) * 2].iter().step_by(2).copied().collect();
    assert!((rms(&body) - 0.4 / 2f64.sqrt()).abs() < 0.03, "{}", rms(&body));
    assert!(out.len() / 2 >= RATE * secs + skip);
  }
}
