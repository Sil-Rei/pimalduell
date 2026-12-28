'use strict';

// Lobby category | stake topic, then difficulty, prompt, answer and three distractors.
const raw=`#wissen|Wolken und Wetter
1|Woraus besteht Hagel?|Aus Eis|Aus verdichtetem Staub|Aus Wassertropfen ohne Eis|Aus Mineralpulver
2|Welche Bedingung muss für Nebel am Boden im Wesentlichen erfüllt sein?|Die bodennahe Luft ist nahezu wasserdampfgesättigt|Die Luftfeuchtigkeit liegt stets unter zehn Prozent|Der Luftdruck fällt unter tausend Hektopascal|Der Wind weht aus Norden
2|Was bezeichnet die Albedo einer Oberfläche?|Anteil des einfallenden Lichts, den sie zurückwirft|Temperatur im Schatten|Masse ihres Wasserdampfs|Dauer ihres Sonnenscheins
3|Wie nennt man eine Wetterschichtung, bei der die Temperatur mit der Höhe erst einmal zunimmt?|Inversion|Konvektion|Advektion|Sublimation
3|Welcher Temperaturwert beschreibt, wann bei gleichbleibender Feuchte Kondensation einsetzt?|Taupunkt|Gefrierpunkt|Siedepunkt|Schmelzpunkt
#wissen|Licht und Wahrnehmung
1|Welche der vier Farben liegt im sichtbaren Spektrum bei der längsten Wellenlänge?|Rot|Blau|Violett|Grün
2|Was misst ein Refraktometer?|Brechungsindex|Windgeschwindigkeit|Schalldruck|Magnetfeldstärke
2|Was passiert bei der additiven Mischung aus rotem und grünem Licht?|Es erscheint gelb|Es erscheint violett|Es erscheint schwarz|Es erscheint blau
3|Welcher Effekt erklärt die dunklen und hellen Streifen bei einem Doppelspaltversuch mit Licht?|Interferenz|Fluoreszenz|Photooxidation|Thermische Konvektion
3|Was ist ein Prisma in der Optik typischerweise?|Ein lichtdurchlässiger Körper mit nicht parallelen Grenzflächen|Ein besonders flacher Spiegel|Eine Lochblende mit Regelung|Ein Sensor zur Lichtmessung
#de|Deutsche Bahn und Bahnsteige
1|Welche Farbe hat die klassische Lackierung eines ICE überwiegend?|Weiß mit rotem Streifen|Schwarz mit gelbem Streifen|Blau mit grünem Streifen|Rot mit schwarzem Streifen
2|Wofür steht die Abkürzung IC bei einem Fernzug?|Intercity|Interregional Club|Inland Corridor|International Connector
2|Wie heißt der Bahnhof unter dem Berliner Hauptbahnhof auf Fahrplänen, wenn die Ebene gemeint ist?|Berlin Hbf tief|Berlin Hbf Süd|Berlin Hbf Tunnel West|Berlin Hbf U6
3|Welche Insel ist durch den Hindenburgdamm per Bahn mit dem Festland verbunden?|Sylt|Föhr|Amrum|Helgoland
3|In welcher Stadt verläuft eine Schwebebahn zu großen Teilen über der Wupper?|Wuppertal|Solingen|Remscheid|Leverkusen
#de|Orte am Wasser
1|In welcher dieser Städte liegt ein Teil der Altstadt an der Donau?|Regensburg|Bamberg|Würzburg|Augsburg
2|Welche Stadt liegt am Zusammenfluss von Mosel und Rhein?|Koblenz|Boppard|Cochem|Rüdesheim
2|Welcher Fluss durchfließt Fulda und Kassel?|Fulda|Werra|Weser|Eder
3|Welche beiden Flüsse bilden in Hann. Münden zusammen die Weser?|Werra und Fulda|Eder und Fulda|Mosel und Saar|Leine und Aller
3|An welchem Fluss liegt das brandenburgische Schwedt?|Oder|Spree|Havel|Ucker
#pop|Spielverlage und Spieltische
1|Wovon gibt es im Standardspiel Memory Paare?|Von gleichen Motiven|Von gleichen Würfelergebnissen|Von den Zahlen eins bis sechs|Von vierfarbigen Spielsteinen
2|Womit baut man in Jenga zu Beginn den Turm?|Mit Holzklötzen|Mit gestapelten Würfeln|Mit Kartenhäusern|Mit Verbindungsklammern
2|Was muss man in Carcassonne meistens platzieren, bevor man eine Figur einsetzt?|Ein Landschaftsplättchen|Eine Zugkarte|Ein Holzplättchen für Straßen|Einen Rohstoffmarker
3|Was passiert in Just One mit identischen Hinweisen auf den Tafeln?|Sie werden aussortiert|Sie zählen doppelt|Sie werden vorgelesen|Sie gehen an die nächste Runde
3|Welches Brettspiel ist nach einem historischen Palastkomplex in Granada benannt?|Alhambra|Azul|Sagrada|El Dorado
#pop|Stimmen auf der Bühne
1|Welche Bezeichnung passt zu einer Person, die ein Orchester mit sichtbaren Zeichen führt?|Dirigent|Souffleur|Requisiteur|Choreograf
2|Wie heißt eine musikalische Nummer für genau zwei Beteiligte?|Duett|Trio|Solo|Quartett
2|Welche der klassischen Männerstimmen liegt am tiefsten?|Bass|Tenor|Countertenor|Bariton
3|Welcher Begriff bezeichnet den wiederkehrenden Grundrhythmus oder das Muster, das ein Stück begleitet?|Ostinato|Kadenz|Legato|Rubato
3|Welches dieser Instrumente verwendet typischerweise ein Doppelrohrblatt?|Oboe|Klarinette|Saxofon|Querflöte
#stream|Aufnahme und Schnitt
1|Wofür ist ein Stativ bei einer Kamera am wichtigsten?|Für eine ruhige Montage|Für mehr Batteriekapazität|Für bessere Farbwiedergabe|Für schnelleres Hochladen
2|Wie heißt ein kurzer Zusatzschnitt, der etwas anderes zeigt als die sprechende Person?|Zwischenschnitt|Gegenton|Bildausschnitt|Schärfezug
2|Was erlaubt ein Teleprompter?|Text möglichst nahe an der Aufnahmelinse abzulesen|Den Bildschirm ins Bild zu projizieren|Das Mikrofon stummzuschalten|Akkus per Funk zu laden
3|Was bedeutet es bei einer Kamera, den Weißabgleich zu setzen?|Den Farbstich der Beleuchtung auszugleichen|Die oberste Helligkeitsgrenze einzustellen|Die Bildrate abzugleichen|Das Audiosignal zu normalisieren
3|Was wird bei der Methode Double System Sound getrennt vom Bild aufgezeichnet?|Ton|Untertitel|Objektivmetadaten|Schnittmarken
#stream|Kompression und Daten
1|Welche Endung gehört typischerweise zu einer gepackten ZIP-Datei?|.zip|.wav|.png|.mp4
2|Warum sieht stark komprimiertes Video nach längerer Übertragung manchmal aus kleinen Rechtecken zusammengesetzt aus?|Der Codec kodiert viele Teile des Bildes in Blöcken|Ein Bildschirm besteht nur aus Tablets|Der Weißabgleich arbeitet in Zeilen|Das Bild wurde ursprünglich um neunzig Grad gedreht
2|Welche Größe steigt bei höherer Bitrate und gleicher Dauer normalerweise?|Datenmenge|Bildbreite|Spielgeschwindigkeit|Tonhöhe
3|Worin unterscheidet sich die Abtastrate von der Bittiefe eines Audiosignals?|Die Rate zählt Proben pro Sekunde, die Tiefe beschreibt die Wertauflösung|Die Rate beschreibt den Pegel, die Tiefe die Dauer des Tons|Die Rate ist der Dateityp, die Tiefe der Codec|Die Rate ist nur für Stereo relevant, die Tiefe nur für Mono
3|Welche Aufgabe hat eine Prüfsumme beim Kopieren einer Videodatei in erster Linie?|Kopierfehler erkennen|Die Datei beim Abspielen beschleunigen|Die Auflösung verändern|Die Lautstärke der Datei einstellen
#serien|Raumschiffe im Fernsehen
1|Welche Serie begleitet die Restflotte der Menschen nach einem Angriff der Zylonen?|Battlestar Galactica|Star Trek Voyager|Babylon 5|The Orville
2|Wie heißt das zentrale Schiff von Mal Reynolds in Firefly?|Serenity|Rocinante|Enterprise|Prometheus
2|Zu welcher Serie gehört das ehemalige Marskriegsschiff Rocinante?|The Expanse|Farscape|Stargate SG-1|Doctor Who
3|Welche Serie beginnt mit einer Flucht des intelligenten Schiffs Moya aus der Gefangenschaft der Peacekeeper?|Farscape|Andromeda|Dark Matter|Earth 2
3|Welche Klasse hat das namensgebende Schiff in Star Trek Voyager?|Intrepid-Klasse|Galaxy-Klasse|Defiant-Klasse|Constitution-Klasse
#serien|Rollen im Klassenzimmer
1|Welcher Lehrer an der Springfield-Grundschule leitet zugleich als Rektor die Schule?|Seymour Skinner|Ned Flanders|Edna Krabappel|Moe Szyslak
2|Welche dieser Serien spielt am Greendale Community College?|Community|New Girl|Happy Endings|Scrubs
2|Welche Schulart steht im Zentrum von Sex Education in den ersten Staffeln?|Weiterführende Schule|Grundschule|Musikhochschule|Abendschule für Erwachsene
3|Welche Figur aus Glee leitet anfangs den Glee-Club als Lehrer?|Will Schuester|Finn Hudson|Kurt Hummel|Sue Sylvester
3|Wie heißt das Internat, an dem Wednesday Addams in der gleichnamigen Serie zur Schule geht?|Nevermore Academy|Blackwell Academy|Greendale Academy|Riverdale High
#filme|Filmtechnik hinter der Kamera
1|Was sorgt für eine langsame Annäherung, ohne dass sich die Kamera bewegt?|Ein Zoom|Eine Kamerafahrt|Ein Ortswechsel|Ein Kameraschwenk um die Hochachse
2|Welches Format ist als relativ großes analoges Kinofilmmaterial bekannt?|70 Millimeter|16 Millimeter|Super 8|Standard 8
2|Was ist ein Schärfenzieher im Filmteam?|Die Person, die die Fokuseinstellung laufend kontrolliert|Die Person, die Requisiten nachschärft|Die Person, die Filmton entrauscht|Die Person, die Stunts absichert
3|Welchen Effekt hat ein Dolly-Zoom typischerweise?|Die Hintergrundperspektive verändert sich, während das Hauptmotiv ähnlich groß bleibt|Alle Konturen werden gleichzeitig unscharf|Schwarzweiß wird farbig|Das Bild spiegelt sich am mittleren Rand
3|Wie heißt eine Montage, bei der Bild und Ton des nächsten Schnitts zeitversetzt einsetzen und der Ton vor dem neuen Bild beginnt?|J-Cut|L-Cut|Jump Cut|Smash Cut
#filme|Filmwege und Zeiträume
1|Wer spielt den ersten Marty McFly im fertigen Film Zurück in die Zukunft von 1985?|Michael J. Fox|Eric Stoltz|Emilio Estevez|Corey Feldman
2|Was ist der fiktive Hauptschauplatz von Das Fenster zum Hof?|Eine Wohnung mit Blick auf einen Innenhof|Ein verlassener Freizeitpark|Ein Bahnhof|Eine Klinik
2|In welchem Film steckt eine Familie wegen des Wetters über weite Strecken in einem Berghotel fest?|Shining|Psycho|A Quiet Place|Predator
3|Welche Geschichte veröffentlichte Akira Kurosawa 1954 über ein Dorf, das sich gegen Räuber verteidigt?|Die sieben Samurai|Rashomon|Yojimbo|Sanjuro
3|Welcher Himmelskörper liegt in Interstellar nahe bei dem Wurmloch, durch das die Endurance fliegt?|Saturn|Mars|Neptun|Venus
#gaming|Knöpfe, Welten und Ausrüstung
1|Welche Ressource gibt Portal zum Auslösen der großen Bodentaster oft in Würfelform aus?|Gewichteter Lagerwürfel|Energieball|Schlüsselkarten|Sprengsatz
2|Welcher Gegenstand erlaubt in Metroid Samus, als Kugel durch enge Gänge zu rollen?|Morph Ball|Screw Attack|Grapple Beam|Varia Suit
2|Wie öffnet man in The Legend of Zelda – Ocarina of Time die Tür der Zeit neben den drei Heiligen Steinen?|Mit der Hymne der Zeit auf der Okarina|Mit einem goldenen Enterhaken|Mit der Hymne der Sonne auf einer Flöte|Mit einem Schlüssel aus dem Wassertempel
3|Welche Waffe aus Super Metroid erlaubt es, sich an bestimmten Punkten wie an einem Seil zu schwingen?|Grapple Beam|Wave Beam|Charge Beam|Ice Beam
3|Was setzt die E.M.M.I.-Einheiten in Metroid Dread normalerweise außer Gefecht?|Omega-Kanone|Morph Ball|Wave Beam|Space Jump
#gaming|Strategie auf dem Raster
1|In welchem Spiel siedelt man typischerweise in der Steinzeit und erforscht spätere Epochen?|Civilization|Celeste|Portal|Tekken
2|Was ist in XCOM ein Fog of War?|Nicht direkt sichtbare Teile der Karte|Ein Rauchangriff auf alle Gegner|Eine Runde ohne Bewegung|Ein Modus mit Zufallswaffen
2|Welche Eigenschaft hat in Heroes of Might and Magic III das Schatzhaus von Rampart im Grundspiel?|Es zahlt Zinsen auf unverbrauchtes Gold|Es erhöht die Bewegung aller Helden|Es verkauft Zauberpunkte|Es liefert Schreine an der Grenze
3|Welches Volk kann in StarCraft II Gebäude typischerweise auf einem Psi-Feld materialisieren?|Protoss|Terraner|Zerg|Xel’Naga
3|Wie viele Nachbarfelder hat eine einzelne Hex-Zelle mitten auf einer Civilization-VI-Karte?|Sechs|Vier|Fünf|Acht
#sport|Tennis und Rückschlagsport
1|Wie viele Punkte hat ein normaler einzelner Ballwechsel im Tischtennis für den Sieger des Ballwechsels?|Einen|Zwei|Drei|Vier
2|Welcher dieser Beläge ist mit Roland Garros traditionell verbunden?|Roter Sandplatz|Naturrasen|Teppich|Blauer Hallenhartplatz
2|Welches Wettkampfgerät ist beim Badminton früher als Federball bekannt?|Shuttlecock|Squashball|Tischtennisball|Puck
3|Wie viele Punkte muss der Sieger eines klassischen Tennis-Tiebreaks mindestens erreichen, wenn er mit zwei Punkten Vorsprung endet?|Sieben|Fünf|Sechs|Neun
3|Wie heißt ein Tennisball, der absichtlich sehr hoch über eine Person am Netz geschlagen wird?|Lob|Volley|Aufschlag|Smash
#sport|Schiedsrichter und Spielfortsetzung
1|Welcher Pfiff beendet beim Fußball üblicherweise die zweite Halbzeit?|Schlusspfiff|Einwurfpfiff|Halbzeitpfiff|Buzzer
2|Welcher Teil einer Schuhsohle soll beim Hallensport typischerweise keine Streifen auf dem Boden hinterlassen?|Abriebfeste Hallensohle|Weicher Stahlstift|Tiefes Nockenprofil|Lange Metallstollen
2|Wie wird beim Fußball fortgesetzt, wenn zuletzt ein angreifender Spieler den Ball berührt und er über die gegnerische Torlinie geht, ohne ein Tor zu sein?|Abstoß|Eckstoß|Einwurf|Schiedsrichterball
3|Wie weit stehen beim klassischen Fußball-Freistoß Gegenspieler üblicherweise mindestens vom Ball entfernt?|Neun Meter fünfzehn|Sieben Meter|Zehn Meter sechzig|Elf Meter
3|Wann kann beim Fußball aus einem unmittelbaren Einwurf ohne weitere Ballberührung ein Tor erzielt werden?|Nie|Immer|Nur aus der eigenen Hälfte|Nur nach einem Foul`;

