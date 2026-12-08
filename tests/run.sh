#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
for test in tests/*.test.cjs; do
  node "$test"
done
