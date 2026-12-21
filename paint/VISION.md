# empty paper is lava (EPIL, früher Quill) – Vision & Bauplan

> **In einem Satz:** Eine Mal-App für Digital Painting, Zeichnen, Skizzieren und Illustration, die die
> Kontroll-Werkzeuge eines Maler-Ateliers (Werte-Check, Spiegeln, Kompositions-Raster, beleuchtbare
> 3D-Referenz) direkt eingebaut hat, statt sie in Workarounds und Zusatz-Apps zu verstecken.

## 1. Warum es diese App braucht (Marktlücke)

Was etablierte Programme heute bieten und wo sie hakeln:

| Funktion | Wie es andere lösen | Problem |
|---|---|---|
| **Schwarz/Weiß-Werte-Check** | Krita & Photoshop: Soft-Proofing auf Graustufen-Profil einstellen, dann Strg+Y. Clip Studio: selbst gebaute Auto-Action. Procreate: kein eingebauter Schalter. | Muss erst eingerichtet werden, für Einsteiger unauffindbar. |
| **Kompositions-Raster** (Drittel, Goldener Schnitt, Spirale) | Krita: nur über importierte SVG-Vorlagen. Photoshop: nur im Freistellwerkzeug. Externe Web-Tools exportieren Overlays als PNG. | Kein Malprogramm bietet sie als einfachen, nicht malenden Ansichts-Layer. |
| **3D-Referenz mit Licht** | Procreate: „Reference Companion“ + „Lighting Studio“ (Lichter, Farbe, Intensität, 11 Umgebungen). Clip Studio: 3D-Ebenen mit Lichtball, aber im Bild selbst statt im Referenzfenster. | Procreate nur auf dem iPad; Clip Studio vermischt Referenz und Bild. |
| **2D-Referenzen** | PureRef (eigene App): Graustufen pro Bild, Spiegeln, Raster, Notizen. | Zweites Programm neben der Mal-App nötig. |

**Unser Platz:** Diese vier Dinge in einer App, sofort sichtbar, ohne Einrichtung, im Browser und später auf jedem Gerät.

## Entscheidungen
- **Desktop zuerst**, Tablet immer mitgedacht: Bedienelemente mindestens 40 px hoch, damit sie mit Maus und Finger gleich gut funktionieren.
- **Oberfläche auf Englisch.**
- **Name:** Quill. **Akzentfarbe:** Orange `#e8853a` (hell: `#c8641a`) – Buttons, Leuchten und Regler-Schimmer in denselben Orangetönen.
- **Viewer-Regler** (Exposure/Gamma/Saturation) sind nur eine Vorschau wie eine LUT – sie verändern nie Pixel.

