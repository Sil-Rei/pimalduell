'use strict';
/* Schätzfragen nach Kategorie: Frage | Antwort | Einheit | Erklärung. Sie laufen ohne Foto. */
const raw={
serien:`Wie viele Folgen hat Game of Thrones?|73|Folgen|Acht Staffeln von 2011 bis 2019.
Wie viele Folgen hat The Big Bang Theory?|279|Folgen|Zwölf Staffeln von 2007 bis 2019.
Wie viele Folgen hat How I Met Your Mother?|208|Folgen|Neun Staffeln von 2005 bis 2014.
Wie viele Folgen hat Two and a Half Men?|262|Folgen|Zwölf Staffeln, ab Staffel neun mit Ashton Kutcher.
Wie viele Folgen hat die Netflix-Serie Dark?|26|Folgen|Drei Staffeln von 2017 bis 2020.
Wie viele Folgen hat Stromberg?|46|Folgen|Fünf Staffeln von 2004 bis 2012.
Wie viele Folgen hat Alf?|102|Folgen|Vier Staffeln von 1986 bis 1990.
Wie viele Folgen hat The Walking Dead?|177|Folgen|Elf Staffeln von 2010 bis 2022, ohne Ableger.
Wie viele Folgen hat King of Queens?|207|Folgen|Neun Staffeln von 1998 bis 2007.
Wie viele Folgen hat Better Call Saul?|63|Folgen|Eine mehr als die Mutterserie Breaking Bad.
Wie viele Folgen lief die Lindenstraße?|1758|Folgen|Von Dezember 1985 bis März 2020.
Wie viele Staffeln hat Supernatural?|15|Staffeln|Von 2005 bis 2020.
In welchem Jahr lief der erste Tatort?|1970|Jahr|Taxi nach Leipzig, am 29. November 1970.
In welchem Jahr startete Gute Zeiten, schlechte Zeiten?|1992|Jahr|Am 11. Mai 1992 bei RTL.
In welchem Jahr startete Die Sendung mit der Maus?|1971|Jahr|Am 7. März 1971.
In welchem Jahr erschien die erste Staffel von Stranger Things?|2016|Jahr|Am 15. Juli 2016 bei Netflix.
In welchem Jahr startete South Park?|1997|Jahr|Am 13. August 1997 in den USA.
In welchem Jahr startete SpongeBob Schwammkopf in den USA?|1999|Jahr|Am 1. Mai 1999.`,
filme:`Wie viele Oscars gewann Titanic?|11|Oscars|Gleichauf mit Ben Hur und Die Rückkehr des Königs.
Wie viele Minuten dauert Avengers: Endgame?|181|Minuten|Gut drei Stunden.
Wie viele Minuten dauert Pulp Fiction ungefähr?|154|Minuten|Je nach Fassung geringfügig anders.
Wie viele Minuten dauert Matrix von 1999 ungefähr?|136|Minuten|Gut zweieinviertel Stunden.
Wie viele Minuten dauert der erste Toy Story?|81|Minuten|Der erste komplett am Computer animierte Kinofilm.
Wie viele Minuten dauert Der König der Löwen von 1994 ungefähr?|88|Minuten|Der Zeichentrickfilm, nicht die Neuverfilmung.
Wie viele offizielle James-Bond-Filme gibt es bis Keine Zeit zu sterben?|25|Filme|Von 1962 bis 2021, ohne Sag niemals nie.
In welchem Jahr kam der erste Star-Wars-Film ins US-Kino?|1977|Jahr|Am 25. Mai 1977.
In welchem Jahr kam Der weiße Hai ins US-Kino?|1975|Jahr|Er gilt als erster Sommer-Blockbuster.
In welchem Jahr kam Matrix ins Kino?|1999|Jahr|Mit Keanu Reeves als Neo.
In welchem Jahr kam Kevin – Allein zu Haus ins US-Kino?|1990|Jahr|Seitdem jedes Weihnachten im Fernsehen.
In welchem Jahr kam Der Schuh des Manitu ins Kino?|2001|Jahr|Am 19. Juli 2001.
Wie viele Millionen Menschen sahen Der Schuh des Manitu im deutschen Kino ungefähr?|11.7|Millionen|Einer der erfolgreichsten deutschen Filme überhaupt.
Wie viele Millionen Menschen sahen den ersten Fack ju Göhte im deutschen Kino ungefähr?|7.4|Millionen|Der meistgesehene Film des Jahres 2013 in Deutschland.
In welchem Jahr kam Das Boot ins Kino?|1981|Jahr|Regie führte Wolfgang Petersen.
In welchem Jahr kam Shrek ins Kino?|2001|Jahr|Er gewann den ersten Oscar für den besten Animationsfilm.
In welchem Jahr kam der erste Harry-Potter-Film ins Kino?|2001|Jahr|Harry Potter und der Stein der Weisen, im November 2001.
In welchem Jahr kam Zurück in die Zukunft ins US-Kino?|1985|Jahr|Im selben Jahr beginnt auch die Handlung.`,
stream:`In welchem Jahr ging YouTube online?|2005|Jahr|Das erste Video erschien am 23. April 2005.
Wie viele Sekunden dauert das allererste YouTube-Video?|19|Sekunden|Me at the zoo zeigt einen Gründer vor Elefanten.
In welchem Jahr ging Twitch online?|2011|Jahr|Am 6. Juni 2011, als Ableger von Justin.tv.
Für wie viele Millionen US-Dollar kaufte Amazon 2014 Twitch?|970|Millionen US-Dollar|Google hatte zuvor ebenfalls Interesse.
Für wie viele Milliarden US-Dollar kaufte Google 2006 YouTube?|1.65|Milliarden US-Dollar|Bezahlt wurde in Google-Aktien.
Für wie viele Millionen Abos gibt es bei YouTube den Diamant-Button?|10|Millionen|Silber gibt es ab 100.000, Gold ab einer Million.
In welchem Jahr knackte Gangnam Style als erstes YouTube-Video eine Milliarde Aufrufe?|2012|Jahr|Am 21. Dezember 2012.
In welchem Jahr wurde Netflix gegründet?|1997|Jahr|Zuerst als DVD-Verleih per Post.
In welchem Jahr startete Netflix in Deutschland?|2014|Jahr|Am 16. September 2014.
Wie viele Zeichen durfte ein Tweet anfangs höchstens haben?|140|Zeichen|2017 wurde auf 280 verdoppelt.
In welchem Jahr ging Instagram an den Start?|2010|Jahr|Am 6. Oktober 2010.
Wie viele Sekunden durfte ein Video bei Vine dauern?|6|Sekunden|Die App lief von 2013 bis 2017.
Für wie viele Milliarden US-Dollar kaufte Facebook 2014 WhatsApp ungefähr?|19|Milliarden US-Dollar|So lautete der angekündigte Kaufpreis.
In welchem Jahr ging Spotify an den Start?|2008|Jahr|Am 7. Oktober 2008 in Schweden und weiteren Ländern.
Wie viele Zuschauer sahen 2018 gleichzeitig zu, als Ninja mit Drake Fortnite spielte, ungefähr?|628000|Zuschauer|Damals Rekord für einen einzelnen Twitch-Kanal.
In welchem Jahr veröffentlichte Rezo Die Zerstörung der CDU?|2019|Jahr|Am 18. Mai, acht Tage vor der Europawahl.`,
gaming:`In welchem Jahr erschien Pong?|1972|Jahr|Das erste weltweit erfolgreiche Videospiel, von Atari.
In welchem Jahr erschien Pac-Man?|1980|Jahr|Im Mai 1980 in Japan.
In welchem Jahr trat Mario zum ersten Mal auf?|1981|Jahr|Im Spiel Donkey Kong, damals noch als Jumpman.
In welchem Jahr wurde Nintendo gegründet?|1889|Jahr|Zuerst stellte die Firma Spielkarten her.
In welchem Jahr erschien World of Warcraft?|2004|Jahr|Am 23. November 2004 in Nordamerika.
In welchem Jahr erschien League of Legends?|2009|Jahr|Am 27. Oktober 2009.
In welchem Jahr erschien GTA 5?|2013|Jahr|Am 17. September 2013.
In welchem Jahr erschien GTA San Andreas?|2004|Jahr|Im Oktober 2004 für die PlayStation 2.
In welchem Jahr erschien der Battle-Royale-Modus von Fortnite?|2017|Jahr|Im September 2017.
In welchem Jahr erschien Die Sims?|2000|Jahr|Am 4. Februar 2000.
In welchem Jahr erschien das erste FIFA-Spiel von EA?|1993|Jahr|FIFA International Soccer, kurz vor Weihnachten.
Wie viele Millionen Mal wurde die Wii ungefähr verkauft?|101.6|Millionen|Angabe von Nintendo.
Wie viele Millionen Mal wurde die PlayStation 2 ungefähr verkauft?|160|Millionen|Die meistverkaufte Heimkonsole.
Wie viele Spieler springen in einer normalen Fortnite-Runde ab?|100|Spieler|Ob allein, zu zweit oder im Team.
Wie viele Felder ist eine Werkbank in Minecraft groß?|9|Felder|Drei mal drei.`,
pop:`In welchem Jahr erschien das Album Thriller von Michael Jackson?|1982|Jahr|Am 30. November 1982.
Wie viele Sekunden dauert Bohemian Rhapsody ungefähr?|355|Sekunden|Fünf Minuten und 55 Sekunden.
Wie viele Konzerte umfasste die Eras Tour von Taylor Swift?|149|Konzerte|Von März 2023 bis Dezember 2024.
In welchem Jahr lief Wetten, dass..? zum ersten Mal?|1981|Jahr|Am 14. Februar 1981 mit Frank Elstner.
In welchem Jahr lief das Dschungelcamp zum ersten Mal in Deutschland?|2004|Jahr|Im Januar 2004 bei RTL.
In welchem Jahr startete Wer wird Millionär? in Deutschland?|1999|Jahr|Am 3. September 1999.
In welchem Jahr erschien Last Christmas von Wham!?|1984|Jahr|Seitdem jedes Jahr wieder.
In welchem Jahr erschien Wannabe von den Spice Girls?|1996|Jahr|Ihre erste Single.
In welchem Jahr erschien der erste Asterix-Comic?|1959|Jahr|Am 29. Oktober 1959 im Magazin Pilote.
In welchem Jahr hatte Donald Duck seinen ersten Auftritt?|1934|Jahr|Im Kurzfilm Die kluge kleine Henne.
In welchem Jahr kam die erste Barbie auf den Markt?|1959|Jahr|Am 9. März 1959.
Wie viele Punkte bekommt der Beste einer Wertung beim Eurovision Song Contest?|12|Punkte|Danach folgen 10, 8 und absteigend bis 1.
Wie oft hat Deutschland bis 2026 den Eurovision Song Contest gewonnen?|2|Siege|1982 mit Nicole und 2010 mit Lena.
In welchem Jahr fand Live Aid statt?|1985|Jahr|Am 13. Juli 1985 in London und Philadelphia.`,
de:`Wie viele Kilometer lang war die Berliner Mauer rund um West-Berlin ungefähr?|155|km|Davon rund 43 Kilometer zwischen Ost- und West-Berlin.
Wie viele Kilometer Autobahn gibt es in Deutschland ungefähr?|13200|km|Gerundeter Wert.
Wie viele Nachbarländer hat Deutschland?|9|Länder|Mehr hat in Europa nur Russland.
Wie viele Landkreise gibt es in Deutschland?|294|Landkreise|Ohne die kreisfreien Städte.
In welchem Jahr fand das erste Oktoberfest statt?|1810|Jahr|Zur Hochzeit von Kronprinz Ludwig und Therese.
Wie groß ist der Bodensee ungefähr?|536|km²|Der größte See Deutschlands.
Wie groß ist die Insel Rügen ungefähr?|926|km²|Deutschlands größte Insel.
Wie lang ist die Insel Sylt ungefähr?|38|km|Von List im Norden bis Hörnum im Süden.
Wie lang ist die Reeperbahn ungefähr?|930|Meter|Mitten in Hamburg-St. Pauli.
Wie hoch ist der Loreley-Felsen ungefähr?|132|Meter|Er ragt über den Rhein.
Wie hoch ist das Hermannsdenkmal ungefähr?|53|Meter|Mit Sockel und Schwert.
Wie hoch ist der Brocken im Harz?|1141|Meter|Der höchste Berg Norddeutschlands.
Wie lang ist die Elbe ungefähr?|1094|km|Von Tschechien bis zur Nordsee.
Wie weit sind Hamburg und München in Luftlinie ungefähr entfernt?|612|km|Mit dem Auto sind es knapp 800 Kilometer.
In welchem Jahr wurde die DDR gegründet?|1949|Jahr|Am 7. Oktober 1949.
In welchem Jahr trat in Deutschland der Mindestlohn in Kraft?|2015|Jahr|Er startete mit 8,50 Euro.
Wie viele Bezirke hat Berlin?|12|Bezirke|Bis Ende 2000 waren es 23.
Wie hoch ist das Völkerschlachtdenkmal in Leipzig?|91|Meter|Es wurde 1913 eingeweiht.`,
sport:`Wie viele Bundesliga-Tore schoss Gerd Müller?|365|Tore|In 427 Spielen für den FC Bayern.
Wie viele Tore schoss Robert Lewandowski in der Bundesliga-Saison 2020/21?|41|Tore|Damit brach er den Rekord von Gerd Müller.
Wie viele WM-Tore schoss Miroslav Klose?|16|Tore|Bei vier Weltmeisterschaften.
Wie viele Punkte machte Dirk Nowitzki in der NBA, ohne Playoffs?|31560|Punkte|In 21 Saisons, alle für Dallas.
Wie viele Formel-1-Rennen gewann Michael Schumacher?|91|Siege|Lewis Hamilton hat ihn 2020 überholt.
Wie viele Formel-1-Rennen gewann Sebastian Vettel?|53|Siege|Für Toro Rosso, Red Bull und Ferrari.
Wie viele Zuschauer passen in den Signal Iduna Park bei Bundesligaspielen?|81365|Zuschauer|Das größte Stadion Deutschlands.
Wie viele Spiele hat eine komplette Bundesliga-Saison?|306|Spiele|34 Spieltage mit je neun Partien.
In welchem Jahr startete die Fußball-Bundesliga?|1963|Jahr|Am 24. August 1963.
In welchem Jahr gewann Boris Becker zum ersten Mal Wimbledon?|1985|Jahr|Mit 17 Jahren.
Wie viele Teams spielten bei der Fußball-WM 2026 mit?|48|Teams|Zum ersten Mal, vorher waren es 32.
Wie viele Teams spielen in der NBA?|30|Teams|Je 15 im Osten und im Westen.
Wie viele Teams spielen in der NFL?|32|Teams|Je 16 pro Conference.
In welchem Jahr fanden die Olympischen Spiele in München statt?|1972|Jahr|Vom 26. August bis 11. September.
Mit welcher Zeit in Sekunden lief Usain Bolt 2009 in Berlin 100 Meter?|9.58|Sekunden|Der Weltrekord hält bis heute.`,
};
const labels={serien:'Serien',filme:'Filme',stream:'Streaming',gaming:'Gaming',pop:'Pop-Kultur',de:'Deutschland',sport:'Sport'};
module.exports=Object.entries(raw).flatMap(([theme,text])=>text.split('\n').map((line,i)=>{
  const [prompt,answer,unit,note]=line.split('|');if(!note||!Number.isFinite(Number(answer)))throw Error('Ungültige Schätzfrage: '+line);
  return {id:'x-'+theme+'-'+i,category:labels[theme],themes:[theme],prompt,answer:Number(answer),unit,note};
}));
