#!/bin/sh
# Hängt an alle eigenen .js/.css-Dateien in paint/, social/ und duel/ eine Versionsnummer (?v=…),
# damit Browser nach einem Update nie eine alte Datei aus dem Zwischenspeicher mit einer neuen Seite mischen.
# Aufruf vor jedem Commit:  scripts/stamp.sh   (die Vorschau-Seite setzt beim Veröffentlichen zusätzlich die Commit-Kennung ein)
v=${1:-$(date +%y%m%d%H%M)}
for f in paint/index.html social/index.html social/hub.html duel/index.html; do
  sed -i -E "s#((src|href)=\"(js/|css/|\.\./shared/)?[A-Za-z0-9_/.-]+\.(js|css))(\?v=[A-Za-z0-9]*)?\"#\1?v=$v\"#g" "$f"
done
echo "stamped $v"