## Stand
- ✅ **Stufe 1 – Studio-Leiste** (Dez. 2026): Values (am 15.12.2026 wieder entfernt), Flip, Guides, Blur, Navigator.
- ✅ **Stufe 2 – Referenzfenster 2D** (Dez. 2026): laden/einfügen/ziehen, spiegeln, Schwarz/Weiß, Pipette, mehrere Bilder.
- ✅ **Transformieren** und **Viewer-LUT** (Dez. 2026).
- ✅ **Ebenenmasken, signierter Export, Studio-Leiste oben** (Dez. 2026).
- ✅ **Umgebungslicht** (Dez. 2026): weiches, langsam waberndes Leuchten hinter der Leinwand in der Komplementärfarbe des Bild-Durchschnitts; bei Schwarz/Weiß wechselt es zwischen Mintgrün und Orange. Abschaltbar im Zahnrad-Menü, ruht bei „Bewegung reduzieren“.
- ✅ **Radierer, Lasso, schimmernde Regler** (Dez. 2026): Werkzeuggruppe oben (Pinsel B, Radierer E, Lasso L, Transform T). Der Radierer hat eigene Spitze, Größe und Deckkraft. Die Auswahl begrenzt Malen, Radieren, Löschen und Transformieren. Die Regler schimmern in der Komplementärfarbe des Bildes, im hellen Design dunkler für Lesbarkeit. Viewer-LUT liegt jetzt auf V (E = Radierer wie in Photoshop).
- ✅ **Invertieren, Masken-Werkzeuge, Handy-Layout** (Dez. 2026): Invertieren-Knopf (Strg/Cmd+I) für Ebene oder Maske. Masken: Show all / Hide all / Invert / Transform, Verknüpfung (Kette) mit der Ebene beim Transformieren. Navigator-Schalter gegen horizontales Spiegeln. Standard-Pinsel Charcoal. Auf Handys (z. B. iPhone 14 Pro, Safari) zweizeilige bzw. scrollbare Leiste, Panel als Schublade über der Leinwand, Menüs in voller Breite.
- ✅ **Drei Schritte statt freier Ebenen** (14.12.2026): Sketch (Bleistift, einzig radierbar) → Shade (Kohle) → Ink (Feder). Jeder Schritt hat eine feste Ebene; vorwärts nur Schritt für Schritt, zurück jederzeit; beim ersten Tuschen wird die Skizze auf 60 % abgeschwächt; am Ende „Erase the pencil sketch“. Entfernt: Farben (Farbrad, Pipette), freie Ebenen, Masken, Mischmodi, Invertieren, Text, Viewer-Saturation. Alles davon liegt im Branch `backup/261214-vollversion`.
- ✅ **Regler am Bildrand, Orange, echte Medien** (15.12.2026): Größe/Deckkraft als waagerechte Schimmer-Regler unten am Bild, Exposure/Gamma als Leiste oben. Umgebungslicht und Akzent jetzt orange (keine Komplementärfarbe mehr). Medien reagieren auf Tempo, Druck und Neigung; die Feder spritzt bei hastigen Strichen kleine Tintentropfen.
- ✅ **Ruhigere Regler, Viewer-Leiste, Pinsel-Umriss** (15.12.2026): Größe/Deckkraft als helle, abgerundete Balken (wie Finder-Scrollbalken, kein Leuchten). Exposure/Gamma gleiten per V unter der Werkzeugleiste herein. Ein Umriss der Pinselspitze ersetzt den Mauszeiger. Knöpfe über dem Bild (Reset, Medium) reagieren wieder zuverlässig.
- ✅ **Vier Schritte, Wischer, kein Undo, Nickname** (15.12.2026): neuer Schritt 3 „Marker“ (breiter, eckiger schwarzer Filzmarker, nicht radierbar), Feder ist jetzt Schritt 4. Der Radierer verwischt in Schritt 2 die Kohle. Undo/Redo entfernt – wie auf Papier. Nickname-Abfrage beim Öffnen, schimmernd neben dem Logo.
- ✅ **Multiplayer „Play together“** (15.12.2026, Testzweig `poc/multiplayer`): Host erstellt Spiel → Link; bis zu 3 weitere Spieler mit Nickname; zufällige oder eigene Figur; Körperteile per Zufall; jeder sieht nur seinen Streifen (gefaltetes Papier), Übergänge mit orangen Markierungen (nur Overlay); 5-Minuten-Countdown; danach Unterschrift aller, klein nebeneinander unten rechts eingebacken; dann Aufklappen. Striche werden als Daten (Punkte, Druck, Zufallszahl) übertragen und überall exakt gleich nachgemalt. Server: Cloudflare Worker + Durable Object in `game-server/`.
- ✅ **Foldink & Sweepcomic** (15.12.2026): Spiel heißt jetzt Foldink; eigene, verschiedene Figur pro Spieler; Spielerliste im Spiel; nur Host stellt Zeit ein (inkl. Open end) und erzeugt den Link; „Hand in“ zum vorzeitigen Abgeben, roter Hinweis nach 30 s Inaktivität bei Open end. Neuer Modus Sweepcomic (bis 8 Spieler, 8–16 Panels 4:3, Story-Idee für den ersten, nur das vorige Panel sichtbar, Text-Werkzeug mit Sprechblasen, fertige Comic-Seite). Clear nach Spielende = normales Quill.
- ✅ **Ready up, Speedpaint, Unterschrift, Timelapse** (15.12.2026): „Ready up“ in allen Lobbys; neuer Modus Classic Speedpaint (bis 10 Spieler, Thema vom Host oder aus dem Hut, Galerie mit Namen); alle Spiele enden mit Unterschriften; Spielerfarben; Timelapse-Export als MP4 (max. 30 s) für normale Bilder und Spielergebnisse.
- ✅ **Reduziert & Free roaming** (15.12.2026): Lasso und Transform endgültig entfernt – Quill bleibt bei den analogen, unverzeihlichen Arbeitsweisen. Neuer Modus Free roaming (gemeinsame Leinwand, bis 4 Spieler, eigene Ebenen pro Spieler, kein Zeitlimit) an erster Stelle, Speedpaint an zweiter, Foldink heißt jetzt „Foldink Character“. Live-Pinsel der Mitspieler (Farbe + Name) in allen Spielen, auch im Zeitraffer. Speedpaint erkennt quer gemalte Bilder (90° gedreht).
- ✅ **Alle Medien frei, Code aufgeteilt** (15.12.2026): Die vier Medien sind sofort frei – keine Schritt-Sperre mehr (die Schritte bleiben als Option `Engine.steps(true)` für einen späteren Modus). Free roaming direkt aus dem eigenen Bild; Hinweis mit Speichern-Angebot, wenn man sein Bild verlässt; Clear in Spielen nur für die eigenen Ebenen. Code in `paint/css/` und `paint/js/` aufgeteilt (Malen getrennt von den Spielen).
- ✅ **Schlichte Ebenen, Hub, offenes Free roaming** (15.12.2026): Ebenen-Liste reduziert – ein Zeichen pro Medium (Bleistift, Kohle-Wisch, Marker, Feder), Name, Auge, haarfeiner Stärke-Regler; darunter kleine Knöpfe „Erase sketch“ und „Share canvas“ (startet Free roaming mit dem eigenen Bild). „Play“ heißt jetzt „Hub“. Free roaming ist ein offenes Dokument (kommen und gehen jederzeit, mit Meldung); jeder Spieler behält seine Farbe. Andere Spiele brechen ab, wenn jemand geht – der Stand bleibt speicherbar.
- ✅ **Sweepcomic als echte Comic-Seite** (15.12.2026): Panels in verschiedenen Formaten, Reihen mit 1–3 Panels, Ränder teils schräg (für alle gleich, aus dem Raum-Code). Jedes Panel wird groß gezeichnet und in seine Form auf der Seite eingepasst. Text-Werkzeug entfernt.
- ✅ **Power-ups für Speedpaint** (15.12.2026, Experiment auf `poc/powerups`): Tinte als Währung (Tintenzähler, mutige Striche, alle Medien, eine Minute ohne Radieren, Gratiskarte zur Halbzeit), Laden, Hand mit 3 Karten, 11 Fallen + Fixierspray + Stern, Auszeichnung „Toughest artist“. Fallen ändern nur Sicht oder Pinsel für ein paar Sekunden, nie das Bild der anderen.
- ✅ **Schlanke, schwebende Oberfläche** (15.12.2026, nach Entwürfen des Nutzers): drei Pillen-Leisten über der Leinwand (Logo · Menu · Social Hub · Teilen | Medien · Zoom | Reference · Flip H · Guide · Navigator · Hell/Dunkel), Teilen-Menü mit PNG und Timelapse, Ebenen als schwebende Karte, Regler-Leiste mit Lineal und Wertekästchen, neues Quill-Logo (Q mit goldener Feder) auch als Favicon.
- ✅ **Feinschliff** (15.12.2026): eigener Name schimmernd in der Regler-Leiste, Logo in Orange, rote Lavalampe statt Umgebungslicht, Ebenen-Karte rechts (Linkshänder: links), H blendet die ganze Oberfläche aus, Mond/Sonne-Schalter statt Werte-Check (Werte-Check entfernt), Chat in allen Spielen, Speedpaint bis 60 Minuten ohne fremde Pinsel, Sweepcomic 4–16 Panels.
- ✅ **Aufgeräumte Mitte** (15.12.2026): Radierer steckt im Sketch-Knopf (Wischer im Shade-Knopf) und tauscht per erneutem Antippen/1/2/E; Ebenen-Fenster rechts, Chat links, beide verschiebbar, Seiten per Schalter tauschbar; äußere Leisten näher zur Mitte, mittlere größer mit leichtem Leuchten; Build und © unter der Quill-Leiste.
- ✅ **Lesbare Spiele** (16.12.2026, nach Entwurf des Nutzers): Werkzeuge exakt mittig, Zoom + Hell/Dunkel als eigene Leiste rechts; große Timer-Karte oben; Chat mit Kürzel, farbigem Namen und Uhrzeit; Tinten-Karte erklärt jederzeit, wie man Tinte sammelt, und zeigt alle Effekte (auf mich / mein Schutz / von mir geworfen); rote Leiste unter dem Timer für Fallen auf mich; Shop als Karten-Raster mit Preis und Beschreibung. Dazu: Chat-Eingabe im Spiel repariert, Dateien bekommen eine Versionsnummer gegen alten Browser-Cache.
- ✅ **Ink ruhiger** (17.12.2026): Spritzer erst bei sehr schnellen Bewegungen (ab ca. 4 px/ms statt 1,8) und seltener.
- ✅ **Spiele im neuen Look** (17.12.2026): Spielkacheln (2×2, Symbol, Kurztext, Spielerzahl), Lobby in zwei Spalten mit Pillen und großen roten Knöpfen; erst Lobby, dann „Keep this one?“ (der alte Dialog „Leave your picture?“ ist weg – `U.leaveCanvas` nutzt jetzt „Keep this one?“); „Share canvas“ ist ein runder Knopf neben dem Namen (kein Speichern); Größe/Deckkraft mit dicker roter Füllung und Strich-Griff; Ausklapp-Fenster der unteren Leiste sitzen über der Größen-Leiste; ein einzelner dünner Strich zählt jetzt als Bild.
- ✅ **Aufgeräumt** (17.12.2026, nach Entwürfen des Nutzers): kein Menü mehr; Wortmarke als grauer Knopf (goldener Schnitt zu „Modes“), Name darunter (öffnet Profil), Lobby-Spieler dünn darunter; Raster/Lavalampe/Uhr rechts; Viewer/Blur unten; runde Leiste ohne Skalen, Werkzeug-Knopf schwarz auf weiß; Akzent entsättigtes Rot; keine Papier-Textur auf der Leinwand, stattdessen 5 Papiere beim Speichern (`js/papers.js`); New in 3 Schritten, Sign & save mit kombinierbarem PNG/Video/Post; nur 4:5 klein/groß; Marker 75 % ohne Doppeldeckung; Zwei-Finger-Tipp tauscht Radierer/Wischer; Tastenkürzel ohne Beschriftung.
- ✅ **Direkter Strich & Notizbuch** (17.12.2026): Neuzeichnen nur im bemalten Ausschnitt (vorher 14–25 ms pro Bild, jetzt unter 1 ms), rohe Stift-Ereignisse; organischere Pinsel (weicher Ansatz, atmende Breite/Deckkraft, Auslauf am Strich-Ende, alles aus dem Strich-Seed und damit im Mehrspieler identisch). Guide: Karo-Raster „Notebook grid“ mit Einladung „✉ Write a letter“; Hilfslinien endlos verschiebbar. Wortmarke „empty paper / is lava“, Spitzname daneben; „Modes“ + „New“ oben, Ebenen-Knopf groß in der Mitte der Regler-Leiste, Ebene leeren nur noch in der Ebenen-Übersicht.
- ✅ **Timelapse immer als MP4** (21.12.2026): Das Video wird mit WebCodecs Bild für Bild als H.264 kodiert und selbst zu MP4 verpackt (auch in Firefox, das bisher nur WebM konnte) – fertig in Sekunden statt in Echtzeit. Ohne WebCodecs wie bisher Aufnahme in Echtzeit.
- ✅ **Schnellerer Strich auf dem iPad** (21.12.2026): Der Strich erscheint im selben Bild, in dem der Stift gemeldet wird (vorher ein Bild später – auf iPad/Safari spürbar). Lavalampe und schimmernder Name halten beim Malen still. Kleine Einsparungen in der Papier-Körnung (Strich pixelgleich). Messfenster: `?perf` an die Adresse hängen (`js/perf.js`).
- ✅ **EPIL** (16.12.2026): Umbenennung in „empty paper is lava“ mit Platzhalter-Wortmarke; Start fragt nach dem Spitznamen (Gast) oder bietet Anmelden/Registrieren – angemeldet wird nicht mehr gefragt; großer roter Countdown vor jedem Match; feste Spiel-Links in der Entwicklungsphase, Neuladen hält Lobby und Spiel; Shop immer offen und verschiebbar, Kaufen setzt sofort ein, Tinte als Kontostand; nur noch eine Meldung bei einer Falle; Reference/Flip/Guide/Navigator unten unter der Regler-Leiste.
- ✅ **Mehr Haptik** (15.12.2026): Bleistift härter mit feiner Druckkurve und Körnung je nach Druck; Radierer nimmt pro Durchgang nur teilweise weg, Papierkörnung hält etwas zurück, leichtes Verschmieren; Marker in 18 % Grau auf Multiplizieren-Ebene (Papier scheint durch, Überlagerungen dunkeln nach, schnell = trockener); Kohle und Wischer reagieren stärker auf Druck.
- ✅ **Fokus Zeichnen** (14.12.2026): nur noch Bleistift, Kohle (Standard) und Feder; Papier-Grundebene aus erzeugter Textur (keine Bilddatei), deren Körnung Bleistift- und Kohlestriche aufnimmt; Format 4:5 (1600×2000, groß 2400×3000). Radierer radiert sauber ohne Körnung. Sicherung der Vollversion: Branch `backup/261214-vollversion`.
- ✅ **Freie Schimmer-Regler & Text** (Dez. 2026): Größe/Deckkraft als freistehende, wabernde Lichtsäulen (Halo + Kern, Haarlinien-Skala, scharfe Indexlinie) ohne Kasten. Text-Werkzeug (W): Textebenen bleiben scharf und editierbar (Schrift, Größe, fett/kursiv, Ausrichtung, Zeilenabstand, Laufweite, Textbox mit Umbruch, Fit in Auswahl/Leinwand); Transform skaliert/dreht verlustfrei; Malen darauf rastert automatisch.
- ✅ **Oberfläche im Nuke-Stil** (Dez. 2026): Regler-Leiste, einklappbares Panel mit Farbrad, Linkshänder-Layout, Zentimeter-Raster.

