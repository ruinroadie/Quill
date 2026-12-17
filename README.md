# empty paper is lava (EPIL)

*Früher „Quill“. Oben links steht der Name ausgeschrieben in zwei Zeilen: „empty paper / is lava“ (dünne, moderne Schrift, „lava“ in Rot). Impact gibt es nur noch für den roten Countdown vor einer Runde – ohne Schatten.*

Digitale Zeichen-App (Bleistift, Kohle, Filzmarker, Feder) für Grafiktabletts, Touchscreens und Maus – eine einzelne HTML-Datei ohne Abhängigkeiten.

**Stand:** erster Work-in-Progress.

## Funktionen

Quill hat vier Medien wie auf echtem Papier – jedes hat seine eigene Ebene, alle sind von Anfang an frei:

1. **Sketch – Bleistift:** leicht vorzeichnen. Fühlt sich eher hart an: fein abgestufter Druck, bei leichtem Druck läuft er ganz fein aus und trifft nur die Spitzen der Papierkörnung. Das einzige Medium, das radiert werden kann – der Radierer nimmt wie ein echter Radiergummi pro Durchgang nur einen Teil weg (mehr bei stärkerem Druck), manchmal muss man mehrmals drüber, und er verschmiert ganz leicht.
2. **Shade – Kohle:** Werte aufbauen, von hell nach dunkel. Der Radierer wird hier zum Wischer: er verwischt die Kohle wie ein Finger.
3. **Marker – grauer Filzmarker (18 % Grau):** breite, eckige Spitze. Seine Ebene wird mit **Multiplizieren** verrechnet: Papier und Kohle scheinen durch, sich überkreuzende Striche werden dunkler; schnelle Striche laufen etwas trocken und streifig. Nicht radierbar.
4. **Ink – Feder & Tusche:** fein ausarbeiten. Beim ersten Wechsel wird die Skizze etwas blasser; am Ende kann die Bleistiftskizze wie auf Papier wegradiert werden.

