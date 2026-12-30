#!/bin/bash
# Themed client as a static site, in build/site
set -e; cd "$(dirname "$0")"; ROOT=$PWD; mkdir -p build; bash get.sh pokemon-showdown-client build/client; bash get.sh pokemon-showdown build/client/caches/pokemon-showdown
(cd build/client/caches/pokemon-showdown && npm install --no-audit --no-fund)
cd build/client; npm install --no-audit --no-fund; node build
node build-tools/build-indexes --no-update; node build-tools/build-commands; node build-tools/update full
cd "$ROOT"; node install.mjs build/client/play.pokemonshowdown.com
rm -rf build/site; cp -r build/client/play.pokemonshowdown.com build/site; find build/site -name '*.map' -delete; rm -rf build/site/src/oldclient
