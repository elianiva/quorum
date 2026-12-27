#!/bin/sh
# Builds solver.wasm and copies it to ../src/solver.wasm. `pnpm --filter @quorum/simulation content`
# runs it after qmc writes src/catalog.blood.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
built=.blood/solver.wasm
mkdir -p .blood
# Full LTO makes a solve 11 to 14% faster than the default ThinLTO, for 1% more bytes.
blood build --target wasm32-unknown-unknown --emit cdylib --lto full -o "$built"
# An unchanged module is not rewritten, so a dev server does not reload for nothing.
cmp -s "$built" ../src/solver.wasm || cp "$built" ../src/solver.wasm
