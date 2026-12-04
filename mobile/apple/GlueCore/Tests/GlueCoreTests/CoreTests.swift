// The core on each Apple device (ADR 0210, step 0, spike 2): the same tests run on macOS and on the iPhone, Apple TV
// and Apple Watch simulators (mobile/scripts/test-core.sh, .github/workflows/mobile.yml).
import XCTest
@testable import GlueCore

final class CoreTests: XCTestCase {
  /// A 16-bit stereo WAV of a 440 Hz tone at half scale.
  private func wav(seconds: Double, rate: UInt32) -> Data {
    let n = UInt32(seconds * Double(rate)), size = n * 4
    var d = Data()
    func put<T: FixedWidthInteger>(_ v: T) { withUnsafeBytes(of: v.littleEndian) { d.append(contentsOf: $0) } }
    d.append(contentsOf: Array("RIFF".utf8)); put(UInt32(36 + size)); d.append(contentsOf: Array("WAVE".utf8))
    d.append(contentsOf: Array("fmt ".utf8)); put(UInt32(16)); put(UInt16(1)); put(UInt16(2)); put(rate); put(rate * 4)
    put(UInt16(4)); put(UInt16(16))
    d.append(contentsOf: Array("data".utf8)); put(size)
    for i in 0..<n {
      let v = Int16(sin(Double(i) * 440 * 2 * Double.pi / Double(rate)) * 16383)
      put(v); put(v)
    }
    return d
  }

  func testVersion() {
    XCTAssertFalse(Glue.coreVersion.isEmpty)
  }

  func testASongDecoded() throws {
    let p = try probeSong(bytes: wav(seconds: 2, rate: 44100), fileName: "tone.wav")
    XCTAssertEqual(p.channels, 2)
    XCTAssertEqual(p.sampleRate, 44100)
    XCTAssertEqual(p.duration, 2, accuracy: 0.001)
    XCTAssertEqual(p.peak, 0.5, accuracy: 0.01)
  }

  func testNotASong() {
    XCTAssertThrowsError(try probeSong(bytes: Data("not a song".utf8), fileName: "x.mp3"))
  }

  func testASetsLength() throws {
    // Two songs at 120 BPM: the second in at beat 32 for 64 beats: 96 beats, 48 s.
    let plan = """
      {"tempo":{"mode":"songs"},"items":[
      {"id":"a","deck":0,"bpm":120,"beat0":0,"in":0,"start":0,"beats":64,"keyLock":true,"fx":{"style":"blend"}},
      {"id":"b","deck":1,"bpm":120,"beat0":0,"in":0,"start":32,"beats":64,"keyLock":true}]}
      """
    XCTAssertEqual(try setLength(planJson: plan), 48, accuracy: 0.01)
  }

  /// How long a 30 s song takes to decode here (printed: on a device it says whether the watch can keep up).
  func testDecodingSpeed() throws {
    let song = wav(seconds: 30, rate: 44100), t0 = Date()
    _ = try probeSong(bytes: song, fileName: "long.wav")
    let s = Date().timeIntervalSince(t0)
    print("GLUE core: 30 s of WAV decoded in \(String(format: "%.3f", s)) s")
    XCTAssertLessThan(s, 30)
  }
}
