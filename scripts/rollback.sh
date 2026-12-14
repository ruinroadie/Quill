#!/usr/bin/env bash
# Zurücksetzen: main bekommt den Stand eines früheren Releases (als neuer Commit, nichts wird gelöscht).
# Aufruf: scripts/rollback.sh release-YYMMDD
set -euo pipefail
TAG="${1:-}"
[ -n "$TAG" ] || { echo "Aufruf: $0 release-YYMMDD"; git tag -l 'release-*'; exit 1; }
[ "$(git rev-parse --is-shallow-repository)" = "true" ] && git fetch -q --unshallow origin
git fetch -q --tags origin main
git rev-parse -q --verify "refs/tags/$TAG" >/dev/null || { echo "Release $TAG gibt es nicht. Vorhanden:"; git tag -l 'release-*'; exit 1; }
git checkout -q -B main origin/main

C=$(git commit-tree "$TAG^{tree}" -p origin/main -m "Zurück auf $TAG")
git merge -q --ff-only "$C"
git push -q origin main
echo "Fertig: main ist wieder auf Stand $TAG. dev ist unverändert."
