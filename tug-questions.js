'use strict';
/* Tauziehen: ganz kurze Fragen mit zwei Antworten. @kategorie|Titel beginnt ein Seil, danach Frage | richtig | falsch.
   Dazu kommen Vergleiche aus den Sortierlisten und Kopfrechnen, damit das Seil nie ausgeht. */
const crypto=require('node:crypto');
const sorting=require('./sort-questions');
const raw=`@wissen|Schulbank
Hauptstadt von Australien?|Canberra|Sydney
Wie viele Beine hat eine Spinne?|Acht|Sechs
Größter Planet im Sonnensystem?|Jupiter|Saturn
Chemisches Zeichen für Gold?|Au|Ag
Wie viele Ecken hat ein Sechseck?|Sechs|Acht
Was frisst ein Koala?|Eukalyptus|Bambus
Wer malte die Mona Lisa?|Da Vinci|Michelangelo
Gegenteil von konkav?|Konvex|Komplex
Hauptstadt von Kanada?|Ottawa|Toronto
Welche Farbe hat ein Smaragd?|Grün|Rot
@wissen|Tier und wir
Ist ein Delfin ein Fisch?|Nein|Ja
Wie heißt das männliche Schwein?|Eber|Bock
Wie viele Arme hat ein Oktopus?|Acht|Zehn
Was ist ein Wallach?|Ein Pferd|Ein Wal
Legt das Schnabeltier Eier?|Ja|Nein
Junges vom Reh?|Kitz|Welpe
Was wird aus einer Kaulquappe?|Ein Frosch|Ein Fisch
Können Strauße fliegen?|Nein|Ja
Wo leben Pinguine wild?|Südhalbkugel|Nordpol
Was baut ein Biber?|Einen Damm|Ein Nest im Baum
@wissen|Einmal um die Welt
Hauptstadt der Türkei?|Ankara|Istanbul
Welcher Ozean ist größer?|Pazifik|Atlantik
In welchem Land steht Machu Picchu?|Peru|Mexiko
Währung in Japan?|Yen|Yuan
Größtes Land der Erde?|Russland|Kanada
Hauptstadt der Schweiz?|Bern|Zürich
Wo liegt Marokko?|Afrika|Asien
Welcher Fluss fließt durch Paris?|Seine|Loire
Hauptstadt von Brasilien?|Brasília|Rio de Janeiro
Auf welchem Kontinent liegt Nepal?|Asien|Südamerika
@wissen|Küchenlabor
Woraus macht man Tofu?|Sojabohnen|Milch
Bei wie viel Grad gefriert Wasser?|0 Grad|10 Grad
Ist eine Tomate botanisch eine Beere?|Ja|Nein
Woraus wird Marzipan gemacht?|Mandeln|Walnüsse
Welches Organ pumpt Blut?|Herz|Leber
Was ist H₂O?|Wasser|Sauerstoff
Woraus besteht Pommes?|Kartoffel|Mais
Wie viele Sinne nennt man klassisch?|Fünf|Sieben
Was steckt in Guacamole?|Avocado|Zucchini
Was macht Brot locker?|Hefe|Stärke
@de|Heimatkunde
Wie viele Bundesländer gibt es?|16|15
Hauptstadt von Bayern?|München|Nürnberg
Wo steht der Dom mit den zwei Spitzen?|Köln|Bonn
Höchster Berg Deutschlands?|Zugspitze|Watzmann
Notruf der Feuerwehr?|112|110
Wo steht das Brandenburger Tor?|Berlin|Potsdam
Welche Farbe liegt in der Flagge oben?|Schwarz|Gold
Hauptstadt von Hessen?|Wiesbaden|Frankfurt
In welchem Meer liegt Sylt?|Nordsee|Ostsee
Tag der Deutschen Einheit?|3. Oktober|9. November
@de|Speisekarte Deutschland
Woher kommt das Labskaus?|Aus dem Norden|Aus Bayern
Was ist ein Berliner in Berlin?|Pfannkuchen|Krapfen
Was gehört zur Weißwurst?|Süßer Senf|Ketchup
Maultaschen kommen aus?|Schwaben|Sachsen
Woraus wird Sauerkraut gemacht?|Weißkohl|Rotkohl
Was ist ein Halver Hahn in Köln?|Käsebrötchen|Halbes Huhn
Welche Stadt trinkt Alt?|Düsseldorf|Köln
Woher stammt der Christstollen?|Dresden|Kiel
Was ist im Handkäs mit Musik?|Zwiebeln|Speck
Woraus sind Spätzle?|Mehl und Ei|Kartoffeln
@de|Ämter und Autobahn
Wofür steht B beim Kennzeichen?|Berlin|Bremen
Wofür steht HH?|Hansestadt Hamburg|Hannover
Farbe der Autobahnschilder?|Blau|Gelb
Farbe der Ortsschilder?|Gelb|Weiß
Ab wann darf man den Bundestag wählen?|Mit 18|Mit 21
Wo tagt der Bundestag?|Berlin|Bonn
Wie viele Cent hat ein Euro?|100|10
Was regelt rechts vor links?|Die Vorfahrt|Das Parken
Tempolimit in der Stadt, meistens?|50|70
Wer wohnt im Schloss Bellevue?|Bundespräsident|Bundeskanzler
@de|Dichter und Denker
Wer schrieb Faust?|Goethe|Schiller
Wer übersetzte die Bibel auf der Wartburg?|Luther|Gutenberg
Wo wurde Beethoven geboren?|Bonn|Wien
Was sammelten die Brüder Grimm?|Märchen|Münzen
Wer erfand den Buchdruck mit beweglichen Lettern in Mainz?|Gutenberg|Humboldt
Wer schrieb Die Räuber?|Schiller|Lessing
Wer schrieb Emil und die Detektive?|Erich Kästner|Michael Ende
Wer war erster Bundeskanzler?|Adenauer|Erhard
In welcher Stadt wirkte Bach als Thomaskantor?|Leipzig|Hamburg
Wo steht der Zwinger?|Dresden|Weimar
@pop|Plattenkiste
Wer sang Thriller?|Michael Jackson|Prince
Aus welchem Land kommt ABBA?|Schweden|Norwegen
Wer sang Bohemian Rhapsody?|Queen|Led Zeppelin
Wie viele Beatles gab es zuletzt?|Vier|Fünf
Wer sang Atemlos durch die Nacht?|Helene Fischer|Andrea Berg
Wer sang 99 Luftballons?|Nena|Nina Hagen
Aus welcher Stadt kamen die Beatles?|Liverpool|London
Wer sang Rolling in the Deep?|Adele|Rihanna
Welches Instrument spielte Jimi Hendrix?|Gitarre|Schlagzeug
Wer sang Purple Rain?|Prince|George Michael
@pop|Bücherregal
Wer schrieb Harry Potter?|J. K. Rowling|J. R. R. Tolkien
Wie heißt Sherlock Holmes’ Partner?|Watson|Hastings
Wer schrieb Es?|Stephen King|Dan Brown
Wie heißt der Hund von Tim?|Struppi|Idefix
Wer ist dick, stark und trägt Hinkelsteine?|Obelix|Asterix
Wer schrieb Romeo und Julia?|Shakespeare|Dickens
Aus welcher Stadt kommt Donald Duck?|Entenhausen|Gansdorf
Wer jagt Moby Dick?|Kapitän Ahab|Kapitän Nemo
Wer wohnt in der Villa Kunterbunt?|Pippi Langstrumpf|Ronja
Welche Farbe haben die Schlümpfe?|Blau|Grün
@pop|Bunte Blätter
Womit wurde Andy Warhol berühmt?|Suppendosen|Seerosen
Was trug Lady Gaga 2010 bei den MTV-Awards?|Ein Fleischkleid|Ein Käsekleid
Wer ist mit Beyoncé verheiratet?|Jay-Z|Kanye West
Wo findet das Coachella statt?|Kalifornien|Florida
Welche Puppe heißt mit Freund Ken?|Barbie|Bratz
Woraus sind Teddybären meistens?|Plüsch|Porzellan
Wie heißt der Musikpreis mit dem Grammophon?|Grammy|Emmy
Wer moderierte lange Wetten, dass..?|Thomas Gottschalk|Harald Schmidt
Welche Band hatte Keith Richards?|Rolling Stones|The Who
Wer sang Wannabe?|Spice Girls|Destiny’s Child
@pop|Spielzimmer
Aus welchem Land kommt Lego?|Dänemark|Schweden
Wie viele Seiten hat ein Zauberwürfel?|Sechs|Acht
Wie viele Felder hat ein Schachbrett?|64|81
Welche Figur zieht nur schräg?|Läufer|Turm
Wie viele Karten hat ein Skatblatt?|32|52
Welche Straße ist bei Monopoly am teuersten?|Schlossallee|Badstraße
Wie viele Augen hat ein Würfel zusammen?|21|18
Was ist ein Jo-Jo?|Spielzeug|Tanz
Was wirft man beim Dart?|Pfeile|Bälle
Wie viele Würfel braucht man für Kniffel?|Fünf|Sechs
@stream|Chat und Klicks
Wem gehört Twitch?|Amazon|Google
Wem gehört YouTube?|Google|Meta
Was heißt AFK?|Away from keyboard|Always for kids
Was heißt GG?|Good game|Go go
Welche Farbe hat Twitch?|Lila|Grün
Was heißt FAQ?|Frequently asked questions|Fast answer quiz
Wofür steht das T in ChatGPT?|Transformer|Technology
Was bedeutet LOL?|Laughing out loud|Lots of luck
Welche Farbe hat das YouTube-Logo?|Rot|Blau
Wofür steht DM?|Direct message|Digital mail
@stream|Technikkeller
Was hat mehr Speicher?|1 Terabyte|100 Gigabyte
Womit nimmt man Ton auf?|Mikrofon|Monitor
Was ist OBS?|Streaming-Software|Ein Grafikchip
Was ist flüssiger?|60 Bilder pro Sekunde|30 Bilder pro Sekunde
Wofür steht GPU?|Grafikprozessor|Netzteil
Welches Format ist schärfer?|4K|Full HD
Was ist ein Greenscreen?|Grüner Hintergrund|Ein Bildfehler
Was ist ein Bot?|Ein Programm|Ein Bildschirm
Womit verbindet man kabellos Kopfhörer?|Bluetooth|HDMI
Welche Firma baut das iPhone?|Apple|Samsung
@stream|Netzkultur
Was ist ein Raid auf Twitch?|Zuschauer weiterschicken|Ein Kontobann
Wie hieß Twitter ab 2023?|X|Y
Welches Tier war Grumpy Cat?|Katze|Hund
Welches Tier ziert den Dogecoin?|Hund|Katze
Was ist ein Podcast?|Hörsendung|Fotoalbum
Was macht ein Mod im Chat?|Aufräumen|Mode entwerfen
Aus welchem Land stammt TikTok?|China|USA
Was ist ein Emoji?|Ein Bildzeichen|Eine Datei
Wie heißt ein kurzer Ausschnitt?|Clip|Chip
Was ist ein Livestream?|Übertragung in Echtzeit|Ein Schnellkochtopf
@stream|Netz und doppelter Boden
Was steht am Anfang vieler Webadressen?|www|wtf
Was trennt Name und Anbieter in der E-Mail?|@|#
Was ist ein Hashtag?|#|&
Welche Firma steckt hinter Windows?|Microsoft|Apple
Was ist Wikipedia?|Lexikon|Suchmaschine
Was ist Phishing?|Datenklau|Angelsport
Was ist WLAN?|Funknetz|Ein Kabel
Wofür steht PDF?|Dokument|Musikdatei
Welche Taste kopiert mit Strg?|C|V
Welche Taste fügt mit Strg ein?|V|C
@serien|Glotzkiste
Wo wohnen die Simpsons?|Springfield|Quahog
Wer wohnt in der Ananas?|SpongeBob|Patrick
Was unterrichtete Walter White?|Chemie|Sport
Wie heißt Homers Kneipe?|Moe’s|Joe’s
Wie viele Freunde hat Friends?|Sechs|Fünf
Wer ist der Vater von Bart?|Homer|Ned
In welcher Stadt spielt Friends?|New York|Chicago
Welcher Drache gehört Daenerys?|Drogon|Smaug
Welche Farbe hat Bob Ross’ Hintergrund?|Schwarz|Rot
Wer ist Sheldons Mitbewohner?|Leonard|Howard
@serien|Tatort Sofa
An welchem Tag läuft der Tatort?|Sonntag|Mittwoch
Wer ermittelt in der Baker Street?|Sherlock Holmes|Hercule Poirot
Was ist Dr. House von Beruf?|Arzt|Anwalt
Was trägt Columbo?|Trenchcoat|Lederjacke
Was trägt man in Haus des Geldes?|Dalí-Maske|Clownsmaske
Welche Droge kocht Heisenberg?|Crystal Meth|Heroin
Wer ermittelt im Tatort Münster mit Thiel?|Boerne|Ballauf
Was war Dexter tagsüber?|Blutspurenexperte|Metzger
Wie heißt Sherlocks Erzfeind?|Moriarty|Mortimer
Was fuhr Michael Knight?|K.I.T.T.|A-Team-Bus
@serien|Königreiche und Raumschiffe
Wer kommt laut Haus Stark?|Der Winter|Der Sommer
Wie heißt das Schiff von Kirk?|Enterprise|Voyager
Wer hat spitze Ohren?|Spock|Scotty
Wer reist in der TARDIS?|Doctor Who|Spock
Worauf sitzt der König von Westeros?|Eiserner Thron|Goldener Sessel
Was ist Geralt von Riva?|Hexer|Zauberlehrling
Wie nennt man Grogu auch?|Baby Yoda|Baby Groot
Wo ist die Stranger-Things-Parallelwelt?|Upside Down|Inside Out
Was jagen Mulder und Scully?|Außerirdisches|Steuersünder
Wie viele Königreiche hat Westeros?|Sieben|Neun
@serien|Kinderfernsehen
Welche Farbe hat die Maus?|Orange|Grün
Welche Farbe hat der Elefant bei der Maus?|Blau|Gelb
Wer ist gelb und klingt nach Strom?|Pikachu|Glumanda
Wer wohnt in der Mülltonne?|Oskar|Ernie
Was isst das Krümelmonster?|Kekse|Karotten
Was ist Bob?|Baumeister|Bäcker
Wer jagt Jerry?|Tom|Spike
Was ist Shaun?|Ein Schaf|Eine Ziege
Welches Tier ist Peppa?|Schwein|Maus
Wie viele Teletubbies gibt es?|Vier|Fünf
@filme|Popcorn
Wer ist Lukes Vater?|Darth Vader|Obi-Wan
Was für ein Fisch ist Nemo?|Clownfisch|Goldfisch
Wer ging mit der Titanic unter?|Jack|Rose
Welche Pille nimmt Neo?|Die rote|Die blaue
Womit reist Marty in die Zukunft?|DeLorean|Ferrari
Wer spielte den Terminator?|Schwarzenegger|Stallone
Wie heißt der König der Löwen?|Simba|Shir Khan
Welche Farbe hat Hulk?|Grün|Blau
Wer sagt: Ich bin dein Vater?|Vader|Yoda
Welches Tier ist King Kong?|Gorilla|Bär
@filme|Zauberkasten
Wie heißt Harrys Eule?|Hedwig|Errol
In welchem Haus ist Draco?|Slytherin|Ravenclaw
Wer trägt den Ring nach Mordor?|Frodo|Pippin
Wer sagt: Mein Schatz?|Gollum|Gandalf
Wie heißt der Schneemann der Eiskönigin?|Olaf|Sven
Wer hat die lange Nase?|Pinocchio|Peter Pan
Was verliert Aschenputtel?|Einen Schuh|Einen Ring
Wer wohnt mit sieben Zwergen?|Schneewittchen|Dornröschen
Was ist Shrek?|Ein Oger|Ein Troll
Wer fliegt mit Feenstaub?|Peter Pan|Aladdin
@filme|Kino Royale
Welche Nummer hat James Bond?|007|008
Wie trinkt Bond seinen Martini?|Geschüttelt|Gerührt
Wer drehte Pulp Fiction?|Tarantino|Spielberg
Wer drehte E.T.?|Spielberg|Kubrick
Welchen Hut trägt Indiana Jones?|Fedora|Zylinder
Wovor hat Indiana Jones Angst?|Schlangen|Spinnen
Wer spielt Jack Sparrow?|Johnny Depp|Orlando Bloom
Was klaut man in Ocean’s Eleven?|Casinogeld|Den Eiffelturm
Wie heißt der Preis aus Hollywood?|Oscar|Otto
Wer boxt sich in Philadelphia hoch?|Rocky|Rambo
@filme|Capes und Masken
Wer ist Batman?|Bruce Wayne|Clark Kent
Wer ist Superman?|Clark Kent|Peter Parker
Wer hat den Schild?|Captain America|Thor
Wer hat den Hammer?|Thor|Hulk
Was biss Peter Parker?|Eine Spinne|Eine Fledermaus
Wie heißt Batmans Butler?|Alfred|Jarvis
Wo lebt Batman?|Gotham|Metropolis
Aus welchem Land kommt Black Panther?|Wakanda|Genosha
Wer sagt: Ich bin Groot?|Groot|Rocket
Was macht Superman schwach?|Kryptonit|Vibranium
@gaming|Pixelpause
Welche Farbe hat Marios Mütze?|Rot|Grün
Wie heißt Marios Bruder?|Luigi|Wario
Was für ein Tier ist Sonic?|Igel|Fuchs
Wen rettet Link meistens?|Zelda|Peach
Was frisst Pac-Man?|Punkte|Münzen
Was explodiert mit Zischen in Minecraft?|Creeper|Zombie
Wie viele Quadrate hat ein Tetris-Stein?|Vier|Fünf
Wer baut die Switch?|Nintendo|Sony
Wer baut die PlayStation?|Sony|Microsoft
Wie fängt man Pokémon?|Mit Bällen|Mit Netzen
@gaming|Respawn
Welches Pokémon entwickelt sich aus Pikachu?|Raichu|Pichu
Welcher Typ ist Schiggy?|Wasser|Feuer
Welcher Typ ist Glumanda?|Feuer|Pflanze
Was heißt NPC?|Figur ohne Spieler|Neuer PC
Wie heißt der Held in The Legend of Zelda?|Link|Zelda
Worum geht es in Rocket League?|Fußball mit Autos|Raketenbau
Aus wie vielen Spielern besteht ein LoL-Team?|Fünf|Sechs
Was ist Speedrunning?|Schnell durchspielen|Rennspiele
Wie heißt Lara mit Nachnamen?|Croft|Redfield
Was sammelt Sonic?|Ringe|Sterne
@gaming|Blockweise
Womit baut man in Minecraft ein Portal?|Obsidian|Sandstein
Welches Werkzeug braucht man für Stein?|Spitzhacke|Schaufel
Was braucht man zum Zähmen von Wölfen?|Knochen|Fisch
Was tun Enderman nicht gern?|Angestarrt werden|Teleportieren
Wer steckt hinter Fortnite?|Epic Games|Valve
Wem gehört Steam?|Valve|Ubisoft
In welcher Stadt spielt GTA V?|Los Santos|Vice City
Was schrumpft bei Fortnite?|Die Zone|Die Figur
Was baut man in Anno?|Eine Stadt|Ein Auto
Wie heißen die Lebenssimulationen von Maxis?|Die Sims|Die Tims
@gaming|Bosskampf
Wer entführt Peach?|Bowser|Ganon
Wie heißt der Dino von Mario?|Yoshi|Rex
Welche Figur ist ein Gorilla mit Krawatte?|Donkey Kong|Diddy Kong
Wie viele Tasten braucht Flappy Bird?|Eine|Vier
Was ist Dark Souls vor allem?|Schwer|Leicht
Wer ist bei Among Us immer verdächtig?|Rot|Weiß
Was ist Doom?|Ein Shooter|Ein Aufbauspiel
Wer ist grün und lebt in Hyrule?|Link|Luigi
Welche Farbe hat der blaue Panzer in Mario Kart?|Blau, was sonst|Rot
Was bringt der Superstern Mario?|Unverwundbarkeit|Flügel
@sport|Anpfiff
Wie viele Spieler hat ein Fußballteam auf dem Platz?|11|10
Wie lang ist eine Halbzeit?|45 Minuten|40 Minuten
Welche Karte heißt Platzverweis?|Rot|Gelb
In welcher Stadt spielt der BVB?|Dortmund|Bochum
Wer wurde 2014 Weltmeister?|Deutschland|Argentinien
Wer spielt in der Allianz Arena?|Bayern München|Schalke 04
Wo spielt Werder?|Bremen|Hamburg
Aus wie vielen Metern schießt man den Elfer?|11|9
Wer wurde 2022 Weltmeister?|Argentinien|Frankreich
Wer darf den Ball in die Hand nehmen?|Torwart|Libero
@sport|Turnbeutel
Wie viele Ringe hat Olympia?|Fünf|Sechs
Wie lang ist ein Marathon ungefähr?|42 Kilometer|32 Kilometer
Was wirft man beim Basketball?|Körbe|Tore
Wo spielt man Wimbledon?|Auf Rasen|Auf Sand
Farbe der Medaille für Platz zwei?|Silber|Bronze
Wie viele Kegel stehen beim Kegeln?|Neun|Zehn
Wie viele Pins stehen beim Bowling?|Zehn|Neun
Womit spielt man Eishockey?|Puck|Ball
Wie viele Disziplinen hat ein Zehnkampf?|Zehn|Zwölf
Welcher Schwimmstil ist am schnellsten?|Kraul|Brust
@sport|Kurvenlage
Welche Farbe hat das Führungstrikot der Tour de France?|Gelb|Grün
Womit fuhr Schumacher zu fünf Titeln am Stück?|Ferrari|Mercedes
Wo ist die Nordschleife?|Eifel|Harz
Was heißt die karierte Flagge?|Ziel|Unfall
Wie viele Räder hat ein Formel-1-Auto?|Vier|Sechs
Was sitzt im Bob ganz vorn?|Pilot|Bremser
Welches Rennen läuft über 24 Stunden?|Le Mans|Monaco
Was fährt man beim Springreiten?|Nichts, man reitet|Kutsche
Womit bremst ein Skateboarder?|Mit dem Fuß|Mit dem Handgriff
Was braucht man zum Langlauf?|Ski|Schlittschuhe
@sport|Ring frei
Wo kämpfen Boxer?|Im Ring|Im Becken
Welche Gürtelfarbe ist im Judo höher?|Schwarz|Weiß
Aus welchem Land kommt Sumo?|Japan|China
Aus welchem Land kommt Taekwondo?|Korea|Japan
Welche Sportart machte Steffi Graf?|Tennis|Turnen
Welche Sportart machte Michael Jordan berühmt?|Basketball|Football
Welche Sportart machte Dirk Nowitzki?|Basketball|Handball
Wer hält den Weltrekord über 100 Meter?|Usain Bolt|Carl Lewis
Was macht man mit einer Hantel?|Heben|Werfen
Wie viele Spieler hat ein Volleyballteam auf dem Feld?|Sechs|Sieben`;
const questions=[];
for(const line of [raw,require('./tug-theme-questions'),require('./tug-knowledge-questions')].join('\n').split('\n')){
  if(line[0]==='@'){const [theme,title]=line.slice(1).split('|');questions.push({type:'tug',id:'seil-'+questions.length,title,themes:[theme],category:'Tauziehen',asks:[]});continue;}
  const [q,yes,no]=line.split('|');questions.at(-1).asks.push({q,yes,no});
}
/* Vergleiche: Aus zwei Karten einer Sortierliste wird eine Frage. low heißt, der kleinere Wert ist richtig. */
const FIRST={q:'Was war zuerst da?',low:true},WHO={q:'Wer war zuerst dran?',low:true};
const GROUPS={'animal-mass':{q:'Was ist schwerer?'},'animal-length':{q:'Was ist länger?'},'animal-speed':{q:'Was ist schneller?'},landmarks:{q:'Was ist höher?'},'transport-length':{q:'Was ist länger?'},'transport-speed':{q:'Was ist schneller?'},'everyday-weight':{q:'Was ist schwerer?'},diameters:{q:'Was ist breiter?'},'planet-diameters':{q:'Was ist größer?'},history:FIRST,
  'pop-history':FIRST,'classic-fiction':FIRST,'song-years':FIRST,'album-premieres':FIRST,'film-years':FIRST,'animation-premieres':FIRST,'pixar-premieres':FIRST,'superhero-firsts':FIRST,'bond-debuts':WHO,'series-years':FIRST,'series-animation-start':FIRST,'series-fantasy-start':FIRST,'tv-comedy-premieres':FIRST,'cartoons-kids-timeline':FIRST,
  'game-years':FIRST,'console-years':FIRST,'arcade-release':FIRST,'gta-release':FIRST,'mario-main-series-years':FIRST,'net-years':FIRST,'tech-milestones':FIRST,'stream-app-public':FIRST,'iphone-generations':FIRST,'german-cities':{q:'Wo wohnen mehr Leute?'},'german-states':{q:'Was ist größer?'},'german-peaks':{q:'Was ist höher?'},'german-chancellors-start':WHO,'longitude-germany':{q:'Was liegt weiter östlich?'},'capital-de-lat':{q:'Was liegt weiter nördlich?'},
  'sports-length':{q:'Was ist länger?'},stadiums:{q:'Welches Stadion ist größer?'},'worldcup-first-winners':{q:'Wer wurde früher Fußball-Weltmeister?',low:true},'f1-first-world-title':WHO,'summer-olympics':{q:'Wo war Olympia früher?',low:true}};
