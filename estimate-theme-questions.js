'use strict';

const {THEMES}=require('./themes');
const raw=`natur|Wie viele Chromosomen enthält eine typische kernhaltige menschliche Körperzelle mit vollständigem diploidem Satz?|46|Chromosomen|Sie liegen als 23 Paare vor.
natur|Wie viele stabile Isotope hat Kohlenstoff?|2|Isotope|Kohlenstoff-12 und Kohlenstoff-13 sind stabil. Kohlenstoff-14 zerfällt radioaktiv.
natur|Wie viele Meter legt Schall in trockener Luft bei 20 Grad Celsius ungefähr in einer Sekunde zurück?|343|Meter|Der Wert hängt insbesondere von der Temperatur ab.
natur|Wie viele Grad beträgt die Neigung der Erdachse gegenüber der Senkrechten auf der Erdbahnebene ungefähr?|23.4|Grad|Die Neigung sorgt wesentlich für die Jahreszeiten.
natur|Wie viele Millimeter misst der Durchmesser einer typischen menschlichen Eizelle ungefähr, ohne ihre äußere Hülle?|0.12|mm|Grob ein Zehntelmillimeter. Damit ist sie deutlich größer als die meisten Körperzellen.
natur|Wie viele Halswirbel hat eine Giraffe normalerweise?|7|Wirbel|Genau wie der Mensch, aber ihre einzelnen Wirbel sind erheblich länger.
natur|Wie viele Kilopascal entsprechen einer Standardatmosphäre, auf eine Nachkommastelle gerundet?|101.3|kPa|Eine Standardatmosphäre ist als genau 101.325 Pascal definiert.
natur|Wie viele Minuten braucht Licht im Mittel von der Sonne zur Erde, auf eine Nachkommastelle gerundet?|8.3|Minuten|Bei einer Astronomischen Einheit sind es rund acht Minuten und zwanzig Sekunden.
zeitgeschehen|Wie viele Mandate hatte das Europäische Parlament zu Beginn der zehnten Wahlperiode nach der Wahl 2024?|720|Sitze|Die Wahl fand in den EU-Staaten vom sechsten bis zum neunten Juni statt.
zeitgeschehen|Wie viele Länder waren unmittelbar vor der Aufnahme Bulgariens zum ersten Januar 2026 in der Eurozone?|20|Länder|Bulgarien wurde das 21. Mitglied.
zeitgeschehen|Wie viele Staaten gehörten der NATO unmittelbar nach dem finnischen Beitritt im April 2023 an?|31|Staaten|Schweden folgte im März des nächsten Jahres als 32. Mitglied.
zeitgeschehen|Wie viele Nachhaltigkeitsziele verabschiedeten die Vereinten Nationen 2015 für ihre Agenda 2030?|17|Ziele|Die Ziele reichen von Armutsbekämpfung bis zum Schutz von Leben unter Wasser.
zeitgeschehen|Um wie viele Minuten wurde der Umlauf von Dimorphos nach dem DART-Einschlag laut erster NASA-Bestätigung im Oktober 2022 kürzer?|32|Minuten|Der Einschlag veränderte die Umlaufbahn des Asteroidenmonds um Didymos.
zeitgeschehen|Wie viele Tage dauerte die Olympische Sommerveranstaltung Paris 2024 einschließlich Eröffnungs- und Schlussfeier, gerechnet vom 26. Juli bis zum 11. August?|17|Tage|Einige Wettbewerbe begannen schon vor der Eröffnung.
zeitgeschehen|Wie viele Tage dauerte die Expo in Osaka 2025 vom 13. April bis 13. Oktober, beide Tage mitgezählt?|184|Tage|Sie blieb gut ein halbes Jahr geöffnet.
zeitgeschehen|In welchem Jahr trat das Pariser Klimaabkommen nach seiner Verabschiedung in Kraft?|2016|Jahr|Die Vertragsparteien hatten es im Dezember des Vorjahres beschlossen.
zehner|Wie viele Personen passen höchstens in eine klassische Fortnite-Battle-Royale-Partie nach dem ursprünglichen Format von 2017?|100|Spieler|Beim ursprünglichen Format war der letzte Überlebende der Sieger.
zehner|Wie viele Oscars gewann Mad Max: Fury Road bei der Verleihung im Jahr 2016?|6|Oscars|Darunter waren Schnitt, Kostümdesign und Szenenbild.
zehner|Wie viele Folgen hatte die US-Miniserie The Pacific von den Produzenten von Band of Brothers?|10|Folgen|Die Miniserie über den Pazifikkrieg lief 2010 bei HBO.
zehner|Auf wie viele Zeichen hob Twitter im November 2017 in den meisten Sprachen sein Limit pro Tweet an?|280|Zeichen|Zuvor lag das reguläre Limit bei 140 Zeichen.
zehner|Wie viele verschiedene iPhone-Modelle kündigte Apple im September 2017 gemeinsam an, wenn man Speicher- und Farbvarianten ignoriert?|3|Modelle|Es waren iPhone 8, iPhone 8 Plus und iPhone X.
zehner|Wie viele Staffeln von How I Met Your Mother begannen in den 2010er-Jahren?|4|Staffeln|Staffel sechs bis neun begannen in den Jahren 2010 bis 2013.
zehner|Wie viele Mitglieder hatte die Girlgroup Fifth Harmony bei ihrem Durchbruch im Jahr 2015?|5|Mitglieder|Camila Cabello verließ die Gruppe Ende 2016.
zehner|Wie viele Länder traten beim Eurovision-Song-Contest-Finale 2010 in Oslo an?|25|Länder|Im Finale gewann Lena für Deutschland mit Satellite.`;

module.exports=raw.split('\n').map((line,i)=>{
  const [theme,prompt,answer,unit,note]=line.split('|');
  return {id:'estimate-themes-'+i,themes:[theme],category:THEMES[theme],prompt,answer:Number(answer),unit,note};
});
