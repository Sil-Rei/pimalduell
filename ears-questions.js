'use strict';
/* Ohren auf: Geräusche erkennen, Rückwärtsgesprochenes entziffern und Atzen auseinanderhalten.
   Die Aufnahmen liegen in voice/ (g- Geräusch, r- Spruch, c- Publikum). Rückwärts dreht sie erst der Browser. */
const themes=Object.keys(require('./themes').THEMES);
/* kürzel | richtig | falsch | falsch | falsch | Beschreibung für die Aufnahme | Spruch zur Auflösung */
const NOISES=`fax|Faxgerät|Kaffeevollautomat|Drucker im Papierstau|Modelleisenbahn|Fax machine dialing and handshaking, shrill modem screeches and beeps, close-mic|Läuft in deutschen Behörden bis heute als Zukunftstechnologie.
wildschwein|Wildschwein|Schnarchender Opa|Bulldogge|Kettensäge|Wild boar grunting and snorting aggressively in a forest, close|Unterscheidet sich vom Opa nur durch die Waldlage.
modem|Einwahl ins Internet|Faxgerät|Alter Drucker|Kaputtes Radio|1990s dial-up modem connecting to the internet, dial tones then static screech|Danach durfte drei Stunden keiner telefonieren.
nadeldrucker|Nadeldrucker|Nähmaschine|Schreibmaschine|Spielautomat|Dot matrix printer printing several lines, buzzing screechy print head|
schreibmaschine|Schreibmaschine|Nadeldrucker|Stepptanz|Kasse|Mechanical typewriter typing fast, bell ding and carriage return|
waehlscheibe|Telefon mit Wählscheibe|Zahlenschloss|Angelrolle|Aufziehmaus|Rotary dial telephone dialing several digits, mechanical whirring clicks|
polaroid|Sofortbildkamera|Elektrisches Fenster|DVD-Laufwerk|Fahrkartenautomat|Polaroid instant camera click and motor ejecting the photo|
kassette|Kassette wird vorgespult|Akkuschrauber|Angelrolle|Elektrische Zahnbürste|Cassette tape fast forward in a tape deck with squeaky chattering, then stop button clack|Der Bleistift war schneller.
klospuelung|Klospülung|Wasserfall|Badewanne läuft aus|Waschanlage|Toilet flushing in a small tiled bathroom, water swirling and gurgling, tank refilling|
klorolle|Klopapier wird abgerollt|Geschenkpapier wird aufgerissen|Kartenmischen|Schlafsack wird geöffnet|Toilet paper roll spinning on a holder, paper pulled and torn off|Drei Blatt, wie sich das gehört.
poempel|Pömpel im Abfluss|Stiefel im Matsch|Wackelpudding fällt vom Teller|Pferd trinkt Wasser|Rubber toilet plunger pumping in a clogged drain, wet squelching suction pops|
bierdose|Bierdose wird geöffnet|Sektflasche|Luftpumpe|Sprühdose|Beer can opened, crisp crack and fizz, close-mic|Der Klang des Feierabends.
sektkorken|Sektkorken|Bierdose|Luftballon platzt|Tennisaufschlag|Champagne cork popping out of a bottle followed by fizzing foam|
bierkasten|Leere Bierkästen werden gestapelt|Geschirrspüler wird ausgeräumt|Kegel fallen um|Einkaufswagen auf Kopfsteinpflaster|Plastic crates full of empty glass beer bottles rattling and being stacked|
pfand|Pfandautomat|Geldautomat|Spielautomat|Altglascontainer|Reverse vending machine taking plastic bottles, conveyor whir, crunching a plastic bottle, beep|Die ehrlichste Bank Deutschlands.
altglas|Altglascontainer|Geschirr fällt runter|Scheibe wird eingeworfen|Kegeln|Glass bottles thrown one by one into a large glass recycling container, smashing inside|Sonntags verboten. Deshalb klingt es sonntags am besten.
kegeln|Kegelbahn|Billard|Donner|Holzstapel stürzt ein|Bowling ball rolling down a wooden lane and crashing into pins|
billard|Billard|Tischtennis|Schach|Murmeln in einer Schale|Billiards break shot, balls clacking and dropping into a pocket|
tischtennis|Tischtennis|Tropfender Wasserhahn|Stepptanz|Billard|Fast table tennis rally, ball bouncing on table and paddles|
kicker|Tischkicker|Schublade voller Besteck|Flipperautomat|Kegelbahn|Foosball table game, rods sliding and slamming, ball rattling, goal thunk|Kurbeln ist verboten, Dieter.
flipper|Flipperautomat|Fahrradklingel|Registrierkasse|Tischkicker|Vintage pinball machine playing, bumpers, bells and flippers clacking|
spielautomat|Spielautomat zahlt aus|Altglascontainer|Flipperautomat|Sparschwein wird geschlachtet|Slot machine jackpot payout, coins pouring into metal tray with bells|
schnarchen|Schnarchender Mensch|Wildschwein|Kaffeemaschine|Motorboot|Man snoring very loudly with whistling exhale, in a quiet bedroom|
gurgeln|Jemand gurgelt|Verstopfter Abfluss|Taube|Kochende Suppe|Person gargling mouthwash loudly then spitting into a sink|
ruelpser|Rülpser|Ochsenfrosch|Knarzende Tür|Nebelhorn|One extremely long loud deep human burp|Kompliment an die Küche.
pups|Pupskissen|Trompete|Luftballon ohne Knoten|Ente|Whoopee cushion making a long flappy raspberry noise|Der älteste Witz der Welt. Funktioniert immer noch.
luftballon|Luftballon wird ausgelassen|Quietschende Tür|Dudelsack|Schweinchen|Air squeaking out of the stretched neck of a balloon, high pitched whine|
blubber|Wasserpfeife|Aquarium|Whirlpool|Kochendes Nudelwasser|Hookah water pipe bubbling as someone inhales slowly|
zaehneputzen|Zähneputzen|Schuhe putzen|Hobeln|Kartoffeln schälen|Person brushing teeth vigorously with a manual toothbrush, foamy scrubbing, close-mic|
elektrozahn|Elektrische Zahnbürste|Rasierapparat|Hornisse|Spielzeugauto|Electric toothbrush buzzing on teeth, muffled inside a mouth|
zahnarzt|Zahnarztbohrer|Modellflugzeug|Mücke|Handmixer|Dentist drill high-pitched whine with saliva suction tube|Ganz entspannt bleiben.
rasierer|Bartschneider|Elektrische Zahnbürste|Bienenschwarm|Modellflugzeug|Electric hair clippers buzzing and cutting through thick beard hair|
staubsauger|Staubsauger|Föhn|Flugzeugturbine|Laubbläser|Household vacuum cleaner switched on, moving over carpet, sucking up small debris|
laubblaeser|Laubbläser|Staubsauger|Motorsäge|Rennwagen|Petrol leaf blower revving up and down outdoors, blowing dry leaves|Samstag, sieben Uhr, irgendein Nachbar.
kettensaege|Kettensäge|Rasenmäher|Moped|Wildschwein|Chainsaw pull start then cutting through a log|
rasenmaeher|Rasenmäher|Motorboot|Kettensäge|Hubschrauber|Petrol lawn mower being pull-started, sputtering then running|
schlagbohrer|Schlagbohrmaschine|Specht|Presslufthupe|Güterzug|Hammer drill drilling into a concrete wall in an apartment, loud|
specht|Specht|Schlagbohrmaschine|Tacker|Maschinengewehr im Film|Woodpecker drumming rapidly on a hollow tree in a quiet forest|Arbeitet ohne Kopfschmerztablette.
naehmaschine|Nähmaschine|Nadeldrucker|Elektrischer Rasierer|Modelleisenbahn|Old sewing machine stitching in bursts, mechanical chatter|
kaffee|Kaffeevollautomat|Staubsauger|Dampflok|Zahnarztbohrer|Fully automatic coffee machine grinding beans, pumping and dripping espresso|
espresso|Milch wird aufgeschäumt|Reifen verliert Luft|Dampfbügeleisen|Pfanne mit Speck|Espresso machine steam wand frothing milk, loud hissing and gurgle|
mikrowelle|Mikrowelle ist fertig|Fahrstuhl ist da|Rückwärtsgang beim Lkw|Wecker|Microwave oven humming, then stops with three beeps and door opens|
toaster|Toaster|Mausefalle|Briefkasten|Lichtschalter|Pop-up toaster lever pushed down, faint hum, then toast popping up with a spring clunk|
pfanne|Schnitzel in der Pfanne|Regen auf dem Zelt|Applaus|Radiorauschen|Breaded cutlet dropped into hot oil, intense sizzling frying|Applaus für das Schnitzel.
popcorn|Popcorn in der Mikrowelle|Feuerwerk|Hagel|Tischtennis|Popcorn popping in a microwave, kernels bursting rapidly then slowing down|
eischlag|Handmixer in der Schüssel|Zahnarztbohrer|Moped|Ventilator|Electric hand mixer whisking batter in a metal bowl, whisks clanging|
messer|Messer wird geschärft|Schlittschuhe|Säge|Schwertkampf|Kitchen knife being sharpened on a honing steel, metallic scraping strokes|
chips|Jemand isst Chips|Schritte im Schnee|Lagerfeuer|Papier wird zerknüllt|Person eating crunchy potato chips, bag rustling, loud crunching, close-mic|
suppe|Jemand schlürft Suppe|Abfluss|Pömpel im Einsatz|Pferd trinkt Wasser|Person slurping noodle soup very loudly, close-mic|
schnee|Schritte im Schnee|Jemand isst Chips|Schritte im Kies|Kartoffelstärke wird geknetet|Boots walking in deep crunchy snow, slow squeaky steps|
kies|Schritte im Kies|Müsli wird gegessen|Schritte im Schnee|Pferd kaut Möhren|Footsteps walking on loose gravel driveway|
flipflops|Flipflops auf Fliesen|Applaus von einer Person|Seehund|Tischtennis|Flip-flops slapping while walking on wet swimming pool tiles|
stoeckel|Stöckelschuhe im Treppenhaus|Pferd auf Asphalt|Tischtennis|Hammer und Nagel|High heels walking down stairs in an echoing stairwell|
pferd|Pferd im Galopp|Stepptanz|Trommelwirbel|Laufband|Horse galloping past on dry dirt ground|Oder zwei Kokosnüsse. Wer weiß das schon.
kutsche|Pferdekutsche|Straßenbahn|Einkaufswagen|Rollkoffer|Horse-drawn carriage on cobblestones, hooves clopping and wooden wheels rattling|
rollkoffer|Rollkoffer auf Kopfsteinpflaster|Skateboard|Pferdekutsche|Güterzug|Rolling suitcase dragged over cobblestones, plastic wheels rattling loudly|Berlin, vier Uhr morgens.
skateboard|Skateboard|Rollkoffer|Rolltreppe|Einkaufswagen|Skateboard rolling on asphalt, ollie jump and landing|
einkaufswagen|Einkaufswagen|Schlüsselbund|Straßenbahn|Gittertor|Shopping cart with a squeaky wobbly wheel rolling, then crashing into a row of carts|
kasse|Supermarktkasse|Herzmonitor|Rückfahrwarner|Metalldetektor|Supermarket checkout scanner beeping products quickly, conveyor belt, bags rustling|
rolltreppe|Rolltreppe|Skilift|Förderband im Bergwerk|Waschmaschine|Old escalator running, steady mechanical humming, rhythmic clacking steps|
fahrstuhl|Fahrstuhl|Mikrowelle|Straßenbahn|Tresor|Elevator arriving with a ding, doors sliding open and closing, hum|
ubahn|Einfahrende U-Bahn|Achterbahn|Flugzeug beim Start|Waschanlage|Subway train arriving at an underground station, brakes screeching, doors opening|
dampflok|Dampflokomotive|Kaffeemaschine|Alte Waschmaschine|Schiffsmotor|Steam locomotive chuffing from a standstill, picking up speed, whistle blast|
strassenbahn|Straßenbahn|Fahrrad|Schiffsglocke|Achterbahn|Tram passing, bell ringing, wheels squealing around a curve|
moped|Moped|Rasenmäher|Kettensäge|Motorboot|Small two-stroke moped starting and riding off, high-pitched rattling engine|
trabi|Trabi|Rasenmäher|Motorboot|Traktor|Trabant 601 two-stroke car starting reluctantly and idling, puttering engine|Achtzehn Jahre Wartezeit für dieses Geräusch.
traktor|Traktor|Hubschrauber|Güterzug|Betonmischer|Old single-cylinder diesel tractor idling with slow heavy thumps|
hubschrauber|Hubschrauber|Waschmaschine im Schleudergang|Traktor|Ventilator|Helicopter flying low overhead, rotor blades chopping|
formel1|Formel-1-Wagen|Mücke|Kettensäge|Düsenjet|Formula 1 race car passing at full speed, extreme high-pitched doppler scream|
martinshorn|Martinshorn|Eiswagen|Autoalarm|Schulgong|German police car siren, two-tone martinshorn, passing by with doppler|
autoalarm|Autoalarm|Martinshorn|Wecker|Eiswagen|Car alarm going off in a parking lot, cycling through annoying siren patterns|
hupe|Autohupen im Stau|Gänseschwarm|Trompetenprobe|Fußballfans|Traffic jam with many impatient cars honking different horns|
lkw|Lkw fährt rückwärts|Mikrowelle|Supermarktkasse|Wecker|Large truck reversing, loud regular backup beeper and diesel engine|
waschanlage|Autowaschanlage|Klospülung|Hubschrauber|Sturm auf See|Inside a car during an automatic car wash, brushes thumping, water spraying|
reifen|Quietschende Reifen|Möwe|Kreide auf der Tafel|Affe|Car tires screeching during a hard burnout, engine roaring|
achterbahn|Achterbahn|U-Bahn|Rodelbahn|Fußballstadion|Wooden roller coaster chain lift clacking uphill, then rushing down with people screaming|
waschmaschine|Waschmaschine im Schleudergang|Hubschrauber|Güterzug|Betonmischer|Washing machine spin cycle, drum banging and vibrating violently on the floor|Wandert gerade Richtung Flur.
klimpern|Schlüsselbund|Kettenhemd|Besteckschublade|Schlittenglocken|Large bunch of keys jingling, searching for the right one, unlocking a door|
besteck|Besteckschublade|Schlüsselbund|Werkzeugkasten|Ritterrüstung|Kitchen cutlery drawer yanked open, rummaging through forks and knives|
teller|Stapel Teller fällt runter|Altglascontainer|Autounfall|Schlagzeug fällt um|Huge stack of ceramic plates crashing onto a kitchen floor, last plate spinning|Opa!
klettverschluss|Klettverschluss|Papier wird zerrissen|Reißverschluss|Pflaster wird abgezogen|Velcro strap being ripped open slowly then fast, close-mic|
reissverschluss|Reißverschluss|Klettverschluss|Angelrolle|Säge|Tent zipper opened slowly and closed quickly, close-mic|
klebeband|Paketklebeband|Reißverschluss|Klettverschluss|Quietschende Tür|Packing tape pulled loudly off a dispenser and torn off|
luftpolster|Luftpolsterfolie|Popcorn|Knochen knacken|Lagerfeuer|Popping bubble wrap, single pops then twisting a whole sheet|Die beste Beschäftigung im Büro.
tacker|Tacker|Mausefalle|Lichtschalter|Toaster|Office stapler clicking several times on paper|
kreide|Kreide auf der Tafel|Gabel auf dem Teller|Quietschende Tür|Möwe|Chalk squeaking and scraping across a blackboard|Gänsehaut heißt übrigens Horripilation.
kuckuck|Kuckucksuhr|Echter Kuckuck im Wald|Spieluhr|Standuhr|Wooden cuckoo clock striking, little door opening, mechanical cuckoo calls and ticking|
standuhr|Standuhr|Kirchturm|Metronom|Kuckucksuhr|Grandfather clock ticking slowly then striking deep chimes|
wecker|Alter Aufziehwecker|Fahrradklingel|Schulklingel|Telefon|Old mechanical twin bell alarm clock ringing violently, then being slammed off|
spieluhr|Spieluhr|Eiswagen|Glockenspiel|Klavier|Small music box being wound up and playing a slow slightly out of tune lullaby|
fahrradklingel|Fahrradklingel|Hotelklingel|Wecker|Triangel|Bicycle bell ringing twice, bicycle freewheel ticking past|
hotelklingel|Klingel an der Rezeption|Mikrowelle|Fahrradklingel|Triangel|Reception desk bell tapped impatiently many times|
dudelsack|Dudelsack|Luftballon wird ausgelassen|Katzenkampf|Drehorgel|Bagpipes starting up with a wheezing drone and playing a short tune|Früher hieß das Ding Sackpfeife. Zu Recht.
vuvuzela|Vuvuzela|Nebelhorn|Hornissenschwarm|Kuh|Several vuvuzelas blaring in a football stadium|Sommer 2010. Die Ohren haben es nie verziehen.
blockfloete|Blockflöte, Klasse 2b|Teekessel|Dudelsack|Kanarienvogel|Beginner child playing recorder flute badly, squeaky wrong notes|Drei Jahre Unterricht. Das Ergebnis.
geige|Geigenanfänger|Rostiges Gartentor|Katze|Säge|Beginner playing violin terribly, scratchy screeching bow|
didgeridoo|Didgeridoo|Ochsenfrosch|Waschmaschine|Schiffsmotor|Didgeridoo droning deep with rhythmic growls|
theremin|Theremin|Singende Säge|Heulender Hund|Teekessel|Theremin playing eerie sliding melody, wobbling tone|
teekessel|Teekessel|Dampflok|Trillerpfeife|Blockflöte|Tea kettle starting to boil and whistling louder and louder|
trillerpfeife|Trillerpfeife|Kanarienvogel|Teekessel|Quietscheente|Referee whistle blown hard three times|
quietscheente|Quietscheente|Kaputte Fahrradbremse|Meerschweinchen|Trillerpfeife|Rubber duck toy squeezed repeatedly, squeaking|
ziege|Ziege|Schreiender Mensch|Schaf|Esel|Goat bleating loudly, almost like a human screaming|Nein, das war wirklich kein Mensch.
esel|Esel|Rostige Wasserpumpe|Ziege|Seehund|Donkey braying loudly, hee-haw with wheezing|
truthahn|Truthahn|Taube|Gurgelnder Mensch|Kranich|Turkey gobbling, a group of turkeys answering|
ente|Ente|Lachender Mensch|Frosch|Pupskissen|Duck quacking loudly, series of quacks like laughter|
gans|Gänse|Hupkonzert|Hunderudel|Trompeten|Flock of angry geese honking and hissing|
moewe|Möwen|Quietschende Reifen|Lachende Affen|Babygeschrei|Seagulls screaming at a harbor, waves|Die Fischbrötchen sind schon weg.
taube|Tauben|Eule|Gurgelnder Mensch|Schnurrende Katze|Pigeons cooing close on a window ledge, wings flapping|
eule|Eule|Taube|Geist im Film|Kuckuck|Owl hooting at night in a quiet forest|
pfau|Pfau|Schreiende Katze|Babygeschrei|Trompete|Peacock calling loudly, piercing meow-like scream|
kuh|Kuh|Nebelhorn|Knarzende Tür|Tuba|Cow mooing long and deep in a barn|
schwein|Hausschwein|Schnarchender Mensch|Hund|Frosch|Domestic pigs squealing and grunting at feeding time|
schaf|Schaf|Ziege|Mensch mit Schnupfen|Lama|Sheep bleating, flock with small bells on pasture|
hahn|Hahn|Heiserer Sänger|Esel|Pfau|Rooster crowing at dawn, twice|
frosch|Frösche|Enten|Knarzende Tür|Grillen|Many frogs croaking at a pond at night|
grille|Grillen|Rasensprenger|Klapperschlange|Hochspannungsleitung|Crickets chirping on a warm summer night|
klapperschlange|Klapperschlange|Rasensprenger|Maracas|Grille|Rattlesnake rattling its tail threateningly, close|
muecke|Mücke am Ohr|Zahnarztbohrer|Formel-1-Wagen|Elektrorasierer|Single mosquito buzzing right around the ear in a silent room|Und sobald das Licht angeht: weg.
bienen|Bienenschwarm|Trafohaus|Motorrad|Elektrorasierer|Swarm of bees buzzing inside a hive, close|
katzenkampf|Katzenkampf|Babygeschrei|Geige für Anfänger|Pfau|Two cats fighting at night, yowling, hissing and screaming|
schnurren|Schnurrende Katze|Schnarchender Mensch|Taube|Alter Kühlschrank|Cat purring very close to the microphone|
wal|Buckelwal|Knarzende Tür|Theremin|Kuh|Humpback whale singing underwater, long moaning calls|
delfin|Delfin|Quietscheente|Affe|Kanarienvogel|Dolphin clicking and whistling, chattering|
affe|Schimpanse|Hyäne|Fußballfan|Papagei|Chimpanzee screaming and hooting excitedly|
hyaene|Hyäne|Lachender Mensch|Schimpanse|Wolf|Spotted hyena laughing, giggling whoops at night|Lacht auch über schlechte Witze. Ideales Publikum.
elefant|Elefant|Trompete|Lkw-Hupe|Nashorn|Elephant trumpeting loudly|
loewe|Löwe|Motorrad|Kuh|Donner|Lion roaring deep and powerful, close|
wolf|Wolf|Eule|Martinshorn|Buckelwal|Lone wolf howling at night, others answering in the distance|
seehund|Seehund|Heiserer Hund|Esel|Ente|Seals barking and grunting on a rocky beach|
husten|Raucherhusten|Bellender Hund|Kettensäge springt nicht an|Seehund|Old man with a terrible chesty smoker's cough, wheezing|
niesen|Niesen|Peitsche|Bellender Hund|Luftballon platzt|Man building up slowly to an enormous explosive sneeze|Gesundheit.
nase|Jemand putzt sich die Nase|Elefant|Trompete|Furzkissen|Person blowing their nose very loudly like a trumpet into a tissue|
knoechel|Knackende Finger|Luftpolsterfolie|Lagerfeuer|Nüsse knacken|Person cracking all their knuckles one after another, close-mic|
applaus|Applaus|Starker Regen|Schnitzel in der Pfanne|Wasserfall|Large theatre audience applauding, steady clapping|
regen|Regen auf dem Zelt|Applaus|Bratpfanne|Radiorauschen|Rain falling on a tent roof, heard from inside|
donner|Donner|Kegelbahn|Lawine|Umzugswagen|Thunder crack followed by long rolling rumble|
lagerfeuer|Lagerfeuer|Luftpolsterfolie|Chipstüte|Schritte im Laub|Crackling campfire, wood popping, close-mic|
feuerwerk|Feuerwerk|Popcorn|Gewitter|Schlagzeug|Fireworks rockets whistling up and exploding with crackles|
tuer|Knarzende Tür|Buckelwal|Frosch|Rülpser|Old wooden door creaking open very slowly, haunted house|
schwert|Schwertkampf|Messer schärfen|Schmied|Besteckschublade|Two swords clashing repeatedly in a duel, metal ringing|
schmied|Schmied am Amboss|Kirchenglocke|Schwertkampf|Triangel|Blacksmith hammering red-hot iron on an anvil, then quenching it in water|
peitsche|Peitsche|Niesen|Zerbrechender Ast|Handtuch schnalzt|Leather whip cracking three times in the air|
bogen|Pfeil und Bogen|Dartpfeil|Peitsche|Angelwurf|Archer drawing a bow, arrow whooshing and hitting a wooden target|
basketball|Basketballhalle|Turnschuhe im Treppenhaus|Boxkampf|Schlagzeugprobe|Basketball dribbling in a gym, sneakers squeaking, ball swishing through net|
tennis|Tennis|Badminton|Teppichklopfer|Boxkampf|Tennis rally, racket hits on clay court, player grunting|
bagger|Bagger|Panzer|Müllabfuhr|Traktor|Excavator digging, hydraulic whine, metal bucket scraping rocks, tracks clanking|
muellabfuhr|Müllabfuhr|Bagger|Umzugswagen|Güterzug|Garbage truck lifting and emptying plastic bins, hydraulics and clattering|Immer genau unter deinem Fenster.
sprinkler|Rasensprenger|Klapperschlange|Grille|Maracas|Impact lawn sprinkler ticking around and spraying water|
magen|Knurrender Magen|Knurrender Hund|Donner|Rohrleitung|Very hungry stomach growling and gurgling loudly, close-mic|Fachbegriff: Borborygmus. Steht im Fake-Lexikon.`;
/* wer | Spruch | falsch | falsch | falsch */
const REVERSED=`host|Pi mal Duell|Bier mal schnell|Viermal Karussell|Spiegelei im Hotel
opa|Früher war alles besser|Morgen wird alles teurer|Früher war alles billiger|Keiner hat mehr Manieren
inge|Kartoffelsalat|Kartoffelbrei|Karottensalat|Kassenautomat
berlin|Currywurst mit Pommes|Erbsensuppe mit Wurst|Currywurst mit Senf|Bockwurst mit Brot
kaan|Digga, was geht?|Bruder, komm ran!|Alter, wer schreit?|Digga, wo bist du?
opa|Noch ein Bier, bitte|Noch ein Wein, bitte|Hier ein Tier, bitte|Die Rechnung, bitte
inge|Küss die Hand|Grüß Gott, die Herrschaften|Hände hoch|Küss den Hund
berlin|Ich will den Chef sprechen|Ich will mein Geld zurück|Ich will den Tisch wechseln|Das wird teuer für Sie
host|Donaudampfschifffahrt|Autobahnraststätte|Dampflokomotive|Donauwellenkuchen
kaan|Deutscher Meister|Zweiter Sieger|Deutscher Schäferhund|Tor in Dortmund
host|Hallo, schöne Frau|Hallo, blöde Sau|Na, schöner Mann|Halt die Klappe, Klaus
opa|Vertrauen ist gut|Vertrauen ist teuer|Wodka ist gut|Vergessen ist gut
berlin|Klopapier ist alle|Druckerpapier ist alle|Klopapier für alle|Das Bier ist alle
host|Joachim Jürgen|Jogginghose|Johannisbeere|Hans-Jürgen
opa|Mach die Tür zu|Mach das Licht aus|Mach den Mund zu|Lass die Kuh raus
inge|Schätzchen, iss was|Schätzchen, lass das|Spätzchen, piep mal|Schätzchen, trink aus
berlin|Berliner Luft|Bremer Duft|Berliner Mauer|Berliner Bär
kaan|Döner mit alles|Döner mit Käse|Burger mit alles|Döner ohne Zwiebeln
opa|Prost Mahlzeit|Trost und Leid|Prost Neujahr|Post kommt heut
inge|Wiener Schnitzel|Kleiner Zipfel|Wiener Würstchen|Wiener Walzer
berlin|Unverschämtheit|Ungewissheit|Unerhörte Zeit|Unbekanntheit
host|Quietscheentchen|Eichhörnchen|Quizkandidatin|Quarkbällchen
kaan|Der Ball ist rund|Der Baum ist bunt|Der Ball war drin|Das Spiel ist aus
host|Mondscheinsonate|Sonnenschein im Garten|Mondfinsternis|Weinschorle
opa|Morgenstund hat Gold im Mund|Abendstund hat Bier im Bauch|Morgen kommt der große Hund|Reden ist Silber
berlin|Skill Issue|Still sitzen|Chill mal, Süße|Spiel mit Tüte
host|Hunderttausend Euro|Hundert tote Eulen|Hundertzwanzig Mäuse|Tausend Mark
opa|Wo ist mein Gebiss?|Wo ist mein Gewicht?|Wer hat mein Kissen?|Was ist mit Zins?
inge|Eierlikör|Eierkocher|Bierlikör|Feierabendverkehr
berlin|Schnauze, Atze|Schlaue Katze|Schwarze Tatze|Klau die Glatze
kaan|Mein Cousin regelt das|Mein Cousin fährt das|Mein Kumpel isst das|Kein Problem, ich zahl das
opa|Ich bin nicht betrunken|Ich bin im See ertrunken|Ich hab nichts getrunken|Ich bin nicht verwundet
inge|Sachertorte|Sachbeschädigung|Käsetorte|Wasserpforte
berlin|Hausordnung|Hausmeister|Rausputzen|Kreuzordnung
host|Quantenphysik|Tantenkritik|Quarkgebäck|Bananenmusik
kaan|Schiri, wir wissen, wo dein Auto steht|Schiri, wir wissen, dass dein Hund nicht hört|Trainer, wir wissen, wo der Bus heut fährt|Kinder, wir essen, wenn das Wasser steht
host|Zu mir oder zu dir?|Zu viert oder zu dritt?|Mit Bier oder mit Wein?|Zu früh oder zu spät?
opa|Sauna ist kalt|Sauna wird alt|Suppe ist kalt|Laune ist schlecht
berlin|WLAN-Passwort|Plan B, sofort|WLAN ist fort|Weltrekord
host|Meine Damen und Herren|Meine Dackel und Bären|Keine Bananen und Beeren|Liebe Kinder und Eltern
opa|Rheumadecke|Traumzwecke|Rheinbrücke|Raumtemperatur
inge|Strickjacke|Dickschädel|Strickleiter|Flickenteppich
berlin|Ick liebe dir|Ick kriege Bier|Ick spiele hier|Ick fliege vier
kaan|Ehrenmann|Eisenbahn|Ersatzmann|Eheringe
opa|Leberwurst|Lederwams|Lebenslust|Käsebrot
inge|Kaiserschmarrn|Eisverkauf|Kaiserschnitt|Reisebus
berlin|Drei Sterne sind noch zu viel|Drei Kinder sind mir zu viel|Zwei Sterne sind mir zu wenig|Drei Kerne hat jeder Stiel
host|Nebelmaschine|Nähmaschine|Möbel aus Fichte|Nebenkosten
kaan|Dritte Halbzeit|Dritte Kreuzfahrt|Mitten im Kleid|Bitte ein Eis
host|Kerzenlicht und Rosenduft|Kellerlicht und Hosenduft|Kerzenwachs und Badeluft|Schmerz und Glück in Dosenluft
opa|Kalter Krieg|Kalter Kaffee|Alter Trick|Kahler Steg
berlin|Katzenvideo|Fratzenparade|Katzenklo|Taxi nach Rio
host|Klorollencurling|Kloschüsselputzer|Lockenwickler|Rollkragenpulli
opa|Zimmer mit Aussicht|Zimmer mit Frühstück|Schlimmer mit Absicht|Immer mit Vorsicht
kaan|Kein Stress, Bruder|Kein Rest, Bruder|Ein Fest, Bruder|Ein Nest voll Futter`;
const WHO={kaan:'Kaan vom Kiez',ultra:'Der Fan aus der Kurve',berlin:'Die Berlinerin',klara:'Die Frau mit der Beschwerde',inge:'Tante Inge',wien:'Der feine Wiener',rufus:'Der Betrunkene von der Theke',opa:'Der Opa',prof:'Der nervöse Professor',vincent:'Der Charmeur',grischa:'Der trockene Grischa',fiona:'Die freche Fiona'};
const rows=text=>text.split('\n').map(line=>line.split('|').map(s=>s.trim()));
const base={type:'ears',themes,category:'Ohren auf!'};
const noises=rows(NOISES).map(([key,answer,a,b,c,sound,note])=>({...base,id:'ohr-'+key,sort:'noise',prompt:'Was ist das für ein Geräusch?',answer,wrong:[a,b,c],note:note||'',keys:['g-'+key],sound}));
const reversed=rows(REVERSED).map(([who,answer,...wrong],i)=>({...base,id:'rueck-'+i,sort:'reverse',prompt:'Rückwärts abgespielt. Was wird hier gesagt?',answer,wrong,keys:['r-'+i],who,line:answer}));
/* Drei Leute reden gleichzeitig. Die Runden entstehen aus den vorhandenen Zwischenrufen, immer gleich gewürfelt. */
function crowd(CROWD){
  let seed=20;const rnd=n=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return Math.floor((seed>>>8)/16777216*n);};
  const plain=t=>t.replace(/\[[^\]]*\]\s*/g,'').trim();
  const all=Object.entries(CROWD).flatMap(([g,list])=>list.flatMap((line,i)=>line?[{who:line[0],text:plain(line[1]),key:`c-${g}-${i}`}]:[])).filter(l=>l.text.length>=18&&l.text.length<=70),left=[...all],out=[];
  const take=not=>{const pool=left.filter(l=>!not.has(l.who)),l=pool[rnd(pool.length)];left.splice(left.indexOf(l),1);not.add(l.who);return l;};
  for(let i=0;i<48;i++){
    const names=new Set(),trio=[take(names),take(names),take(names)],it=trio[rnd(3)],rest=Object.keys(WHO).filter(w=>!names.has(w)),keys=trio.map(l=>l.key);
    const others=[];while(others.length<3){const l=all[rnd(all.length)];if(!keys.includes(l.key)&&!others.includes(l.text))others.push(l.text);}
    const kind=i%3,ask=kind===0?{prompt:'Drei Atzen, ein Durcheinander. Welcher Satz war dabei?',answer:it.text,wrong:others}
      :kind===1?{prompt:`Drei Atzen auf einmal. Wer sagt: „${it.text}“`,answer:WHO[it.who],wrong:[...trio.filter(l=>l!==it).map(l=>WHO[l.who]),WHO[rest[rnd(rest.length)]]]}
      :{prompt:'Drei Atzen reden durcheinander. Wer hält ausnahmsweise die Klappe?',answer:WHO[rest[rnd(rest.length)]],wrong:trio.map(l=>WHO[l.who])};
    out.push({...base,id:'atze-'+i,sort:'crowd',...ask,note:trio.map(l=>`${WHO[l.who]}: „${l.text}“`).join(' · '),keys});
    if(left.length<40)left.splice(0,left.length,...all);
  }
  return out;
}
// Nur Stimmen mit Namen: Wer nicht in WHO steht, etwa der Muezzin vom Eisjoker, kann keine Antwort sein.
const CROWD=Object.fromEntries(Object.entries(require('./public/js/lines.mjs').CROWD).map(([group,lines])=>[group,lines.map(line=>WHO[line[0]]?line:null)]));
function reverseCrowd() {
  const spoken = Object.entries(CROWD).flatMap(([group,lines])=>lines.flatMap((line,i)=>line?[{
    who:line[0],key:'c-'+group+'-'+i,text:line[1].replace(/\[[^\]]*\]\s*/g,'').trim(),
  }]:[])).filter(line=>line.text.length>=19&&line.text.length<=54);
  const known = new Set(reversed.map(q=>q.answer.toLocaleLowerCase('de')));
  const bySpeaker = Map.groupBy(spoken,line=>line.who);
  const out=[];
  for(const [who,lines] of bySpeaker) {
    for(const line of lines.filter(l=>!known.has(l.text.toLocaleLowerCase('de'))).slice(0,8)) {
      const wrong=[...new Set(lines.map(l=>l.text).filter(text=>text!==line.text))]
        .sort((a,b)=>Math.abs(a.length-line.text.length)-Math.abs(b.length-line.text.length)).slice(0,3);
      if(wrong.length!==3||known.has(line.text.toLocaleLowerCase('de'))) continue;
      known.add(line.text.toLocaleLowerCase('de'));
      out.push({...base,id:'rueck-'+line.key,sort:'reverse',prompt:'Rückwärts abgespielt. Was wird hier gesagt?',answer:line.text,wrong,keys:[line.key],who});
    }
  }
  return out;
}
const questions=[...noises,...reversed,...crowd(CROWD),...reverseCrowd()];
module.exports={questions,noises,reversed,WHO};
