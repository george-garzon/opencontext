#!/bin/zsh
set -euo pipefail
cd "${0:A:h:h}"
# Release builds set these; local builds keep ad hoc signing.
version="${OPENCONTEXT_VERSION:-0.1.0}"
build_number="${OPENCONTEXT_BUILD:-1}"
sign_identity="${OPENCONTEXT_SIGN_IDENTITY:--}"
if [[ "$sign_identity" == - ]]; then
    sign_flags=(--force --sign -)
else
    # Developer ID: hardened runtime and secure timestamp are required for notarization.
    sign_flags=(--force --sign "$sign_identity" --options runtime --timestamp)
fi
if [[ "${1:-}" == --universal ]]; then
    shift
    for architecture in arm64 x86_64; do
        ./scripts/swift.sh build -c release --arch "$architecture" "$@"
    done
    arm_path=$(./scripts/swift.sh build -c release --arch arm64 --show-bin-path "$@")
    intel_path=$(./scripts/swift.sh build -c release --arch x86_64 --show-bin-path "$@")
    bin_path="$PWD/artifacts/universal"
    mkdir -p "$bin_path"
    for executable in OpenContextApp opencontext opencontext-service; do
        lipo -create "$arm_path/$executable" "$intel_path/$executable" -output "$bin_path/$executable"
    done
else
    ./scripts/swift.sh build -c release "$@"
    bin_path=$(./scripts/swift.sh build -c release --show-bin-path "$@")
fi
app_path="$PWD/artifacts/OpenContext.app"
python3 -c 'import pathlib, shutil, sys; p=pathlib.Path(sys.argv[1]); shutil.rmtree(p) if p.exists() else None' "$app_path"
mkdir -p "$app_path/Contents/MacOS" "$app_path/Contents/Resources"
for executable in OpenContextApp opencontext opencontext-service; do
    cp "$bin_path/$executable" "$app_path/Contents/MacOS/$executable"
    codesign "${sign_flags[@]}" "$app_path/Contents/MacOS/$executable"
done
mkdir -p artifacts/OpenContext.iconset
CLANG_MODULE_CACHE_PATH="$PWD/.build/module-cache" swift scripts/make-icon.swift artifacts/OpenContext.iconset/icon_512x512@2x.png
sips -z 1024 1024 artifacts/OpenContext.iconset/icon_512x512@2x.png >/dev/null
for size in 16 32 128 256 512; do
    sips -z "$size" "$size" artifacts/OpenContext.iconset/icon_512x512@2x.png --out "artifacts/OpenContext.iconset/icon_${size}x${size}.png" >/dev/null
    if [[ "$size" != 512 ]]; then
        double_size=$((size * 2))
        sips -z "$double_size" "$double_size" artifacts/OpenContext.iconset/icon_512x512@2x.png --out "artifacts/OpenContext.iconset/icon_${size}x${size}@2x.png" >/dev/null
    fi
done
python3 scripts/make-icns.py artifacts/OpenContext.iconset "$app_path/Contents/Resources/AppIcon.icns"
cat > "$app_path/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundleName</key><string>OpenContext</string>
<key>CFBundleDisplayName</key><string>OpenContext</string>
<key>CFBundleIdentifier</key><string>org.opencontext.app</string>
<key>CFBundleExecutable</key><string>OpenContextApp</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>CFBundleVersion</key><string>$build_number</string>
<key>LSMinimumSystemVersion</key><string>15.0</string>
<key>LSUIElement</key><true/>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
codesign "${sign_flags[@]}" "$app_path"
if [[ "$sign_identity" == - ]]; then
    print "Built $app_path $version ($build_number) (ad hoc signed development build; not notarized)"
else
    print "Built $app_path $version ($build_number) signed by $sign_identity (not yet notarized)"
fi
