# Quill – Arbeitsweise

## Branches
| Bereich | Stabil (main) | Entwicklung (dev) |
|---|---|---|
| Painting-Tool (`atelier-paint.html`) | `paint_main` | `paint_dev` |
| Social Hub (`social-hub.html`) | `social_main` | `social_dev` |

- Entwickelt, iteriert und Proofs of Concept gebaut wird **nur** auf `paint_dev` bzw. `social_dev`.
- Auf `paint_main` / `social_main` wird nie direkt committet.
- Proofs of Concept kommen nach `poc/` auf dem jeweiligen dev-Branch.

## Freigabe
Erst wenn der Nutzer ausdrücklich freigibt („freigeben“, „übernehmen“, „release“):
`scripts/promote.sh paint` bzw. `scripts/promote.sh social` ausführen
(oder in GitHub: Actions → „Freigabe (dev -> main)“ → Run workflow).

Das Skript sichert zuerst alle App-Dateien des main-Branches nach `backups/YYMMDD/`
(bei mehreren Freigaben am selben Tag `YYMMDD_2`, …), committet das und merged dann dev in main.

## Zurückkehren
Eine gesicherte Version wiederherstellen, z. B.:
`git checkout paint_main && cp backups/261214/atelier-paint.html . && git commit -am "Zurück auf Stand 261214"`