## 2. Leitprinzipien (gelten für jede Entscheidung)

1. **Leinwand zuerst.** Die Oberfläche tritt zurück. Ein Tastendruck (Tab) blendet alles außer der Leinwand aus.
2. **Einfach an der Oberfläche, tief auf Abruf.** Jede Funktion hat *einen* sichtbaren Schalter mit Standardwerten, die sofort funktionieren. Feineinstellungen liegen eine Ebene tiefer (lange drücken / Rechtsklick / kleiner Pfeil). So überfordert nichts den Einsteiger, und Profis finden trotzdem alles.
3. **Alles Prüfende ist nur Ansicht.** Werte-Check, Spiegeln, Raster und Unschärfe-Check verändern nie das Bild und werden nie exportiert.
4. **Neutrale, ruhige Gestaltung.** Graue, farbneutrale Oberfläche (beeinflusst sonst das Farbempfinden beim Malen), eine einzige Akzentfarbe, klare Typografie, keine Deko.
5. **Jeder Schalter hat ein Kürzel und einen Tooltip,** der in einem Satz erklärt, *wofür* man ihn als Maler braucht.

## 3. Aufbau der Oberfläche

Stil: dunkles, sachliches Studio-Design angelehnt an Foundry Nuke (graue Flächen, Verlaufs-Kopfzeilen, eine orange Akzentfarbe).

