# Atelier Paint

Digitale Mal-App für Grafiktabletts, Touchscreens und Maus – eine einzelne HTML-Datei ohne Abhängigkeiten.

**Stand:** erster Work-in-Progress.

## Funktionen

- 8 Pinsel (Hard Round, Soft Airbrush, Textured Pencil, Charcoal, Flat Painterly, Ink Pen, Smudge/Blend, Soft Eraser)
- Bis zu 12 Ebenen mit Deckkraft, Alpha-Lock und den Mischmodi Normal / Add / Multiply
- Farbrad (Farbton-Ring + Sättigung/Helligkeit-Feld) mit HSB-, RGB- oder Hex-Eingabe; zuletzt benutzte Farben
- Aufgeräumte Oberfläche im Nuke-Stil: senkrechte Regler für Größe und Deckkraft, einklappbares Panel, Linkshänder-Layout, kalibrierbares Zentimeter-Raster hinter der Leinwand
- Rückgängig/Wiederholen, Pipette, Leinwand drehen, zoomen und verschieben
- **Studio-Leiste:** Werte-Check (Graustufen, 3 oder 5 Werte), Spiegeln (horizontal/vertikal), Kompositions-Raster (Drittel, Goldener Schnitt, Goldene Spirale, Diagonalen, Mitte), Unschärfe-Check, Navigator – nur Ansicht, verändert nie das Bild
- PNG-Export, helles und dunkles Design

## Starten

`paint/index.html` im Browser öffnen – oder die Vorschau-Seite nutzen (siehe unten).

## Tastenkürzel

| Taste | Aktion |
|---|---|
| B / I | Pinsel / Pipette (einmalig) |
| Alt + Klick | Farbe von der Leinwand aufnehmen |
| Tab | Oberfläche aus-/einblenden |
| Strg/Cmd+Z, Strg/Cmd+Shift+Z, Strg+Y | Rückgängig / Wiederholen |
| M oder Strg/Cmd+F | Ansicht spiegeln |
| G | Werte-Check Schwarz/Weiß (antippen = an/aus, halten = kurz ansehen) |
| R | Kompositions-Raster |
| Q | Unschärfe-Check (antippen/halten) |
| N | Navigator |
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
