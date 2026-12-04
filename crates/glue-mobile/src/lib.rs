//! GLUE's apps' shared core (ADR 0210): what the iPhone, iPad, Apple Watch, Apple TV, CarPlay and Android apps call,
//! bound to Swift and Kotlin with UniFFI. The same engine as GLUE Home (`glue-audio`, `glue-sets`, and next the store,
//! the sync and GLUE Home's client), so every device plays and knows what GLUE Home does.
//!
//! Step 0 (the spikes): enough of the real engine to prove it runs on each device: a song decoded and measured, a set's
//! length through the set mixer.

uniffi::setup_scaffolding!();

/// Why the core couldn't do what was asked.
#[derive(Debug, uniffi::Error)]
#[uniffi(flat_error)]
pub enum CoreError {
  /// The format can't be decoded here (DSD, WavPack, a video-only MP4…).
  Unsupported(String),
  /// The file couldn't be decoded.
  Broken(String),
  /// A set's plan that isn't one.
  BadPlan(String),
}
impl std::fmt::Display for CoreError {
  fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
    match self { CoreError::Unsupported(m) | CoreError::Broken(m) | CoreError::BadPlan(m) => f.write_str(m) }
  }
}
impl std::error::Error for CoreError {}
impl From<glue_audio::Failure> for CoreError {
  fn from(f: glue_audio::Failure) -> Self {
    match f { glue_audio::Failure::Unsupported(m) => CoreError::Unsupported(m), glue_audio::Failure::Broken(m) => CoreError::Broken(m) }
  }
}

/// The core's version (the crate's).
#[uniffi::export]
pub fn core_version() -> String { env!("CARGO_PKG_VERSION").to_string() }

/// A song as decoded for playing and mixing.
#[derive(Debug, Clone, PartialEq, uniffi::Record)]
pub struct SongProbe {
  /// Its length (s).
  pub duration: f64,
  /// Its sample rate (Hz).
  pub sample_rate: f64,
  pub channels: u32,
  /// Its loudest sample, 0 … 1.
  pub peak: f32,
}

/// A song's file decoded as GLUE Home decodes it for mixing (`glue_audio::decode_song`): its length, rate, channels
/// and peak.
#[uniffi::export]
pub fn probe_song(bytes: Vec<u8>, file_name: String) -> Result<SongProbe, CoreError> {
  let (channels, sr) = glue_audio::decode_song(&bytes, &file_name)?;
  let frames = channels.first().map_or(0, |c| c.len());
  let peak = channels.iter().flat_map(|c| c.iter()).fold(0f32, |p, v| p.max(v.abs()));
  Ok(SongProbe { duration: if sr > 0.0 { frames as f64 / sr } else { 0.0 }, sample_rate: sr, channels: channels.len() as u32, peak })
}

/// A set's length (s), from its plan (the website's `SetPlan` as JSON), through the set mixer GLUE Home uses.
#[uniffi::export]
pub fn set_length(plan_json: String) -> Result<f64, CoreError> {
  let plan: glue_sets::SetPlan = serde_json::from_str(&plan_json).map_err(|e| CoreError::BadPlan(e.to_string()))?;
  Ok(glue_sets::Mixer::new(&plan).length as f64 / glue_sets::MIX_RATE)
}

#[cfg(test)]
mod tests {
  use super::*;

  /// A 16-bit stereo WAV of a 440 Hz tone at half scale.
  pub(crate) fn wav(secs: f64, sr: u32) -> Vec<u8> {
    let n = (secs * sr as f64) as u32;
    let mut b = Vec::new();
    let data = n * 4;
    b.extend_from_slice(b"RIFF"); b.extend_from_slice(&(36 + data).to_le_bytes()); b.extend_from_slice(b"WAVE");
    b.extend_from_slice(b"fmt "); b.extend_from_slice(&16u32.to_le_bytes()); b.extend_from_slice(&1u16.to_le_bytes());
    b.extend_from_slice(&2u16.to_le_bytes()); b.extend_from_slice(&sr.to_le_bytes()); b.extend_from_slice(&(sr * 4).to_le_bytes());
    b.extend_from_slice(&4u16.to_le_bytes()); b.extend_from_slice(&16u16.to_le_bytes());
    b.extend_from_slice(b"data"); b.extend_from_slice(&data.to_le_bytes());
    for i in 0..n {
      let v = ((i as f64 * 440.0 * 2.0 * std::f64::consts::PI / sr as f64).sin() * 16383.0) as i16;
      b.extend_from_slice(&v.to_le_bytes()); b.extend_from_slice(&v.to_le_bytes());
    }
    b
  }

  #[test]
  fn a_version() { assert_eq!(core_version(), env!("CARGO_PKG_VERSION")); }

  #[test]
  fn a_song_probed() {
    let p = probe_song(wav(2.0, 44100), "tone.wav".into()).unwrap();
    assert_eq!(p.channels, 2);
    assert_eq!(p.sample_rate, 44100.0);
    assert!((p.duration - 2.0).abs() < 1e-3, "{}", p.duration);
    assert!((p.peak - 0.5).abs() < 0.01, "{}", p.peak);
    assert!(matches!(probe_song(b"not a song".to_vec(), "x.mp3".into()), Err(CoreError::Broken(_) | CoreError::Unsupported(_))));
  }

  #[test]
  fn a_sets_length() {
    // Two songs at 120 BPM: 64 beats, the second in at beat 32 for 64 more: 96 beats, 48 s.
    let plan = r#"{"tempo":{"mode":"songs"},"items":[
      {"id":"a","deck":0,"bpm":120,"beat0":0,"in":0,"start":0,"beats":64,"keyLock":true,"fx":{"style":"blend"}},
      {"id":"b","deck":1,"bpm":120,"beat0":0,"in":0,"start":32,"beats":64,"keyLock":true}]}"#;
    assert!((set_length(plan.into()).unwrap() - 48.0).abs() < 0.01);
    assert!(matches!(set_length("{".into()), Err(CoreError::BadPlan(_))));
  }
}
