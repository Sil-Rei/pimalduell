'use strict';
/* Zoll!: Jede Zeile ist ein Koffer. Reise | harmlos | dreist (1 Punkt) | dreister (2) | unverschämt (3). Hinter dem # steht das Bild dazu. */
const themes=Object.keys(require('./themes').THEMES);
const raw=`Rückflug aus Mallorca|Strohhut mit Bierhalter#hut|Sechs Hotelhandtücher#tuch|Poolliege samt Reservierung#kiste|Der Bademeister, handlich gefaltet#mensch
Butterfahrt nach Holland|Holzschuhe in Größe 52#schuh|Vierzig Kilo Gouda#kaese|Eine Windmühle, zerlegt#kiste|Der amtierende Käsekönig#mensch
Wochenende in Paris|Ein angebissenes Baguette#brot|Zwölf Stinkekäse im Endstadium#kaese|Die Mona Lisa, „nur geliehen“#bild|Die Spitze vom Eiffelturm#statue
Klassenfahrt nach Prag|Kevins nasse Socken#socke|Eine Palette Kräuterschnaps#flasche|Der komplette Reisebus#auto|Der schlafende Vertretungslehrer#mensch
Kreuzfahrt ab Kiel|Ein Glas Salzwasser#flasche|Dreißig Bademäntel mit Wappen#tuch|Der Anker#kiste|Kapitän Hinnerk#mensch
Skiurlaub in Tirol|Lange Unterhosen, getragen#tuch|Zwei Fässer Jagertee#flasche|Eine lebende Milchkuh#tier|Die Gondel mit Leuten drin#auto
Roadtrip durch Polen|Gurken von Tante Danuta#glas|Tausend Stangen Zigaretten#kiste|Feuerwerk für drei Dörfer#knall|Ein Panzer, „für die Vitrine“#auto
Städtetrip nach Rom|Ein Kühlschrankmagnet vom Papst#bild|Neunzig Packungen Nudeln#kiste|Der linke Arm einer Statue#statue|Das halbe Kolosseum#statue
Safari in Kenia|Sonnencreme, Faktor 80#flasche|Ein Löwenzahn, also der vom Löwen#knall|Ein Erdmännchen im Hemdsärmel#tier|Ein Elefant, eingeatmet#tier
Junggesellenabschied in Hamburg|Ein einzelner Damenschuh#schuh|Vier Verkehrshütchen#huetchen|Das Ortsschild von Altona#schild|Der Bräutigam#mensch
Oktoberfest München|Lebkuchenherz „Für Mutti“#herz|Achtzehn Maßkrüge#flasche|Ein halber Ochse am Spieß#wurst|Das Riesenrad#kiste
Schüleraustausch in England|Tee, zweimal aufgebrüht#flasche|Ein roter Briefkasten#kiste|Die Wache mit der Fellmütze#mensch|Die Kronjuwelen in der Brotdose#krone
Kaffeefahrt in den Harz|Eine Heizdecke#tuch|Zwölf Heizdecken ohne Quittung#tuch|Echte Hexe, wohnt jetzt im Koffer#mensch|Die Brockenbahn#auto
Flohmarkt in Belgien|Ein Puzzle mit fehlendem Teil#bild|Pralinen ohne Bon#kiste|Eine Fritteuse, noch heiß#kiste|Das Männeken Pis, laufend#statue
Festival in der Eifel|Zelt, das nie wieder trocknet#tuch|Drei Dixi-Schlösser#kiste|Das Mischpult der Hauptbühne#technik|Der Schlagzeuger#mensch
Wellness in Bad Füssing|Moorpackung, unbenutzt#glas|Alle Gummienten des Hauses#ente|Der Whirlpool mit Restwasser#kiste|Masseur Björn, noch eingeölt#mensch
Camping an der Ostsee|Sand. Überall Sand.#kiste|Ein Kilo Bernstein#stein|Der Nachbarwohnwagen#auto|Eine Robbe namens Uschi#tier
Geschäftsreise nach Frankfurt|Ein Kuli vom Kongress#stift|Der Hotelföhn#technik|Fünfzig Tausender in der Socke#geld|Ein Goldbarren als Brotzeit#geld
Mädelstrip nach Barcelona|Sonnenbrand im Endstadium#hut|Ein Liter Sangria im Shampoo#flasche|Ein Bauzaun der Sagrada Família#kiste|Der Flamencotänzer#mensch
Familienbesuch in Sachsen|Ein Stollen vom Vorjahr#brot|Zwanzig Räuchermännchen, qualmend#mensch|Der Dresdner Weihnachtsbaum#pflanze|Augusts goldener Reiter samt Pferd#statue
Angeltour nach Norwegen|Gummistiefel mit Eigengeruch#schuh|Lachs für ein ganzes Dorf#fisch|Ein Elch, gut gelaunt#tier|Ein Fjord, abgefüllt#flasche
Studienreise nach Ägypten|Sandalen mit Socken#socke|Eine Mumie, Mittelgröße#mensch|Ein Kamel, zusammengeklappt#tier|Die Nase der Sphinx#statue
Shopping in Istanbul|Ein Teppich, ehrlich bezahlt#tuch|Zwölf „echte“ Markentaschen#kiste|Siebzig Kilo Honiggebäck#brot|Der Teppichhändler, verhandelt noch#mensch
Vereinsfahrt der Kegelbrüder|Vereinsfahne, leicht bekleckert#tuch|Drei Kegel und die Kugel#kugel|Die Kasse vom Vereinsheim#geld|Die Kegelbahn, eingerollt#kiste
Urlaub in Dänemark|Ein Hotdog von Dienstag#wurst|Lakritz für zehn Jahre#kiste|Die Kleine Meerjungfrau#statue|Ein Wikingerschiff mit Besatzung#auto
Ausflug zum Bodensee|Tretbootquittung#stift|Obstler im Babyfläschchen#flasche|Ein Tretboot in Schwanform#ente|Der Zeppelin, Luft raus#auto
Las-Vegas-Reise|Ein Spielchip vom Fußboden#kugel|Ein einarmiger Bandit#technik|Falsche Heiratsurkunde, echte Ehefrau#mensch|Der Tresor, ungeöffnet#geld
Zoobesuch in Leipzig|Ein Luftballon in Giraffenform#tier|Das Futter der Pinguine#fisch|Ein Pinguin im Smoking#tier|Das Faultier, merkt noch nichts#tier
Tagung der Zahnärzte|Eine Zahnbürste mit Logo#stift|Zweihundert Goldzähne#geld|Ein Behandlungsstuhl, elektrisch#kiste|Das Gebiss vom Chef#knall
Kururlaub in Karlsbad|Oblaten, leicht feucht#brot|Heilwasser mit 40 Prozent#flasche|Der Kurschatten#mensch|Das Kurorchester mit Tuba#mensch
Computermesse Hannover|Ein Schlüsselband#tuch|Achtzig USB-Sticks vom Nachbarstand#technik|Ein Server, der noch läuft#technik|Das WLAN der Messe#technik
Hochzeit auf dem Land|Ein Stück Torte in der Serviette#brot|Das gute Besteck der Braut#stift|Ein Traktor mit Schleife#auto|Beide Brautmütter, streitend#mensch
Fußballreise nach Mailand|Ein heiserer Fanschal#tuch|Ein Stück vom Rasen#pflanze|Beide Tornetze mit Ball#kugel|Der Schiedsrichter#mensch
Wanderung in der Schweiz|Pflaster und Selbstmitleid#stift|Schokolade in den Socken#socke|Ein Bernhardiner mit Fass#tier|Ein Nummernkonto samt Bank#geld
Gartenschau in Erfurt|Ein Tütchen Petersilie#pflanze|Zehn Gartenzwerge, vermisst gemeldet#mensch|„Tomatenpflanzen“ mit Lampe#pflanze|Der Rosengarten, komplett#pflanze
Rückreise aus dem Ferienlager|Ein Heimwehbrief#stift|Die Taschenlampen aller anderen#technik|Eine Gulaschkanone#knall|Zwölf fremde Kinder#mensch
Weinprobe an der Mosel|Ein Korken als Andenken#kugel|Neun Flaschen im Hosenbein#flasche|Das Fass, in dem ich schlief#kiste|Die Weinkönigin samt Krone#krone
Museumsnacht in Berlin|Ein Audioguide, der noch redet#technik|Ein echter Bär im Trenchcoat#tier|Nofretete, aus Versehen#statue|Der Fernsehturm, ausgefahren#statue
Flug aus New York|Ein Bagel mit Loch#brot|Ein Gullydeckel, dampfend#kiste|Ein gelbes Taxi, Uhr läuft#auto|Die Fackel der Freiheitsstatue#statue
Karneval in Köln|Eine rote Nase#kugel|Vierzig Kilo Kamelle#kiste|Der Elferrat, zehn Mann stark#mensch|Eine Domspitze#statue
Schnäppchenfahrt nach Luxemburg|Ein Kassenbon, drei Meter lang#stift|Kaffee für die ganze Straße#kiste|Hundert Liter Diesel im Kanister#flasche|Der Großherzog, inkognito#krone
Besuch bei Oma Hilde|Ein Glas Rotkohl#glas|Omas Kräuter, unbeschriftet#pflanze|Opas alte Flak#knall|Oma Hilde. Sie wollte mit.#mensch
Strandurlaub in Thailand|Eine Kokosnuss mit Schirmchen#kugel|Fünfzig Rolex zu je fünf Euro#geld|Ein Affe im Handgepäck#tier|Ein Tuk-Tuk mit Fahrer#auto
Forschungsreise zum Südpol|Ein Eiswürfel#stein|Tiefkühlpizza der Forscher#brot|Ein Eisberg am Stiel#stein|Der Südpol, Fahne inklusive#schild`;
const questions=raw.split('\n').map((line,i)=>{
  const [title,...goods]=line.split('|');
  return {type:'customs',id:'koffer-'+i,title,themes,category:'Zoll!',goods:goods.map((g,value)=>{const [name,art]=g.split('#');return {name,art,value};})};
});
/* Fragen vom Zoll und Ausreden dazu. Beides liegt nur zur Auswahl aus, jeder darf auch selbst schreiben. */
const ASK=['Haben Sie den Koffer selbst gepackt?','Warum schwitzen Sie so?','Warum bewegt sich der Koffer?','Was riecht hier so streng?','Reisen Sie allein?','Warum ist Ihr Koffer warm?','Was würde Ihre Mutter dazu sagen?','Haben Sie etwas zu verzollen?','Warum flüstern Sie mit dem Koffer?','Wieso ist da Panzertape drum?','Was haben Sie dafür bezahlt?','Warum tragen Sie im Gebäude eine Sonnenbrille?','Sagten Sie eben „Mist“?','Kennen wir uns nicht vom letzten Mal?','Was tropft da?','Warum haben Sie zwei Pässe?','Darf ich mal schütteln?','Ist das Ihr echter Schnurrbart?','Wofür sind die Luftlöcher?','Warum ist der Koffer schwerer als Sie?','Was war das für ein Geräusch?','Beschreiben Sie den Inhalt in drei Wörtern.','Schwören Sie das auf Ihr WLAN?','Warum lachen Sie jetzt?'];
const SAY=['Das ist nur Wäsche.','Das ist der Jetlag.','Ich sage nichts ohne meine Oma.','Das war beim Kauf schon so.','Der Koffer gehört eigentlich meinem Schwager.','Fragen Sie doch mal den Herrn hinter mir.','Alles hausgemacht!','Ich habe eine Drüse.','Dazu kann ich mich nicht äußern.','Das ist mein Emotional-Support-Koffer.','Schöne Uniform. Neu?','Das ist Kunst.','Nein. Also ja. Also nein.','Mein Anwalt ist im Urlaub.','Machen Sie ihn ruhig auf. Bitte nicht.','Das ist nur der Föhn.','Ich habe einen Anschlussflug!','Bei uns im Dorf ist das normal.','Das sind Geschenke für Waisenkinder.','Der tickt nicht, der schnurrt.','Ich bin Influencer.','Das ist glutenfrei.','Ich würde da nicht reingreifen.','Ehrenwort!'];
module.exports={questions,ASK,SAY};
