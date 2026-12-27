/* Alles, was Moderator und Publikum sagen. Die Aufnahmen dazu entstehen mit tools/build-voice.py:
   Wer hier Text ändert, muss die Stimmen neu rendern. Pult 0 ist Rot (links), Pult 1 ist Blau (rechts). */
export const HOST = {
  lobby: ['Willkommen im Studio! Ich bin Rudi Mentär, und genau so ist auch mein Wissen.', 'Noch ist ein Pult frei. Schick den Raumcode los, bevor das Publikum mitspielen will.'],
  ready: ['Beide Pulte sind besetzt. Von mir aus können wir.', 'Zwei Leute, null Ahnung. Perfekte Voraussetzungen!'],
  intro: [
    'Guten Abend und herzlich willkommen bei Pi mal Duell! Mein Name ist Rudi Mentär. An Pult Rot und an Pult Blau sitzen heute zwei Menschen mit sehr viel Selbstvertrauen. Mal sehen, wie lange noch. Los geht\'s!',
    'Meine Damen und Herren, es ist wieder so weit! Ein Tisch, zwei Köpfe, und hoffentlich in jedem ein bisschen was drin. Hier ist Pi mal Duell, ich bin Rudi Mentär. Und denkt dran: Knapp daneben gewinnt!',
    'Licht an, Handys weg, Bauchgefühl hochfahren! Das hier ist Pi mal Duell. Links Pult Rot, rechts Pult Blau, und in der Mitte ich, Rudi Mentär, der als Einziger die Lösungen hat.',
  ],
  'rules-estimate': ['Erstes Mal Pi mal Daumen! Ich zeige euch etwas, ihr schätzt die Zahl. Achtet auf die Einheit, die steht dick neben eurem Feld. Wer näher dran ist, gewinnt die Frage.'],
  'rules-price': ['Was kostet der Spaß? Ihr seht ein Produkt, ein Auto oder einen Fußballer und nennt mir den Preis. Wer näher dran ist, gewinnt.'],
  'rules-time': ['Zeitreise! Ihr seht ein historisches Bild und schiebt den Zeiger auf das richtige Jahr. Je näher, desto besser.'],
  'rules-map': ['Wo liegt das denn? Ich nenne einen Ort, ihr setzt euren Pin auf die Karte. Der kürzere Abstand gewinnt.'],
  'rules-sort': ['Ordnung muss sein! Fünf Karten, eine richtige Reihenfolge, fünfunddreißig Sekunden. Zieht sie an die richtige Stelle.'],
  'rules-name': ['Nenn mir was! Ich gebe euch ein Thema, und ihr nennt abwechselnd Begriffe. Keine Wiederholungen. Wem zuerst nichts mehr einfällt, der verliert.'],
  'rules-buzzer': ['Das Buzzer-Duell! Wer die Antwort weiß, haut auf den Buzzer. Aber Vorsicht: Liegt ihr falsch, geht die Frage an das andere Pult.'],
  'rules-picture': ['Was seh ich da? Ein Bild wird langsam sichtbar. Wer es erkennt, haut auf den Buzzer. Aber wer falsch liegt, ist bei diesem Bild raus, und der andere schaut in Ruhe weiter.'],
  'rules-liar': ['Wer lügt? Ich lese eine Behauptung vor, dann kommt ein Name nach dem anderen. Drückt auf Stimmt oder auf Lügt. Sobald nur einer von euch recht hat, gewinnt der die Runde.'],
  'title-estimate': ['Weiter geht\'s mit Pi mal Daumen!', 'Schätzen, bitte!'],
  'title-price': ['Portemonnaie raus: Was kostet der Spaß?', 'Und jetzt wird es teuer!'],
  'title-time': ['Alle einsteigen zur Zeitreise!', 'Wir drehen die Uhr zurück!'],
  'title-map': ['Die Landkarte, bitte!', 'Wo liegt das denn?'],
  'title-sort': ['Ordnung muss sein!', 'Fünf Karten, ein Chaos.'],
  'title-name': ['Nenn mir was!', 'Jetzt wird aufgezählt!'],
  'title-buzzer': ['Finger an die Buzzer!', 'Zeit für das Buzzer-Duell!'],
  'title-picture': ['Brille auf: Was seh ich da?', 'Augen auf, jetzt wird es unscharf!'],
  'pic-tier': ['Gesucht wird ein Tier.', 'Was kreucht und fleucht denn hier?'],
  'pic-bauwerk': ['Gesucht wird ein Bauwerk.', 'Welches Bauwerk ist das?'],
  'pic-person': ['Gesucht wird eine berühmte Person.', 'Wer schaut uns denn hier an?'],
  'pic-kunst': ['Gesucht wird ein Kunstwerk.', 'Jetzt wird es kulturell: ein Kunstwerk!'],
  'pic-essen': ['Gesucht wird etwas zu essen.', 'Jetzt bekomme ich Hunger.'],
  'pic-ding': ['Gesucht wird ein Gegenstand.', 'Was für ein Ding ist das?'],
  'pic-ort': ['Gesucht wird ein Ort oder ein Naturschauspiel.', 'Da war ich leider noch nie.'],
  'pic-own': ['Dieses Bild habt ihr selbst mitgebracht.', 'Na, wer oder was ist das?'],
  'out-0': ['Nein! Rot ist raus, Blau darf weiter schauen.', 'Falsch! Blau hat jetzt alle Zeit der Welt.'],
  'out-1': ['Nein! Blau ist raus, Rot darf weiter schauen.', 'Falsch! Rot hat jetzt alle Zeit der Welt.'],
  'wrong-both': ['Beide falsch. Eine starke Leistung.', 'Auch falsch! Dann löse ich mal auf.'],
  'title-liar': ['Wer lügt? Schaut ihnen tief in die Augen!', 'Jetzt wird gelogen, dass sich die Balken biegen!'],
  'liar-true': ['Das stimmt!', 'Die reine Wahrheit!', 'Stimmt tatsächlich!', 'Keine Lüge!'],
  'liar-false': ['Gelogen!', 'Eine glatte Lüge!', 'Das war gelogen!', 'Dreist gelogen!'],
  'liar-fooled': ['Und ihr seid beide drauf reingefallen.', 'Beide falsch. Euch kann man alles erzählen.', 'Da lagt ihr beide daneben.'],
  'liar-even': ['Zehn Namen, und ihr seid euch immer noch einig. Das geht an beide!'],
  final_round: ['Das letzte Spiel! Jetzt zählt es.'],
  'best-3': ['Wer zuerst drei Fragen gewinnt, bekommt den Punkt.'],
  'best-2': ['Zwei gewonnene Themen bringen den Punkt.'],
  'last-question': ['Gleichstand! Alles hängt an dieser Frage.', 'Es steht unentschieden, und das hier ist die letzte Frage.'],
  decider: ['Immer noch Gleichstand! Dann eben eine Entscheidungsfrage.', 'Ihr wollt es aber wissen. Entscheidungsfrage!'],
  'won-0': ['Das geht an Pult Rot!', 'Rot holt sich die Runde!', 'Stark, Pult Rot!'],
  'won-1': ['Das geht an Pult Blau!', 'Blau holt sich die Runde!', 'Stark, Pult Blau!'],
  'set-0': ['Und damit geht das ganze Spiel an Pult Rot!', 'Das war es! Rot gewinnt dieses Spiel und nimmt den Punkt mit.', 'Spiel, Satz und Sieg für Pult Rot!'],
  'set-1': ['Und damit geht das ganze Spiel an Pult Blau!', 'Das war es! Blau gewinnt dieses Spiel und nimmt den Punkt mit.', 'Spiel, Satz und Sieg für Pult Blau!'],
  'set-tie': ['Ihr seid nicht auseinanderzukriegen. Dann eben ein Punkt für beide!'],
  'lock-0': ['Pult Rot hat sich festgelegt.', 'Rot ist drin!', 'Pult Rot ist sich sicher. Oder tut zumindest so.'],
  'lock-1': ['Pult Blau hat sich festgelegt.', 'Blau ist drin!', 'Pult Blau hat abgegeben. Mutig.'],
  hurry: ['Noch zehn Sekunden!', 'Die Zeit läuft euch weg!'],
  suspense: ['Schauen wir mal, was richtig gewesen wäre.', 'Und die richtige Antwort lautet?', 'Trommelwirbel, bitte!', 'Jetzt wird es ernst.'],
  'exact-0': ['Exakt getroffen! Pult Rot, das ist ja unheimlich!', 'Volltreffer für Rot! Wer hat dir die Lösungen gegeben?'],
  'exact-1': ['Exakt getroffen! Pult Blau, das ist ja unheimlich!', 'Volltreffer für Blau! Wer hat dir die Lösungen gegeben?'],
  'close-0': ['Pult Rot, das ist kein Raten mehr, das ist Handwerk.', 'Stark geschätzt! Die Frage geht an Rot.'],
  'close-1': ['Pult Blau, das ist kein Raten mehr, das ist Handwerk.', 'Stark geschätzt! Die Frage geht an Blau.'],
  'normal-0': ['Die Frage geht an Pult Rot.', 'Rot ist näher dran und holt sich die Frage.', 'Nicht schön, aber gewonnen: Das geht an Rot.'],
  'normal-1': ['Die Frage geht an Pult Blau.', 'Blau ist näher dran und holt sich die Frage.', 'Nicht schön, aber gewonnen: Das geht an Blau.'],
  'bad-0': ['Pult Rot, das war nicht daneben, das war in einem anderen Postleitzahlengebiet.', 'Rot, ich habe kurz überlegt, ob ich die Frage falsch vorgelesen habe.', 'Pult Rot, darüber reden wir nach der Sendung.'],
  'bad-1': ['Pult Blau, das war nicht daneben, das war in einem anderen Postleitzahlengebiet.', 'Blau, ich habe kurz überlegt, ob ich die Frage falsch vorgelesen habe.', 'Pult Blau, darüber reden wir nach der Sendung.'],
  'missed-0': ['Pult Rot, die Zeit ist um. Gar nichts ist leider auch keine Antwort.', 'Von Rot kam nichts. Die Frage geht rüber zu Blau.'],
  'missed-1': ['Pult Blau, die Zeit ist um. Gar nichts ist leider auch keine Antwort.', 'Von Blau kam nichts. Die Frage geht rüber zu Rot.'],
  tie: ['Gleich gut! Die Frage geht an beide.', 'Beide gleich gut. Oder gleich schlecht, je nachdem.'],
  none: ['Niemand hat geantwortet. Dafür haben wir das Studio beheizt?', 'Stille auf beiden Pulten. Das zählt für niemanden.'],
  'buzz-0': ['Rot!', 'Pult Rot!'], 'buzz-1': ['Blau!', 'Pult Blau!'],
  right: ['Richtig!', 'Das ist korrekt!', 'Jawoll, stimmt!'],
  wrong: ['Leider falsch.', 'Nein! Das geht an das andere Pult.', 'Falsch. Ganz falsch.'],
  nobody: ['Keiner? Wirklich keiner?', 'Die Buzzer funktionieren übrigens.'],
  'reject-unknown': ['Das lasse ich nicht gelten.', 'Steht nicht auf meiner Liste.'],
  'reject-taken': ['Hatten wir schon!', 'Das wurde schon genannt.'],
  complete: ['Unglaublich, ihr habt alles genannt! Das geht an beide.'],
  'desk-0': ['Und das Spiel geht an Pult Rot!', 'Rot macht das Ding!'],
  'desk-1': ['Und das Spiel geht an Pult Blau!', 'Blau macht das Ding!'],
  'final-0': ['Es ist entschieden! Pult Rot gewinnt Pi mal Duell! Konfetti!', 'Und der Sieg geht an Pult Rot! Das Studio steht Kopf!'],
  'final-1': ['Es ist entschieden! Pult Blau gewinnt Pi mal Duell! Konfetti!', 'Und der Sieg geht an Pult Blau! Das Studio steht Kopf!'],
  'final-tie': ['Unentschieden! Das gibt es doch nicht. Ihr müsst sofort nochmal ran.'],
};
/* Publikum: [Stimme, Text]. Stimmen: amused, angry, disgusted, drunk, neutral, sleepy, surprised, whisper, kerstin. */
export const CROWD = {
  disaster: [
    ['angry','Digga, was war das denn?!'],['amused','Bruder, geh nach Hause!'],['drunk','Ey, ich bin besoffen und hätte das besser gewusst!'],
    ['disgusted','Boah, das ist so cringe.'],['angry','Junge! Junge, Junge, Junge!'],['kerstin','Wer hat den denn hier reingelassen?'],
    ['amused','Das kannst du keinem erzählen, Alter!'],['angry','Das war kompletter Müll, Mann!'],['surprised','Hä? Bist du lost oder was?'],
    ['sleepy','Weck mich, wenn der fertig geraten hat.'],['amused','Clip das! Bitte clip das einer!'],['disgusted','Mir ist gerade schlecht geworden von der Antwort.'],
    ['drunk','Hast du mit dem Ellenbogen getippt, Diggi?'],['kerstin','Schatz, das war richtig, richtig schlecht.'],['angry','Gib das Pult ab, du Vogel!'],
    ['amused','Sechs! Setzen! Und nie wieder aufstehen!'],['surprised','Bro denkt, er ist auf der falschen Erde!'],['whisper','Ich glaube, der kann gar nicht zählen.'],
    ['disgusted','Das war unterirdisch. Da unten wohnt schon keiner mehr.'],['drunk','Ich schwör, meine Oma lacht dich gerade aus.'],['kerstin','Das war die schlechteste Antwort seit Beginn der Wetteraufzeichnungen.'],
    ['angry','Skill Issue! Ganz klares Skill Issue!'],
  ],
  missed: [
    ['sleepy','Eingeschlafen, oder was?'],['angry','Drück doch einfach irgendwas, Alter!'],['amused','Der lädt noch. Bitte haben Sie etwas Geduld.'],
    ['kerstin','Hallo? Jemand zu Hause?'],['drunk','Ey, der hat WLAN-Probleme im Kopf!'],['surprised','Bro ist einfach AFK gegangen!'],['disgusted','Dafür hab ich Eintritt bezahlt?'],
  ],
  exact: [
    ['surprised','Alter, was?! Wie weiß man sowas?'],['amused','Heftig! Richtig heftig!'],['surprised','Der cheatet doch! Das ist doch ein Hacker!'],
    ['kerstin','Oh mein Gott, ich will ein Kind von dir!'],['drunk','Ey, dieser Typ, der ist einfach ein Genie, Mann!'],['amused','Was ein Ehrenmove!'],['angry','Boah, wie kann man so gut sein?!'],
    ['surprised','Okay, das war krank. Das war einfach krank.'],
  ],
  close: [
    ['amused','Stark! Sehr stark, Digga!'],['kerstin','Das war ja richtig gut!'],['drunk','Prost! Auf dich, du Maschine!'],['surprised','Oha, der kann ja doch was!'],
    ['amused','Ehre, wem Ehre gebührt!'],['neutral','Solide. Muss man einfach mal so sagen.'],['angry','So macht man das! So und nicht anders!'],['kerstin','Fanclub gründe ich morgen!'],
  ],
  normal: [
    ['neutral','Joa. Kann man machen.'],['amused','Gewonnen ist gewonnen, Digga.'],['sleepy','War okay. Glaub ich.'],['kerstin','Ich hätte auch gewonnen. Sag ich nur.'],
    ['disgusted','Schön war das jetzt nicht.'],['drunk','Hauptsache Punkt, ne?'],['whisper','Beide keine Ahnung, sag ich dir.'],
  ],
  thinking: [
    ['angry','Mach hinne jetzt!'],['amused','Nicht googeln, ich seh das!'],['drunk','Einfach raten, mach ich im Leben auch so!'],['whisper','Der hat keine Ahnung. Guck dir das Gesicht an.'],
    ['kerstin','Trau dich, Schatzi!'],['sleepy','Gibt\'s hier eigentlich Snacks?'],['amused','Chat, was sagen wir? Chat sagt: keine Ahnung.'],['neutral','Nimm die Mitte. Immer die Mitte.'],
    ['drunk','Ist das hier die Schlange fürs Bier?'],['angry','Wir sind hier nicht beim Abi, Junge!'],['surprised','Warte, das zählt jetzt schon?'],['kerstin','Denk nicht so viel, das steht dir nicht.'],
    ['whisper','Psst. Die Antwort ist zweiundvierzig.'],['amused','Mein Hund hätte schon dreimal geantwortet!'],
  ],
  locked: [
    ['amused','Oh, er hat sich getraut!'],['drunk','Der ist drin! Kein Zurück mehr, Diggi!'],['surprised','So schnell? Das wird peinlich.'],['kerstin','Mutig, mutig!'],['neutral','Interessante Wahl. Sehr interessant.'],
  ],
  tie: [['surprised','Hä, gleich? Habt ihr abgeschrieben?'],['amused','Zwei Dumme, ein Gedanke!'],['drunk','Unentschieden ist wie alkoholfreies Bier!']],
  final: [
    ['surprised','Was für ein Brett, Alter! Was für ein Brett!'],['kerstin','Heirate mich!'],['drunk','Ich hab\'s immer gewusst! Seit zwei Minuten!'],['amused','GG! Einfach nur GG!'],['angry','Champion! Champion! Champion!'],
  ],
  lobby: [['sleepy','Wann geht das denn endlich los?'],['drunk','Ey, ist hier noch frei?'],['amused','Ich bin nur wegen der Klimaanlage hier.'],['whisper','Winken! Wir sind im Bild!'],['kerstin','Ist das der Moderator? Der war im Fernsehen größer.']],
};
export const hostKey = (group, i) => 'h-' + group.replace(/_/g, '-') + '-' + i;
export const crowdKey = (group, i) => 'c-' + group + '-' + i;
const recent = new Map();
// Nimmt nie zweimal hintereinander denselben Spruch.
export function draw(table, group, keyOf, random = Math.random) {
  const list = table[group]; if (!list?.length) return null;
  const id = keyOf(group, ''), used = recent.get(id) || [];
  let options = list.map((_, i) => i).filter(i => !used.includes(i));
  if (!options.length) { used.length = 0; options = list.map((_, i) => i); }
  const i = options[Math.floor(random() * options.length)];
  recent.set(id, [...used, i].slice(-Math.max(1, list.length - 1)));
  const entry = list[i], crowd = Array.isArray(entry);
  return { key: keyOf(group, i), text: crowd ? entry[1] : entry, voice: crowd ? entry[0] : 'host' };
}