```
┌─────────────────────────────────────────────────────────────────────┐
│ Quill [↶][↷][Transform]   [Zoom ±180°] [New] [Save] [☾][⇄] [⫶][▯]   │
├────┬──────────────────────────────────────────────┬─────────────────┤
│SIZE│                                              │ ▾ BRUSH (+Vorsch.)│
│ █  │          LEINWAND                            │ ▾ COLOR (Farbrad) │
│ ■  │   (dahinter Zentimeter-Raster)               │ ▾ LAYERS (Miniat.)│
│ █  │        ┌ Navigator ┐   ┌ Reference ┐         │ ▾ SETTINGS        │
│OPAC│        └───────────┘   └───────────┘         │                 │
├────┴──────────────────────────────────────────────┴─────────────────┤
│ Values · Flip · Guides · Blur · Viewer · Navigator · Reference      │
└─────────────────────────────────────────────────────────────────────┘
```

- **Linke Leiste:** nur zwei senkrechte Regler (Größe, Deckkraft), dazwischen die Farbfläche.
  Antippen der Farbfläche, dann Leinwand antippen = Farbe aufnehmen (Tablet). Desktop: **Alt + Klick**.
- **Rechtes Panel:** Farbrad (immer sichtbar) mit HSB-Reglern, Ebenen, Einstellungen. Abschnitte einzeln einklappbar,
  Panel und Leiste über die Knöpfe oben rechts ein-/ausblendbar.
