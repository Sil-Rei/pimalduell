'use strict';

const {THEMES}=require('./themes');
// Lobby category | prompt | answer | unit | reveal.
const raw=`wissen|Wie viel Grad beträgt näherungsweise die Neigung der Erdachse gegenüber der Senkrechten auf der Erdbahnebene?|23.4|Grad|Der Winkel liegt zurzeit bei ungefähr 23,4 Grad.
wissen|Wie viele Millimeter misst die kurze Kante eines DIN-A-drei-Blattes?|297|mm|A3 misst 297 mal 420 Millimeter.
wissen|Wie viele Millimeter misst die lange Kante eines DIN-A-fünf-Blattes?|210|mm|A5 misst 148 mal 210 Millimeter.
wissen|Wie viele Kanten hat ein reguläres Dodekaeder?|30|Kanten|Seine zwölf Flächen sind regelmäßige Fünfecke.
de|Seit welchem Jahr zählt das Schweriner Residenzensemble zum UNESCO-Welterbe?|2024|Jahr|Zum Ensemble gehört das Schweriner Schloss.
de|In welchem Jahr wurde Kurt Georg Kiesinger erstmals Bundeskanzler?|1966|Jahr|Er führte die erste Große Koalition auf Bundesebene.
de|In welchem Jahr wurde das Fagus-Werk in Alfeld in die UNESCO-Welterbeliste aufgenommen?|2011|Jahr|Die Fabrik ist für ihre frühe Glas- und Stahlarchitektur bekannt.
de|In welchem Jahr nahm die Deutsche Bahn den regulären ICE-Verkehr auf?|1991|Jahr|Der planmäßige Verkehr begann im Juni.
de|Wie viele Stationen hat die Berliner U-Bahnlinie U neun einschließlich Osloer Straße und Rathaus Steglitz?|18|Stationen|Die Linie hat unter anderem Halte am Zoologischen Garten und am Bundesplatz.
de|Wie viele Stationen hat die Berliner U-Bahnlinie U fünf einschließlich Hauptbahnhof und Hönow?|26|Stationen|Die verlängerte Strecke durch die historische Mitte wurde 2020 eröffnet. Die Station Museumsinsel folgte 2021.
pop|In welchem Jahr erschien der erste Band von Don Quijote?|1605|Jahr|Der zweite Teil erschien 1615.
pop|In welchem Jahr wurde das Studioalbum Violator von Depeche Mode erstmals veröffentlicht?|1990|Jahr|Zu den Titeln darauf zählt Enjoy the Silence.
pop|In welchem Jahr gewann Sky Team den Hauptpreis Spiel des Jahres?|2024|Jahr|Das Spiel stammt von Luc Rémond.
pop|Wie viele klassische Karten hat ein französisches Standardblatt ohne Joker?|52|Karten|Vier Farben mit je dreizehn Karten.
pop|Wie viele Felder bilden ein klassisches Scrabble-Spielbrett?|225|Felder|Es hat fünfzehn Reihen und fünfzehn Spalten.
stream|In welchem Jahr begann Twitch als eigenständige Streamingplattform unter diesem Namen?|2011|Jahr|Twitch ging aus Justin.tv hervor.
stream|In welchem Jahr ging Vimeo erstmals online?|2004|Jahr|Die Plattform ist damit älter als YouTube.
stream|Mit wie vielen Hertz wird der Ton bei professionellem Videoton typischerweise abgetastet?|48000|Hertz|Der übliche Standard für Videoton beträgt 48 Kilohertz.
stream|Wie viele Pixel breit ist ein übliches Full-HD-Videobild?|1920|Pixel|Full HD entspricht 1920 mal 1080 Pixel.
stream|Wie viele Pixel hoch ist das Fernsehformat 4K UHD?|2160|Pixel|Ein Bild im Format UHD hat 3840 mal 2160 Pixel.
stream|Wie viele Bytes umfasst ein Kibibyte?|1024|Bytes|Kibi ist die Vorsilbe für die binäre Zweierpotenz.
serien|In welchem Jahr begann die ursprüngliche Serie Twin Peaks ihre US-Ausstrahlung?|1990|Jahr|Der Pilot lief im April 1990 bei ABC.
serien|In welchem Jahr lief die erste Folge von Xena in den USA?|1995|Jahr|Die Serie entstand als Ableger von Hercules.
serien|Wie viele Episoden hat die erste Staffel von The Good Place?|13|Folgen|Die Serie startete 2016 bei NBC.
serien|Wie viele Episoden wurden insgesamt für Firefly produziert, einschließlich der zunächst nicht bei Fox gezeigten Folgen?|14|Folgen|Zur Serienfortsetzung entstand später der Kinofilm Serenity.
serien|Wie viele Staffeln hat die US-Serie New Girl insgesamt?|7|Staffeln|Die siebte Staffel lief 2018.
serien|In welchem Jahr lief die erste Folge von Schitt’s Creek in Kanada?|2015|Jahr|Die Serie startete beim kanadischen Sender CBC.
filme|In welchem Jahr gewann Spotlight bei der Oscarverleihung als bester Film?|2016|Jahr|Der Film lief bereits 2015 im Kino.
filme|In welchem Jahr erschien der erste Kinofilm Spider-Man mit Tobey Maguire?|2002|Jahr|Sam Raimi führte bei der Trilogie Regie.
filme|Wie viele reguläre Bond-Kinofilme der Eon-Reihe hat Pierce Brosnan als James Bond gedreht?|4|Filme|GoldenEye, Der Morgen stirbt nie, Die Welt ist nicht genug und Stirb an einem anderen Tag.
filme|In welchem Jahr startete die erste Zeichentrickfassung von 101 Dalmatiner von Disney im Kino?|1961|Jahr|Die Realfilmadaption erschien 1996.
gaming|In welchem Jahr erschien Super Mario Kart erstmals für das Super Famicom in Japan?|1992|Jahr|Der nordamerikanische Start folgte ebenfalls 1992.
gaming|Welche Nummer hat Chelast im Nationalen Pokédex?|387|Pokédex-Nr.|Es ist der Pflanzen-Starter aus Sinnoh.
gaming|Wie viele Pokémon kann eine normale Kampfmannschaft in Pokémon Rot oder Blau höchstens gleichzeitig mitführen?|6|Pokémon|Weitere gefangene Pokémon gehen ins Lagersystem.
gaming|In welchem Jahr erschien The Legend of Zelda The Wind Waker zuerst in Japan?|2002|Jahr|Nordamerika und Europa folgten 2003.
gaming|Wie viele Fahrzeuge stehen im Standardformat von Rocket League insgesamt gleichzeitig auf dem Feld?|6|Spieler|Im Standardformat spielen drei gegen drei.
sport|Wie viele Minuten dauert eine reguläre Spielzeit im Erwachsenen-Hallenhandball ohne Halbzeitpause?|60|Minuten|Sie besteht aus zwei Halbzeiten von jeweils dreißig Minuten.
sport|Welche maximale Punktzahl ist beim Snooker in einem regulären Frame ohne Free Ball mit einem einzigen Break möglich?|147|Punkte|Fünfzehn Rote mit Schwarz und anschließend alle Farben ergeben 147.
sport|Wie viele Meter ist das Spielfeld beim Erwachsenen-Hallenhandball in der Regel breit?|20|Meter|Das Hallenspielfeld misst vierzig mal zwanzig Meter.
sport|Wie hoch ist das Netz beim Hallenvolleyball der Männer in der Feldmitte nach FIVB-Regeln?|243|cm|Beim Frauenwettbewerb beträgt die Höhe 224 Zentimeter.
sport|Wie lang ist ein olympisches Schwimmbecken auf der Langbahn?|50|Meter|Ein Kurzbahnbecken misst 25 Meter.
sport|Wie viele Würfe kann eine Person beim Zehn-Pin-Bowling in einem kompletten Spiel höchstens machen, inklusive aller Würfe im zehnten Frame?|21|Würfe|Neun Frames mit je zwei Würfen und drei Würfe im letzten Frame ergeben 21.`;
module.exports=raw.split('\n').map((line,i)=>{
  const [theme,prompt,answer,unit,note]=line.split('|');
  return {id:'estimate-r2-'+i,themes:[theme],category:THEMES[theme],prompt,answer:Number(answer),unit,note};
});
