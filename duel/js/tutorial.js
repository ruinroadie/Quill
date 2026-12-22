/* Lava Duel – the steps of the coach (w = what has to happen, hi = what glows) and the short rules */
const TUT=[
 {t:'Willkommen bei <b>Lava Duel</b>! Ziel: Bring das <b>Papier</b> des Gegners auf 0. Im Tutorial hat der Computer nur 12 Papier, du hast 20.',hi:'#ep',w:'next'},
 {t:'Unten liegt deine Hand. Die Zahl oben rechts auf einer Karte ist ihr <b>Tintenpreis</b>. Jeder Zug gibt dir 1 Tinte mehr (bis 10). Gerade hast du <b>1 Tinte</b>.',hi:'#hand,#myink',w:'next'},
 {t:'Zieh den <b>Funkenkobold</b> auf eines deiner fünf Felder (die untere Reihe). Oder klick ihn an und dann das Feld.',hi:'#hand [data-cid=kobold]',w:'play:kobold'},
 {t:'Der Kobold hat <b>Eilig</b> und darf sofort angreifen. Ist das Feld gegenüber leer, darfst du direkt aufs Papier. Zieh vom Kobold einen Pfeil auf das leere Feld gegenüber – oder auf das Papier des Computers oben links.',hi:'#cards .me.can,#ep',w:'attack'},
 {t:'Treffer! Mehr Tinte hast du nicht. Klick <b>Zug beenden</b>.',hi:'#endt',w:'end'},
 {t:'Der Computer ist am Zug …',w:'myturn'},
 {t:'Neuer Zug: +1 Tinte, +1 Karte. Figuren mit <b>Wache</b> (Schild) müssen zuerst angegriffen werden, wenn sie in Reichweite sind. <b>Reichweite</b> = das Feld gegenüber und die zwei schrägen Felder.',w:'next'},
 {t:'Spiel den <b>Wanderer am Kraterrand</b> (2 Tinte). Neue Figuren schlafen eine Runde, bevor sie angreifen dürfen.',hi:'#hand [data-cid=wanderer]',w:'play:wanderer'},
 {t:'Greif mit dem Kobold an: Figuren, die können, leuchten golden. Zieh den Pfeil auf ein rotes Ziel. Schaden ist <b>gleichzeitig</b>: beide treffen sich, und Schaden bleibt liegen.',hi:'#cards .me.can',w:'attack'},
 {t:'Klick <b>Zug beenden</b>.',hi:'#endt',w:'end'},
 {t:'Der Computer ist am Zug …',w:'myturn'},
 {t:'<b>Fallen</b> liegen verdeckt in deinen zwei Hilfsplätzen und lösen im Zug des Gegners aus. Spiel die <b>Feuerfalle</b>: greift der Gegner an, bekommt er 3 Schaden.',hi:'#hand [data-cid=feuerfalle]',w:'play:feuerfalle'},
 {t:'Ab deinem 5. Zug frisst die <b>Lava</b> Papier für leere Felder. Mit <b>Skizzieren</b> (1 Tinte, 1× pro Zug) legst du eine 0/1-Skizze in ein leeres Feld. Probier es!',hi:'#sk',w:'sketch'},
 {t:'Greif an, wenn du willst – dann <b>Zug beenden</b>.',hi:'#endt',w:'end'},
 {t:'Der Computer ist am Zug …',w:'myturn'},
 {t:'<b>Werkzeuge</b> rüsten eine Figur aus. Spiel die <b>Glühende Klinge</b> auf eine deiner Figuren: +2 Angriff, und Treffer setzen in <b>Brand</b> (Schaden zu Zugbeginn).',hi:'#hand [data-cid=klinge]',w:'play:klinge'},
 {t:'<b>Auftritt</b> heißt: passiert beim Ausspielen. Spiel die <b>Kartografin</b> – du ziehst sofort eine Karte.',hi:'#hand [data-cid=kartografin]',w:'play:kartografin'},
 {t:'Angreifen, dann <b>Zug beenden</b>.',hi:'#endt',w:'end'},
 {t:'Der Computer ist am Zug …',w:'myturn'},
 {t:'Dein 5. Zug: Die <b>Lava</b> brodelt (der Fluss in der Mitte). Leuchtet ein Abschnitt, ist das eine Lavastufe. Am Zugende verlierst du pro leerem Feld 1 Papier – höchstens so viel wie die Lavastufe. Die Stufe steigt jede Runde. Halte deine Felder voll!',hi:'#lava',w:'next'},
 {t:'Spiel den <b>Lavaspucker</b> (4) und wähle danach ein Ziel für 2 Schaden – eine Figur oder ein Papier.',hi:'#hand [data-cid=spucker]',w:'play:spucker'},
 {t:'<b>Wetter</b> liegt im Himmel und wirkt auf beide Spieler. Die <b>Hitzewelle</b> macht die Lava heißer und Glut-Figuren stärker. Halte die Maus auf eine Karte (oder den Finger darauf), um sie groß zu sehen.<br><br>Das war alles – <b>jetzt gehört das Spiel dir!</b>',w:'done'}
];
const RULES=`<div class="rules">
<h3>Ziel</h3><ul><li>Jeder hat <b>20 Papier</b>. Wer zuerst bei 0 ist, verliert.</li><li>Seltenheit und Artwork einer Karte ändern nichts am Spiel.</li></ul>
<h3>Dein Zug</h3><ul><li>Zugbeginn: +1 maximale <b>Tinte</b> (bis 10), Tinte füllt sich auf, du ziehst 1 Karte.</li><li>Spiel Karten, solange die Tinte reicht.</li><li><b>Skizzieren</b>: 1× pro Zug für 1 Tinte eine 0/1-Skizze in ein leeres Feld.</li><li><b>Verschieben</b>: 1× pro Zug für 1 Tinte eine eigene Figur ins freie Nachbarfeld.</li><li><b>Bedienung</b>: Karte auf ein Feld ziehen; von einer Figur einen Pfeil auf das Ziel ziehen. Klicken geht auch.</li><li>Jede wache Figur greift 1× an. Neue Figuren schlafen eine Runde (außer <b>Eilig</b>).</li><li>Unbenutzte Tinte verfällt.</li></ul>
<h3>Kampf</h3><ul><li><b>Reichweite</b>: das Feld gegenüber und die zwei schrägen Felder. <b>Fernkampf</b>: das ganze Feld.</li><li>Aufs <b>Papier</b> nur, wenn das Feld gegenüber leer ist – zieh den Pfeil auf dieses leere Feld oder auf das Papier.</li><li><b>Wache</b> in Reichweite muss zuerst angegriffen werden.</li><li>Schaden ist gleichzeitig und bleibt liegen. Papier schlägt nicht zurück.</li></ul>
<h3>Lava</h3><ul><li>Ab deinem 5. Zug: am Zugende verlierst du pro leerem Feld 1 Papier – höchstens die <b>Lavastufe</b> (Zug − 4, max. 5).</li></ul>
<h3>Kartentypen</h3><ul><li><b>Charakter</b> – steht in einem deiner 5 Felder.</li><li><b>Falle</b> – verdeckt im Hilfsplatz, löst nur im Zug des Gegners aus (immer nur die älteste passende).</li><li><b>Verzauberung</b> – Aura auf eine Figur oder Feld im Hilfsplatz.</li><li><b>Werkzeug</b> – 1 pro Figur, Haltbarkeit sinkt pro Angriff.</li><li><b>Wetter</b> – liegt im Himmel, wirkt auf beide, nur eins gleichzeitig.</li></ul>
<h3>Schlüsselwörter</h3><ul><li>Wache · Eilig · Fernkampf · Panzer X (jeder Treffer −X) · Schutzfilm (erster Treffer verpufft)</li><li>Brand X: X Schaden zu Zugbeginn, dann −1 · Keimen: +1/+1 zu Zugbeginn (max. 3×) · Versteinert: setzt einen Angriff aus</li><li><b>Auftritt</b>: beim Ausspielen · <b>Vermächtnis</b>: wenn die Figur besiegt wird</li></ul>
<h3>Start</h3><ul><li>Münzwurf. Wer beginnt, zieht 4 Karten; der andere 5 und einen <b>Funken</b> (+1 Tinte für einen Zug). Einmal neu ziehen ist erlaubt.</li></ul></div>`;
