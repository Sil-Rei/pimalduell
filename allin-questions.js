'use strict';
/* Alles oder nichts: Vor dem Setzen sieht man nur Thema und Schwierigkeit.
   @kategorie|Thema, danach: Stufe (1 leicht, 2 mittel, 3 fies) | Frage | richtig | falsch | falsch | falsch */
const raw=`@wissen|Hauptstädte
1|Was ist die Hauptstadt von Portugal?|Lissabon|Porto|Madrid|Faro
2|Was ist die Hauptstadt der Schweiz, zumindest praktisch?|Bern|Zürich|Genf|Basel
2|Was ist die Hauptstadt von Neuseeland?|Wellington|Auckland|Christchurch|Queenstown
3|Was ist die Hauptstadt von Kasachstan?|Astana|Almaty|Taschkent|Bischkek
3|Was ist die Hauptstadt von Myanmar?|Naypyidaw|Rangun|Mandalay|Vientiane
@wissen|Tiere mit Macken
1|Welches dieser Tiere kann im Stehen dösen?|Pferd|Igel|Maulwurf|Robbe
2|Welche Form hat der Kot eines Wombats?|Würfel|Kugel|Stern|Spirale
2|Wie viele Herzen hat ein Oktopus?|Drei|Eins|Zwei|Acht
3|Welches Tier kann seinen Magen ausstülpen, um außerhalb des Körpers zu fressen?|Seestern|Hai|Python|Pelikan
3|Wie nennt man eine Gruppe Flamingos auf Englisch?|Flamboyance|Parade|Murder|Ballet
@wissen|Menschlicher Körper
1|Welches ist das größte Organ des Menschen?|Haut|Leber|Lunge|Gehirn
2|Wo sitzt der kleinste Muskel des Menschen?|Im Ohr|Im Auge|In der Nase|Im kleinen Zeh
2|Aus wie vielen Knochen besteht ein erwachsener Mensch ungefähr?|206|106|306|412
1|Welches Organ baut den größten Teil des Alkohols ab?|Leber|Niere|Milz|Magen
3|Wie heißt der Muskel, mit dem man lächelt?|Jochbeinmuskel|Trapezmuskel|Kaumuskel|Schneidermuskel
@wissen|Küche und Keller
1|Woraus wird Tofu gemacht?|Sojabohnen|Reis|Milch|Kichererbsen
1|Welche Frucht steckt in Guacamole?|Avocado|Limette pur|Gurke|Kiwi
2|Welches Gewürz ist nach Gewicht am teuersten?|Safran|Vanille|Zimt|Kardamom
2|Aus welchem Land stammt Feta mit geschützter Herkunft?|Griechenland|Türkei|Bulgarien|Italien
3|Was ist die Hauptzutat von Baba Ghanoush?|Aubergine|Kichererbsen|Joghurt|Linsen
@wissen|Weltall
1|Welcher Planet ist der größte im Sonnensystem?|Jupiter|Saturn|Neptun|Uranus
1|Welcher Planet heißt auch der Rote Planet?|Mars|Venus|Merkur|Jupiter
2|Welcher Planet dreht sich fast liegend auf der Seite?|Uranus|Saturn|Mars|Venus
3|Auf welchem Planeten dauert ein Tag länger als ein Jahr?|Venus|Saturn|Mars|Neptun
3|Wie heißt der größte Mond des Saturn?|Titan|Europa|Ganymed|Triton
@wissen|Verrückte Geschichte
2|Welches Tier ernannte Kaiser Caligula angeblich beinahe zum Konsul?|Sein Pferd|Seinen Hund|Seinen Pfau|Seinen Löwen
2|Gegen welche Vögel verlor die australische Armee 1932 einen Krieg?|Emus|Kakadus|Möwen|Strauße
2|Wie lange dauerte der Hundertjährige Krieg?|116 Jahre|99 Jahre|100 Jahre|84 Jahre
3|Wie lange dauerte der kürzeste Krieg der Geschichte ungefähr?|Unter einer Stunde|Einen Tag|Drei Tage|Eine Woche
3|Welche Königin regierte nur neun Tage über England?|Jane Grey|Anne Boleyn|Maria Stuart|Katharina Parr
@de|Deutsche Städte
1|In welcher Stadt steht der Zwinger?|Dresden|Leipzig|Potsdam|Weimar
1|Welche Stadt ist für das Oktoberfest bekannt?|München|Stuttgart|Nürnberg|Köln
2|In welcher Stadt steht der höchste Kirchturm Deutschlands?|Ulm|Köln|Freiburg|Hamburg
2|Welche Stadt hat mehr Brücken als Venedig?|Hamburg|Berlin|Bremen|Heidelberg
3|Welche Stadt nennt sich älteste Stadt Deutschlands und wurde 16 vor Christus gegründet?|Trier|Worms|Augsburg|Köln
@de|Bundesländer
1|Welches ist das flächenmäßig größte Bundesland?|Bayern|Niedersachsen|Brandenburg|Hessen
1|Welche Landeshauptstadt gehört zu Hessen?|Wiesbaden|Frankfurt|Kassel|Mainz
2|Welches Bundesland hat die meisten Einwohner?|Nordrhein-Westfalen|Bayern|Baden-Württemberg|Niedersachsen
2|Welches Bundesland grenzt an die meisten anderen Bundesländer?|Niedersachsen|Hessen|Thüringen|Bayern
3|Welches Bundesland kam erst 1957 zur Bundesrepublik?|Saarland|Rheinland-Pfalz|Schleswig-Holstein|Bremen
@de|Politik und Geld
1|Wie viele Bundesländer hat Deutschland?|16|14|15|18
2|Wer war der erste Bundeskanzler?|Konrad Adenauer|Ludwig Erhard|Theodor Heuss|Willy Brandt
2|In welchem Jahr kam der Euro als Bargeld?|2002|1999|2000|2004
3|Wer wählt den Bundespräsidenten?|Bundesversammlung|Bundestag allein|Das Volk direkt|Bundesrat allein
3|Welcher Kanzler war am längsten im Amt?|Helmut Kohl|Angela Merkel|Konrad Adenauer|Gerhard Schröder
@de|Deutsche Erfindungen
1|Womit wurde Johannes Gutenberg berühmt?|Buchdruck|Dampfmaschine|Fernrohr|Fahrrad
2|Wer meldete 1886 ein Auto mit Verbrennungsmotor zum Patent an?|Carl Benz|Rudolf Diesel|Ferdinand Porsche|Nikolaus Otto
2|Aus welcher Stadt kommt Haribo ursprünglich?|Bonn|Köln|Solingen|Mainz
3|Welche Firma brachte 1899 Aspirin auf den Markt?|Bayer|Merck|Beiersdorf|BASF
3|Was erfand Melitta Bentz?|Kaffeefilter|Teebeutel|Tiefkühlpizza|Thermoskanne
@de|Bier, Brot und Wurst
1|Was darf laut Reinheitsgebot neben Wasser, Malz und Hefe ins Bier?|Hopfen|Zucker|Honig|Koriander
2|Aus welcher Stadt kommt das Kölsch?|Köln|Düsseldorf|Bonn|Aachen
2|Aus welcher Stadt kommt die Currywurst nach der bekanntesten Geschichte?|Berlin|Essen|Hamburg|Bochum
3|Welche Wurst wird traditionell gezuzelt?|Weißwurst|Bockwurst|Bratwurst|Leberwurst
3|Wie heißt helles Bier aus Leipzig mit Salz und Koriander?|Gose|Märzen|Zwickl|Rauchbier
@de|Dialekt und Redensart
1|Was ist in Berlin eine Schrippe?|Brötchen|Zigarette|Bierflasche|Straßenbahn
2|Was bekommt man in Hessen im Bembel?|Apfelwein|Handkäse|Grüne Soße|Kaffee
2|Was meint man in Köln mit einem Köbes?|Kellner|Betrunkenen|Taxifahrer|Karnevalsprinzen
2|Was ist im Schwäbischen Gsälz?|Marmelade|Salzgebäck|Sülze|Schmalz
3|Was ist auf Sächsisch ein Bliemchenkaffee?|Dünner Kaffee|Kaffee mit Rum|Kaffee am Sonntag|Kräutertee
@pop|Musik von früher
1|Aus welchem Land kommt ABBA?|Schweden|Norwegen|Dänemark|Finnland
1|Wer sang Thriller?|Michael Jackson|Prince|Stevie Wonder|Lionel Richie
2|Wie hieß der Sänger von Queen mit bürgerlichem Nachnamen?|Bulsara|Mercury|Taylor|Deacon
2|Aus welcher Stadt kommen die Beatles?|Liverpool|London|Manchester|Birmingham
3|Welche Band spielte 1969 ein Konzert auf einem Dach in London?|The Beatles|The Rolling Stones|The Who|Pink Floyd
@pop|Deutsche Musik
1|Wer landete mit Major Tom (Völlig losgelöst) einen Hit?|Peter Schilling|Falco|Udo Lindenberg|Markus
2|Aus welcher Stadt kommen Die Toten Hosen?|Düsseldorf|Köln|Berlin|Hamburg
2|Wie viele Luftballons besingt Nena?|99|100|77|88
2|Mit welchem Lied gewann Lena 2010 den Eurovision Song Contest?|Satellite|Taken by a Stranger|Stardust|Glow
3|Mit welchem Lied gewann Nicole 1982 den Grand Prix?|Ein bißchen Frieden|Dschinghis Khan|Theater|Johnny Blue
@pop|Stars und Sternchen
1|Welcher Star heißt mit bürgerlichem Namen Stefani Germanotta?|Lady Gaga|Madonna|Cher|Pink
2|Wie heißt der Fußballer, der Victoria von den Spice Girls heiratete?|David Beckham|Wayne Rooney|Michael Owen|Gary Lineker
2|Wie nannte sich Prince, als er seinen Namen ablegte?|Er nutzte ein Symbol|König|Purple|Nummer Sieben
3|Welcher Rapper heißt mit bürgerlichem Namen Marshall Mathers?|Eminem|Snoop Dogg|50 Cent|Jay-Z
3|Welcher Star heißt mit bürgerlichem Namen Reginald Dwight?|Elton John|David Bowie|Sting|Rod Stewart
@pop|Spielzeug und Trends
1|Aus welchem Land kommt Lego?|Dänemark|Schweden|Deutschland|Niederlande
2|Was musste man beim Tamagotchi tun?|Ein Tier versorgen|Ein Auto lenken|Melodien nachspielen|Wörter raten
2|Wie viele Farben hat ein klassischer Zauberwürfel?|Sechs|Vier|Acht|Neun
2|Wie heißt Barbies bekanntester Freund mit Nachnamen?|Carson|Roberts|Mattel|Miller
3|In welchem Land wurden die Schlümpfe erfunden?|Belgien|Frankreich|Niederlande|Schweiz
@pop|Bücher und Märchen
1|Was verliert Aschenputtel auf der Treppe?|Einen Schuh|Einen Ring|Ihre Krone|Einen Handschuh
1|Wer frisst im Märchen die Großmutter?|Der Wolf|Der Bär|Der Fuchs|Die Hexe
2|Wer schrieb Die unendliche Geschichte?|Michael Ende|Erich Kästner|Otfried Preußler|Cornelia Funke
2|Wie heißt das Pferd von Pippi Langstrumpf?|Kleiner Onkel|Herr Nilsson|Blitz|Fjalar
3|Welches Buch beginnt damit, dass Gregor Samsa als Ungeziefer aufwacht?|Die Verwandlung|Der Prozess|Das Schloss|Der Steppenwolf
@pop|Comics
1|Woraus bekommt Asterix seine Kraft?|Zaubertrank|Zaubergürtel|Spinat|Wildschwein
1|Was isst Popeye, um stark zu werden?|Spinat|Fisch|Bohnen|Steak
2|Wie heißt der Hund von Obelix?|Idefix|Struppi|Rantanplan|Snoopy
2|Wer zieht schneller als sein Schatten?|Lucky Luke|Zorro|Tim|Blueberry
3|In welcher Stadt wohnt Donald Duck?|Entenhausen|Quakenbrück|Gänsefurt|Schnabelstadt
@filme|Filmklassiker
1|Welches Schiff geht im Film mit Jack und Rose unter?|Titanic|Lusitania|Britannic|Bismarck
1|Welches Tier jagt Badegäste in Der weiße Hai?|Ein Hai|Ein Krake|Ein Orca|Ein Krokodil
2|In welchem Film sagt jemand, das Leben sei wie eine Schachtel Pralinen?|Forrest Gump|Rain Man|Big|Cast Away
2|Wer spielte den Terminator?|Arnold Schwarzenegger|Sylvester Stallone|Bruce Willis|Dolph Lundgren
3|Wer führte bei Psycho Regie?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Billy Wilder
@filme|Disney und Pixar
1|Welche Tierart ist Nemo?|Clownfisch|Goldfisch|Doktorfisch|Kugelfisch
1|Wie heißt der Schneemann in Die Eiskönigin?|Olaf|Sven|Kristoff|Hans
2|Wie heißt der Bösewicht in Der König der Löwen?|Scar|Jafar|Hades|Shir Khan
2|Welche Farbe hat der Doktorfisch Dorie?|Blau|Gelb|Orange|Grün
3|Welcher Film war 1937 Disneys erster abendfüllender Zeichentrickfilm?|Schneewittchen|Pinocchio|Bambi|Dumbo
@filme|Helden und Schurken
1|Womit fesselt Spider-Man seine Gegner?|Spinnweben|Laserstrahlen|Ketten|Magnetfeldern
1|Wie heißt Batmans Butler?|Alfred|Jarvis|Lucius|James
2|Aus welchem fiktiven Metall besteht Captain Americas Schild?|Vibranium|Adamantium|Kryptonit|Mithril
2|Von welchem Planeten kommt Superman?|Krypton|Asgard|Tatooine|Vulkan
3|Wie heißt Thors Hammer?|Mjölnir|Gungnir|Sturmbrecher|Excalibur
@filme|Star Wars und Mittelerde
1|Welche Farbe hat Darth Vaders Lichtschwert?|Rot|Blau|Grün|Violett
1|Was muss Frodo zerstören?|Einen Ring|Ein Schwert|Eine Krone|Einen Stein
2|Wie heißt Han Solos Raumschiff?|Millennium Falke|Sternzerstörer|X-Flügler|Enterprise
2|Wer ist der Vater von Luke Skywalker?|Darth Vader|Obi-Wan Kenobi|Yoda|Han Solo
3|Wie hieß Gollum, bevor er den Ring hatte?|Sméagol|Déagol|Grima|Faramir
@filme|James Bond
1|Welche Nummer hat James Bond?|007|006|008|009
1|Wie trinkt Bond seinen Martini?|Geschüttelt, nicht gerührt|Gerührt, nicht geschüttelt|Ohne Eis|Mit Milch
2|Wer spielte Bond in GoldenEye?|Pierce Brosnan|Roger Moore|Timothy Dalton|Daniel Craig
3|Wer schrieb die Bond-Romane?|Ian Fleming|John le Carré|Ken Follett|Frederick Forsyth
3|Welcher Bond-Darsteller spielte die Rolle im Kino nur in einem Film der Hauptreihe?|George Lazenby|Timothy Dalton|Roger Moore|Pierce Brosnan
@filme|Deutsches Kino
2|Welcher Film von 2001 machte aus Karl-May-Klischees eine Westernparodie?|Der Schuh des Manitu|Sieben Zwerge|Der Wixxer|Traumschiff Surprise
2|Welcher Film erzählt, wie ein Sohn seiner Mutter die DDR vorspielt?|Good Bye, Lenin!|Sonnenallee|Das Leben der Anderen|Barbara
2|Wie lange hat Lola Zeit, um das Geld zu besorgen?|20 Minuten|10 Minuten|60 Minuten|90 Minuten
3|Welcher deutsche Film gewann 2007 den Oscar als bester fremdsprachiger Film?|Das Leben der Anderen|Der Untergang|Das weiße Band|Toni Erdmann
3|In welchem Film von 1981 spielt Jürgen Prochnow den Kommandanten eines U-Boots?|Das Boot|Die Brücke|Stalingrad|Haie und kleine Fische
@serien|Die Simpsons
1|Wo arbeitet Homer Simpson?|Atomkraftwerk|Feuerwache|Donutladen|Schule
1|Welches Instrument spielt Lisa Simpson?|Saxofon|Geige|Klavier|Trompete
2|Wie heißt die Kneipe von Homer?|Moe’s|Joe’s|Barney’s|Ned’s
2|Wie heißt das Bier in Springfield?|Duff|Bluff|Buzz|Fudd
3|Wie heißt der Hund der Simpsons?|Knecht Ruprecht|Snowball|Scratchy|Krusty
@serien|SpongeBob
1|Worin wohnt SpongeBob?|In einer Ananas|In einer Kokosnuss|Unter einem Stein|In einem Anker
1|Wie heißt SpongeBobs Schnecke?|Gary|Larry|Barry|Harry
2|Welches Instrument spielt Thaddäus?|Klarinette|Tuba|Oboe|Flöte
2|Welches Tier ist Sandy?|Eichhörnchen|Biber|Maus|Otter
3|Welches Tier ist Plankton?|Ruderfußkrebs|Qualle|Seepferdchen|Garnele
@serien|Kultserien
1|In welcher Stadt spielt Friends?|New York|Los Angeles|Chicago|Boston
2|Welches Fach unterrichtet Walter White in Breaking Bad?|Chemie|Physik|Biologie|Mathe
2|Wie heißt das Café in Friends?|Central Perk|Café Nervosa|MacLaren’s|Monk’s
2|Welche Farbe hat der berühmte Regenschirm in How I Met Your Mother?|Gelb|Rot|Blau|Grün
3|Wie heißt der Vater von Tyrion Lennister?|Tywin|Kevan|Jaime|Joffrey
@serien|Deutsches Fernsehen
1|An welchem Abend läuft der Tatort traditionell?|Sonntag|Samstag|Freitag|Montag
2|Welches Tier ermittelt in Kommissar Rex?|Schäferhund|Dackel|Papagei|Katze
2|Wie heißt die Firma, in der Stromberg arbeitet?|Capitol|Hanseatic|Germania|Concordia
2|In welcher Straße lebt Mutter Beimer?|Lindenstraße|Schillerstraße|Bergstraße|Schlossallee
3|Wie heißt der Tatortreiniger mit Spitznamen?|Schotty|Bernie|Börne|Ernie
@serien|Kindheitsserien
1|Welche Farbe hat der Elefant in der Sendung mit der Maus?|Blau|Grau|Rosa|Orange
1|Was für ein Tier ist Benjamin Blümchen?|Elefant|Nilpferd|Bär|Esel
2|Wie heißt die Maus unter den drei Freunden aus Mullewapp?|Johnny Mauser|Franz von Hahn|Waldemar|Diddl
2|Wie heißt der faule beste Freund der Biene Maja?|Willi|Flip|Kurt|Max
3|Wie heißt der Regenwurm in Die Biene Maja?|Max|Flip|Willi|Puck
@serien|Krimi und Grusel
1|Wo wohnt Sherlock Holmes?|Baker Street|Abbey Road|Fleet Street|Downing Street
2|Welche Zahl trägt Elfi in Stranger Things auf dem Arm?|011|007|013|101
2|Wie heißt der Hund, der mit Shaggy Geister jagt?|Scooby-Doo|Pluto|Goofy|Lassie
2|In welcher Stadt spielt CSI im Original?|Las Vegas|Miami|New York|Chicago
3|Wie heißt die Hauptfigur in Dexter mit Nachnamen?|Morgan|Miller|Walker|Batista
@stream|Streaming-Hits
1|Welche Farbe haben die Overalls der Wächter in Squid Game?|Pink|Grün|Schwarz|Gelb
1|Aus welchem Land stammt Haus des Geldes?|Spanien|Mexiko|Italien|Argentinien
2|Welche Maske tragen die Räuber in Haus des Geldes?|Salvador Dalí|Guy Fawkes|Pablo Picasso|Don Quijote
2|Wie heißt die Stadt in der deutschen Serie Dark?|Winden|Hawkins|Welden|Schwarzach
3|In welchem Jahr verschwindet Mikkel am Anfang von Dark?|2019|1986|1953|2052
@stream|Netflix und Co.
1|Was verschickte Netflix am Anfang mit der Post?|DVDs|Bücher|Popcorn|Videospiele
2|Welcher Dienst brachte The Mandalorian heraus?|Disney+|Netflix|Prime Video|Apple TV+
2|Bei welchem Dienst läuft Ted Lasso?|Apple TV+|Netflix|Disney+|Paramount+
1|In welcher Serie geht die Tochter der Addams Family auf die Nevermore Academy?|Wednesday|Sabrina|Riverdale|Locke & Key
3|Welche Serie war Netflix’ erstes großes eigenes Prestigedrama 2013?|House of Cards|The Crown|Narcos|Stranger Things
@stream|YouTube und Twitch
1|Welche Farbe hat das Logo von Twitch?|Lila|Rot|Grün|Blau
2|Wer gründete Twitch mit, das aus Justin.tv entstand?|Justin Kan|Mark Zuckerberg|Jack Dorsey|Evan Spiegel
2|Welche Firma kaufte YouTube 2006?|Google|Microsoft|Yahoo|Facebook
3|Was zeigt das allererste YouTube-Video?|Einen Mann vor Elefanten|Eine Katze am Klavier|Einen Tanz|Ein Skateboard
3|Welche Firma kaufte Twitch 2014?|Amazon|Google|Microsoft|Sony
@stream|Memes und Netzkultur
1|Welche Tierart ist Grumpy Cat?|Katze|Hund|Waschbär|Eule
1|Was heißt LOL sinngemäß?|Laut lachen|Viel Liebe|Letzte Warnung|Leider ohne Lösung
2|Welche Hunderasse ist der Hund aus dem Doge-Meme?|Shiba Inu|Mops|Akita|Corgi
2|Wer singt das Lied, mit dem man beim Rickroll reingelegt wird?|Rick Astley|Rick James|Ricky Martin|Rick Springfield
3|Welches Bild wurde 2019 zum meistgelikten Foto auf Instagram?|Ein Ei|Eine Katze|Ein Selfie von Ronaldo|Ein Donut
@stream|Podcasts und Apps
1|Welche Farbe hat das Logo von Spotify?|Grün|Rot|Blau|Orange
2|Aus welchem Land kommt Spotify?|Schweden|USA|Finnland|Niederlande
2|Wie heißt die chinesische Firma hinter TikTok?|ByteDance|Tencent|Alibaba|Baidu
2|Wie viele Zeichen hatte ein Tweet am Anfang höchstens?|140|160|280|100
3|Wie hieß Instagram, bevor es Instagram wurde?|Burbn|Pictor|Snapbook|Fotolog
@stream|Serienfiguren im Stream
2|Welchen Beruf hat Geralt von Riva?|Hexer|Schmied|König|Heiler
2|Wie heißt der Anführer der Sieben in The Boys?|Homelander|Starlight|Black Noir|Butcher
2|Wie nennt sich der Anführer der Räuber in Haus des Geldes?|Professor|Direktor|Doktor|Kapitän
1|Welchen Spitznamen gaben Fans dem kleinen Grogu aus The Mandalorian?|Baby Yoda|Mini Jedi|Kleiner Meister|Ewok
3|Womit verdient die Familie Shelby am Anfang von Peaky Blinders ihr Geld?|Pferdewetten|Goldhandel|Opernkarten|Schmuck
@gaming|Nintendo
1|Welchen Beruf hat Mario in Super Mario Bros.?|Klempner|Koch|Pilot|Maler
1|Wie heißt Marios Bruder?|Luigi|Wario|Toad|Yoshi
2|Wie heißt der Held in The Legend of Zelda?|Link|Zelda|Ganon|Epona
2|Womit handelte Nintendo bei der Gründung 1889?|Spielkarten|Puppen|Radios|Regenschirme
3|Wie hieß Mario in Donkey Kong zuerst?|Jumpman|Plumberman|Mr. Red|Pipo
@gaming|Pokémon
1|Welche Farbe hat Pikachu?|Gelb|Rot|Blau|Grün
1|Wie heißt der Ball, mit dem man Pokémon fängt?|Pokéball|Fangkugel|Monsterball|Superei
2|Zu welchem Pokémon entwickelt sich Glumanda zuerst?|Glutexo|Glurak|Arkani|Vulpix
2|Welchen Typ hat Schiggy?|Wasser|Pflanze|Boden|Eis
3|Welche Nummer hat Pikachu im Pokédex?|25|1|52|151
@gaming|Klötze und Kisten
1|Welches Monster explodiert in Minecraft gern neben einem?|Creeper|Zombie|Enderman|Skelett
2|Wie heißt die Dimension mit Lava in Minecraft?|Nether|Ende|Abgrund|Hades
2|Aus welchem Land kommt Tetris?|Sowjetunion|Japan|USA|Polen
2|Aus wie vielen Quadraten besteht jeder Tetris-Stein?|Vier|Drei|Fünf|Sechs
3|Wer programmierte Minecraft zuerst?|Markus Persson|Gabe Newell|John Carmack|Tim Sweeney
@gaming|Konsolen
1|Welche Firma baut die PlayStation?|Sony|Microsoft|Nintendo|Sega
2|Wie hieß die letzte Heimkonsole von Sega?|Dreamcast|Saturn|Mega Drive|Game Gear
2|In welchem Jahr kam die erste PlayStation nach Europa?|1995|1990|1998|2000
3|Welche dieser Konsolen hat sich weltweit am häufigsten verkauft?|PlayStation 2|Wii|Xbox 360|PlayStation 4
3|Welches Spiel lag dem Game Boy im Westen zum Start bei?|Tetris|Super Mario Land|Pokémon|Alleyway
@gaming|Shooter und Battle Royale
1|Wie viele Spieler starten in einer normalen Fortnite-Runde Battle Royale?|100|50|64|150
2|Wie heißt die Bombenkarte mit den Sandsteinhäusern aus Counter-Strike?|Dust 2|Nuke|Inferno|Train
2|Wie heißt der Held von Halo?|Master Chief|Marcus Fenix|Gordon Freeman|Sam Fisher
2|Welche Waffe trägt Gordon Freeman als Markenzeichen?|Brechstange|Baseballschläger|Kettensäge|Axt
3|In welchem Jahr erschien das erste Doom?|1993|1989|1996|1999
@gaming|Rollenspiele und Abenteuer
1|Welches Tier ist Sonic?|Igel|Fuchs|Hase|Maulwurf
2|Welchen Beruf hat Lara Croft?|Archäologin|Polizistin|Pilotin|Ärztin
2|In welcher Provinz spielt Skyrim?|Himmelsrand|Morrowind|Cyrodiil|Hammerfell
3|Wie heißt das Pferd von Geralt in The Witcher?|Plötze|Epona|Schattenmähne|Agro
3|Welche Stadt ist Vorbild für Los Santos in GTA 5?|Los Angeles|Miami|San Diego|Las Vegas
@sport|Fußball-WM
1|Wie oft findet eine Fußball-WM statt?|Alle vier Jahre|Alle zwei Jahre|Alle drei Jahre|Jedes Jahr
1|Wie ging das WM-Halbfinale 2014 zwischen Brasilien und Deutschland aus?|1 zu 7|0 zu 1|2 zu 4|0 zu 5
2|Wer schoss 2014 das Siegtor im WM-Finale?|Mario Götze|Thomas Müller|Miroslav Klose|André Schürrle
2|Wer gewann die Fußball-WM 2022?|Argentinien|Frankreich|Kroatien|Brasilien
3|In welchem Land fand die erste Fußball-WM statt?|Uruguay|Brasilien|Italien|England
@sport|Bundesliga
1|Welcher Verein spielt in Schwarz-Gelb im Westfalenstadion?|Borussia Dortmund|Schalke 04|VfL Bochum|Alemannia Aachen
2|Welcher Verein trägt den Spitznamen Die Fohlen?|Borussia Mönchengladbach|1. FC Köln|VfL Wolfsburg|SC Freiburg
2|Welches Tier ist das Maskottchen des 1. FC Köln?|Geißbock|Adler|Löwe|Bär
2|Welcher Verein wurde 2024 ohne Niederlage Meister?|Bayer Leverkusen|Bayern München|VfB Stuttgart|RB Leipzig
3|Wer schoss die meisten Tore der Bundesliga-Geschichte?|Gerd Müller|Robert Lewandowski|Klaus Fischer|Jupp Heynckes
@sport|Olympia
1|Wie viele Ringe hat das olympische Logo?|Fünf|Vier|Sechs|Sieben
2|In welcher Stadt fanden 1972 die Sommerspiele statt?|München|Berlin|Montreal|Rom
2|Welches Metall steckt vor allem in einer olympischen Goldmedaille?|Silber|Gold|Kupfer|Platin
3|Welche Disziplin war bis 1920 olympisch?|Tauziehen|Sackhüpfen|Armdrücken|Dosenwerfen
3|Wer holte die meisten olympischen Goldmedaillen?|Michael Phelps|Usain Bolt|Carl Lewis|Mark Spitz
@sport|Tennis, Golf und Co.
1|Wie nennt man null Punkte im Tennis auf Englisch?|Love|Zero|Nil|Egg
2|Auf welchem Belag wird in Wimbledon gespielt?|Rasen|Sand|Hartplatz|Teppich
2|Wie nennt man im Golf ein Loch mit einem Schlag unter Par?|Birdie|Eagle|Bogey|Albatros
2|Wie viele Kegel stehen beim klassischen deutschen Kegeln?|Neun|Zehn|Acht|Zwölf
3|Was bekommt der Sieger beim Tennisturnier in Stuttgart traditionell neben dem Preisgeld?|Ein Auto|Ein Pferd|Ein Fass Bier|Eine Uhr
@sport|Motorsport
1|Welche Flagge bedeutet das Ende des Rennens?|Schwarz-weiß kariert|Rot|Gelb|Blau
1|Wie viele WM-Titel holte Michael Schumacher?|Sieben|Fünf|Sechs|Acht
2|Welche Farbe haben die Autos von Ferrari in der Formel 1?|Rot|Silber|Grün|Orange
2|In welchem Fürstentum fährt die Formel 1 durch die Stadt?|Monaco|Liechtenstein|Andorra|San Marino
3|Wie wird die Nordschleife des Nürburgrings genannt?|Grüne Hölle|Rote Gefahr|Schwarzer Ring|Teufelsschleife
@sport|Skurriler Sport
1|Was schiebt man beim Curling übers Eis?|Steine|Scheiben|Kugeln|Reifen
2|Aus welchem Land kommt Sumo?|Japan|China|Mongolei|Korea
2|Worin messen sich beim Schachboxen die Gegner neben dem Boxen?|Schach|Dame|Poker|Mühle
3|Was trägt man bei der Weltmeisterschaft im finnischen Eukonkanto über die Hindernisbahn?|Die Ehefrau|Einen Baumstamm|Ein Rentier|Ein Bierfass
3|Welcher Käse wird in England jedes Jahr einen Hügel hinuntergejagt?|Double Gloucester|Cheddar|Stilton|Wensleydale`;
let theme='',topic='';const questions=[];
for(const line of raw.split('\n')){
  if(line[0]==='@'){[theme,topic]=line.slice(1).split('|');continue;}
  const [level,prompt,answer,...wrong]=line.split('|');
  questions.push({type:'allin',id:'all-'+questions.length,topic,level:Number(level),prompt,answer,wrong,themes:[theme],category:'Alles oder nichts'});
}
questions.push(...[...require('./allin-version2-questions'),...require('./allin-round3-questions'),...require('./allin-round4-questions'),...require('./allin-theme-questions'),...require('./allin-fill-questions'),...require('./allin-knowledge-questions')].map(q=>({type:'allin',category:'Alles oder nichts',...q})));
module.exports={questions};
