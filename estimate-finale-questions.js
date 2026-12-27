'use strict';

// Values refer to a fixed standard, format, or historical edition.
const rows = [
  ['wissen','Wie viele Millimeter misst die kurze Kante einer Zahlungskarte im üblichen ISO-Kartenformat, auf zwei Nachkommastellen?',53.98,'mm','Das Kartenformat ID-1 misst 85,60 mal 53,98 Millimeter.'],
  ['wissen','Wie viele Gramm sind genau ein metrisches Karat, wie es bei Edelsteinen verwendet wird?',0.2,'Gramm','Ein Karat entspricht 200 Milligramm.'],
  ['wissen','Wie viele Meter beträgt die offizielle Länge einer Kegelbahn beim Bowling von der Foullinie bis zum vordersten Pin, auf zwei Nachkommastellen gerundet?',18.29,'Meter','Das entspricht 60 Fuß.'],
  ['wissen','Wie viele der heute offiziell anerkannten Sternbilder gibt es insgesamt?',88,'Sternbilder','Die Internationale Astronomische Union verwendet 88 klar abgegrenzte Sternbilder.'],
  ['wissen','Wie groß ist, auf ganze Kilometer gerundet, der mittlere Radius des Mondes?',1737,'km','Der Mondradius beträgt im Mittel rund 1.737 Kilometer.'],
  ['de','In welchem Jahr wurde die Berliner Museumsinsel ins UNESCO-Welterbe aufgenommen?',1999,'Jahr','Das Welterbe umfasst fünf Museumsbauten.'],
  ['de','In welchem Jahr wurden die Ausgrabungen in der Grube Messel ins UNESCO-Welterbe aufgenommen?',1995,'Jahr','Die Fossilienfundstätte liegt in der Nähe von Darmstadt.'],
  ['de','Wie viele Stationen hat die Berliner U-Bahnlinie U7 zwischen Rathaus Spandau und Rudow inklusive beider Endstationen?',40,'Stationen','Der Linienverlauf verbindet Spandau und Rudow.'],
  ['de','Wie viele Stationen hat die Berliner U-Bahnlinie U8 zwischen Wittenau und Hermannstraße inklusive beider Endstationen?',24,'Stationen','Zu den Halten gehören Alexanderplatz, Gesundbrunnen und Kottbusser Tor.'],
  ['pop','In welchem Jahr wurde das Studioalbum A Night at the Opera von Queen erstmals veröffentlicht?',1975,'Jahr','Auf dem Album ist auch Bohemian Rhapsody.'],
  ['pop','In welchem Jahr gewann Carcassonne den Hauptpreis Spiel des Jahres?',2001,'Jahr','Das Legespiel stammt von Klaus-Jürgen Wrede.'],
  ['pop','Wie groß ist der Vorrat an Buchstabensteinen im klassischen deutschen Scrabble einschließlich der Blankosteine?',102,'Steine','100 Steine tragen Buchstaben, zwei sind Blankosteine.'],
  ['stream','Mit wie vielen Hertz tastet eine gewöhnliche Audio-CD den Ton ab?',44100,'Hertz','Es sind 44,1 Kilohertz pro Kanal.'],
  ['stream','Wie viele Pixel breit ist das Format Ultra HD mit dem Namen 4K UHD, wie es bei Fernsehern üblich ist?',3840,'Pixel','Das Format hat 3.840 mal 2.160 Pixel. 4K im Digital Cinema ist etwas breiter.'],
  ['stream','Ab wie vielen YouTube-Abonnenten ist der diamantene Creator Award vorgesehen?',10000000,'Abonnenten','Der Diamond Creator Award setzt zehn Millionen Abonnenten voraus.'],
  ['serien','In welchem Jahr startete die Serie Community erstmals im US-Fernsehen?',2009,'Jahr','Die erste Folge lief im September 2009 bei NBC.'],
  ['serien','Wie viele Episoden hat die erste Staffel von The Expanse?',10,'Folgen','Die dritte Staffel hat dagegen 13 Folgen.'],
  ['serien','In welchem Jahr hatte die deutsche Serie Mord mit Aussicht ihre erste Ausstrahlung?',2008,'Jahr','Die erste Folge wurde am 7. Januar 2008 ausgestrahlt.'],
  ['filme','In welchem Jahr kam Taxi Driver erstmals ins US-Kino?',1976,'Jahr','Im selben Jahr gewann er die Goldene Palme in Cannes.'],
  ['filme','In welchem Jahr kam Shrek in den USA regulär ins Kino?',2001,'Jahr','Die Originalstimmen von Shrek und Esel stammen von Mike Myers und Eddie Murphy.'],
  ['filme','Wie viele Minuten dauert Whiplash aus dem Jahr zweitausendvierzehn in der üblichen Kinofassung?',107,'Minuten','Die Academy und der Verleih führen den Film mit rund 107 Minuten.'],
  ['gaming','Welche Nummer hat Evoli im Nationalen Pokédex?',133,'Pokédex-Nr.','Im englischen Pokédex heißt es Eevee.'],
  ['gaming','In welchem Jahr erschien Super Mario World erstmals in Japan?',1990,'Jahr','Es erschien zusammen mit dem japanischen Super Famicom.'],
  ['gaming','Wie viele Controlleranschlüsse hat ein Nintendo Vierundsechzig direkt am Gehäuse?',4,'Anschlüsse','Alle vier Anschlüsse sitzen vorne an der Konsole.'],
  ['sport','Wie lang ist die Seitenlinie eines Tennisplatzes laut ITF, auf zwei Nachkommastellen in Metern?',23.77,'Meter','Die Länge ist im Einzel und Doppel gleich.'],
  ['sport','Wie hoch ist das Netz beim Hallenvolleyball der Frauen in der Mitte des Feldes laut FIVB?',224,'cm','Das Netz ist 2,24 Meter hoch.'],
  ['sport','Wie hoch ist der Ring beim Basketball nach FIBA-Regeln über dem Hallenboden?',305,'cm','Der Basketballkorb hängt auf 3,05 Metern.'],
  ['sport','Wie breit ist ein Doppel-Spielfeld im Badminton, auf zwei Nachkommastellen in Metern?',6.10,'Meter','Für Einzel gilt eine geringere Breite von 5,18 Metern.'],
];

const {THEMES} = require('./themes');
module.exports = rows.map(([theme,prompt,answer,unit,note],i)=>({
  id:'estimate-finale-'+i,themes:[theme],category:THEMES[theme],prompt,answer,unit,note,
}));
