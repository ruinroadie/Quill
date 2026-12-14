#!/usr/bin/env bash
# Release: macht main zu einer exakten Kopie von dev und setzt einen Tag release-YYMMDD.
set -euo pipefail
[ "$(git rev-parse --is-shallow-repository)" = "true" ] && git fetch -q --unshallow origin
git fetch -q --tags origin main dev
git checkout -q -B main origin/main

if [ "$(git rev-parse origin/dev^{tree})" = "$(git rev-parse origin/main^{tree})" ]; then
  echo "dev und main sind identisch – nichts freizugeben."; exit 0
fi

DAY="$(TZ=Europe/Berlin date +%y%m%d)"
TAG="release-$DAY"; n=2
while git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; do TAG="release-${DAY}_$n"; n=$((n+1)); done

C=$(git commit-tree "origin/dev^{tree}" -p origin/main -p origin/dev -m "Release $TAG")
git merge -q --ff-only "$C"
git tag -a "$TAG" -m "Release $TAG"
git push -q origin main "$TAG"
echo "Fertig: main = dev, Release $TAG."
