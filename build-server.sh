#!/bin/bash
# Showdown server with the tier, in build/server. Start: cd build/server && node --max-old-space-size=400 pokemon-showdown start --skip-build
set -e; cd "$(dirname "$0")"; mkdir -p build; bash get.sh pokemon-showdown build/server
cp server/custom-formats.ts build/server/config/; cat build/server/config/config-example.js server/config-append.js > build/server/config/config.js
cp server/index.html build/server/server/static/index.html
cd build/server; npm install --no-audit --no-fund; node build
