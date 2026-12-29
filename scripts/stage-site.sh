#!/usr/bin/env bash
set -euo pipefail
# Keep historical fingerprinting scripts byte-for-byte compatible.
legacy=49de5eba481599f1ef884aa2b1b84f7b354f26fa
mkdir "$2"
git archive "$legacy" css img js | tar -x -C "$2"
cp site/index.html site/_headers "$2/"
tar -xzf "$1" -C "$2" --strip-components=1 package/dist
