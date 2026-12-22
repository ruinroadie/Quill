/* Lava Duel – the cards: factions, types, texts, lore and decks. Art: art/<id>.webp (4:5, black and white) */
/* faction: name, colour. Only the seal and the band of a card carry it */
const FAC={neu:['Neutral','#857e72'],glut:['Glut','#dd4f27'],russ:['Ruß','#69558a'],kris:['Kristall','#2c79bd'],dampf:['Dampf','#54788a'],blute:['Blüte','#3a8c58']};
const TY={char:'Charakter',trap:'Falle',aura:'Verzauberung · Aura',field:'Verzauberung · Feld',tool:'Werkzeug',weather:'Wetter',spell:'Zauber'};
const TYS={trap:'Falle',aura:'Aura',field:'Feld',tool:'Werkzeug',weather:'Wetter',spell:'Zauber'};
const C={};
function D(id,n,t,f,c,a,l,kw,tx,art,x){const k=kw?kw.split(' '):[];const o=Object.assign({id,n,t,f,c,a,l,kw:k,tx,art},x||{});k.forEach(w=>{const m=/^panzer(\d)$/.exec(w);if(m)o.pz=+m[1]});C[id]=o}
// Neutral
D('skizze','Skizze','char','neu',0,0,1,'','Token. Entsteht durch Skizzieren.','face',{token:1});
D('kranich','Papierkranich','char','neu',1,1,1,'schutz','Schutzfilm.','bird');
D('wanderer','Wanderer am Kraterrand','char','neu',2,2,3,'','Ein solider Begleiter.','girl');
D('kartografin','Kartografin','char','neu',2,1,2,'','Auftritt: Ziehe 1 Karte.','roofs');
D('kraterw','Kraterwächter','char','neu',3,2,4,'wache','Wache.','monster');
D('bims','Bimsgolem','char','neu',5,4,6,'panzer1','Panzer 1.','bus');
D('feder','Zeichenfeder','tool','neu',1,0,0,'','+1 Angriff und Fernkampf. Haltbarkeit 2.','kite',{ta:1,tkw:'fern',hb:2});
D('fixativ','Fixativ','aura','neu',1,0,0,'','+0/+2. Der Gegner kann diese Figur nicht verschieben oder zurückschicken.','lantern',{tl:2,fix:1});
D('radier','Radiergummi','trap','neu',2,0,0,'','Falle: Spielt der Gegner einen Charakter mit Kosten 3 oder weniger, wird er zerstört.','storm');
D('klar','Klarer Himmel','weather','neu',1,0,0,'','Dauer 1. Beim Ausspielen: Ziehe 1 Karte.','bird',{dur:1});
// Glut
D('kobold','Funkenkobold','char','glut',1,2,1,'eilig','Eilig.','monster');
D('hund','Kraterhund','char','glut',2,3,1,'','Stirbt eine gegnerische Figur durch Brand: +1/+1.','fox');
D('reiter','Glutreiter','char','glut',3,3,2,'eilig','Eilig. Treffer geben Brand 1.','kite',{brn:1});
D('spucker','Lavaspucker','char','glut',4,3,3,'','Auftritt: 2 Schaden an einem Ziel deiner Wahl.','wave');
D('klinge','Glühende Klinge','tool','glut',2,0,0,'','+2 Angriff. Treffer geben Brand 1. Haltbarkeit 2.','spark',{ta:2,brn:1,hb:2});
D('feuerfalle','Feuerfalle','trap','glut',2,0,0,'','Falle: Greift ein Gegner an, bekommt er 3 Schaden, bevor gekämpft wird.','spark');
D('hitze','Hitzewelle','weather','glut',3,0,0,'','Dauer 2. Lava +1 für beide. Glut-Figuren +1 Angriff.','wave',{dur:2});
D('malerin','Die Flammenmalerin','char','glut',7,5,5,'uniq','Einzigartig. Auftritt: Alle gegnerischen Figuren erhalten Brand 2.','girl');
// Ruß
D('kraehe','Aschekrähe','char','russ',1,1,1,'','Vermächtnis: Ziehe 1 Karte.','bird');
D('russgeist','Rußgeist','char','russ',2,2,1,'','Vermächtnis: Beschwöre eine Skizze in seinem Feld.','moth');
D('kohle','Kohlenhändler','char','russ',3,2,3,'','Auftritt: Du darfst eine eigene Figur opfern. Dann ziehe 2 Karten.','lantern');
D('maske','Totenmaske','char','russ',4,3,4,'','+1 Angriff je 3 Charaktere in deiner Asche (max. +3).','face');
D('ausasche','Aus der Asche','field','russ',3,0,0,'','Geht eine eigene Figur in die Asche, erhält eine zufällige eigene Figur +1/+1.','tree');
D('aschewolke','Aschewolke','trap','russ',1,0,0,'','Falle: Wird eine eigene Figur besiegt, kehrt sie mit 1 Ausdauer in ihr Feld zurück.','storm');
D('ascheregen','Ascheregen','weather','russ',2,0,0,'','Dauer 2. Alle Charaktere −1 Angriff (min. 0).','storm',{dur:2});
D('koenig','Der Aschekönig','char','russ',6,4,4,'uniq','Einzigartig. Auftritt: Hol den teuersten Charakter aus deiner Asche in ein freies Feld.','monster');
// Kristall
D('splitter','Splitter','char','kris',1,0,3,'wache','Wache.','kite');
D('geode','Geode','char','kris',2,1,4,'','Vermächtnis: Heile 2 Papier.','lantern');
D('glasw','Glaswächter','char','kris',3,2,5,'wache panzer1','Wache. Panzer 1.','monster');
D('spiegel','Spiegelritter','char','kris',5,3,6,'','Überlebt er Schaden einer Figur, bekommt diese 2 Schaden.','face');
D('prisma','Prisma','tool','kris',2,0,0,'','+0/+2 und Panzer 1. Hält ewig.','kite',{tl:2,tpz:1});
D('kristallhaut','Kristallhaut','aura','kris',2,0,0,'','Schutzfilm und Panzer 1.','moth',{schutz:1,tpz:1});
D('spiegelbruch','Spiegelbruch','trap','kris',3,0,0,'','Falle: Greift ein Gegner dein Papier an, trifft der Schaden ihn selbst.','wave');
D('kaelte','Kälteeinbruch','weather','kris',3,0,0,'','Dauer 2. Die Lava ruht. Alle Charaktere haben Panzer +1.','storm',{dur:2});
D('mutter','Die Kristallmutter','char','kris',8,4,10,'uniq wache panzer2','Einzigartig. Wache. Panzer 2. Auftritt: Alle eigenen Figuren +0/+2.','girl');
// Dampf
D('falter','Nebelfalter','char','dampf',1,1,2,'','Auftritt: Verschiebe eine Figur in ein freies Nachbarfeld.','moth');
D('geysir','Geysirspringer','char','dampf',2,2,2,'eilig','Eilig. Darf nach dem Angriff kostenlos verschieben.','wave');
D('hirte','Wolkenhirte','char','dampf',3,2,3,'','+2 Angriff, solange ein Wetter aktiv ist.','storm');
D('kessel','Kesselmeisterin','char','dampf',4,3,4,'','Spielst du ein Wetter: Ziehe 1 Karte.','lantern');
D('ventil','Dampfventil','tool','dampf',1,0,0,'','Gibt Fernkampf. Haltbarkeit 3.','mill',{tkw:'fern',hb:3});
D('druck','Druckausgleich','trap','dampf',3,0,0,'','Falle: Spielt der Gegner einen Charakter, geht er auf seine Hand zurück.','mill');
D('nebel','Nebelbank','weather','dampf',2,0,0,'','Dauer 2. Charaktere ohne Fernkampf können kein Papier angreifen.','storm',{dur:2});
D('sturm','Der Sturmmaler','char','dampf',6,4,5,'uniq fern','Einzigartig. Fernkampf. Wird ein Wetter gespielt: 2 Schaden an einer zufälligen gegnerischen Figur.','mill');
// Blüte
D('keim','Aschekeim','char','blute',1,1,1,'keimen','Keimen.','tree');
D('lavablume','Lavablume','char','blute',2,0,3,'','Zugbeginn: +1 Tinte in diesem Zug.','tree');
D('moos','Moosbock','char','blute',3,2,4,'','Auftritt: Heile 3 Papier.','fox');
D('ranke','Rankenwächterin','char','blute',4,2,5,'wache keimen','Wache. Keimen.','forest');
D('kanne','Gießkanne','tool','blute',1,0,0,'','Gibt Keimen. Hält ewig.','lantern',{tkw:'keimen'});
D('boden','Fruchtbarer Boden','field','blute',3,0,0,'','Zugende: Heile eigene Figuren um 1. Deine Skizzen sind +1/+1.','forest');
D('dorn','Dornenhecke','trap','blute',2,0,0,'','Falle: Greift ein Gegner eine eigene Figur an, bekommt er 2 Schaden und ist versteinert.','forest');
D('fruehling','Frühlingsregen','weather','blute',2,0,0,'','Dauer 3. Zugbeginn: Der aktive Spieler heilt 1 Papier.','wave',{dur:3});
D('gaertnerin','Die Gärtnerin des Kraters','char','blute',7,3,7,'uniq keimen','Einzigartig. Keimen. Auftritt: Alle eigenen Skizzen werden 3/3.','girl');
D('funke','Funke','spell','neu',0,0,0,'','+1 Tinte in diesem Zug. (Für den zweiten Spieler.)','spark');
const KW={eilig:'Eilig: darf sofort angreifen.',wache:'Wache: muss zuerst angegriffen werden, wenn in Reichweite.',fern:'Fernkampf: erreicht jedes gegnerische Feld.',schutz:'Schutzfilm: fängt den ersten Treffer komplett ab.',keimen:'Keimen: +1/+1 zu deinem Zugbeginn (max. 3×).',uniq:'Einzigartig: nur 1× pro Deck.'};