- **Papier-Grundebene** mit Körnung, die Bleistift und Kohle aufnehmen; Format **4:5**. Keine Farben – Graphit, Kohle und Tusche haben feste Töne.
- **Schlanke, schwebende Oberfläche** (Hell und Dunkel): links der Name „empty paper / is lava“ und daneben der eigene Spitzname (schimmernd), **Menu** (Konto, Ebenen & Medium, Viewer, Unschärfe-Check, Regler-Leiste, Linkshänder, Raster & rote Lavalampe), **Modes** (die Spiele), gleich daneben **New** (neues Blatt in verschiedenen Formaten – leert keine Ebene mehr) und **Teilen** (Export als PNG oder Timelapse); genau in der Mitte (etwas größer, mit leichtem Leuchten) die vier Medien; rechts daneben eine kleine Leiste mit Zoom und dem Hell/Dunkel-Schalter (Mond/Sonne). Der Radierer lugt hinter dem Sketch-Knopf hervor, der Wischer hinter Shade: nochmal antippen, 1/2 oder E tauscht Stift und Radierer; Reference, Flip H, Guide und Navigator sitzen unten unter der (breiteren) Regler-Leiste – oben entsteht so eine symmetrische Reihe aus Hauptleiste, Werkzeugen und Zoom. In der Mitte der Regler-Leiste, zwischen Size und Opacity, liegt ein größerer, hervorgehobener Knopf mit dem Symbol des aktuellen Werkzeugs: er öffnet die Ebenen-Übersicht. Ebene leeren („Clear layer“ / „Clear all“) gibt es nur noch dort. Ebenen und Medium sind ein schwebendes Fenster (Menü → Layers & medium), standardmäßig rechts, der Spiel-Chat links – an der Titelleiste verschiebbar; der Linkshänder-Schalter tauscht beide Seiten. Unter der linken Leiste stehen klein Build und © Eike Oetjen.
- **Pinsel ohne spürbare Verzögerung**: beim Malen wird nur der gerade bemalte Ausschnitt neu gezeichnet. Alle vier Werkzeuge fühlen sich organischer an: weicher Ansatz, leicht „atmende“ Strichbreite und Deckkraft, kleiner Auslauf am Strich-Ende wie bei echtem Graphit und Tinte. Die Strich-Ende-Effekte sind fest vorbestimmt, damit Mehrspieler-Bilder bei allen gleich aussehen.
- **Studio-Werkzeuge** (nur Ansicht, verändert nie das Bild): Spiegeln, Kompositions-Raster (jetzt auch **Notebook grid**, ein Karo-Raster wie im Schulheft – „✉ Write a letter“ im Guide-Menü schaltet es ein und lädt zum Briefeschreiben ein; die Hilfslinien lassen sich beliebig weit verschieben, „Reset position“ holt sie zurück), Unschärfe-Check, Navigator- und Referenzfenster
- **Regler direkt am Bild:** unten eine schlanke Leiste mit Größe und Deckkraft – Lineal, Knopf und Wert im Kästchen (in der Mitte Radierer an/aus)
- **Viewer-Leiste** (Taste V): gleitet unter der Werkzeugleiste herein – Exposure und Gamma, nur Vorschau, mit Reset
- **Social Hub** – vier Multiplayer-Spiele (Server: `game-server/`). Nur der Host erstellt das Spiel und den Link, alle können den Link weitergeben. In der Lobby drückt jeder „Ready up“ (erst wenn Figur bzw. Thema feststeht); der Host kann erst starten, wenn alle bereit sind. Jeder Spieler hat eine eigene Farbe. **Entwicklungsphase:** jedes Spiel hat einen festen Link, der sich nie ändert (`?game=FREE`, `SPEED`, `FOLD`, `SWEEP`; Schalter `DEV` in `game.js`). Neu laden bringt einen zurück in die offene Lobby bzw. ins laufende Spiel (der Platz bleibt 30 Sekunden frei). Vor jedem Match läuft bildschirmfüllend ein roter Countdown: Spielart → 3 → 2 → 1 → Go! In allen Spielen sieht man die Pinsel der anderen live – Umriss in ihrer Farbe mit kleinem Namen, auch wenn man ihr Bild nicht sieht. Der Host stellt die Zeit ein – auch „Open end“ (nicht bei Speedpaint). Jedes Spiel endet damit, dass alle unterschreiben. Jeder kann mit „Hand in“ vorzeitig abgeben; bei Open end erinnert nach 30 Sekunden ohne Zeichnen ein roter Hinweis „You want to ship this?“.
  - **Free roaming** (2–4 Spieler): eine gemeinsame Leinwand – auch direkt aus dem eigenen Bild heraus (kleiner Knopf „Share canvas“ unter den Ebenen). Ein offenes Dokument: Freunde können jederzeit mit dem Link dazukommen und wieder gehen, alle sehen das als kurze Meldung; alle zeichnen gleichzeitig auf eigenen Ebenen – niemand kann die anderen übermalen oder wegradieren. Kein Zeitlimit; wer fertig ist, gibt ab und unterschreibt. „New / Clear“ leert dabei nur die eigenen Ebenen – auch bei den anderen.
  - **Foldink Character** (2–4 Spieler): jeder bekommt ein Körperteil und eine eigene, zufällige Figur (oder schreibt eine eigene) und sieht nur seinen Streifen – wie gefaltetes Papier. Orange Markierungen zeigen die Übergänge. Am Ende unterschreiben alle, dann wird aufgeklappt.
  - **Sweepcomic** (2–8 Spieler): ein Comic Panel für Panel auf einer echten Comic-Seite (Panels in verschiedenen Formaten, teils schräg), 4–16 Panels, Reihenfolge per Los. Der erste Spieler bekommt eine Story-Idee. Man sieht nur das Panel davor und zeichnet sein eigenes. Wer wartet, sieht alle Timer und wer gerade zeichnet. Am Ende unterschreiben alle, dann entsteht die ganze Comic-Seite.
  - **Classic Speedpaint** (2–10 Spieler): alle malen gleichzeitig dasselbe Thema (Adjektiv + Nomen) gegen die Uhr (1 bis 60 Minuten). Die Pinsel der anderen sieht man dabei nicht. Der Host wählt das Thema – oder jeder wirft einen Vorschlag in den Hut und eins wird für alle sichtbar ausgelost. Am Ende: Galerie aller Bilder mit Namen und Unterschriften; Umschalten auf das eigene Bild. Wer die Ansicht um 90° dreht, um quer zu malen, bekommt sein Bild auch quer gezeigt und gespeichert.
    - **Power-ups** (Host kann sie ausschalten): Beim Zeichnen sammelt man Tinte (volle Tintenleiste, lange saubere Striche, alle vier Medien, eine Minute ohne Radieren, Bonus zur Halbzeit) – sie steht als Kontostand im Titel des Shops, jeder Gewinn blinkt kurz als „+n“. Der Shop („Shop // Perks & traps“) ist immer offen, frei verschiebbar wie der Chat und einklappbar; Kaufen setzt die Karte sofort ein (eine Falle fragt, an wen). Fallen: Wackelpapier, Zoom-Chaos, Dicker Pinsel, Haarfein, Farbenblind, Taschenlampe, Regen, Klebriges Papier, Fliege, Kurzer Atem, Metronom. Schutz: Fixierspray, Stern. Unter „Active“ stehen der eigene Schutz und was man geworfen hat (an wen, ob es getroffen hat). Trifft einen eine Falle, gibt es genau eine Meldung: eine rote Leiste unter dem Timer – was, von wem, wie lange. Wer am öftesten getroffen wurde, bekommt in der Galerie „Toughest artist“.
  - Verlässt in den anderen Spielen jemand das laufende Spiel (oder ist 20 Sekunden weg), wird es mit einer Meldung abgebrochen – was bis dahin gemalt wurde, bleibt auf der Leinwand und kann gespeichert werden.
  - In der Spielerliste zeigt ein grüner Punkt, wer gerade da ist.
  - **Timer-Karte** oben in der Mitte: groß „Time remaining“ mit der Zeit, daneben Spielart und Thema (bzw. Panel und wer dran ist).
  - **Chat** in jedem Spiel: in der Lobby im Spielfenster, im Spiel als Fenster „Match chat“ unten links (verschiebbar, zum Einklappen). Jede Nachricht hat ein rundes Kürzel und den Namen in der Spielerfarbe, die Uhrzeit rechts und größeren Text; Beitreten, Verlassen und Verbindungsabbrüche stehen auch drin.
  - Nach dem Spiel bringt „New“ das normale EPIL zurück.
  - Wer ein Spiel startet (oder den Tab schließt), während ein ungespeichertes Bild auf der Leinwand ist, wird gefragt, ob er es vorher als PNG speichern will.
- **Timelapse** – speichert das ganze Bild als kurzes MP4 (höchstens 30 Sekunden), auch fertige Spielbilder (dann wird jeder Strich aller Spieler in der Reihenfolge gezeigt, in der er gemalt wurde). Bei Spielen sind die Pinsel der Spieler mit Namen eingeblendet. Browser ohne MP4 bekommen WebM.
- **Konten & Profilseite** (Social Hub, Stufe 1) – Gäste malen und spielen wie bisher. Wer ein Konto anlegt (Benutzername + Passwort, noch ohne E-Mail), kann über **Teilen → Post to your profile** Bilder veröffentlichen (mit Unterschrift, Titel und Text, auf Wunsch erst versteckt). Die Profilseite (`social/index.html?u=name`) zeigt Profilbild, Name, Beschreibung und ein Raster aller Bilder; der Besitzer kann Titel/Text ändern, Bilder verstecken, als Profilbild wählen, herunterladen und löschen – und sein ganzes Konto samt Bildern löschen. Menü → „Sign in / Your profile“.
- **Kein Rückgängig** – wie auf echtem Papier
- **Nickname** wird beim Öffnen abgefragt und schimmert oben links neben dem Logo (Klick darauf ändert ihn)
- **Pinsel-Umriss** statt Mauszeiger: zeigt, wo und wie groß die Spitze aufsetzt (bei der Feder als schräge Ellipse)
- **Echtes Medien-Gefühl:** Bleistift wird bei schnellen Strichen heller und mit geneigtem Stift breiter, Kohle staubt, die Feder wird mit Tempo dünner, sammelt Tinte beim Verweilen, läuft bei langen Strichen leicht aus – und spritzt, wenn man zu hastig zieht
- PNG-Export so, wie die Ansicht gespiegelt ist, **immer signiert**; helles/dunkles Design; Linkshänder-Layout (tauscht die Seiten: Ebenen links, Chat rechts; die Regler unten bleiben immer gleich); Zentimeter-Raster; rote Lavalampe hinter dem Blatt; Handy-Layout

Die frühere Vollversion (Farben, freie Ebenen, Masken, Text, 8 Pinsel) ist im Branch `backup/261214-vollversion` gesichert.

## Starten

`paint/index.html` im Browser öffnen (die Dateien in `paint/css/` und `paint/js/` gehören dazu) – oder die Vorschau-Seite nutzen (siehe unten).

## Tastenkürzel

| Taste | Aktion |
|---|---|
| 1 / 2 / 3 / 4 | Medium: Skizze (Bleistift) / Schattieren (Kohle) / Marker / Tusche (Feder) |
| E (oder 1/2 im aktiven Schritt) | Radierer bzw. Wischer ein/aus – tauscht mit dem Stift |
| B | zurück zum Stift |
| Leertaste + Ziehen | Ansicht verschieben |
| R halten + Ziehen | Ansicht drehen |
| Mausrad / Alt+Mausrad | Zoomen / Drehen |
| [ und ] | Pinselgröße |
| Shift + Ziehen hoch/runter | Pinselgröße |
| Strg/Cmd + Ziehen hoch/runter | Deckkraft |
| 0 | Ansicht einpassen |
| M oder Strg/Cmd+F | Ansicht spiegeln |
| O | Kompositions-Raster |
| Q | Unschärfe-Check |
| V | Viewer-Leiste ein-/ausblenden (Exposure, Gamma) |
| N / P | Navigator / Referenzfenster |
| H oder Tab | ganze Oberfläche aus-/einblenden |

## Projekt-Aufbau

| Ordner | Inhalt |
|---|---|
| `paint/` | Quill (Mal-App) |
| `social/` | Social Hub: Profilseite (`index.html`, `profile.js`, `social.css`) |
| `shared/` | Gemeinsamer Code: `hub.js` (Konto, Anmelden, Posten – für Quill und die Profilseite) |
| `game-server/` | Cloudflare-Server: Spiele (`worker.js`) und Social Hub mit eigener kleiner Datenbank (`hub.js`) |

## So wird gearbeitet

1. **Entwickeln** auf dem Branch `dev`.
2. **Ausprobieren** auf der Vorschau-Seite: `…/dev/` zeigt den Entwicklungsstand, `…/` den Release.
3. **Freigeben:** GitHub → Actions → „Release (dev -> main)“ → *Run workflow*.
   `main` wird dann zur exakten Kopie von `dev` und bekommt ein Release-Etikett `release-YYMMDD`.
4. **Zurück:** GitHub → Actions → „Zurücksetzen“ → Release-Namen eintragen.
   Alle Releases stehen unter Code → Tags. Es wird nie etwas gelöscht.