- **Linkshänder-Layout:** Leiste und Panel tauschen die Seiten (Settings → Layout).
- **Pinselwahl:** oben im Panel – aktueller Pinsel mit Strich-Vorschau, die anderen als Liste darunter.
- **Theme und Linkshänder-Layout:** Knöpfe oben rechts in der Leiste; daneben ⚙ für erweiterte Einstellungen (Zentimeter-Raster, Kalibrierung).
- **Studio-Leiste:** zentriert in der oberen Leiste.
- **Seitenleisten:** drei Knöpfe – Regler-Leiste, beide zusammen, Panel.
- **Regler-Design:** „Präzisionsinstrument“ – Lineal-Skala, leuchtende Indexlinie mit Kerben, Monospace-Wert. Bewusst eckig statt Pillenform, um sich von Procreate abzuheben.
- **Export:** immer mit Signatur-Dialog; Signatur (Vektor) unten rechts mit 3,5 % Randabstand, max. 20 % Breite / 10 % Höhe.
- **Navigator:** eigenes Fenster, verschiebbar, Größe an der Ecke änderbar.
- **Tab:** blendet die ganze Oberfläche aus.
- **Zentimeter-Raster:** Browser kennen die echte Bildschirmgröße nicht genau, daher Kalibrierung mit einer Bankkarte (Settings → Calibrate grid).

