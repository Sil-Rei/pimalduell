'use strict';

const raw=`svalbard|natur|world|Forschung|Svalbard Global Seed Vault|78.2358|15.4914|Wo liegt der weltweite Saatguttresor auf Spitzbergen?|Der Tresor liegt bei Longyearbyen im norwegischen Svalbard-Archipel.
kourou|natur|world|Raumfahrt|Europäischer Weltraumbahnhof bei Kourou|5.232|-52.775|Wo befindet sich der europäische Weltraumbahnhof in Französisch-Guayana?|Von hier starteten Ariane-Raketen und das James-Webb-Weltraumteleskop.
meerkat|natur|world|Forschung|MeerKAT-Radioteleskop|-30.7132|21.4431|Wo stehen die 64 Antennen des südafrikanischen Radioteleskops MeerKAT?|Die Schüsseln stehen in der Karoo in Südafrika.
alma|natur|world|Forschung|ALMA-Observatorium|-23.029|-67.755|Wo steht das ALMA-Observatorium auf der Chajnantor-Hochebene?|Es liegt in der chilenischen Atacamawüste auf etwa fünftausend Metern Höhe.
goldstone|natur|america|Raumfahrt|Goldstone Deep Space Communications Complex|35.426|-116.89|Wo betreibt die NASA ihre Deep-Space-Antennen in der Mojave-Wüste?|Goldstone in Kalifornien ist eine der drei Stationen des weltweiten Deep Space Network.
parkes|natur|world|Forschung|Parkes-Observatorium|-32.998|148.263|Wo steht das australische Parkes-Radioteleskop?|Seine Schüssel half, die Fernsehbilder der Apollo-11-Mondlandung zu empfangen.
hanford|natur,zehner|america|Forschung|LIGO Hanford|46.455|-119.408|Wo setzt das LIGO-Observatorium Hanford Laser zur Messung von Gravitationswellen ein?|Das Observatorium liegt im US-Bundesstaat Washington am Columbia River.
effelsberg|natur,de|germany|Forschung|Radioteleskop Effelsberg|50.5248|6.8836|Wo steht das große Radioteleskop Effelsberg?|Das hundert Meter große Teleskop steht bei Bad Münstereifel in der Eifel.
nobel|natur|europe|Forschung|Stockholmer Konzerthaus|59.335|18.063|Wo findet im Stockholmer Konzerthaus die Verleihung des Physik- und Chemienobelpreises statt?|Die Zeremonie findet am zehnten Dezember statt. Der Friedensnobelpreis wird in Oslo vergeben.
belem|zeitgeschehen|world|Klimakonferenz|Belém, Brasilien|-1.456|-48.503|Wo tagte 2025 die UN-Klimakonferenz COP30?|Belém liegt im Bundesstaat Pará, am Rand des Amazonasdeltas.
yumeshima|zeitgeschehen|world|Weltausstellung|Yumeshima bei Osaka|34.650|135.386|Auf welcher künstlichen Insel stand der große Holzring der Expo 2025?|Yumeshima liegt in der Bucht von Osaka.
erfurt|zeitgeschehen,de|germany|Welterbe|Alte Synagoge, Erfurt|50.9782|11.0292|Wo steht die Alte Synagoge, die 2023 mit der Mikwe und dem Steinernen Haus zum Welterbe erklärt wurde?|Die Alte Synagoge liegt wenige Schritte vom Erfurter Fischmarkt entfernt.
chemnitz|zeitgeschehen,de|germany|Kultur|Chemnitz|50.833|12.921|Wo lag die deutsche Europäische Kulturhauptstadt des Jahres 2025?|Chemnitz trug den Titel parallel zu Nova Gorica mit Gorizia.
gorizia|zeitgeschehen|europe|Kultur|Nova Gorica und Gorizia|45.956|13.635|Wo liegt der grenzüberschreitende Standort der Europäischen Kulturhauptstadt Nova Gorica und Gorizia?|Die beiden Städte liegen beiderseits der Grenze zwischen Slowenien und Italien.
baku|zeitgeschehen|world|Klimakonferenz|Baku, Aserbaidschan|40.409|49.867|Wo fand 2024 die UN-Klimakonferenz COP29 am Kaspischen Meer statt?|Die Konferenz fand in der aserbaidschanischen Hauptstadt statt.
cali|zeitgeschehen|world|Weltereignis|Santiago de Cali, Kolumbien|3.4516|-76.532|Wo wurde die UN-Biodiversitätskonferenz COP16 im Herbst 2024 eröffnet?|Cali liegt im Südwesten Kolumbiens. Unterbrochene Verhandlungen wurden später in Rom fortgesetzt.
tsukuba|zeitgeschehen,natur|world|Raumfahrt|Tsukuba Space Center, Japan|36.066|140.128|Von welchem Forschungszentrum aus überwacht JAXA das japanische ISS-Labor Kibō?|Das Kontrollzentrum steht in Tsukuba nordöstlich von Tokio.
singapur|zeitgeschehen,zehner|world|Diplomatie|Sentosa, Singapur|1.249|103.824|Wo traf sich Donald Trump 2018 erstmals mit Kim Jong-un?|Das Treffen fand im Capella Hotel auf Sentosa statt.
pyeongchang|zehner|world|Sport|Pyeongchang, Südkorea|37.666|128.706|Wo wurden 2018 die Olympischen Winterspiele mit vielen Schnee-Wettbewerben in der Region Alpensia ausgetragen?|Pyeongchang liegt in der südkoreanischen Provinz Gangwon.
sochi|zehner|europe|Sport|Olympiapark Sotschi|43.405|39.956|Wo stand das Küstenstadion zur Eröffnung der Winterspiele 2014?|Das Olympiastadion Fischt steht südlich des Zentrums von Sotschi am Schwarzen Meer.
belo|zehner|world|Sport|Estádio Mineirão, Belo Horizonte|-19.866|-43.971|Wo gewann Deutschland das WM-Halbfinale 2014 mit sieben zu eins?|Im Mineirão in Belo Horizonte ging Deutschland bereits mit fünf zu null in die Pause.
kazan|zehner|world|Sport|Kasan-Arena, Russland|55.821|49.160|Wo schied Deutschland bei der WM 2018 nach der Niederlage gegen Südkorea aus?|Das letzte Gruppenspiel fand in der Kasan-Arena statt.
zhangjiajie|zehner|world|Reise und Kultur|Glasbrücke von Zhangjiajie|29.399|110.698|Wo öffnete 2016 die große Glasbodenbrücke über dem Zhangjiajie Grand Canyon?|Die Brücke liegt in der chinesischen Provinz Hunan.
dusseldorf|zehner|germany|Musik|Düsseldorf Arena|51.261|6.733|Wo stand die große ESC-Bühne im Jahr nach Lenas Sieg mit Satellite?|Der ESC 2011 zog in die Düsseldorfer Arena. Aserbaidschan gewann das Finale.
mitaka|zehner|world|Reise und Kultur|Ghibli-Museum, Mitaka|35.697|139.570|Wo befindet sich das Ghibli-Museum, in dem unter anderem der 2018 erstmals öffentlich gezeigte Kurzfilm Boro die Raupe vorgeführt wurde?|Das Museum steht in Mitaka im Westen der Präfektur Tokio.`;

module.exports=raw.split('\n').map(line=>{
  const [id,themes,region,topic,place,lat,lon,prompt,note]=line.split('|');
  return {id:'atlas-themes-'+id,type:'map',region,place,answer:{lat:Number(lat),lon:Number(lon)},
    prompt,note,topic,category:'Geografie · '+topic,themes:themes.split(','),unit:'km'};
});
