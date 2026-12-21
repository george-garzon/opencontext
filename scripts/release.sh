#!/bin/zsh
# Build a universal, Developer ID signed, notarized, stapled OpenContext.dmg.
#
# Usage: ./scripts/release.sh 0.2.0 [build-number]
#
# Signing identity: OPENCONTEXT_SIGN_IDENTITY, or the first "Developer ID Application"
# identity found in the keychain search list.
#
# Notarization credentials, either:
#   NOTARY_PROFILE=name                      (created with `xcrun notarytool store-credentials`)
#   APPLE_ID, APPLE_TEAM_ID, APPLE_APP_PASSWORD (app-specific password from appleid.apple.com)
# Set SKIP_NOTARIZE=1 to stop after signing (for checking the signature locally).
set -euo pipefail
cd "${0:A:h:h}"

version="${1:?usage: release.sh VERSION [BUILD]}"
version="${version#v}"
build_number="${2:-${OPENCONTEXT_BUILD:-1}}"
# CFBundleShortVersionString must be numeric: 0.2.0-beta.1 -> 0.2.0
short_version="${version%%-*}"

identity="${OPENCONTEXT_SIGN_IDENTITY:-}"
if [[ -z "$identity" ]]; then
    identity=$(security find-identity -v -p codesigning | sed -n 's/.*"\(Developer ID Application: [^"]*\)".*/\1/p' | head -1)
fi
if [[ -z "$identity" ]]; then
    print -u2 "No Developer ID Application identity found. Create one at developer.apple.com > Certificates."
    exit 1
fi

notary_args=()
if [[ "${SKIP_NOTARIZE:-}" != 1 ]]; then
    if [[ -n "${NOTARY_PROFILE:-}" ]]; then
        notary_args=(--keychain-profile "$NOTARY_PROFILE")
    elif [[ -n "${APPLE_ID:-}" && -n "${APPLE_TEAM_ID:-}" && -n "${APPLE_APP_PASSWORD:-}" ]]; then
        notary_args=(--apple-id "$APPLE_ID" --team-id "$APPLE_TEAM_ID" --password "$APPLE_APP_PASSWORD")
    else
        print -u2 "Set NOTARY_PROFILE, or APPLE_ID + APPLE_TEAM_ID + APPLE_APP_PASSWORD, or SKIP_NOTARIZE=1."
        exit 1
    fi
fi

print "Building OpenContext $version ($build_number), signed by $identity"
OPENCONTEXT_VERSION="$short_version" OPENCONTEXT_BUILD="$build_number" OPENCONTEXT_SIGN_IDENTITY="$identity" \
    ./scripts/package.sh --universal

app="artifacts/OpenContext.app"
codesign --verify --deep --strict --verbose=2 "$app"
for executable in OpenContextApp opencontext opencontext-service; do
    archs=$(lipo -archs "$app/Contents/MacOS/$executable")
    [[ "$archs" == *arm64* && "$archs" == *x86_64* ]] || { print -u2 "$executable is not universal: $archs"; exit 1; }
done

dmg="artifacts/OpenContext.dmg"
staging="artifacts/dmg-staging"
rm -rf "$staging" "$dmg"
mkdir -p "$staging"
ditto "$app" "$staging/OpenContext.app"
ln -s /Applications "$staging/Applications"
hdiutil create -volname "OpenContext" -srcfolder "$staging" -fs HFS+ -format UDZO -ov "$dmg"
rm -rf "$staging"
codesign --force --sign "$identity" --timestamp "$dmg"

if [[ "${SKIP_NOTARIZE:-}" == 1 ]]; then
    print "Signed $dmg (SKIP_NOTARIZE=1: not notarized, Gatekeeper will reject it on other Macs)"
    exit 0
fi

# Notarizing the DMG covers the app inside it; stapling lets Gatekeeper verify offline.
xcrun notarytool submit "$dmg" "${notary_args[@]}" --wait --timeout 30m
xcrun stapler staple "$dmg"
xcrun stapler validate "$dmg"
spctl --assess --type open --context context:primary-signature --verbose=2 "$dmg"

shasum -a 256 "$dmg" | tee "$dmg.sha256"
print "Released $dmg $version ($build_number)"