## 4. Funktionen nach Ausbaustufen

### Stufe 1 – Studio-Leiste (schnell machbar, größter Mehrwert)
| Schalter | Kürzel | Verhalten |
|---|---|---|
| **Werte (S/W)** | `G` | Zeigt Leinwand in Graustufen (wahrgenommene Helligkeit). Gedrückt halten = kurz prüfen, antippen = umschalten. Einstellung: **Werte-Stufen** (3 / 5 Töne, „Notan“) für Kompositionsprüfung. |
| **Spiegeln** | `M` oder Strg/Cmd+F | Horizontal; vertikal in der Einstellung. |
| **Raster** | `O` | Drittel, Goldener Schnitt, Goldene Spirale (drehbar in 4 Richtungen), Diagonalen, Mitte. Deckkraft und Linienfarbe (Auto/Hell/Dunkel/Akzent) einstellbar. Nur Ansicht. |
| **Unschärfe-Check** | `Q` | Leinwand kurz weichzeichnen („Augen zukneifen“): zeigt, ob die großen Formen funktionieren. |
| **Navigator** | `N` | Fenster mit der ganzen Leinwand, verschiebbar und in der Größe änderbar. |

### Stufe 2 – Referenzfenster 2D
- Bilder per Ziehen, Einfügen (Strg+V) oder Datei laden; mehrere Bilder als Reiter.
- Schwebend oder seitlich angedockt, Größe frei, Zoomen/Verschieben im Fenster.
- Pro Referenz: Graustufen, Spiegeln, gleiches Raster wie die Leinwand.
- Pipette greift auch auf die Referenz zu.
- Referenzen werden mit dem Dokument gespeichert.

