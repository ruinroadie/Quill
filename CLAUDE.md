# empty paper is lava (EPIL, früher Quill) – Arbeitsweise

Der Nutzer ist Einsteiger: Erklärungen auf Deutsch, kurz und ohne Fachjargon.

## Aufbau
- `paint/` – Quill, die Mal-App. **Bauplan: `paint/VISION.md`** – vor jeder Paint-Arbeit lesen. Aufgeteilt, damit Malen und Spiele getrennt bearbeitet werden können – nur die Dateien lesen, die die Aufgabe betrifft:
  - Malen: `index.html` (Grundgerüst), `css/quill.css`, `js/engine.js` (Pinsel, Ebenen, Striche), `js/input.js` (Ansicht, Stift/Maus), `js/studio.js` (Maler-Hilfen; jeder Guide hat eigene Position und Sperre `P.gs`), `js/lava.js` (Lava-Mode: hängt an `Engine.begin/move/clear` und `UI.fresh`; Vorrat je Werkzeug in `T`), `js/ui.js` (Bedienung, Speichern, Unterschrift, New-/Sign-&-save-Dialoge), `js/papers.js` (Papier-Texturen beim Speichern), `js/timelapse.js`, `js/perf.js` (Messfenster mit `?perf` in der Adresse).
  - Spiele: `js/game.js` (bringt sein HTML selbst mit), `css/game.css`, Server in `game-server/`.
  - Power-ups (Speedpaint): `js/powerups.js` + `css/powerups.css` – hängt nur an `Game.listen/send` und den Malhaken `Input.mod` (Pinsel/Punkte eines Strichs ändern), `View.j` (Ansicht wackeln/zoomen) und `Studio.fx` (Ansichtsfilter).
  - Schnittstelle zwischen beiden (nur hier müssen Malen und Spiele zusammenpassen): `Engine.onStroke/replay/group/hook/lock/clear`, Strich-Format `{l,o,seed,pts}`, und die UI-Haken `UI.onClear/onWiped/leaveCanvas/signFor/fresh/msg`. Ändert eine Paint-Aufgabe nur das Aussehen der Pinsel, sind die Spiele nicht betroffen; ändert sie das Strich-Format oder diese Funktionen, kurz `game.js` prüfen.
- `social/` – Social Hub: Profilseite (`index.html`, `profile.js`, `social.css`). Stufe 1: Konten, Profil, eigene Beiträge. Dazu die Hub-Vorschau `hub.html` + `hub.js` + `hub.css` mit Demo-Daten aus `demo.js` (noch ohne Server; Ränge, Badges, Stage, Vulcans, Shelf, Trades; Seltenheit `TIER`/`TORD` in `demo.js`). Paint verlinkt sie über den `#hub`-Knopf in `ui.js`. Workspaces (`WS` in `hub.js`, gespeichert als `st.ws`: artist/collector/player) ändern nur die rechte Spalte und den Eintrag `#wsn` links (Seiten `#studio`, `#wish`, `#duel`); der Feed ist für alle gleich.
- `duel/` – Lava Duel, Kartenspiel gegen den Computer (`?mode=tut` Tutorial, `?mode=free` Deckwahl). In Paint die Kachel `.gm.dl` im Modes-Dialog (`#gmc`, `game.js`). Aufgeteilt:
  - `js/cards.js` (Karten, Zitate, Seltenheit – nur Aussehen, Decks), `js/rules.js` (Regeln + Computergegner, meldet Ereignisse über `EV`; Test: `__duel.sim(300)`), `js/tutorial.js` (Coach-Texte, Kurzregeln), `js/boards.js` (Spielbretter, Lava, Partikel), `js/ui.js` (Bedienung, Karten-HTML, Animationen), `css/duel.css`.
  - Spielbretter: ein Bauplan, sechs Materialien. Die Maße stehen in `GEO` (`js/boards.js`) und gleich in `tools/boards.py` – immer beide ändern, dann `python3 duel/tools/boards.py` (Bretter, Rahmen `f-*`, Rückseite `back`). Brett-Regeln im CSS (`data-board`) dürfen nur Farben setzen, nie Größen oder Abstände.
  - Kartenbilder: `art/<karte>.webp` (4:5, schwarz-weiß, 560×700), gezeichnet mit den echten Quill-Pinseln: `tools/scenes.js`, `tools/render-art.cjs [karte …]`. Einzelne Bilder dürfen einfach ersetzt werden.
- `shared/` – Code, den beide Teile nutzen: `hub.js` (Konto, Anmeldefenster, Posten, Bild-Links).
- Server: `game-server/worker.js` (Spiele) leitet `/api/*` und `/img/*` an `game-server/hub.js` weiter (ein Durable Object mit SQLite: users, sessions, posts, images). Passwörter nur als PBKDF2-Hash, Token nur als Hash.
- In Quill hängt das Posten nur über `paint/js/publish.js` an `UI.signedPicture`; sonst weiß Paint nichts vom Social Hub.
- `index.html` – Startseite mit Links zu beiden Teilen
- Ziel: zuerst Web, später als App auf mehreren Geräten (geplanter Weg: PWA, dann Capacitor/Tauri). Deshalb nur Web-Standards, keine Abhängigkeiten ohne Rücksprache.

## Vor jedem Commit mit js/css-Änderungen
`scripts/stamp.sh` – hängt `?v=…` an alle Skripte/Styles, damit Browser nach einem Update keine alten Dateien mischen.

## Entwicklungsphase
Feste Spiel-Links (`DEV` in `paint/js/game.js`, `FIXED` in `game-server/worker.js`): FREE, SPEED, FOLD, SWEEP. Für den Release ggf. wieder auf zufällige Codes stellen (Rückfrage).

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