const DECKS={
 gd:{n:'Glut & Dampf',d:'Schnell, heiß, beweglich.',f:['glut','dampf'],l:{kobold:3,hund:2,reiter:3,spucker:3,klinge:2,feuerfalle:2,hitze:1,malerin:1,falter:2,geysir:3,hirte:2,kessel:2,ventil:2,nebel:1,sturm:1,kartografin:2,kraterw:2,wanderer:3,feder:1,radier:1,klar:1}},
 kb:{n:'Kristall & Blüte',d:'Wachen, Panzer, Heilung.',f:['kris','blute'],l:{splitter:3,geode:3,glasw:3,spiegel:2,prisma:2,kristallhaut:2,spiegelbruch:1,kaelte:1,mutter:1,keim:3,lavablume:2,moos:3,ranke:2,kanne:1,boden:1,dorn:2,fruehling:1,gaertnerin:1,kranich:2,wanderer:2,bims:2}},
 rn:{n:'Ruß & Neutral',d:'Vermächtnis, Opfer, Rückkehr.',f:['russ','neu'],l:{kraehe:3,russgeist:3,kohle:3,maske:3,ausasche:2,aschewolke:2,ascheregen:1,koenig:1,kranich:3,wanderer:3,kartografin:3,kraterw:3,bims:3,feder:2,fixativ:2,radier:2,klar:1}}};