Object.assign(GROUPS,{
  'chem-element-weights':{q:'Welches Atom ist im Mittel schwerer?'},
  'solar-day-hours':{q:'Welcher Planet dreht sich langsamer?'},
  'waves-in-vacuum':{q:'Welche Welle ist länger?'},
  'eu-euro-entry':{q:'Wer führte früher den Euro ein?',low:true},
  'world-expos-recent':{q:'Wo war die Weltausstellung früher?',low:true},
  'world-events-news':{q:'Was geschah früher?',low:true},
  '2010-series-launches':FIRST,'2010-games-releases':FIRST,'2010-cinema-premieres':FIRST,
  'know-orbits':{q:'Welcher Planet braucht länger um die Sonne?'},'know-lake-area':{q:'Welcher See ist größer?'},
  'know-lake-depth':{q:'Welcher See ist tiefer?'},'know-material-density':{q:'Welcher Stoff ist dichter?'},
  'know-history-documents':{q:'Welches Dokument ist älter?',low:true},'know-rail-world':FIRST,
});
const lists={};
for(const s of sorting.questions){const g=GROUPS[s.group];if(!g)continue;for(const t of s.themes)((lists[t]??={})[s.group]??=new Map());for(const t of s.themes)for(const i of s.items)if(i.label.length<=30)lists[t][s.group].set(i.id,i);}
const roll=n=>crypto.randomInt(n);
/* Klar genug auseinander? Bei Jahren und Koordinaten zählt der Abstand, sonst das Verhältnis. */
const clear=(group,a,b)=>GROUPS[group].low?Math.abs(a-b)>=3:/itude|lat$/.test(group)?Math.abs(a-b)>=.8:Math.max(a,b)>=1.35*Math.min(a,b);
function compare(theme){
  const groups=Object.entries(lists[theme]||{}).filter(([,items])=>items.size>=2);if(!groups.length)return null;
  for(let n=0;n<40;n++){
    const [group,map]=groups[roll(groups.length)],all=[...map.values()],a=all[roll(all.length)],b=all[roll(all.length)];if(a===b||!clear(group,a.value,b.value))continue;
    const {q,low}=GROUPS[group],first=low?a.value<b.value:a.value>b.value;return {q,yes:(first?a:b).label,no:(first?b:a).label};
  }
  return null;
}
/* Kopfrechnen geht immer. Das falsche Ergebnis liegt dicht daneben. */
function sum(){
  const kind=roll(4),a=3+roll(kind===0?7:40),b=3+roll(kind===0?7:30),[text,x]=kind===0?[`${a} mal ${b}`,a*b]:kind===1?[`${a} plus ${b}`,a+b]:kind===2?[`${a+b} minus ${b}`,a]:[`Die Hälfte von ${2*a}`,a];
  const off=[1,2,10,kind===0?a:3][roll(4)];return {q:text+'?',yes:String(x),no:String(roll(2)||x-off<1?x+off:x-off)};
}
/* Die nächste Frage fürs Seil. used merkt sich, was schon dran war. */
function next(item,n,used){
  const theme=item.themes[0],own=item.asks.filter(x=>!used.has(x.q));let ask=null;
  if(n%5!==4){if(n%2===0&&own.length)ask=own[roll(own.length)];else for(let i=0;i<6&&!ask;i++){const c=compare(theme);if(c&&!used.has(c.yes+c.no)&&!used.has(c.no+c.yes))ask=c;}ask??=own.length?own[roll(own.length)]:null;}
  while(!ask||used.has(ask.q+ask.yes))ask=sum();
  used.add(ask.q);used.add(ask.yes+ask.no);used.add(ask.q+ask.yes);const flip=roll(2)===1;return {q:ask.q,options:flip?[ask.no,ask.yes]:[ask.yes,ask.no],right:flip?1:0};
}
module.exports={questions,compare,sum,next};
