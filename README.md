# Quill

Digitale Mal-App für Grafiktabletts, Touchscreens und Maus – eine einzelne HTML-Datei ohne Abhängigkeiten.

**Stand:** erster Work-in-Progress.

## Funktionen

- Zeichnen mit **Bleistift, Kohle und Feder** auf einer **Papier-Grundebene** (Strich greift die Papierkörnung), Format **4:5**; bis zu 12 Ebenen mit Miniatur, Deckkraft, Alpha-Lock, **Ebenenmaske** und den Mischmodi Normal / Add / Multiply
- Ebenen duplizieren und löschen mit Sicherheitsabfrage
- **Transformieren:** Ebeneninhalt verschieben, skalieren, drehen
- Farbrad mit HSB-, RGB- oder Hex-Eingabe; zuletzt benutzte Farben; Farbe aufnehmen per Alt+Klick oder Farbfläche
- **Studio-Leiste** (nur Ansicht, verändert nie das Bild): Werte-Check, Spiegeln, Kompositions-Raster (dreh-, skalier- und verschiebbar), Unschärfe-Check, Viewer-LUT (Exposure, Gamma, Saturation wie in Nuke), Navigator- und Referenzfenster
- Referenzfenster: Bilder laden, einfügen oder hineinziehen, spiegeln, Schwarz/Weiß, Farbe aufnehmen
- PNG-Export so, wie die Ansicht gespiegelt ist, **immer signiert** (Signatur unten rechts); helles/dunkles Design; Linkshänder-Layout; kalibrierbares Zentimeter-Raster; wabernes Umgebungslicht hinter der Leinwand (Komplementärfarbe des Bildes)

## Starten

`paint/index.html` im Browser öffnen – oder die Vorschau-Seite nutzen (siehe unten).

## Tastenkürzel

| Taste | Aktion |
|---|---|
| B / E / I | Pinsel / Radierer / Pipette (einmalig) |
| L | Lasso-Auswahl (Shift + Ziehen fügt hinzu) |
| W | Text (klicken = schreiben, Text anklicken = bearbeiten, ziehen = verschieben, Esc = fertig) |
| Strg/Cmd+D, Strg/Cmd+A, Esc | Auswahl aufheben / alles auswählen / aufheben |
| Entf | Inhalt der Auswahl löschen |
| Strg/Cmd+I | Invertieren (Ebene oder Maske, ggf. nur in der Auswahl) |
| Alt + Klick | Farbe aufnehmen (Leinwand oder Referenz) |
| T, Enter, Esc | Transformieren, übernehmen, abbrechen |
| Strg/Cmd+Z, Strg/Cmd+Shift+Z, Strg+Y | Rückgängig / Wiederholen |
| Leertaste + Ziehen | Ansicht verschieben |
| R halten + Ziehen | Ansicht drehen |
| Mausrad / Alt+Mausrad | Zoomen / Drehen |
| [ und ] | Pinselgröße |
| Shift + Ziehen hoch/runter | Pinselgröße |
| Strg/Cmd + Ziehen hoch/runter | Deckkraft |
| 0 | Ansicht einpassen |
| G | Werte-Check (antippen = an/aus, halten = kurz ansehen) |
| M oder Strg/Cmd+F | Ansicht spiegeln |
| O | Kompositions-Raster |
| Q | Unschärfe-Check |
| V | Viewer-LUT (Exposure, Gamma, Saturation) |
| N / P | Navigator / Referenzfenster |
| Tab | Oberfläche aus-/einblenden |

## Projekt-Aufbau

| Ordner | Inhalt |
|---|---|
| `paint/` | Quill (Mal-App) |
| `social/` | Social Hub (in Planung) |
| `shared/` | Gemeinsamer Code |

## So wird gearbeitet

1. **Entwickeln** auf dem Branch `dev`.
2. **Ausprobieren** auf der Vorschau-Seite: `…/dev/` zeigt den Entwicklungsstand, `…/` den Release.
3. **Freigeben:** GitHub → Actions → „Release (dev -> main)“ → *Run workflow*.
   `main` wird dann zur exakten Kopie von `dev` und bekommt ein Release-Etikett `release-YYMMDD`.
4. **Zurück:** GitHub → Actions → „Zurücksetzen“ → Release-Namen eintragen.
   Alle Releases stehen unter Code → Tags. Es wird nie etwas gelöscht.
