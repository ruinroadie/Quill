# Atelier Paint

Digitale Mal-App für Grafiktabletts, Touchscreens und Maus – eine einzelne HTML-Datei ohne Abhängigkeiten.

**Stand:** erster Work-in-Progress.

## Funktionen

- 8 Pinsel (Hard Round, Soft Airbrush, Textured Pencil, Charcoal, Flat Painterly, Ink Pen, Smudge/Blend, Soft Eraser)
- Bis zu 12 Ebenen mit Deckkraft, Alpha-Lock und den Mischmodi Normal / Add / Multiply
- Farbwahl per HSB, RGB, Hex oder Farbrad; zuletzt benutzte Farben
- Rückgängig/Wiederholen, Pipette, Leinwand spiegeln, drehen, zoomen und verschieben
- PNG-Export, helles und dunkles Design

## Starten

`atelier-paint.html` im Browser öffnen.

## Tastenkürzel

| Taste | Aktion |
|---|---|
| B / I | Pinsel / Pipette |
| Strg/Cmd+Z, Strg/Cmd+Shift+Z, Strg+Y | Rückgängig / Wiederholen |
| Strg/Cmd+F | Leinwand spiegeln |
| Leertaste + Ziehen | Verschieben |
| Mausrad / Alt+Mausrad | Zoomen / Drehen |
| [ und ] | Pinselgröße |
| 0 | Ansicht einpassen |

## Branches & Freigabe

- `paint_main` / `paint_dev` – Painting-Tool (stabil / Entwicklung)
- `social_main` / `social_dev` – Social Hub (stabil / Entwicklung)

Entwickelt wird auf den `_dev`-Branches. Freigabe per GitHub → Actions → „Freigabe (dev -> main)“
oder `scripts/promote.sh paint|social`. Vor jeder Freigabe wird der bisherige main-Stand
nach `backups/YYMMDD/` gesichert. Details in `CLAUDE.md`.
