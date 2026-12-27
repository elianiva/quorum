#!/bin/sh
# Builds qmc and runs it with the given arguments, in the caller's directory.
# A release build takes almost three times as long to compile and saves 40 ms of each run.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
export PATH="$HOME/.blood/bin:$PATH"
(cd "$here" && mkdir -p .blood && blood build --dev -o .blood/qmc >&2)
exec "$here/.blood/qmc" "$@"
