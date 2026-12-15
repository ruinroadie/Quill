# Quill

Digitale Zeichen-App (Bleistift, Kohle, Filzmarker, Feder) für Grafiktabletts, Touchscreens und Maus – eine einzelne HTML-Datei ohne Abhängigkeiten.

**Stand:** erster Work-in-Progress.

## Funktionen

Quill führt durch vier Schritte wie auf echtem Papier – jeder Schritt hat sein eigenes Medium und seine eigene Ebene:

1. **Sketch – Bleistift:** leicht vorzeichnen. Der einzige Schritt, der radiert werden kann.
2. **Shade – Kohle:** Werte aufbauen, von hell nach dunkel. Der Radierer wird hier zum Wischer: er verwischt die Kohle wie ein Finger.
3. **Marker – schwarzer Filzmarker:** breite, eckige Spitze für flächiges Schwarz. Nicht radierbar.
4. **Ink – Feder & Tusche:** fein ausarbeiten. Beim ersten Wechsel wird die Skizze etwas blasser; am Ende kann die Bleistiftskizze wie auf Papier wegradiert werden.

- Vorwärts geht es Schritt für Schritt (der nächste Schritt öffnet sich erst, wenn der vorige begonnen ist), zurück jederzeit.
- **Papier-Grundebene** mit Körnung, die Bleistift und Kohle aufnehmen; Format **4:5**. Keine Farben – Graphit, Kohle und Tusche haben feste Töne.
- Lasso-Auswahl und Transformieren für den aktuellen Schritt
- **Studio-Leiste** (nur Ansicht, verändert nie das Bild): Werte-Check, Spiegeln, Kompositions-Raster, Unschärfe-Check, Navigator- und Referenzfenster
- **Regler direkt am Bild:** unten Größe und Deckkraft als schlichte helle Balken (in der Mitte das aktuelle Medium)
- **Viewer-Leiste** (Taste V): gleitet unter der Werkzeugleiste herein – Exposure und Gamma, nur Vorschau, mit Reset
- **Play together** (Multiplayer): bis zu 4 Spieler zeichnen gemeinsam eine zufällige Figur („Space Cowboy“). Jeder bekommt ein Körperteil (Kopf, Oberkörper mit Armen, Beine, Füße) und sieht nur seinen Streifen – wie bei gefaltetem Papier. Orange Markierungen zeigen, wo die Teile aneinanderstoßen. Nach 5 Minuten unterschreiben alle, dann wird das Blatt aufgeklappt. Der Host bekommt einen Link zum Verschicken. Server: `game-server/`
- **Kein Rückgängig** – wie auf echtem Papier
- **Nickname** wird beim Öffnen abgefragt und schimmert oben links neben dem Logo (Klick darauf ändert ihn)
- **Pinsel-Umriss** statt Mauszeiger: zeigt, wo und wie groß die Spitze aufsetzt (bei der Feder als schräge Ellipse)
- **Echtes Medien-Gefühl:** Bleistift wird bei schnellen Strichen heller und mit geneigtem Stift breiter, Kohle staubt, die Feder wird mit Tempo dünner, sammelt Tinte beim Verweilen, läuft bei langen Strichen leicht aus – und spritzt, wenn man zu hastig zieht
- PNG-Export so, wie die Ansicht gespiegelt ist, **immer signiert**; helles/dunkles Design; Linkshänder-Layout; Zentimeter-Raster; waberndes Umgebungslicht; Handy-Layout

Die frühere Vollversion (Farben, freie Ebenen, Masken, Text, 8 Pinsel) ist im Branch `backup/261214-vollversion` gesichert.

## Starten

`paint/index.html` im Browser öffnen – oder die Vorschau-Seite nutzen (siehe unten).

## Tastenkürzel

| Taste | Aktion |
|---|---|
| 1 / 2 / 3 / 4 | Schritt: Skizze (Bleistift) / Schattieren (Kohle) / Marker / Tusche (Feder) |
| B / E | Zeichnen / Radierer (Schritt 1) bzw. Wischer (Schritt 2) |
| L | Lasso-Auswahl (Shift + Ziehen fügt hinzu) |
| Strg/Cmd+D, Strg/Cmd+A, Esc | Auswahl aufheben / alles auswählen / aufheben |
| Entf | Skizze in der Auswahl wegradieren (Schritt 1) |
| T, Enter, Esc | Transformieren, übernehmen, abbrechen |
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
| V | Viewer-Leiste ein-/ausblenden (Exposure, Gamma) |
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