const capitals=`Connecticut:Hartford;Maine:Augusta;Massachusetts:Boston;New Hampshire:Concord;Rhode Island:Providence;Vermont:Montpelier;New York:Albany;New Jersey:Trenton;Pennsylvania:Harrisburg;Delaware:Dover;Maryland:Annapolis
Ohio:Columbus;Indiana:Indianapolis;Illinois:Springfield;Michigan:Lansing;Wisconsin:Madison;Minnesota:Saint Paul;Iowa:Des Moines;Missouri:Jefferson City
North Dakota:Bismarck;South Dakota:Pierre;Nebraska:Lincoln;Kansas:Topeka;Oklahoma:Oklahoma City;Texas:Austin;Arkansas:Little Rock
Kentucky:Frankfort;Tennessee:Nashville;Mississippi:Jackson;Alabama:Montgomery;Louisiana:Baton Rouge
Virginia:Richmond;West Virginia:Charleston;North Carolina:Raleigh;South Carolina:Columbia;Georgia:Atlanta;Florida:Tallahassee
New Mexico:Santa Fe;Arizona:Phoenix;Utah:Salt Lake City;Colorado:Denver;Wyoming:Cheyenne;Montana:Helena;Idaho:Boise;Nevada:Carson City
Washington:Olympia;Oregon:Salem;Kalifornien:Sacramento;Alaska:Juneau;Hawaii:Honolulu`;

const questions=[];
let theme,topic;
for(const line of raw.split('\n')){
  if(line.startsWith('#')){[theme,topic]=line.slice(1).split('|');continue;}
  const [level,prompt,answer,...wrong]=line.split('|');
  questions.push({id:'all-r3-'+questions.length,level:Number(level),prompt,answer,wrong,topic,themes:[theme]});
}

// All fifty pairs are fixed facts. Neighbors within a region serve as distractors.
for(const region of capitals.split('\n')){
  const pairs=region.split(';').map(pair=>pair.split(':'));
  for(const [i,[state,capital]] of pairs.entries()){
    const wrong=[1,2,3].map(offset=>pairs[(i+offset)%pairs.length][0]);
    questions.push({id:'all-us-capital-'+state.toLowerCase().replaceAll(' ','-'),level:[0,1,2,4,5].includes(i)?2:3,
      template:'us-capital-state',topic:'Hauptstädte der US-Staaten',themes:['wissen'],
      prompt:'Welcher US-Bundesstaat hat '+capital+' als Hauptstadt?',answer:state,wrong});
  }
}
module.exports=questions;
