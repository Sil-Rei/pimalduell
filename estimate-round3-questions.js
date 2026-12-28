'use strict';

const {THEMES}=require('./themes');
// Lobby category | prompt | answer | unit | reveal.
const raw=`wissen|Wie viele Ecken hat ein Würfel?|8|Ecken|Zwei gegenüberliegende quadratische Seiten haben je vier Ecken.
wissen|Wie viele Beine hat ein erwachsener Skorpion, wenn man seine Scheren nicht mitzählt?|8|Beine|Wie andere Spinnentiere hat er vier Beinpaare. Die Scheren sitzen an den Pedipalpen.
wissen|Wie viele Zentimeter lang ist ein internationaler Fuß genau?|30.48|cm|Der internationale Fuß entspricht zwölf Zoll.
wissen|Wie viel Grad umfasst die Summe der Innenwinkel eines ebenen regelmäßigen Sechsecks?|720|Grad|Ein Sechseck lässt sich in vier Dreiecke zerlegen.
wissen|Wie lang ist die Umlaufzeit des Mondes um die Erde relativ zu fernen Sternen, in Tagen auf eine Nachkommastelle gerundet?|27.3|Tage|Ein siderischer Monat dauert rund 27,3 Tage. Von Vollmond zu Vollmond dauert es länger.
de|Wie viele Stadtbezirke hat die baden-württembergische Landeshauptstadt Stuttgart?|23|Stadtbezirke|Fünf liegen im inneren Stadtgebiet, achtzehn im äußeren.
de|Wie viele Kreise hat Schleswig-Holstein, wenn man kreisfreie Städte ausdrücklich nicht mitzählt?|11|Kreise|Kiel, Lübeck, Neumünster und Flensburg sind kreisfrei.
de|In welchem Jahr endete die reguläre Nutzung des Flughafens Berlin-Tegel?|2020|Jahr|Nach dem Umzug zum BER startete am 8. November die letzte planmäßige Passagiermaschine.
de|In welchem Jahr begann in Berlin die Bezirksreform, aus der die heutige Einteilung in zwölf Bezirke hervorging?|2001|Jahr|Am 1. Januar wurden zahlreiche bestehende Bezirke zusammengelegt.
pop|Wie viele Holzklötze enthält ein Standard-Jenga-Spiel von Hasbro?|54|Klötze|Der Startturm besteht aus achtzehn Ebenen mit je drei Klötzen.
pop|Wie viele Karten enthält ein zweihändiges klassisches Skatblatt einschließlich der Siebener?|32|Karten|Pro Farbe sind acht Karten enthalten.
pop|In welchem Jahr erschien der erste Roman über Hercule Poirot in den Vereinigten Staaten?|1920|Jahr|Der Roman The Mysterious Affair at Styles erschien in Großbritannien im darauffolgenden Jahr.
stream|In welchem Jahr brachte Apple das iPhone X auf den Markt?|2017|Jahr|Das iPhone X erschien im Jahr des zehnten iPhone-Jubiläums.
stream|Wie viele Kontakte hat der übliche XLR-Anschluss eines dynamischen Monomikrofons?|3|Kontakte|Die übliche XLR-Ausführung für ein analoges Monosignal hat drei Pins.
stream|Wie viele Kanäle führt ein Dolby-Digital-Fünfpunkt-eins-Signal insgesamt mit, wenn man den Effektkanal mitzählt?|6|Kanäle|Fünf Vollbandkanäle und ein LFE-Kanal ergeben zusammen sechs.
serien|In welchem Jahr startete die erste Staffel von Star Trek Deep Space Nine in den USA?|1993|Jahr|Der zweiteilige Auftakt lief am 3. Januar.
serien|Wie viele Staffeln umfasst die ursprüngliche Fernsehserie Akte X vor ihrer Wiederaufnahme im Jahr zweitausendsechzehn?|9|Staffeln|Die ursprüngliche Serie lief von 1993 bis 2002.
serien|Wie viele Staffeln hat die US-Sitcom The West Wing?|7|Staffeln|Die letzte Staffel endete 2006.
serien|In welchem Jahr startete die erste Staffel von Modern Family in den USA?|2009|Jahr|Die Serie endete nach elf Staffeln im Jahr 2020.
filme|In welchem Jahr wurde David Finchers Film Zodiac erstmals veröffentlicht?|2007|Jahr|Jake Gyllenhaal spielt den Cartoonisten Robert Graysmith.
filme|Bei der Oscarverleihung welches Jahres gewann Adrien Brody für Der Pianist als bester Hauptdarsteller?|2003|Jahr|Der Film war im Vorjahr erstmals erschienen.
filme|In welchem Jahr kam Christopher Nolans Film Memento erstmals regulär in den USA ins Kino?|2001|Jahr|Die Festivalpremiere in Venedig war bereits im Jahr 2000.
gaming|Wie viele spielbare Figuren hat das ursprüngliche Super Smash Bros. auf dem Nintendo vierundsechzig?|12|Figuren|Acht Figuren sind anfangs verfügbar, vier lassen sich freischalten.
gaming|Mit wie vielen Lebenspunkten startet ein Spieler im klassischen Magic-Eins-gegen-eins normalerweise?|20|Lebenspunkte|Bei Commander und anderen Varianten gelten andere Lebenssummen.
gaming|In welchem Jahr wurde Resident Evil vier zuerst für den Nintendo GameCube veröffentlicht?|2005|Jahr|Weitere Plattformen folgten später.
sport|Wie viele Federn hat ein normgerechter Federball aus Naturfedern?|16|Federn|Die BWF-Regeln sehen sechzehn gleichmäßig angeordnete Federn vor.
sport|Wie lang ist ein klassischer olympischer Eisschnelllauf-Ovalkurs auf der Langbahn?|400|Meter|Shorttrack findet auf einer deutlich kürzeren Bahn statt.`;
module.exports=raw.split('\n').map((line,i)=>{
  const [theme,prompt,answer,unit,note]=line.split('|');
  return {id:'estimate-r3-'+i,themes:[theme],category:THEMES[theme],prompt,answer:Number(answer),unit,note};
});
