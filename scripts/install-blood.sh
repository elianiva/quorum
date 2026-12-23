#!/usr/bin/env bash
# Installs the Blood compiler that builds qmc, the Solver, and the models. `.agents/setup` and CI
# run it. Blood needs Clang 16 or newer, and lld to link WebAssembly.
set -euo pipefail

VERSION=0.0.19
# The installer checks the toolchain against the release's checksums. This checks the installer.
INSTALLER_SHA256=2e2c0e901fda87443130bc45e69678974c581a466e645b441b3dc0d0dfe44ab8

if ! command -v clang >/dev/null || ! command -v wasm-ld >/dev/null; then
  if ! command -v apt-get >/dev/null; then
    echo 'Install Clang 16 or newer and lld first (macOS: brew install llvm lld).' >&2
    exit 1
  fi
  sudo -n apt-get update -qq
  sudo -n apt-get install -y -qq clang lld
fi

if [[ "$("$HOME/.blood/bin/blood" --version 2>/dev/null || true)" != "blood $VERSION "* ]]; then
  installer="$(mktemp)"
  trap 'rm -f "$installer"' EXIT
  curl -fsSL "https://raw.githubusercontent.com/anomalyco/blood/v$VERSION/tools/install/install.sh" -o "$installer"
  echo "$INSTALLER_SHA256  $installer" | shasum -a 256 --check --quiet
  sh "$installer" --version "$VERSION"
fi
"$HOME/.blood/bin/blood" --version

# A fresh checkout has no copy of the official packages that each package.lock names.
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
for lock in "$root"/packages/*/package.lock; do
  (cd "$(dirname "$lock")" && "$HOME/.blood/bin/blood" pkg fetch)
done
