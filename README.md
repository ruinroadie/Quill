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

`paint/index.html` im Browser öffnen – oder die Vorschau-Seite nutzen (siehe unten).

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

## Projekt-Aufbau

| Ordner | Inhalt |
|---|---|
| `paint/` | Atelier Paint |
| `social/` | Social Hub (in Planung) |
| `shared/` | Gemeinsamer Code |

## So wird gearbeitet

1. **Entwickeln** auf dem Branch `dev`.
2. **Ausprobieren** auf der Vorschau-Seite: `…/dev/` zeigt den Entwicklungsstand, `…/` den Release.
3. **Freigeben:** GitHub → Actions → „Release (dev -> main)“ → *Run workflow*.
   `main` wird dann zur exakten Kopie von `dev` und bekommt ein Release-Etikett `release-YYMMDD`.
4. **Zurück:** GitHub → Actions → „Zurücksetzen“ → Release-Namen eintragen.
   Alle Releases stehen unter Code → Tags. Es wird nie etwas gelöscht.
