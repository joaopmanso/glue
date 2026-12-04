#!/bin/sh
# Builds GLUE's core (crates/glue-mobile) for every Apple device and packages it for Swift (ADR 0210):
#   mobile/apple/GlueCore/glue_mobileFFI.xcframework   the static library for each device and simulator, and its header;
#   mobile/apple/GlueCore/Sources/GlueCore/glue_mobile.swift   UniFFI's Swift bindings.
# Runs on a Mac (Xcode, and Rust 1.95 or later: tvOS and watchOS are tier 2 from there).
#   TARGETS="aarch64-apple-ios aarch64-apple-ios-sim" mobile/scripts/build-core.sh   # fewer, while developing
#   PROFILE=dev mobile/scripts/build-core.sh                                         # unoptimised, quicker to build
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
CRATE="$ROOT/crates/glue-mobile"
PKG="$ROOT/mobile/apple/GlueCore"
PROFILE=${PROFILE:-release}
DIR=$([ "$PROFILE" = dev ] && echo debug || echo "$PROFILE")
TARGETS=${TARGETS:-"aarch64-apple-darwin aarch64-apple-ios aarch64-apple-ios-sim aarch64-apple-tvos aarch64-apple-tvos-sim aarch64-apple-watchos aarch64-apple-watchos-sim"}

cd "$CRATE"
for t in $TARGETS; do
  rustup target add "$t" >/dev/null
  echo "== $t"
  cargo build --profile "$PROFILE" --lib --target "$t"
done

# The Swift bindings, from the library built for this Mac.
OUT="$CRATE/target/bindings"
rm -rf "$OUT"
cargo build --profile "$PROFILE" --lib
cargo run --profile "$PROFILE" --features cli --bin uniffi-bindgen -- generate "target/$DIR/libglue_mobile.dylib" --language swift --out-dir "$OUT" --no-format
mkdir -p "$OUT/headers"
cp "$OUT/glue_mobileFFI.h" "$OUT/headers/"
cp "$OUT/glue_mobileFFI.modulemap" "$OUT/headers/module.modulemap"
cp "$OUT/glue_mobile.swift" "$PKG/Sources/GlueCore/glue_mobile.swift"

# One XCFramework: a static library per device kind, the same header for each.
rm -rf "$PKG/glue_mobileFFI.xcframework"
set --
for t in $TARGETS; do set -- "$@" -library "target/$t/$DIR/libglue_mobile.a" -headers "$OUT/headers"; done
xcodebuild -create-xcframework "$@" -output "$PKG/glue_mobileFFI.xcframework"
echo "Built $PKG/glue_mobileFFI.xcframework"
