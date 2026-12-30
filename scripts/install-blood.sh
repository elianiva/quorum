#!/usr/bin/env bash
# Installs the Blood compiler that builds qmc, the Solver, and the models. `.agents/setup` and CI
# run it. Blood needs Clang 16 or newer, and lld to link WebAssembly.
set -euo pipefail

VERSION=0.0.28
# The installer checks the toolchain against the release's checksums. This checks the installer.
INSTALLER_SHA256=29e42b571c5a519500dd65a94a285d20ade25f9a953f78c935f139309b526251

# Debian 12 names Clang 14 `clang`, so the versioned packages are linked ahead of it on PATH.
LLVM=19

has_llvm() {
  local version
  version="$(clang -dumpversion 2>/dev/null)" || return 1
  ((${version%%.*} >= 16)) && command -v wasm-ld >/dev/null
}

if ! has_llvm; then
  if ! command -v apt-get >/dev/null; then
    echo 'Install Clang 16 or newer and lld first (macOS: brew install llvm lld).' >&2
    exit 1
  fi
  sudo -n apt-get update -qq
  sudo -n apt-get install -y -qq --no-install-recommends "clang-$LLVM" "lld-$LLVM"
  for tool in clang wasm-ld; do
    sudo -n ln -sf "/usr/lib/llvm-$LLVM/bin/$tool" "/usr/local/bin/$tool"
  done
  hash -r
  if ! has_llvm; then
    echo "Clang on PATH is still older than 16: $(command -v clang)" >&2
    exit 1
  fi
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
