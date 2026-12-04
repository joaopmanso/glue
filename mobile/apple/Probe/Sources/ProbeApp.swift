// GLUE Probe (ADR 0210, step 0): GLUE's core on a real iPhone. It shows the core's version, and decodes a song picked
// from Files with the core, timing it. Not the app: the first install that proves the path to the phone works.
import GlueCore
import SwiftUI
import UniformTypeIdentifiers

@main
struct ProbeApp: App {
  var body: some Scene { WindowGroup { ProbeView() } }
}

struct Probed: Identifiable {
  let id = UUID()
  let name: String
  let text: String
}

struct ProbeView: View {
  @State private var picking = false
  @State private var busy = false
  @State private var results: [Probed] = []

  var body: some View {
    NavigationStack {
      List {
        Section("Core") {
          LabeledContent("Version", value: Glue.coreVersion)
          LabeledContent("Device", value: UIDevice.current.model + " · iOS " + UIDevice.current.systemVersion)
        }
        Section {
          Button(busy ? "Decoding…" : "Open a song") { picking = true }.disabled(busy)
        } footer: {
          Text("WAV, AIFF, FLAC, MP3, AAC or ALAC, from Files. The core decodes it on the phone.")
        }
        ForEach(results.reversed()) { r in
          Section(r.name) { Text(r.text).font(.callout.monospaced()) }
        }
      }
      .navigationTitle("GLUE Probe")
    }
    .fileImporter(isPresented: $picking, allowedContentTypes: [.audio], allowsMultipleSelection: false) { picked in
      guard case .success(let urls) = picked, let url = urls.first else { return }
      busy = true
      Task.detached(priority: .userInitiated) {
        let r = probe(url)
        await MainActor.run {
          results.append(r)
          busy = false
        }
      }
    }
  }
}

/// Reads the file (it's outside the app's sandbox, so with its security scope) and decodes it with the core.
func probe(_ url: URL) -> Probed {
  let name = url.lastPathComponent
  let scoped = url.startAccessingSecurityScopedResource()
  defer { if scoped { url.stopAccessingSecurityScopedResource() } }
  do {
    let read = Date()
    let bytes = try Data(contentsOf: url)
    let start = Date()
    let p = try probeSong(bytes: bytes, fileName: name)
    let took = Date().timeIntervalSince(start)
    let lines = [
      String(format: "%.1f MB read in %.2f s", Double(bytes.count) / 1_000_000, start.timeIntervalSince(read)),
      String(format: "%ld:%02ld, %.0f Hz, %u ch", Int(p.duration) / 60, Int(p.duration) % 60, p.sampleRate, p.channels),
      String(format: "peak %.3f", p.peak),
      String(format: "decoded in %.2f s (%.0f× real time)", took, p.duration / max(took, 0.001)),
    ]
    return Probed(name: name, text: lines.joined(separator: "\n"))
  } catch {
    return Probed(name: name, text: "\(error)")
  }
}
