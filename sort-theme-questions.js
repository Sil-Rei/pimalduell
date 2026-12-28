'use strict';

// Fragen liefern fünf verschiedene Werte aus ihrem jeweiligen Vergleich.
const raw=`chem-element-weights|natur|Sortiere diese chemischen Elemente nach ihrer mittleren Atommasse. Für die natürliche Isotopenmischung gilt der gerundete Standardwert.|u|0|Wasserstoff:1.008;Helium:4.003;Kohlenstoff:12.011;Sauerstoff:15.999;Natrium:22.990;Aluminium:26.982;Calcium:40.078;Eisen:55.845;Kupfer:63.546;Silber:107.868;Gold:196.967
solar-day-hours|natur|Sortiere die Planeten nach ihrer siderischen Rotationsdauer, also der Dauer einer Umdrehung gegenüber fernen Sternen.|Stunden|0|Jupiter:9.93;Saturn:10.7;Neptun:16.1;Uranus:17.2;Erde:23.9;Mars:24.6;Merkur:1407.6;Venus:5832.5
waves-in-vacuum|natur|Sortiere diese Beispielwellen des elektromagnetischen Spektrums nach ihrer Wellenlänge im Vakuum, von kurz nach lang.|Nanometer|0|Gammastrahlung:0.001;Röntgenstrahlung:0.1;Ultraviolettes Licht:300;Sichtbares blaues Licht:450;Sichtbares rotes Licht:650;Infrarot im Fernbereich:50000;Zentimeterwellen:10000000;UKW-Rundfunk:3000000000
eu-euro-entry|zeitgeschehen|Sortiere die Länder nach dem Jahr, in dem dort Euro-Münzen und Euro-Banknoten eingeführt wurden.|Jahr|0|Deutschland:2002;Slowenien:2007;Slowakei:2009;Estland:2011;Lettland:2014;Litauen:2015;Kroatien:2023;Bulgarien:2026
world-expos-recent|zeitgeschehen|Sortiere die Austragungsorte regulärer Weltausstellungen nach ihrem tatsächlichen Eröffnungsjahr.|Jahr|0|Hannover:2000;Aichi (Japan):2005;Shanghai:2010;Mailand:2015;Dubai:2021;Osaka:2025
world-events-news|zeitgeschehen|Sortiere diese Ereignisse seit der Jahrtausendwende von früh nach spät.|Jahr|0|Einführung des Euro-Bargelds:2002;Unterzeichnung des Vertrags von Lissabon:2007;Unabhängigkeit des Südsudan:2011;Beitritt Kroatiens zur EU:2013;Unterzeichnung des Pariser Klimaabkommens:2016;Start des James-Webb-Weltraumteleskops:2021;Wiedereröffnung von Notre-Dame:2024;Eröffnung der Weltausstellung in Osaka:2025
2010-series-launches|zehner|Sortiere diese Serien aus den 2010ern nach ihrem Startjahr im jeweiligen Ursprungsland.|Jahr|0|Sherlock:2010;Game of Thrones:2011;Arrow:2012;Brooklyn Nine-Nine:2013;BoJack Horseman:2014;Mr. Robot:2015;Stranger Things:2016;Dark:2017;Killing Eve:2018;Chernobyl:2019
2010-games-releases|zehner|Sortiere diese Spiele nach der Erstveröffentlichung ihrer Vollversion in den 2010er-Jahren.|Jahr|0|Red Dead Redemption:2010;The Elder Scrolls V: Skyrim:2011;Dishonored:2012;The Last of Us:2013;Alien: Isolation:2014;The Witcher 3: Wild Hunt:2015;Stardew Valley:2016;Horizon Zero Dawn:2017;Celeste:2018;Disco Elysium:2019
2010-cinema-premieres|zehner|Sortiere diese Kinofilme der 2010er nach dem Jahr ihrer ersten öffentlichen Premiere.|Jahr|0|Inception:2010;Drive:2011;Skyfall:2012;Gravity:2013;Interstellar:2014;Mad Max: Fury Road:2015;Arrival:2016;Coco:2017;Black Panther:2018;Parasite:2019`;

module.exports=raw.split('\n').map(line=>{
  const [id,theme,prompt,unit,gap,facts]=line.split('|');
  return [id,[theme],prompt,unit,unit==='Jahr'?'früh':'klein',unit==='Jahr'?'spät':'groß',Number(gap),facts];
});
