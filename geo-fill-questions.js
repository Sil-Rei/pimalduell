'use strict';

// Id | Lobby-Themen | Karte | Ortstyp | Ziel | Breite | Länge | Frage | Auflösung.
const raw=`cavendish|natur|europe|Forschung|Cambridge, Cavendish Laboratory|52.210|0.091|In welcher englischen Universitätsstadt liegt das Cavendish Laboratory?|Das Labor ist Teil der University of Cambridge und zog aus der Innenstadt nach West Cambridge.
grasse|natur|europe|Forschung|Observatorium Calern, Südfrankreich|43.754|6.922|Wo steht das französische Observatorium Calern, von dem aus Laser zum Mond geschickt werden?|Die Hochebene liegt nahe Grasse und gehört zum Observatoire de la Côte d'Azur.
eiscat|natur|europe|Forschung|EISCAT, Ramfjordmoen|69.584|19.224|Wo liegt die norwegische Forschungsstation Ramfjordmoen des EISCAT-Verbunds?|Sie liegt südöstlich von Tromsø und nutzt Radar zur Erforschung der oberen Atmosphäre.
siding|natur|world|Forschung|Siding Spring Observatory|-31.273|149.071|Wo liegt das Siding Spring Observatory mit dem Anglo-Australian Telescope?|Es steht in New South Wales nahe Coonabarabran.
longyearbyen|natur|world|Atmosphäre|Kjell Henriksen Observatory|78.148|16.043|Wo steht das Kjell Henriksen Observatory zur Beobachtung des Polarlichts?|Das Observatorium liegt nahe Longyearbyen auf Spitzbergen.
fossil|natur,de|germany|Fossilien|Grube Messel|49.918|8.756|Wo liegt die Fossillagerstätte Grube Messel, die für frühe Säugetiere bekannt ist?|Die Grube liegt nordöstlich von Darmstadt.
solnhofen|natur,de|germany|Fossilien|Solnhofen|48.896|10.997|Wo liegt der Ort im Altmühltal, nach dem der für Archaeopteryx-Funde bekannte Plattenkalk benannt ist?|Solnhofen liegt im bayerischen Altmühltal.
chicxulub|natur|world|Geologie|Chicxulub-Krater|21.3|-89.5|Wo liegt der Chicxulub-Krater, der mit dem Ende der Kreidezeit in Verbindung steht?|Der Einschlagkrater liegt teilweise unter der mexikanischen Halbinsel Yucatán und teilweise unter dem Meer.
desy|natur,de|germany|Forschung|Hamburg, DESY|53.577|9.879|Wo befindet sich der Hamburger Standort des Forschungszentrums DESY?|Das Labor liegt im Hamburger Westen im Stadtteil Bahrenfeld.
fukushima|zeitgeschehen,zehner|world|Historisches Ereignis|Fukushima Daiichi|37.421|141.03|Wo lag das Kraftwerk Fukushima Daiichi, das 2011 von einem Tsunami getroffen wurde?|Es liegt an der Pazifikküste von Honshū.
hiroshima|zeitgeschehen|world|Diplomatie|Hiroshima|34.395|132.455|Wo trafen sich die G7-Staats- und Regierungschefs 2023 zum Gipfel in Japan?|Die japanische Präsidentschaft wählte Hiroshima als Gipfelstadt.
elmau|zeitgeschehen,de|germany|Diplomatie|Schloss Elmau|47.461|11.187|Wo tagten die G7 in Deutschland im Jahr 2022?|Schloss Elmau liegt in den bayerischen Alpen bei Krün.
cornwall|zeitgeschehen|europe|Diplomatie|Carbis Bay|50.196|-5.464|Wo fand der britische G7-Gipfel 2021 statt?|Carbis Bay liegt nahe St Ives an der Küste von Cornwall.
g20-johannesburg|zeitgeschehen|world|Diplomatie|Johannesburg Expo Centre|-26.242|27.979|Wo fand 2025 der erste G20-Gipfel auf dem afrikanischen Kontinent statt?|Das Expo Centre liegt bei Nasrec im Südwesten Johannesburgs.
g20-bali|zeitgeschehen|world|Diplomatie|Nusa Dua, Bali|-8.8|115.23|Wo trafen sich die G20-Staats- und Regierungschefs 2022 in Indonesien?|Nusa Dua liegt im Südosten Balis.
brisbane|zeitgeschehen,zehner|world|Diplomatie|Brisbane, Australien|-27.475|153.012|Wo richtete Australien im November 2014 den G20-Gipfel aus?|Tagungsort war das Brisbane Convention and Exhibition Centre.
expo-dubai|zeitgeschehen|world|Klimakonferenz|Expo City Dubai|24.963|55.151|Wo tagte 2023 die UN-Klimakonferenz COP28?|Sie fand auf dem früheren Ausstellungsgelände der Expo Dubai statt.
athens|zeitgeschehen|europe|Kultur|Athen, Technopolis|37.979|23.714|Wo befindet sich die Kulturanlage Technopolis, die 2018 Veranstaltungen zum UNESCO-Welthauptstadt-des-Buches-Jahr beherbergte?|Das alte Gaswerk liegt im Athener Stadtteil Gazi.
london|zehner,sport|europe|Sport|Olympiastadion London|51.538|-0.016|Wo wurde die Eröffnungsfeier der Londoner Sommerspiele 2012 ausgetragen?|Das Stadion steht im Queen Elizabeth Olympic Park in Stratford.
rio|zehner,sport|world|Sport|Maracanã, Rio de Janeiro|-22.912|-43.230|Wo gewann Brasiliens Männer-Fußballteam nach Neymars Elfmeter Olympia-Gold?|Das Maracanã ist das große Stadion von Rio de Janeiro.
wimbledon|zehner,sport|europe|Sport|All England Club, Wimbledon|51.434|-0.214|Wo gewann Andy Murray 2013 zum ersten Mal das Herreneinzel in Wimbledon?|Der Centre Court liegt im Südwesten Londons.
kyoto|zehner,gaming|world|Gaming|Nintendo-Hauptsitz, Kyōto|34.97|135.756|Wo befindet sich der Hauptsitz von Nintendo, das 2017 die Switch auf den Markt brachte?|Die Firma wurde schon im 19. Jahrhundert in Kyōto als Spielkartenhersteller gegründet.
santa|zehner,filme|america|Film|Los Angeles, Griffith Observatory|34.118|-118.300|Wo liegt die Sternwarte, in der La La Land die Planetariumsszene ansiedelt?|Sie steht im Griffith Park über Los Angeles.
annecy|zehner,filme|europe|Film|Annecy, Frankreich|45.899|6.128|Wo findet das Animationsfilmfestival statt, bei dem Ich habe meinen Körper verloren 2019 den Hauptpreis gewann?|Die Stadt liegt am gleichnamigen See in den französischen Alpen.`;

module.exports=raw.split('\n').map(line=>{
  const [id,themes,region,topic,place,lat,lon,prompt,note]=line.split('|');
  return {id:'atlas-fill-'+id,type:'map',region,place,answer:{lat:Number(lat),lon:Number(lon)},
    prompt,note,topic,category:'Geografie · '+topic,themes:themes.split(','),unit:'km'};
});
