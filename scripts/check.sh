#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root/backend"
mvn verify
cd "$repo_root/frontend"
npm run build
npm run lint
npm test