const TUTAI={splitter:2,keim:3,kranich:3,wanderer:4,moos:2,geode:2,kraterw:2,lavablume:2,glasw:2,bims:1};
/* lore quotes */
const LORE={skizze:'Noch kein Name. Aber schon Mut.',
kranich:'Tausend Falten, und keine war ein Fehler.',
wanderer:'Wer am Rand geht, sieht beide Seiten.',
kartografin:'Sie zeichnet nur, was sie überlebt hat.',
kraterw:'Er schläft nicht. Er wartet nur.',
bims:'Schwer genug, um zu bleiben.',
feder:'Der Wille formt die Linie.',
fixativ:'Hält fest, was sonst verweht.',
radier:'Was gezeichnet war, war nie sicher.',
klar:'Wenn sich der Rauch verzieht.',
kobold:'Klein. Laut. Brennt.',
hund:'Er riecht Asche, bevor es brennt.',
reiter:'Hinter ihm ist kein Weg mehr.',
spucker:'Bitte nicht füttern.',
klinge:'Sie kühlt nie ganz ab.',
feuerfalle:'Ein Schritt zu viel.',
hitze:'Selbst die Tinte schwitzt.',
malerin:'Leeres Papier macht ihr Angst. Also zündet sie es an.',
kraehe:'Wo sie landet, bleibt nur Stille.',
russgeist:'Wisch ihn weg. Er kommt wieder.',
kohle:'Alles hat einen Preis. Meistens dich.',
maske:'Sie zählt jeden, der fällt.',
ausasche:'Nichts brennt umsonst.',
aschewolke:'Noch nicht. Noch einmal.',
ascheregen:'Die Dächer wurden still und grau.',
koenig:'Sein Reich ist, was übrig bleibt.',
splitter:'Ein Stück Berg, das Nein sagt.',
geode:'Außen Stein. Innen Licht.',
glasw:'Man sieht durch ihn. Man kommt nicht durch.',
spiegel:'Du kämpfst nur gegen dich.',
prisma:'Ein Strahl hinein, sieben hinaus.',
kristallhaut:'Kalt, schön und sehr hart.',
spiegelbruch:'Sieben Jahre Pech in einer Sekunde.',
kaelte:'Sogar die Lava hält den Atem an.',
mutter:'Aus ihrem Schweigen wachsen Berge.',
falter:'Er landet nie, wo du hinsiehst.',
geysir:'Warte kurz. Jetzt!',
hirte:'Seine Herde regnet manchmal.',
kessel:'Ein Löffel Sturm, zwei Löffel Geduld.',
ventil:'Dreh nicht zu weit.',
druck:'Irgendwann muss es raus.',
nebel:'Bleib dicht hinter mir.',
sturm:'Er malt nicht das Wetter. Er ist es.',
keim:'Aus der Asche, zum Trotz.',
lavablume:'Sie trinkt, was andere verbrennt.',
moos:'Alt, langsam, unaufhaltsam.',
ranke:'Wer sie umgeht, kennt sie nicht.',
kanne:'Ein Schluck reicht.',
boden:'Aus kargem Papier sprießt Leben.',
dorn:'Schön von Weitem.',
fruehling:'Es zischt, dann blüht es.',
gaertnerin:'Sie hat Geduld. Der Krater nicht.',
funke:'Ein Augenblick, dann Asche.'};
/* rarity = frame of the card. It never changes the game. Until collections exist every card has a fixed demo rarity (names as in the hub: social/demo.js TIER) */
const RAR={common:['Common',1],uncommon:['Uncommon',2],rare:['Rare',3],ultra:['Ultra rare',4],lava:['Lava',5]};
const NR=Object.keys(C);
NR.forEach((id,i)=>{const d=C[id];d.nr=i+1;d.lore=LORE[id];d.r=d.kw.includes('uniq')?'lava':d.token||d.t==='spell'?'common':d.c>=4?'ultra':d.t==='weather'||d.t==='field'||d.t==='trap'?'rare':d.t==='tool'||d.t==='aura'||d.c===3?'uncommon':'common'});
