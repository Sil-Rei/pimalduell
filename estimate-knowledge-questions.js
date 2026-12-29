'use strict';

// Aufgabe | Richtwert | Einheit | Auflösung.
const raw=`Wie viele Liter fasst ein würfelförmiges Aquarium mit 40 Zentimetern Innenkante, wenn es randvoll ist?|64|Liter|Vier Dezimeter je Kante ergeben 64 Kubikdezimeter.
Wie viele Gramm wiegt näherungsweise ein DIN-A4-Blatt Kopierpapier mit einer Grammatur von 80 Gramm pro Quadratmeter?|5|Gramm|Sechzehn A4-Blätter ergeben ungefähr die Fläche eines Quadratmeters.
Wie viele Meter tief ist der Kratersee Crater Lake in Oregon an seiner tiefsten Stelle ungefähr laut National Park Service?|592|Meter|Der tiefe See liegt in der eingestürzten Gipfelregion eines Vulkans.
Wie viele Zentimeter Durchmesser misst der Mond verglichen mit einem 30 Zentimeter großen Modell der Erde, wenn man beide mittleren Durchmesser im selben Maßstab darstellt?|8.2|cm|Der Durchmesser des Mondes beträgt rund 27 Prozent des Erddurchmessers.
Wie viele Kilogramm wiegt eine kompakte Stahlplatte von einem Quadratmeter Fläche und einem Millimeter Dicke ungefähr?|7.85|kg|Das Volumen beträgt einen Liter, Baustahl wiegt rund 7,85 Kilogramm pro Liter.
In wie vielen Tagen umkreist die Venus die Sonne ungefähr?|225|Tage|Ein Venusjahr dauert rund 224,7 Erdtage.
Wie viele Erddurchmesser passen etwa durch den Jupiter, gemessen an seinen Äquatoren?|11.2|Mal|Jupiter misst etwa 143.000 Kilometer, die Erde knapp 12.800.
Welchen Anteil in Prozent macht Stickstoff in trockener Luft nahe dem Erdboden ungefähr nach Volumen aus?|78|%|Sauerstoff stellt etwa 21 Prozent, andere Gase etwa ein Prozent.
Wie viele Kilometer hoch liegt die international häufig verwendete Kármán-Linie über dem Meeresspiegel?|100|km|Die FAI verwendet hundert Kilometer als Abgrenzung zum Weltraum.
Wie viele Meter hoch liegt die Wolkengattung Cirrus in gemäßigten Breiten typischerweise mindestens laut dem Internationalen Wolkenatlas?|5000|Meter|Die WMO setzt für das obere Stockwerk in gemäßigten Breiten etwa fünf bis dreizehn Kilometer an.
Bei ungefähr wie vielen Grad siedet reines Wasser am Gipfel des Mount Everest?|70|Grad|In rund 8.850 Metern Höhe ist der Luftdruck viel niedriger als auf Meereshöhe.
Wie viele Meter beträgt das mittlere Längengefälle bei einer ausgewiesenen Steigung von vier Prozent pro Kilometer horizontaler Strecke?|40|Meter|Vier Prozent entsprechen vier Höhenmetern auf hundert Meter waagerechter Strecke.
Wie viele Kilometer misst der Äquator der Erde ungefähr einmal rundherum?|40075|km|Der Äquatorumfang liegt knapp über 40.000 Kilometern.
Wie viele Meter misst die Hauptspannweite der Golden Gate Bridge zwischen den beiden Türmen?|1280|Meter|Die 4.200 Fuß zwischen den Türmen entsprechen rund 1.280 Metern.
Wie viele Meter breit ist ein reguläres Tor im Erwachsenenfußball zwischen den inneren Pfostenkanten?|7.32|Meter|Die Innenbreite entspricht acht Yards.
Wie viele Zentimeter beträgt die Breite eines Standard-Tischtennistisches?|152.5|cm|Der Tisch ist 2,74 Meter lang und 1,525 Meter breit.
Wie viele Kilowattstunden verbraucht eine konstante Leistung von 1.500 Watt, wenn sie vierzig Minuten lang eingeschaltet bleibt?|1|kWh|1,5 Kilowatt mal zwei Drittel einer Stunde ergibt eine Kilowattstunde.
Wie hoch liegt die erste Etage des Eiffelturms über dem Boden, ungefähr auf ganze Meter gerundet?|57|Meter|Die erste Etage liegt rund 57 Meter über dem Platz unter dem Turm.
Wie viele Meter beträgt ungefähr der Höhenunterschied zwischen Seeoberfläche und Tiefpunkt des Baikalsees?|1642|Meter|Der Baikalsee ist der tiefste Süßwassersee der Erde.
Wie viele Jahre ungefähr vergingen zwischen der Unterzeichnung der amerikanischen Unabhängigkeitserklärung und dem Sturm auf die Bastille?|13|Jahre|Die Ereignisse werden auf 1776 und 1789 datiert.
Wie viele Schubkarren von je 80 Litern füllen ohne Lücken oder Verdichtung rechnerisch einen Kubikmeter Mulch?|12.5|Schubkarren|Tausend Liter geteilt durch achtzig Liter ergeben zwölfeinhalb.
Wie viel Grad umfasst der kürzere Winkel zwischen Minuten- und Stundenzeiger exakt um drei Uhr dreißig?|75|Grad|Der Minutenzeiger hat 180 Grad, der Stundenzeiger steht bei 105 Grad.
Wie viele Kilogramm hat eine trockene Luftsäule pro Quadratmeter auf Meeresspiegelhöhe ungefähr, bei Standarddruck und normaler Schwerkraft?|10330|kg|101.325 Newton Druckkraft pro Quadratmeter geteilt durch etwa 9,81 Meter pro Sekunde zum Quadrat.
Wie viel Volumen in Litern beansprucht ein Kilogramm reines Wasser, wenn man es am Gefrierpunkt zu Eis gefrieren lässt?|1.09|Liter|Wassereis hat eine Dichte von ungefähr 0,917 Kilogramm pro Liter.
Wie viele Stunden dauert etwa ein Tag auf dem Mars von einem Sonnenmittag bis zum nächsten?|24.66|Stunden|Ein mittlerer Marssonnentag dauert rund 24 Stunden, 39 Minuten und 35 Sekunden.`;

module.exports=raw.split('\n').map((line,i)=>{
  const [prompt,answer,unit,note]=line.split('|');
  return {id:'estimate-knowledge-'+i,themes:['wissen'],category:'Allgemeinwissen',prompt,answer:Number(answer),unit,note};
});
