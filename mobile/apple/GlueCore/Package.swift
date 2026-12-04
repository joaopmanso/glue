// swift-tools-version:5.9
// GLUE's core for the Apple apps (ADR 0210): the Rust crate `glue-mobile` as an XCFramework, with its UniFFI Swift
// bindings. `mobile/scripts/build-core.sh` builds both (the XCFramework and Sources/GlueCore/glue_mobile.swift are
// made, not kept in git). The iPhone, iPad, CarPlay, Apple Watch and Apple TV apps all depend on this package.
import PackageDescription

let package = Package(
  name: "GlueCore",
  platforms: [.iOS(.v17), .tvOS(.v17), .watchOS(.v10), .macOS(.v14)],
  products: [.library(name: "GlueCore", targets: ["GlueCore"])],
  targets: [
    .binaryTarget(name: "glue_mobileFFI", path: "glue_mobileFFI.xcframework"),
    .target(name: "GlueCore", dependencies: ["glue_mobileFFI"], path: "Sources/GlueCore"),
    .testTarget(name: "GlueCoreTests", dependencies: ["GlueCore"], path: "Tests/GlueCoreTests"),
  ]
)
