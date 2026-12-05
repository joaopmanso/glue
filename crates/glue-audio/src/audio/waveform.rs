//! src/core/audio/waveform.ts `computeWaveform` (and analyze.ts `monoOf`): a song's waveform, three bands and the peak
//! at RATE points a second, with the onset envelope the beat grid is placed on. GLUE Home makes it for the devices that
//! don't have the song (ADR 0214), so a set is planned from the same waveforms everywhere. Line for line, held to the
//! TypeScript by tests/golden (`waveform.json`).
use super::analyze::{decimate, onset_envelope, Job, PcmReader};
use crate::js;
use std::f64::consts::{FRAC_1_SQRT_2, PI};

pub const RATE: f64 = 150.0;
/// An onset peaks in the flux about 0.7 of a window after the window starts.
const ONSET_LAG: f64 = 0.7;
/// `onsetEnvelope`'s window.
const ONSET_N: f64 = 1024.0;

pub struct Waveform {
  pub rate: f64,
  pub low: Vec<u8>,
  pub mid: Vec<u8>,
  pub high: Vec<u8>,
  pub peak: Vec<u8>,
  pub env: Vec<u8>,
  pub env_rate: f64,
  pub env_t0: f64,
  pub duration: f64,
}

/// `monoOf`: a job's audio as one mono signal (the average of its channels).
pub fn mono_of(job: &Job) -> (Vec<f32>, f64) {
  match job {
    Job::Float { channels, sr, .. } => {
      let len = channels.first().map_or(0, |c| c.len());
      let n = channels.len() as f64;
      let mut mono = vec![0f32; len];
      for c in channels { for i in 0..len { mono[i] = (mono[i] as f64 + c[i] as f64 / n) as f32; } }
      (mono, *sr)
    }
    Job::Pcm { bytes, pcm, sr } => {
      let r = PcmReader::new(bytes, pcm);
      let (ch, len) = (pcm.ch as usize, (pcm.len / pcm.block_align).floor().max(0.0) as usize);
      let (mut f, mut iv) = (vec![0f64; ch], vec![0i32; ch]);
      let mut mono = vec![0f32; len];
      for (i, m) in mono.iter_mut().enumerate() {
        r.read(i, &mut f, &mut iv);
        let mut s = 0f64;
        for v in f.iter() { s += *v; }
        *m = (s / ch as f64) as f32;
      }
      (mono, *sr)
    }
    Job::Demo => (vec![], 0.0),
  }
}

/// A 2nd-order section (RBJ cookbook), run over a copy.
fn biquad(x: &[f32], sr: f64, lp: bool, f0: f64) -> Vec<f32> {
  let w = 2.0 * PI * f0 / sr;
  let (cw, al) = (js::cos(w), js::sin(w) / (2.0 * FRAC_1_SQRT_2));
  let b0 = if lp { (1.0 - cw) / 2.0 } else { (1.0 + cw) / 2.0 };
  let b1 = if lp { 1.0 - cw } else { -(1.0 + cw) };
  let b2 = b0;
  let (a0, a1, a2) = (1.0 + al, -2.0 * cw, 1.0 - al);
  let mut y = vec![0f32; x.len()];
  let (mut x1, mut x2, mut y1, mut y2) = (0f64, 0f64, 0f64, 0f64);
  for i in 0..x.len() {
    let xi = x[i] as f64;
    let v = (b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = xi; y2 = y1; y1 = v; y[i] = v as f32;
  }
  y
}

/// Each band against its own loudest point, with a gentle curve so quiet parts stay visible.
fn scaled(arr: &[f32]) -> Vec<u8> {
  let mut max = 0f64;
  for v in arr { if *v as f64 > max { max = *v as f64; } }
  let mut out = vec![0u8; arr.len()];
  if max > 0.0 { for (o, v) in out.iter_mut().zip(arr) { *o = js::round(255.0 * js::pow(*v as f64 / max, 0.75)) as u8; } }
  out
}

/// `computeWaveform`.
pub fn compute_waveform(mono: &[f32], sr: f64) -> Waveform {
  let low = biquad(&biquad(mono, sr, true, 200.0), sr, true, 200.0);
  let high = biquad(&biquad(mono, sr, false, 2500.0), sr, false, 2500.0);
  let len = mono.len();
  let win = sr / RATE;
  let n = 1usize.max((len as f64 / win).floor() as usize);
  let mut bands = [vec![0f32; n], vec![0f32; n], vec![0f32; n], vec![0f32; n]];
  for j in 0..n {
    let a = (j as f64 * win).floor() as usize;
    let b = len.min(((j + 1) as f64 * win).floor() as usize);
    let (mut sl, mut sm, mut sh, mut pk) = (0f64, 0f64, 0f64, 0f64);
    for i in a..b.max(a) {
      let (l, h) = (low[i] as f64, high[i] as f64);
      let m = mono[i] as f64 - l - h;
      sl += l * l; sm += m * m; sh += h * h;
      let v = (mono[i] as f64).abs(); if v > pk { pk = v; }
    }
    let k = 1f64.max(b as f64 - a as f64);
    bands[0][j] = js::sqrt(sl / k) as f32; bands[1][j] = js::sqrt(sm / k) as f32; bands[2][j] = js::sqrt(sh / k) as f32; bands[3][j] = pk as f32;
  }
  let (x, fs) = decimate(mono, sr);
  let o = onset_envelope(&x, fs);
  let mut emax = 0f64;
  for v in &o.e { if *v as f64 > emax { emax = *v as f64; } }
  let mut env = vec![0u8; o.e.len()];
  if emax > 0.0 { for (d, v) in env.iter_mut().zip(&o.e) { *d = js::round(255.0 * 1f64.min(*v as f64 / emax)) as u8; } }
  Waveform {
    rate: RATE, low: scaled(&bands[0]), mid: scaled(&bands[1]), high: scaled(&bands[2]), peak: scaled(&bands[3]), env,
    env_rate: o.fr, env_t0: ONSET_LAG * ONSET_N / fs, duration: len as f64 / sr,
  }
}

/// The file `src/store/waveform.ts` keeps (version 1): a u32 LE header length, the JSON header, then the arrays.
pub fn waveform_file(w: &Waveform, size: Option<f64>, mtime: Option<f64>) -> Vec<u8> {
  let h = serde_json::json!({
    "v": 1, "size": size, "mtime": mtime, "rate": w.rate, "n": w.low.len(), "envRate": w.env_rate, "envT0": w.env_t0,
    "envN": w.env.len(), "duration": w.duration,
  });
  let head = serde_json::to_vec(&h).unwrap_or_default();
  let mut out = Vec::with_capacity(4 + head.len() + w.low.len() * 4 + w.env.len());
  out.extend_from_slice(&(head.len() as u32).to_le_bytes());
  out.extend_from_slice(&head);
  for a in [&w.low, &w.mid, &w.high, &w.peak, &w.env] { out.extend_from_slice(a); }
  out
}

/// The header of a kept waveform file, when it's one (version 1).
pub fn waveform_header(b: &[u8]) -> Option<serde_json::Value> {
  let n = u32::from_le_bytes(b.get(..4)?.try_into().ok()?) as usize;
  let h: serde_json::Value = serde_json::from_slice(b.get(4..4 + n)?).ok()?;
  (h["v"].as_f64() == Some(1.0)).then_some(h)
}
