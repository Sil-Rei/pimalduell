'use strict';
// Historische Aufnahmen für den Zeitstrahl. Jede Zeile: Datei auf Wikimedia Commons | Jahr | Frage | Auflösung.
// Die Dateien sind fest verdrahtet, damit ein geändertes Wikipedia-Titelbild nie die Lösung verfälscht.
const RANGE = [1820, 2026];
const raw = `Untitled (point de vue), Niépce 1827 — HRC 2020 (cropped).jpg|1827|Der Blick aus einem Arbeitszimmer in Burgund. Eine der ältesten erhaltenen Fotografien der Welt. Von wann ist sie?|Joseph Nicéphore Niépce belichtete die Platte mindestens mehrere Stunden lang. Datiert wird sie auf 1826 oder 1827.
Boulevard du Temple by Daguerre.jpg|1838|Eine Straße in Paris, auf der nur ein Mann beim Schuheputzen stillhielt. Wann hat Daguerre das aufgenommen?|Alle anderen Passanten waren durch die lange Belichtung unsichtbar. Er gilt als erster Mensch auf einem Foto.
1839 Self-portrait by Robert Cornelius (cropped).jpg|1839|Dieser Herr hat sich selbst fotografiert. Wann entstand eines der ersten Selfies der Geschichte?|Robert Cornelius nahm in Philadelphia die Objektivkappe ab und rannte ins Bild.
Valley of the Shadow of Death.jpg|1855|Eine Straße voller Kanonenkugeln auf der Krim. Aus welchem Jahr stammt das Kriegsfoto?|Roger Fenton fotografierte den Krimkrieg mit einem umgebauten Weinwagen als Dunkelkammer.
Boston, as the Eagle and the Wild Goose See It.jpg|1860|Boston von oben, aus einem Ballon. Wann wurde dieses frühe Luftbild gemacht?|Das älteste erhaltene Luftbild, aufgenommen von James Wallace Black aus rund 370 Metern Höhe.
Abraham Lincoln O-77 matte collodion print.jpg|1863|US-Präsident Abraham Lincoln im Porträt. In welchem Jahr saß er so vor der Kamera?|Aufgenommen von Alexander Gardner, elf Tage vor der Rede von Gettysburg.
East and West Shaking hands at the laying of last rail Union Pacific Railroad - Restoration.jpg|1869|Zwei Bautrupps treffen sich in Utah: Die Bahnstrecke quer durch die USA ist fertig. Wann war das?|Am 10. Mai 1869 wurde in Promontory der goldene Schwellennagel eingeschlagen.
Construction tour eiffel8.JPG|1888|Der Eiffelturm ist noch nicht fertig. In welchem Jahr wurde diese Baustelle fotografiert?|Eröffnet wurde er im Frühjahr darauf zur Weltausstellung.
Train wreck at Montparnasse 1895.jpg|1895|Dieser Zug hat den Bahnhof Montparnasse durch die Fassade verlassen. Wann passierte das?|Die Bremsen versagten am 22. Oktober 1895. Die Lok hing tagelang aus der Wand.
X-ray by Wilhelm Röntgen of Albert von Kölliker's hand - 18960123-02.jpg|1896|Eine Hand, durchleuchtet von Wilhelm Conrad Röntgen persönlich. Von wann ist die Aufnahme?|Röntgen zeigte sie bei seinem Vortrag in Würzburg, wenige Wochen nach der Entdeckung der Strahlen.
Nikola Tesla, with his equipment Wellcome M0014782.jpg|1899|Nikola Tesla liest entspannt, während neben ihm Blitze einschlagen. Wann entstand dieses Werbefoto?|Es ist eine Doppelbelichtung aus seinem Labor in Colorado Springs. Neben den Blitzen saß er also nicht.
First flight2.jpg|1903|Der erste gesteuerte Motorflug der Brüder Wright. In welchem Jahr hoben sie ab?|Zwölf Sekunden Flugzeit am 17. Dezember 1903 in Kitty Hawk.
Post-and-Grant-Avenue-Look.jpg|1906|San Francisco liegt nach einem Erdbeben in Trümmern. Wann war das?|Das Beben vom 18. April 1906 und die Brände danach zerstörten rund 80 Prozent der Stadt.
Alfred Stieglitz - The Steerage - Google Art Project.jpg|1907|Das Zwischendeck eines Ozeandampfers, fotografiert von Alfred Stieglitz. Aus welchem Jahr?|Das Bild gilt als Meilenstein der modernen Fotografie. Das Schiff fuhr übrigens Richtung Europa.
At the South Pole, December 1911.jpg|1911|Vier Männer, ein Zelt, eine norwegische Fahne: Die ersten Menschen am Südpol. Wann war das?|Roald Amundsens Team kam am 14. Dezember 1911 an, gut einen Monat vor Robert Falcon Scott.
RMS Titanic 3 (cropped to ship).jpg|1912|Die Titanic verlässt Southampton. In welchem Jahr legte sie ab?|Am 10. April 1912. Vier Tage später rammte sie den Eisberg.
Ford assembly line - 1913.jpg|1913|Fließband bei Ford, hier entsteht das Model T. Wann wurde das Foto gemacht?|Das Fließband drückte die Bauzeit eines Fahrgestells von über zwölf auf rund anderthalb Stunden.
Endurance under full sail Frank Hurley State Library NSW a090012h.jpg|1915|Shackletons Schiff Endurance steckt im Packeis fest. In welchem Jahr?|Das Schiff sank im November 1915. Alle 28 Männer überlebten. Das Wrack fand man erst 2022.
Cottingley Fairies 1.jpg|1917|Zwei Mädchen behaupteten, echte Elfen fotografiert zu haben. Halb England glaubte es. Wann entstand das Bild?|Die Elfen waren aus Pappe. Zugegeben haben sie es erst in den Achtzigern.
Chaplin The Kid edit.jpg|1921|Charlie Chaplin und Jackie Coogan. In welchem Jahr kam ihr gemeinsamer Film ins Kino?|The Kid war Chaplins erster abendfüllender Spielfilm als Regisseur.
Solvay conference 1927.jpg|1927|29 Köpfe, 17 davon mit Nobelpreis: Einstein, Curie, Bohr, Planck. Von wann ist das Klassenfoto?|Die fünfte Solvay-Konferenz in Brüssel. Marie Curie war die einzige Frau.
Crowd outside nyse.jpg|1929|Menschen drängen sich vor der New Yorker Börse. In welchem Jahr crashte die Wall Street?|Der Schwarze Donnerstag war am 24. Oktober 1929.
Old timer structural worker2.jpg|1930|Ein Arbeiter verschraubt das Empire State Building, ohne Helm und ohne Seil. Wann wurde das aufgenommen?|Lewis Hine fotografierte den Bau. Das Hochhaus stand nach gut einem Jahr.
Marche sel.jpg|1930|Gandhi auf dem Salzmarsch gegen das britische Salzmonopol. In welchem Jahr lief er los?|Rund 390 Kilometer in 24 Tagen, um am Meer ein bisschen Salz aufzuheben.
Lunch atop a Skyscraper - Charles Clyde Ebbets.jpg|1932|Elf Bauarbeiter machen Mittagspause über New York. Wann entstand das berühmte Foto?|Aufgenommen am 20. September 1932 auf dem 69. Stock des Rockefeller Center, als Werbung für das Gebäude.
Reichstagsbrand.jpg|1933|Der Reichstag in Berlin brennt. Welches Jahr?|Der Brand in der Nacht zum 28. Februar 1933 diente den Nationalsozialisten als Vorwand, Grundrechte abzuschaffen.
Bonnie Parker and Clyde Barrow.jpg|1933|Bonnie und Clyde, das bekannteste Gangsterpaar der USA. Wann posierten sie so?|Die Bilder fand die Polizei auf einem liegengelassenen Film in einem Versteck in Missouri.
Loch Ness Monster Surgeon's photograph.jpg|1934|Nessie! Angeblich. Wann erschien das Foto in der Zeitung?|Ein Spielzeug-U-Boot mit angeklebtem Hals. Aufgeflogen ist das erst sechzig Jahre später.
Lange-MigrantMother02.jpg|1936|Eine Wanderarbeiterin in Kalifornien, fotografiert von Dorothea Lange. Aus welchem Jahr stammt das Bild?|Migrant Mother wurde zum Gesicht der Weltwirtschaftskrise. Die Frau hieß Florence Owens Thompson.
Farmer walking in dust storm Cimarron County Oklahoma2.jpg|1936|Ein Farmer kämpft sich mit seinen Söhnen durch einen Staubsturm in Oklahoma. Wann?|Arthur Rothstein fotografierte die Dust Bowl, eine jahrelange Dürre im Mittleren Westen.
Jesse Owens 1936.jpg|1936|Jesse Owens, vierfacher Goldgewinner bei Olympia in Berlin. In welchem Jahr?|Gold über 100 Meter, 200 Meter, im Weitsprung und in der Staffel.
Hindenburg disaster.jpg|1937|Das Luftschiff Hindenburg geht in Lakehurst in Flammen auf. Wann endete die Zeit der Zeppeline?|Am 6. Mai 1937, nach nicht einmal einer Minute war alles vorbei.
Yalta Conference (Churchill, Roosevelt, Stalin) (B&W).jpg|1945|Churchill, Roosevelt und Stalin sitzen in Jalta zusammen. In welchem Jahr?|Im Februar 1945 verhandelten die drei über die Nachkriegsordnung.
Trinity shot color.jpg|1945|Die erste Atombombenexplosion der Geschichte, in der Wüste von New Mexico. Wann?|Der Trinity-Test fand am 16. Juli 1945 statt.
Kissing the War Goodbye.jpg|1945|New York feiert das Kriegsende, ein Matrose küsst eine Fremde. Welches Jahr?|Es gibt zwei Fotos dieser Szene. Dieses hier machte Victor Jorgensen von der Marine.
Two women operating ENIAC (full resolution).jpg|1946|Zwei Frauen programmieren den Großrechner ENIAC, und zwar per Kabel. Aus welchem Jahr ist das Bild?|Der ENIAC wog rund 27 Tonnen und hatte knapp 18.000 Röhren.
First Computer Bug, 1947.jpg|1947|Eine Motte, eingeklebt ins Logbuch: der berühmteste Computer-Bug. Wann steckte sie im Relais?|Das Team um Grace Hopper schrieb dazu: Erster echter Fall eines gefundenen Bugs.
C-54 landing at Tempelhof.jpg|1948|Ein Rosinenbomber im Anflug auf Tempelhof. Wann begann die Luftbrücke?|Fast elf Monate lang wurde West-Berlin komplett aus der Luft versorgt.
Nelson's Column during the Great Smog of 1952.jpg|1952|London versinkt so tief im Smog, dass Busse zu Fuß geführt werden. Welches Jahr?|Der Große Smog dauerte im Dezember fünf Tage und führte zum ersten Luftreinhaltegesetz.
Marilyn Monroe photo pose Seven Year Itch.jpg|1954|Marilyn Monroe, ein weißes Kleid und ein U-Bahn-Schacht. Wann wurde diese Szene fotografiert?|Die Aufnahmen entstanden am Set von Das verflixte 7. Jahr in New York.
L'équipe d'Allemagne championne du monde de football en 1954.jpg|1954|Aus dem Hintergrund müsste Rahn schießen! In welchem Jahr wurde diese deutsche Elf Weltmeister?|3:2 gegen Ungarn im Berner Wankdorfstadion.
Berlin - Checkpoint Charlie 1963.jpg|1963|Checkpoint Charlie in Berlin, Grenzübergang mitten in der Stadt. Aus welchem Jahr stammt das Foto?|Zwei Jahre nach dem Mauerbau. Abgebaut wurde der Kontrollpunkt 1990.
Civil rights march on Washington, D.C. from Lincoln (cropped).jpg|1963|Über 200.000 Menschen in Washington, gleich sagt Martin Luther King: I have a dream. Wann?|Am 28. August 1963. Den Satz mit dem Traum hatte er nicht im Manuskript.
The Beatles arrive at JFK Airport.jpg|1964|Die Beatles landen zum ersten Mal in New York. In welchem Jahr?|Zwei Tage später sahen 73 Millionen Menschen ihren Auftritt im US-Fernsehen.
Ed White First American Spacewalker - GPN-2000-001180.jpg|1965|Ed White schwebt als erster Amerikaner frei im All. Wann war das?|Er wollte nicht mehr zurück in die Kapsel und nannte es den traurigsten Moment seines Lebens.
10 Soviet Invasion of Czechoslovakia - Flickr - The Central Intelligence Agency.jpg|1968|Panzer in Prag. In welchem Jahr endete der Prager Frühling?|Am 21. August 1968 marschierten Truppen des Warschauer Pakts ein.
NASA-Apollo8-Dec24-Earthrise.jpg|1968|Die Erde geht über dem Mond auf. Wann sah ein Mensch das zum ersten Mal?|Bill Anders drückte an Heiligabend 1968 ab, an Bord von Apollo 8.
A Man on the Moon, AS11-40-5903 (cropped).jpg|1969|Buzz Aldrin auf dem Mond. Der Fotograf spiegelt sich im Visier. Welches Jahr?|Der Fotograf war Neil Armstrong, am 20. Juli 1969.
Woodstock redmond stage.JPG|1969|Schlamm, Gitarren und 400.000 Hippies: Woodstock. Wann war das?|Gerechnet hatte man mit etwa 50.000 Gästen.
Elvis-nixon.jpg|1970|Elvis Presley besucht Präsident Nixon, in Samt und mit Riesengürtel. In welchem Jahr?|Elvis wollte ein Abzeichen der Drogenfahndung haben. Er bekam es.
President Richard Nixon and Premier Chou En-Lai Shake Hands at the Nixons' Arrival in Peking, China - DPLA - 315dbcc0e8b46e1bc678fde12bef9eb8.jpg|1972|Richard Nixon landet als erster US-Präsident in Peking. Wann?|Der Besuch im Februar 1972 beendete 25 Jahre Funkstille zwischen den Ländern.
The Blue Marble, AS17-148-22727.jpg|1972|Die Erde als blaue Murmel, voll beleuchtet. Aus welchem Jahr ist dieses Foto?|Aufgenommen von Apollo 17, dem letzten Flug des Apollo-Programms zum Mond.
NASA Apollo 17 Lunar Roving Vehicle.jpg|1972|Eugene Cernan dreht eine Runde mit dem Mondauto. Wann?|Drei Mondautos stehen bis heute dort oben. Der Schlüssel steckt.
Skylab (SL-4).jpg|1974|Skylab, die erste Raumstation der USA, beim letzten Blick zurück. Welches Jahr?|1979 verglühte sie. Teile fielen auf Australien, und eine Gemeinde schickte der NASA einen Bußgeldbescheid.
MSH80 eruption mount st helens 05-18-80-dramatic-edit.jpg|1980|Der Mount St. Helens bricht aus. Wann flog die Bergspitze weg?|Am 18. Mai 1980 verlor der Vulkan rund 400 Meter Höhe.
Space Shuttle Columbia launching.jpg|1981|Premiere: Das erste Space Shuttle hebt ab. In welchem Jahr?|Am 12. April 1981, genau 20 Jahre nach Gagarins Flug.
Bruce McCandless II during EVA in 1984.jpg|1984|Ein Astronaut schwebt ganz ohne Leine im All, mit Düsenrucksack. Wann traute er sich das?|Bruce McCandless entfernte sich knapp 100 Meter vom Shuttle.
Berlinermauer.jpg|1986|Die Berliner Mauer, bunt auf der einen Seite, leer auf der anderen. Aus welchem Jahr ist das Foto?|Aufgenommen am Bethaniendamm in Kreuzberg, drei Jahre bevor sie fiel.
West and East Germans at the Brandenburg Gate in 1989.jpg|1989|Menschen stehen auf der Mauer vor dem Brandenburger Tor. Welches Jahr?|Geöffnet wurde die Grenze am Abend des 9. November 1989.
Pale Blue Dot.png|1990|Der winzige helle Punkt ist die Erde, gesehen aus sechs Milliarden Kilometern. Wann fotografierte Voyager 1 sie?|Am Valentinstag 1990. Danach wurde die Kamera für immer abgeschaltet.
Eagle nebula pillars.jpg|1995|Die Säulen der Schöpfung, aufgenommen von Hubble. In welchem Jahr entstand das Original?|2022 hat das James-Webb-Teleskop dieselbe Stelle noch einmal fotografiert.
Reichstagchristo010.jpg|1995|Christo und Jeanne-Claude haben den Reichstag eingepackt. Wann?|Rund 100.000 Quadratmeter Stoff, fünf Millionen Besucher, zwei Wochen lang.
US Airways Flight 1549 (N106US) after crashing into the Hudson River (crop 2).jpg|2009|Passagiere stehen auf den Tragflächen im Hudson River. Wann gelang diese Notwasserung?|Alle 155 Menschen an Bord überlebten. Schuld waren Wildgänse.
US President Barack Obama taking his Oath of Office - 2009Jan20.jpg|2009|Barack Obama legt den Amtseid ab. In welchem Jahr?|Wegen eines Versprechers musste der Eid am nächsten Tag wiederholt werden.
Macaca nigra self-portrait large.jpg|2011|Ein Affe hat sich die Kamera geschnappt und ein Selfie gemacht. Wann?|Danach stritten Gerichte jahrelang, wem das Bild gehört. Dem Affen jedenfalls nicht.
Obama and Biden await updates on bin Laden.jpg|2011|Anspannung im Situation Room des Weißen Hauses. In welchem Jahr?|Am 1. Mai 2011 verfolgte die US-Regierung den Einsatz gegen Osama bin Laden.
Usain Bolt 2012 Olympics 1.jpg|2012|Usain Bolt bei Olympia in London. Welches Jahr?|Er gewann dort wieder Gold über 100, 200 und 4 mal 100 Meter.
Germany and Argentina face off in the final of the World Cup 2014 -2014-07-13 (6).jpg|2014|WM-Finale Deutschland gegen Argentinien in Rio. In welchem Jahr traf Götze?|1:0 nach Verlängerung. Mach ihn! Er macht ihn!
Curiosity Self-Portrait at 'Big Sky' Drilling Site.jpg|2015|Der Rover Curiosity macht ein Selfie auf dem Mars. Aus welchem Jahr ist dieses hier?|Zusammengesetzt aus Dutzenden Einzelbildern, der Kameraarm ist herausgerechnet.
Pluto in True Color - High-Res.png|2015|Pluto, so scharf wie nie zuvor. Wann flog die Sonde New Horizons vorbei?|Neuneinhalb Jahre Anflug, dann war sie in wenigen Stunden vorbei.
Black hole - Messier 87 crop max res.jpg|2019|Das erste Bild eines Schwarzen Lochs. Wann wurde es veröffentlicht?|Acht Radioteleskope auf der ganzen Welt wurden dafür zusammengeschaltet.
Incendie Notre Dame de Paris.jpg|2019|Notre-Dame in Paris brennt. In welchem Jahr?|Am 15. April 2019. Wiedereröffnet wurde die Kathedrale im Dezember 2024.
Ever Given in Suez Canal viewed from ISS (cropped) 3 to 2.jpg|2021|Ein Schiff, ein Kanal, ein Problem. Wann steckte die Ever Given fest?|Sechs Tage lang blockierte sie den Suezkanal, und die Welt machte Memes.
Mars helicopter on sol 46.png|2021|Der kleine Hubschrauber Ingenuity steht auf dem Mars. In welchem Jahr flog er zum ersten Mal?|Geplant waren fünf Flüge. Es wurden 72.
Webb's First Deep Field.jpg|2022|Tausende Galaxien auf einem Fleck Himmel, so groß wie ein Sandkorn. Wann zeigte die NASA dieses Webb-Bild?|Es war das erste Farbbild des James-Webb-Teleskops, vorgestellt am 11. Juli 2022.
Rosa Parks being fingerprinted by Deputy Sheriff D.H. Lackey after being arrested on February 22, 1956, during the Montgomery bus boycott.jpg|1956|Während des Busboykotts in Montgomery werden Rosa Parks auf diesem Foto Fingerabdrücke abgenommen. Aus welchem Jahr stammt das Bild?|Die Aufnahme entstand am 22. Februar. Parks hatte sich im Dezember des Vorjahres geweigert, ihren Platz im Bus zu räumen.
John Glenn in front of the Friendship 7.jpg|1962|John Glenn steht vor seiner Raumkapsel Friendship Seven. In welchem Jahr umrundete er als erster US-Amerikaner die Erde?|Glenn absolvierte am 20. Februar drei Erdumrundungen.
Apollo 13 Astronauts on the U.S.S. Iwo Jima - GPN-2002-000054.jpg|1970|Die Besatzung von Apollo dreizehn ist nach der Notwasserung in Sicherheit. Wann kehrte die Mission zur Erde zurück?|Die Landung auf dem Mond wurde nach der Explosion eines Sauerstofftanks abgebrochen.
Sydney Ferry KOSCIUSKO passing the newly opened Opera House in Sydney Cove Circular Quay 25 Oct 1973.jpg|1973|Eine Fähre zieht am gerade eröffneten Opernhaus von Sydney vorbei. In welchem Jahr wurde es eingeweiht?|Königin Elisabeth die Zweite eröffnete das Opernhaus am zwanzigsten Oktober.
STS-31 Hubble Space Telescope (HST) drifts away from Discovery's RMS.jpg|1990|Das Weltraumteleskop Hubble wird aus der Discovery ausgesetzt. In welchem Jahr brachte das Shuttle Hubble ins All?|Die Discovery startete am 24. April, am nächsten Tag wurde Hubble ausgesetzt.
Tim Berners-Lee's computer at CERN.jpg|1989|Auf einem solchen NeXT-Rechner lief später der erste Webserver. Wann legte Tim Berners-Lee dem CERN seinen ersten Vorschlag für das World Wide Web vor?|Der erste Vorschlag stammt vom März 1989. Der erste Server lief Ende 1990.
Lighting of the Rio Olympic Games cauldron (28212171183).jpg|2016|Das olympische Feuer wird im Maracanã in Rio de Janeiro entzündet. In welchem Jahr fanden diese Sommerspiele statt?|Der frühere Marathonläufer Vanderlei de Lima entzündete das Feuer bei der Eröffnungsfeier.`;
function card(id, file, year, prompt, note, themes){
  const answer=Number(year);
  if(!file||!prompt||!note||!Number.isInteger(answer)||answer<RANGE[0]||answer>RANGE[1])throw Error('Ungültige Zeitfrage: '+id);
  return {id,type:'time',category:'Zeitreise',prompt,answer,unit:'Jahr',note,photo:{file},...(themes?{themes}:{})};
}
const questions=raw.split('\n').map((line,i)=>card('time-'+i,...line.split('|')));
for(const [prefix,raw] of [['time-r4-',require('./time-round4-questions')],['time-themes-',require('./time-theme-questions')],['time-fill-',require('./time-fill-questions')],['time-knowledge-',require('./time-knowledge-questions')],['time-knowledge-r2-',require('./time-knowledge-round2-questions')]]){
  for(const [i,line] of raw.split('\n').entries()){
    const [themes,year,file,prompt,note]=line.split('|');
    questions.push(card(prefix+i,file,year,prompt,note,themes.split(',')));
  }
}
const validGuess=n=>Number.isInteger(n)&&n>=RANGE[0]&&n<=RANGE[1];
module.exports={questions,RANGE,validGuess};
