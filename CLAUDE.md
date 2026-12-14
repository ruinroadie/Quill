# Quill – Arbeitsweise

Der Nutzer ist Einsteiger: Erklärungen auf Deutsch, kurz und ohne Fachjargon.

## Aufbau
- `paint/` – Atelier Paint, die Mal-App (`paint/index.html`). **Bauplan: `paint/VISION.md`** – vor jeder Paint-Arbeit lesen.
- `social/` – Social Hub, soll später das Paint-Tool beeinflussen (noch Platzhalter)
- `shared/` – Code, den beide Teile nutzen
- `index.html` – Startseite mit Links zu beiden Teilen
- Ziel: zuerst Web, später als App auf mehreren Geräten (geplanter Weg: PWA, dann Capacitor/Tauri). Deshalb nur Web-Standards, keine Abhängigkeiten ohne Rücksprache.

## Branches
- `dev` – hier wird **immer** gearbeitet (Paint und Social).
- `main` – Release-Stand. Nie direkt darauf committen.
- Größere Experimente/Proofs of Concept: eigener Branch `poc/<name>` von `dev`; danach in `dev` mergen oder verwerfen – nur nach Rückfrage.

## Release (nur wenn der Nutzer ausdrücklich freigibt)
`scripts/release.sh` – main wird exakt zu dev, Tag `release-YYMMDD` (mehrere am Tag: `_2`, …).

## Zurücksetzen (nur auf Wunsch)
`scripts/rollback.sh release-YYMMDD` – main bekommt den alten Stand als neuen Commit. Nichts wird gelöscht.
Releases auflisten: `git tag -l 'release-*'`. Einzelne Datei aus einem Release holen:
`git checkout release-YYMMDD -- paint/index.html`.
