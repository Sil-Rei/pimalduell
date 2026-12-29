'use strict';

// Behauptung | stimmt | lügt.
const raw=`Mein Name gehört zu einer Ortschaft, durch deren Stadtgebiet die Donau fließt.|Wien;Bratislava;Budapest;Belgrad;Regensburg;Linz;Ulm;Passau;Novi Sad;Russe;Krems;Ingolstadt|Prag;Zagreb;Lyon;Warschau;Dresden;Brünn;Krakau;Zürich;München;Sofia;Frankfurt am Main;Genf
Ich bin ein typischer mineralischer Werkstoff oder ein mineralisches Gestein.|Quarz;Granit;Basalt;Kalkstein;Gips;Ziegel;Porzellanscherben;Sandstein;Schiefer;Marmor;Kochsalzkristall;Fensterglas|Baumwolle;Leder;Wolle;Bienenwachs;Seide;Naturkautschuk;Hartweizengrieß;Kork;Cellulosefaser;Papier;Hanfgewebe;Holzkohle
Ich bin ein Küchenkraut, das überwiegend wegen meiner Blätter oder frischen Triebe verwendet wird.|Schnittlauch;Dill;Kerbel;Estragon;Thymian;Rosmarin;Oregano;Majoran;Salbei;Minze;Petersilie;Basilikum|Muskatnuss;Gewürznelke;Schwarzer Pfeffer;Kreuzkümmel;Sesam;Fenchelsamen;Zimt;Sternanis;Vanilleschote;Safran;Wacholderbeere;Kardamomkapsel
Ich bin ein Knochen oder eine Knochenart im menschlichen Schädel, wenn man das Zungenbein und die Gehörknöchelchen nicht mitzählt.|Stirnbein;Scheitelbein;Schläfenbein;Hinterhauptbein;Keilbein;Siebbein;Nasenbein;Jochbein;Gaumenbein;Pflugscharbein;Oberkiefer;Unterkiefer|Schlüsselbein;Kniescheibe;Steißbein;Brustbein;Wadenbein;Hakenbein;Erbsenbein;Kopfbein;Schulterblatt;Steigbügel;Amboss;Zungenbein
Ich bezeichne eine Einheit der Länge.|Meter;Kilometer;Zoll;Yard;Fuß;Seemeile;Meile;Mikrometer;Nanometer;Lichtjahr;Parsec;Astronomische Einheit|Watt;Lumen;Joule;Hektar;Liter;Hertz;Pascal;Candela;Kelvin;Kilogramm;Newton;Volt
Ich bin eine anerkannte geologische Periode seit dem Beginn des Kambriums.|Kambrium;Ordovizium;Silur;Devon;Karbon;Perm;Trias;Jura;Kreide;Paläogen;Neogen;Quartär|Känozoikum;Mesozoikum;Paläozoikum;Holozän;Pleistozän;Eozän;Miozän;Oligozän;Paläozän;Hadaikum;Archaikum;Proterozoikum
Ich bin ein Werk von Jane Austen.|Stolz und Vorurteil;Verstand und Gefühl;Mansfield Park;Emma;Die Abtei von Northanger;Überredung|Jane Eyre;Sturmhöhe;Middlemarch;Jahrmarkt der Eitelkeit;Oliver Twist;Große Erwartungen;Die Frau in Weiß;Frankenstein;Moby-Dick;Onkel Toms Hütte
Ich kann als Regelbedingung in einer Partie Schach vorkommen.|Schachmatt;Patt;Rochade;Bauernumwandlung;En passant;Dreifache Stellungswiederholung;Fünfzig-Züge-Regel;Zeitüberschreitung|Abseits;Icing;Schwarzer Peter;Unentschiedener Stich;Stürmerfoul;Doppelfehler;Kreuzstich;Hinausstellung wegen Zeitspiels;Fair Catch;Bullseye`;

module.exports=raw.split('\n').map(line=>({line,themes:['wissen']}));