### Stufe 3 – Referenzfenster 3D
- Laden von **GLB/glTF** (Standardformat, auch aus Blender) und **OBJ**.
- Eingebaute Grundformen ohne Download: Kugel, Würfel, Zylinder, Kopf-Grundform, Gliederpuppe → sofort nutzbar für Einsteiger zum Licht-Lernen.
- Drehen/Zoomen per Finger, Stift oder Maus.
- **Licht:** Hauptlicht per Lichtball setzen (Richtung), Intensität, Farbe; optional Gegenlicht. Voreinstellungen: Rembrandt, Seitenlicht, Gegenlicht, Von oben, Bewölkt.
- **„Ton“-Material** (mattgrau) per Schalter: zeigt nur Licht und Form, ohne Texturen – ideal zum Werte-Studium.
- Ansicht einfrieren → wird zu einer 2D-Referenz (Schnappschuss).

### Stufe 4 – später
- Perspektiv-Hilfen (1-/2-/3-Punkt) mit Einrasten, Symmetrie-Malen.
- Erweiterte Pinsel, Druck-/Neigungskurven pro Stift.
- ✅ **Hub-Knopf** (18.12.2026): oben neben Modes führt „Hub“ zur Hub-Vorschau (`social/hub.html`), vorher wie bei New „Keep this one?“. Paint bleibt immer der Startpunkt.
- Verbindung zum **Social Hub** (Ideen: Referenzen/Paletten teilen, Challenges, Feedback-Overlays). Schnittstelle zuerst definieren, dann bauen.

## 5. Technische Weichen

- **3D braucht eine Bibliothek** (Empfehlung: three.js – Standard im Web, liest GLB/OBJ, hat Lichter). Damit endet „eine HTML-Datei ohne Abhängigkeiten“. Sinnvoller Zeitpunkt für die Umstellung auf mehrere Dateien + Build-Tool (Vite): **vor Stufe 3**.
- Werte-Check, Raster, Unschärfe sind reine Darstellungs-Effekte auf der Ansicht (kein Eingriff in Ebenen).
- Stifteingabe über Pointer Events (Druck, Neigung) – funktioniert auf Tablet, Wacom, Touch und Maus.
- Ziel Mehrplattform: zuerst **PWA** (installierbar, offline), später Capacitor (iOS/Android) bzw. Tauri (Desktop).

## 6. Offene Entscheidungen
- Dateiformat zum Speichern mit Ebenen + Referenzen (eigenes Format; Export PSD später?).

## Quellen der Recherche (Dez. 2026)
- Procreate Lighting Studio / Reference Companion: help.procreate.com/procreate/handbook/3d-painting/lighting-studio, help.procreate.com/articles/Z0mATv-3d-painting
- Clip Studio Paint Lichtquelle 3D: help.clip-studio.com/en-us/manual_en/660_3d/Setting_light_source_and_shadows.htm
- Werte-Check in Krita: davidrevoy.com/article817/check-your-painting-values-with-one-krita-shortcut
- Werte-Check in Photoshop: community.adobe.com (Proof Setup → Graustufen, Strg+Y)
- Kompositions-Raster in Krita: krita-artists.org/t/overlay-golden-ratio-rule-of-thids/13332
- PureRef Funktionen: pureref.com/handbook/features/, cgchannel.com/2026/02/pureref-2-1-is-out/
