#!/bin/sh
# Build, test, deploy: sh deploy.sh
set -e
cd "$(dirname "$0")"
npm run --silent build
npm run --silent test
XDG_CONFIG_HOME="$HOME/.cache/open-routes/data-api/xdg" "$HOME/.cache/open-routes/data-api/node_modules/.bin/wrangler" deploy
