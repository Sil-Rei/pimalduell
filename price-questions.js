'use strict';
// Preise mit festem Bezug: Startpreis, Auktionsergebnis oder dokumentierte Kosten.
// Format: Name | Beschreibung | Preis | Einheit | Auflösung | Bild (Artikel oder File:Name)
const raw = `Das allererste iPhone|Apples erstes Smartphone mit 8 GB Speicher. Kein App Store, kein Kopieren und Einfügen. US-Startpreis 2007.|599|US-Dollar|Schon zwei Monate später senkte Apple den Preis auf 399 Dollar.|File:Original iPhone docked.jpg
Macintosh|Apples Kultrechner mit 128 KB Arbeitsspeicher und Maus. US-Startpreis 1984.|2495|US-Dollar|Nach heutiger Kaufkraft wären das weit über 7.000 Dollar.|Macintosh 128K
Apple Lisa|Bürocomputer mit grafischer Oberfläche, benannt nach der Tochter von Steve Jobs. US-Startpreis 1983.|9995|US-Dollar|Ein Riesenflop. Restbestände landeten auf einer Mülldeponie in Utah.|Apple Lisa
Apple I|Der erste Apple-Computer, eine nackte Platine zum Selberbauen. Ladenpreis 1976.|666.66|US-Dollar|Steve Wozniak mochte einfach wiederholte Ziffern.|Apple I
Commodore 64|Der meistverkaufte Heimcomputer aller Zeiten. US-Startpreis 1982.|595|US-Dollar|Innerhalb eines Jahres fiel der Preis auf unter 300 Dollar.|Commodore 64
IBM PC 5150|Der Urahn aller Windows-Rechner. Grundpreis 1981, ohne Bildschirm und ohne Laufwerk.|1565|US-Dollar|Mit brauchbarer Ausstattung kostete er schnell das Doppelte.|File:Ibm pc 5150.jpg
Motorola DynaTAC 8000X|Das erste Handy im Handel. 30 Minuten Gesprächszeit, danach zehn Stunden laden. US-Preis 1984.|3995|US-Dollar|Fast 800 Gramm schwer. Der Spitzname war Knochen.|DynaTAC
iPod, erste Generation|1.000 Songs in der Hosentasche, 5 GB Festplatte. US-Startpreis 2001.|399|US-Dollar|In Foren hieß es damals: Zu teuer, das wird nichts.|IPod
PlayStation 3|Sonys Konsole mit 60 GB und Blu-ray-Laufwerk. Startpreis in Deutschland 2007.|599|Euro|Der Preis wurde zum Meme, und Sony legte trotzdem bei jedem Gerät drauf.|PlayStation 3
PlayStation 4|Sonys Konsole von 2013. Startpreis in Deutschland.|399|Euro|Genau 100 Euro billiger als die Xbox One.|PlayStation 4
PlayStation 2|Die meistverkaufte Konsole überhaupt. US-Startpreis 2000.|299|US-Dollar|Mehr als 155 Millionen Stück gingen weg.|PlayStation 2
Super Nintendo|16 Bit, Super Mario World lag bei. US-Startpreis 1991.|199|US-Dollar|Fast 50 Millionen Geräte verkaufte Nintendo weltweit.|Super Nintendo Entertainment System
Virtual Boy|Nintendos 3D-Konsole, alles in Rot und Schwarz. Bekannt für Kopfschmerzen. US-Startpreis 1995.|179.95|US-Dollar|Nach weniger als einem Jahr wurde sie eingestellt.|Virtual Boy
Nintendo Wii|Konsole mit Bewegungssteuerung, Wii Sports lag bei. Startpreis in Deutschland 2006.|249|Euro|Kaputte Fernseher durch fliegende Fernbedienungen waren nicht inbegriffen.|Wii
Sega Dreamcast|Segas letzte Konsole mit eingebautem Modem. US-Startpreis 1999.|199|US-Dollar|Schon 2001 war Schluss, seitdem macht Sega nur noch Spiele.|File:Dreamcast-Console-Set.jpg
Neo Geo AES|Echte Spielhallentechnik fürs Wohnzimmer, der Rolls-Royce der Konsolen. US-Preis 1991 im Gold-Paket.|649.99|US-Dollar|Einzelne Spiele kosteten noch einmal rund 200 Dollar.|Neo Geo
3DO|Konsole mit CD-Laufwerk, das Time Magazine kürte sie zum Produkt des Jahres. US-Startpreis 1993.|699|US-Dollar|Der Preis hat sie erledigt.|3DO
Erste Xbox|Microsofts erste Konsole mit dem riesigen Controller. US-Startpreis 2001.|299|US-Dollar|Den großen Controller nannten Fans The Duke.|Xbox (console)
Nokia N-Gage|Halb Handy, halb Konsole. Zum Telefonieren hielt man es hochkant ans Ohr. US-Startpreis 2003.|299|US-Dollar|Nach zwei Wochen gab es bei manchen Händlern schon 100 Dollar Rabatt.|N-Gage
Google Glass|Brille mit Kamera und Mini-Display, die Explorer Edition für Entwickler. US-Preis 2013.|1500|US-Dollar|Träger bekamen den Spitznamen Glassholes.|Google Glass
Raspberry Pi Model B|Kompletter Computer im Scheckkartenformat. Startpreis 2012.|35|US-Dollar|Am ersten Tag brachen die Webshops zusammen.|Raspberry Pi
Steam Deck|Handheld-PC von Valve in der kleinsten Version mit 64 GB. Startpreis in Deutschland.|419|Euro|Bei der Vorbestellung war er innerhalb von Minuten auf Monate ausverkauft.|Steam Deck
Segway|Der Roller, der angeblich Städte verändern sollte. Verkaufsstart 2002.|4950|US-Dollar|Geplant waren 10.000 Stück pro Woche. In sechs Jahren wurden es rund 30.000.|Segway
Tamagotchi|Digitales Küken, das stirbt, wenn man im Unterricht nicht aufpasst. US-Startpreis 1997.|17.99|US-Dollar|In den ersten drei Tagen waren in New York 30.000 Stück weg.|Tamagotchi
Ford Model T Touring|Das Auto, das die Welt motorisierte. US-Startpreis 1908.|850|US-Dollar|Durch das Fließband kostete er in den Zwanzigern keine 300 Dollar mehr.|Ford Model T
DeLorean DMC-12|Flügeltüren und Edelstahl, bekannt als Zeitmaschine. US-Listenpreis 1981.|25000|US-Dollar|Gebaut wurden nur rund 9.000 Stück, dann war die Firma pleite.|DMC DeLorean
Porsche 918 Spyder|Hybrid-Supersportler mit 887 PS. Grundpreis in Deutschland 2013.|768026|Euro|Gebaut wurden genau 918 Stück.|Porsche 918 Spyder
McLaren F1|Drei Sitze, Motorraum mit Blattgold, über 380 km/h. Neupreis 1994 in Großbritannien.|540000|Britische Pfund|Rowan Atkinson fuhr seinen zweimal zu Schrott und verkaufte ihn später für 8 Millionen.|McLaren F1
Bugatti Chiron|1.500 PS aus 16 Zylindern. Netto-Grundpreis zum Start 2016.|2.4|Millionen Euro|Ein Satz Reifen kostet so viel wie ein Kleinwagen.|Bugatti Chiron
Ferrari 250 GTO|Einer von nur 36. Versteigert 2018 in Monterey.|48.4|Millionen US-Dollar|Damals das teuerste je versteigerte Auto.|Ferrari 250 GTO
Mercedes 300 SLR Uhlenhaut-Coupé|Rennwagen-Coupé von 1955, es gibt nur zwei. Das Foto zeigt die offene Rennversion. Versteigert 2022.|135|Millionen Euro|Das teuerste Auto der Welt. Mit dem Geld gründete Mercedes einen Stipendienfonds.|Mercedes-Benz 300 SLR
Der Schrei|Eine der vier Versionen von Edvard Munch, versteigert 2012. Das Foto zeigt die bekannteste davon.|119.9|Millionen US-Dollar|Damals das teuerste je versteigerte Kunstwerk.|The Scream
Bildnis des Dr. Gachet|Vincent van Gogh porträtiert seinen Arzt. Versteigert 1990.|82.5|Millionen US-Dollar|Van Gogh selbst verkaufte zu Lebzeiten kaum ein Bild.|Portrait of Dr. Gachet
Adele Bloch-Bauer I|Gustav Klimts goldenes Porträt. Verkauft 2006 nach New York.|135|Millionen US-Dollar|Vorher hatte die Erbin das Bild in einem langen Rechtsstreit von Österreich zurückbekommen.|Portrait of Adele Bloch-Bauer I
Dame mit Fächer|Klimts letztes Porträt, es stand bei seinem Tod noch auf der Staffelei. Versteigert 2023 in London.|85.3|Millionen Britische Pfund|Das teuerste Kunstwerk, das je in Europa versteigert wurde.|Lady with a Fan (Klimt)
T-Rex Stan|Elf Meter langes, fast vollständiges Skelett. Versteigert 2020.|31.8|Millionen US-Dollar|Geschätzt war er auf höchstens acht Millionen.|Stan (dinosaur)
T-Rex Sue|Das vollständigste T-Rex-Skelett seiner Zeit. Versteigert 1997 an ein Museum in Chicago.|8.36|Millionen US-Dollar|Mitbezahlt haben das McDonald's und Disney.|Sue (dinosaur)
Inverted Jenny|Briefmarke von 1918, das Flugzeug ist falsch herum gedruckt. Versteigert 2023.|2|Millionen US-Dollar|Aufgedruckter Wert: 24 Cent.|Inverted Jenny
British Guiana 1c Magenta|Ein achteckiges Stück Papier von 1856, die einzige Marke ihrer Art. Versteigert 2014.|9.48|Millionen US-Dollar|Gefunden hat sie ein zwölfjähriger Junge, er verkaufte sie für sechs Schilling.|British Guiana 1c magenta
Double Eagle von 1933|US-Goldmünze mit 20 Dollar Nennwert, nie offiziell ausgegeben. Versteigert 2021.|18.9|Millionen US-Dollar|Fast die ganze Auflage wurde eingeschmolzen.|1933 double eagle
Honus-Wagner-Karte T206|Baseballkarte von 1909, lag damals Zigaretten bei. Versteigert im August 2021.|6.6|Millionen US-Dollar|Wagner ließ die Produktion stoppen, deshalb gibt es so wenige.|T206 Honus Wagner
Codex Leicester|72 Seiten Notizen von Leonardo da Vinci in Spiegelschrift. 1994 ersteigert von Bill Gates.|30.8|Millionen US-Dollar|Gates ließ Seiten daraus als Bildschirmschoner für Windows verteilen.|Codex Leicester
Lady Blunt|Fast ungespielte Stradivari-Geige von 1721. Versteigert 2011.|15.9|Millionen US-Dollar|Der Erlös ging an die Erdbebenhilfe in Japan.|Lady Blunt Stradivarius
Urlaub auf der ISS|Dennis Tito flog 2001 als erster Weltraumtourist zur Raumstation. Was zahlte er für acht Tage?|20|Millionen US-Dollar|Frühstück inklusive. Die NASA war strikt dagegen.|Dennis Tito
Space Shuttle Endeavour|Baukosten der Raumfähre, die Ersatz für die Challenger war.|1.7|Milliarden US-Dollar|Gebaut wurde sie zum Teil aus Ersatzteilen.|Space Shuttle Endeavour
James-Webb-Teleskop|Entwicklung, Start und fünf Jahre Betrieb zusammen.|10|Milliarden US-Dollar|Ursprünglich geplant war rund eine Milliarde.|James Webb Space Telescope
Alaska|Die USA kauften es 1867 dem russischen Zaren ab. Alles zusammen.|7.2|Millionen US-Dollar|Etwa zwei Cent pro Acre. Zeitungen nannten es Sewards Kühlschrank.|Alaska Purchase
Louisiana|Ein Gebiet von New Orleans bis fast nach Kanada, 1803 von Napoleon verkauft.|15|Millionen US-Dollar|Die USA verdoppelten damit ihre Fläche.|Louisiana Purchase
Schloss Neuschwanstein|Baukosten des Märchenschlosses von König Ludwig dem Zweiten.|6.18|Millionen Mark|Geplant war gut die Hälfte. Der König war am Ende hoch verschuldet.|Neuschwanstein Castle
Berliner Fernsehturm|Baukosten in der DDR, Eröffnung 1969.|132|Millionen Mark der DDR|Veranschlagt waren rund 33 Millionen.|Fernsehturm Berlin
Elbphilharmonie|Hamburgs Konzerthaus am Hafen, Gesamtkosten bei der Eröffnung 2017.|866|Millionen Euro|Die erste Machbarkeitsstudie ging von 186 Millionen aus.|Elbphilharmonie
Burj Khalifa|Das höchste Gebäude der Welt, 828 Meter. Baukosten.|1.5|Milliarden US-Dollar|Zum Fensterputzen braucht ein Team rund drei Monate.|Burj Khalifa
Golden Gate Bridge|Baukosten bei der Eröffnung 1937.|35|Millionen US-Dollar|Fertig vor dem Zeitplan und unter dem Budget. Das gibt es also wirklich.|Golden Gate Bridge
Eiffelturm|Baukosten 1889.|7.8|Millionen Franc|Nach einem Jahr waren die Kosten durch Eintrittsgelder fast wieder drin.|Eiffel Tower
Neymar|Ablöse beim Wechsel vom FC Barcelona zu Paris Saint-Germain 2017.|222|Millionen Euro|Bis heute der teuerste Transfer der Fußballgeschichte.|Neymar
Cristiano Ronaldo|Ablöse beim Wechsel von Manchester United zu Real Madrid 2009.|94|Millionen Euro|In neun Jahren schoss er 450 Tore. Hat sich gelohnt.|Cristiano Ronaldo
Mona Lisa|Versicherungswert, als sie 1962 auf US-Tournee ging.|100|Millionen US-Dollar|Der Louvre sparte sich die Prämie und gab das Geld lieber für Wachleute aus.|Mona Lisa
Big Mac|Preis in den USA, als er dort 1967 zum ersten Mal verkauft wurde.|0.45|US-Dollar|Erfunden hat ihn ein Filialleiter in Pennsylvania.|Big Mac
Disneyland|Eintritt für Erwachsene bei der Eröffnung 1955. Fahrten kosteten extra.|1|US-Dollar|Am ersten Tag kamen Tausende mit gefälschten Tickets.|Disneyland
Deutschlandticket|Monatspreis beim Start im Mai 2023.|49|Euro|Die Idee kam vom 9-Euro-Ticket im Sommer davor.|Deutschlandticket
Magnavox Odyssey|Die erste Spielkonsole überhaupt. Sie hatte keinen Ton, Punkte zählte man auf Papier. US-Preis 1972.|99.95|US-Dollar|Mitgeliefert wurden Folien, die man auf den Fernseher klebte.|Magnavox Odyssey
Kopi Luwak|Kaffee aus Bohnen, die eine Schleichkatze gegessen und wieder ausgeschieden hat. Üblicher Ladenpreis pro Kilo, grobe Hausnummer.|220|Euro|Je nach Quelle rund 200 bis 250 Euro. Tierschützer raten vom Kauf ab.|Kopi luwak
Polaroid SX-70|Klappbare Sofortbildkamera in Leder und Chrom. US-Startpreis 1972.|180|US-Dollar|Andy Warhol hatte seine praktisch immer dabei.|Polaroid SX-70
Walkman TPS-L2|Der erste Walkman von Sony, mit zwei Kopfhörerbuchsen. Startpreis in Japan 1979.|33000|Yen|Umgerechnet damals rund 150 Dollar. Sony rechnete mit 5.000 Stück im Monat und verkaufte 30.000.|File:Original Sony Walkman TPS-L2.JPG
MacBook Air, erste Generation|Apple stellte das ultradünne Notebook 2008 vor. Gesucht ist der damalige US-Startpreis des Basismodells.|1799|US-Dollar|Das Basismodell kam mit einer 80-GB-Festplatte. Die Variante mit SSD war teurer.|File:MacBook Air 1b.jpg
iPad, erste Generation|Apple brachte das erste iPad 2010 in den USA auf den Markt. Was kostete das Wi-Fi-Modell mit 16 GB zum Start?|499|US-Dollar|Die Modelle mit Mobilfunk waren teurer und folgten später im selben Monat.|File:IPad First Gen.jpg
Xbox 360, Komplettpaket von 2005|Gesucht ist der US-Startpreis des weißen Modells mit 20-GB-Festplatte und kabellosem Controller.|399.99|US-Dollar|Das günstigere Core System ohne Festplatte kostete 299,99 Dollar.|File:Xbox-360-Pro-wController.jpg
PlayStation 5 mit Laufwerk|Die erste PlayStation 5 erschien 2020 in den USA. Gesucht ist der Startpreis der Variante mit Ultra-HD-Blu-ray-Laufwerk.|499.99|US-Dollar|Die Digital Edition ohne Laufwerk startete bei 399,99 Dollar.|File:PlayStation 5 and DualSense.jpg
PlayStation VR2|Die VR-Brille für die PlayStation 5 erschien im Februar 2023. Was war der US-Startpreis ohne Spielbundle?|549.99|US-Dollar|Zum Standardpaket gehörten die beiden Sense-Controller und Stereokopfhörer.|File:PlayStation VR2.jpg
Nintendo Switch 2|Was kostete die Konsole beim US-Start im Juni 2025 ohne Mario-Kart-Bundle?|449.99|US-Dollar|Das Paket mit Mario Kart World war 50 Dollar teurer.|File:Nintendo Switch 2-Konsole VR 20250606.png`;
const questions = raw.split('\n').map((line,i)=>{
  const [name,desc,price,unit,note,image]=line.split('|');const answer=Number(price);
  if(!name||!desc||!unit||!note||!image||!(answer>0))throw Error('Ungültige Preisfrage: '+line);
  return {id:'price-'+i,type:'price',category:'Preis raten',prompt:name,desc,answer,unit,note,photo:image.startsWith('File:')?{file:image.slice(5)}:{title:image}};
});
module.exports={questions};
