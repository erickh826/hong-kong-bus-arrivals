#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
revision=287d599e180256b79786e30e5a435ef6de88050e
# No model credentials or paid calls: fetch the pinned Apache-2.0 reference runtime.
if [[ ! -f .upstream/.revision ]]; then
  mkdir -p .upstream
  curl --fail --silent --show-error --location "https://codeload.github.com/cognizant-ai-labs/agentic-web/tar.gz/$revision" | tar -xz -C .upstream --strip-components=1
  printf '%s\n' "$revision" > .upstream/.revision
fi
[[ "$(cat .upstream/.revision)" == "$revision" ]] || { echo "Reference revision mismatch; remove .upstream and rebuild."; exit 1; }
mkdir -p dist/bridge
cp -R site/. dist/
cp -R .upstream/skills/agentify-website/runtime dist/
cp .upstream/LICENSE dist/UPSTREAM-LICENSE.txt
node scripts/configure-preview.mjs
node .upstream/skills/agentify-website/scripts/build_network.mjs dist/transit.hocon --manifest dist/agent-manifest.json


