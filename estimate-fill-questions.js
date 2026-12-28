'use strict';

const {THEMES}=require('./themes');
// Lobby-Thema | Frage | Lösung | Einheit | Auflösung.
const raw=`wissen|Wie viele Kilogramm wiegt ein metrischer Zentner in Deutschland?|50|kg|Ein Doppelzentner kommt auf 100 Kilogramm.
wissen|Wie viele Felder umfasst ein klassisches Damenbrett mit zehn statt acht Feldern pro Seite, wie es bei internationaler Dame verwendet wird?|100|Felder|Es hat hundert Felder, von denen fünfzig bespielt werden.
wissen|Wie viele Sekunden enthalten eine Stunde und eine Viertelstunde zusammen?|4500|Sekunden|Drei Viertelstunden wären 2700 Sekunden. Hier sind es fünf Viertelstunden.
de|Wie viele Kilometer lang ist die feste Fehmarnsundbrücke zwischen Festland und Fehmarn, gerundet auf zwei Nachkommastellen?|0.96|km|Die Brücke ist etwa 963 Meter lang.
de|Wie viele Mitglieder hatte der im Februar 2025 gewählte Bundestag laut endgültigem Ergebnis?|630|Sitze|Das damalige Wahlrecht legte den Bundestag auf 630 Sitze fest.
de|Wie viele Bundesländer grenzen mit Landfläche an Niedersachsen?|9|Bundesländer|Es sind Bremen, Hamburg, Schleswig-Holstein, Mecklenburg-Vorpommern, Brandenburg, Sachsen-Anhalt, Thüringen, Hessen und Nordrhein-Westfalen.
pop|Wie viele Songs gewannen den Eurovision Song Contest im Jahr 1969 gemeinsam?|4|Titel|Frankreich, die Niederlande, Spanien und das Vereinigte Königreich lagen gleichauf.
pop|Aus wie vielen Mitgliedern bestand Daft Punk?|2|Mitglieder|Guy-Manuel de Homem-Christo und Thomas Bangalter bildeten das Duo.
pop|Wie viele Karten umfasst der Satz der Großen Arkana beim Tarot?|22|Karten|Der Narr zählt mit, auch wenn seine Karte keine Zahl trägt.
stream|Wie viele Pixel enthält ein Full-HD-Einzelbild mit 1920 mal 1080 Pixeln?|2073600|Pixel|Die Bildbreite wird mit der Bildhöhe multipliziert.
stream|Wie viele Sekunden kann ein Tonpuffer mit 96000 Samples bei 48000 Samples pro Sekunde vollständig füllen?|2|Sekunden|Der Puffer umfasst genau zwei Sekunden.
stream|Wie viele Bytes passen in ein dezimales Gigabyte?|1000000000|Bytes|Ein Gibibyte dagegen zählt 1024 hoch drei Bytes.
serien|Wie viele Folgen hat die erste HBO-Staffel von The Last of Us?|9|Folgen|Die erste Staffel deckt weitgehend das erste Spiel ab.
serien|Wie viele Folgen umfasst die Miniserie Chernobyl von HBO und Sky insgesamt?|5|Folgen|Die Serie wurde als fünfteilige Miniserie ausgestrahlt.
serien|Wie viele Staffeln hat das ursprüngliche Avatar – Der Herr der Elemente?|3|Staffeln|Die drei Bücher heißen Wasser, Erde und Feuer.
filme|Wie viele Oscars erhielt Ben Hur bei der Verleihung im Jahr 1960?|11|Oscars|Er gewann unter anderem als bester Film und für die beste Regie.
filme|Wie viele Oscars gewann Everything Everywhere All at Once bei der Verleihung 2023?|7|Oscars|Darunter waren bester Film, Regie und Hauptdarstellerin.
filme|Wie viele Spielfilme umfasste Peter Jacksons Hobbit-Reihe im Kino insgesamt?|3|Filme|Auf Eine unerwartete Reise folgten Smaugs Einöde und Die Schlacht der fünf Heere.
gaming|Wie viele spielbare Figuren zählen in Super Smash Bros. Melee zum Gesamtaufgebot, wenn Zelda und Shiek getrennt und Ice Climbers zusammen gezählt werden?|26|Figuren|Auf dem Auswahlbildschirm teilen Zelda und Shiek ein Feld.
gaming|Wie viele Strecken haben die vier regulären Renncups aus dem ersten Super Mario Kart insgesamt?|20|Strecken|Auf jeden Cup entfallen fünf Rennstrecken.
gaming|Wie viele Wuchsstadien hat Weizen in Minecraft, vom frisch gepflanzten Samen bis zur Reife einschließlich beider Zustände?|8|Stadien|Die Alterswerte reichen von null bis sieben.
sport|Wie viele Meter misst bei einem Tenniseinzel der Abstand zwischen den beiden Grundlinien?|23.77|Meter|Im Doppel bleiben die Grundlinien gleich weit auseinander.
sport|In welchem Jahr fand die erste Fußball-WM der Frauen laut FIFA in China statt?|1991|Jahr|Die USA gewannen das Finale in Guangzhou gegen Norwegen.
sport|Wie viele Spielerinnen einer Mannschaft darf ein Hallenhandball-Team gleichzeitig aufs Feld schicken?|7|Spielerinnen|Regulär sind es sechs Feldspielerinnen und eine Torhüterin.
natur|Wie viele Sonnentage ungefähr dauert es auf dem Merkur von einem Sonnenmittag bis zum nächsten, gemessen in Erdtagen?|176|Tage|Zwei Merkurjahre entsprechen dort ungefähr einem Sonnentag.
natur|Wie viele Kelvin beträgt genau der Temperaturabstand zwischen den Marken null und hundert Grad Celsius?|100|Kelvin|Ein Kelvin und ein Grad Celsius sind bei Temperaturdifferenzen gleich groß.
natur|Wie viele Protonen besitzt der Atomkern von Phosphor?|15|Protonen|Phosphors Ordnungszahl ist fünfzehn.
zeitgeschehen|In welchem Jahr ging das James-Webb-Weltraumteleskop zu seiner Mission ins All?|2021|Jahr|Am 25. Dezember hob die Ariane-5-Rakete in Französisch-Guayana ab.
zeitgeschehen|Wie viele Staaten hatte das Schengen-Gebiet unmittelbar nach der vollständigen Aufnahme Bulgariens und Rumäniens?|29|Staaten|Zur Zone gehören 25 EU-Staaten und vier assoziierte Staaten.
zeitgeschehen|Wie viele Jahre liegen zwischen der Unabhängigkeit des Südsudan und der Aufnahme der Afrikanischen Union in die G20?|12|Jahre|Der Südsudan wurde 2011 unabhängig. Die AU wurde 2023 Teil der G20.
zeitgeschehen|Wie viele Jahre lagen zwischen den NATO-Beitritten von Spanien und Polen?|17|Jahre|Spanien trat 1982 bei, Polen 1999.
zehner|Wie viele Smartphones umfasste Apples neue iPhone-Familie vom September 2014, wenn man Speichergrößen und Farben ignoriert?|2|Modelle|Apple stellte iPhone 6 und iPhone 6 Plus vor.
zehner|Wie viele Kandidaten traten im Finale des Eurovision Song Contests 2017 in Kiew an?|26|Acts|Portugal gewann das Finale mit Salvador Sobral vor Bulgarien.
zehner|Wie viele Tore erzielte Deutschland im Männer-WM-Viertelfinale 2014 gegen Frankreich?|1|Tor|Mats Hummels köpfte das Tor zum eins zu null.`;

module.exports=raw.split('\n').map((line,i)=>{
  const [theme,prompt,answer,unit,note]=line.split('|');
  return {id:'estimate-fill-'+i,themes:[theme],category:THEMES[theme],prompt,answer:Number(answer),unit,note};
});
