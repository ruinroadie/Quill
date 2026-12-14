#!/usr/bin/env bash
# Freigabe: <bereich>_dev -> <bereich>_main
# Sichert vorher alle App-Dateien von <bereich>_main nach backups/YYMMDD/
# Aufruf: scripts/promote.sh paint|social
set -euo pipefail

AREA="${1:-}"
case "$AREA" in paint|social) ;; *) echo "Aufruf: $0 paint|social" >&2; exit 1 ;; esac
MAIN="${AREA}_main"
DEV="${AREA}_dev"

if [ "$(git rev-parse --is-shallow-repository)" = "true" ]; then
  git fetch --unshallow origin
fi
git fetch origin "$MAIN" "$DEV"
git checkout -B "$MAIN" "origin/$MAIN"

if [ -z "$(git log --oneline "origin/$MAIN..origin/$DEV")" ]; then
  echo "$DEV enthält nichts Neues gegenüber $MAIN – keine Freigabe nötig."
  exit 0
fi

# Backup-Ordner: backups/YYMMDD (bei mehreren Freigaben am selben Tag _2, _3, ...)
DAY="$(TZ=Europe/Berlin date +%y%m%d)"
DIR="backups/$DAY"; n=2
while [ -e "$DIR" ]; do DIR="backups/${DAY}_$n"; n=$((n+1)); done

# Gesichert wird alles außer Backups und Infrastruktur
git ls-files | grep -vE '^(backups/|\.github/|scripts/|CLAUDE\.md$)' | while IFS= read -r f; do
  mkdir -p "$DIR/$(dirname "$f")"
  cp "$f" "$DIR/$f"
done

git add "$DIR"
git commit -m "Backup von $MAIN vor Freigabe ($DIR)"
git merge --no-ff "origin/$DEV" -m "Freigabe: $DEV -> $MAIN"
git push origin "$MAIN"
echo "Fertig: $DEV in $MAIN übernommen, Backup in $DIR."
