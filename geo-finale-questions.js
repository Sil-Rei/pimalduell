'use strict';

// World Heritage coordinates from UNESCO DataHub (CC BY-SA 4.0), rounded to five decimals.
const heritage = [
  ["1470","germany","Naumburger Dom",51.15481,11.804,"Wo steht der Naumburger Dom mit der berühmten Stifterfigur Uta?","Der Dom steht in Sachsen-Anhalt."],
  ["1447","germany","Kloster Corvey",51.77828,9.41025,"Wo stand die karolingische Reichsabtei Corvey?","Gesucht ist das Kloster bei Höxter an der Weser."],
  ["1413","germany","Bergpark Wilhelmshöhe",51.31583,9.39306,"Wo liegen die Wasserkaskaden des Bergparks Wilhelmshöhe?","Über dem Bergpark bei Kassel steht die Herkulesfigur."],
  ["534bis-001","germany","Wörlitzer Park",51.85,12.43333,"Wo liegt der Wörlitzer Park im Gartenreich Dessau-Wörlitz?","Der Landschaftspark liegt östlich von Dessau."],
  ["974","germany","Klosterinsel Reichenau",47.69872,9.06131,"Wo liegt die Klosterinsel Reichenau im Bodensee?","Die Insel liegt im Untersee westlich von Konstanz."],
  ["720","germany","Grube Messel",49.918,8.757,"Wo liegt die hessische Fossilienfundstätte Grube Messel?","Die frühere Ölschiefergrube liegt nordöstlich von Darmstadt."],
  ["546","germany","Kloster Maulbronn",49.001,8.80666,"Wo steht das mittelalterliche Kloster Maulbronn?","Gesucht ist die Klosteranlage zwischen Pforzheim und Heilbronn."],
  ["515-001","germany","Kloster Lorsch",49.65369,8.56858,"Wo steht die erhaltene Königshalle des Klosters Lorsch?","Lorsch liegt an der Bergstraße im Süden Hessens."],
  ["288","germany","Schlösser Augustusburg und Falkenlust",50.82503,6.90978,"Wo liegen die zum Welterbe gehörenden Schlösser Augustusburg und Falkenlust?","Sie stehen in Brühl bei Köln."],
  ["1656-001","germany","Alte Synagoge Erfurt",50.97866,11.02923,"Wo steht die Alte Synagoge, die zum jüdisch-mittelalterlichen Erbe in Erfurt gehört?","Das Gebäude liegt in der Altstadt von Erfurt."],
  ["965","europe","Rietveld-Schröder-Haus",52.08533,5.14756,"Wo steht das niederländische Rietveld-Schröder-Haus?","Es steht in Utrecht."],
  ["941-001","europe","Mykene",37.73333,22.75,"Wo liegt Mykene mit seinem Löwentor?","Die Ausgrabungsstätte liegt auf dem Peloponnes."],
  ["818","europe","Windmühlen von Kinderdijk",51.8825,4.64944,"Wo stehen die historischen Windmühlen von Kinderdijk?","Sie liegen südöstlich von Rotterdam."],
  ["699","europe","Altstadt von Luxemburg",49.61,6.13333,"Wo liegen die alten Befestigungen des Stadtzentrums von Luxemburg?","Sie liegen in der Hauptstadt des Großherzogtums."],
  ["617","europe","Český Krumlov",48.81069,14.31503,"Wo liegt die tschechische Altstadt Český Krumlov in einer Moldauschleife?","Der deutsche Name ist Böhmisch Krumau."],
  ["347-001","europe","Santiago de Compostela",42.88075,-8.54469,"Wo liegt die Altstadt von Santiago de Compostela?","Dort endet der klassische Jakobsweg in Galicien."],
  ["216","europe","Rila-Kloster",42.13482,23.30825,"Wo liegt das Rila-Kloster in Bulgarien?","Es liegt im Rila-Gebirge südlich von Sofia."],
  ["162","europe","Kathedrale von Amiens",49.895,2.30167,"Wo steht die gotische Kathedrale von Amiens?","Sie steht nördlich von Paris."],
  ["165","europe","Abtei Fontenay",47.63944,4.38911,"Wo steht die Zisterzienserabtei Fontenay in Frankreich?","Sie liegt in Burgund."],
  ["131","europe","Valletta",35.90056,14.51444,"Wo liegt die Stadtbefestigung von Valletta?","Valletta ist die Hauptstadt Maltas."],
  ["42","europe","Kirche von Bojana",42.64467,23.26619,"Wo steht die Kirche von Bojana mit ihren mittelalterlichen Wandmalereien?","Sie liegt im Südwesten der bulgarischen Hauptstadt Sofia."],
  ["1303","europe","Pontcysyllte-Aquädukt",52.97028,-3.08778,"Wo trägt das Pontcysyllte-Aquädukt einen Kanal hoch über ein Tal?","Das Bauwerk überquert den Fluss Dee im Nordosten von Wales."],
  ["1503","world","Nan Madol",6.83972,158.33083,"Wo liegt die Ruinenstadt Nan Madol im Pazifik?","Sie liegt an der Küste der Insel Pohnpei."],
  ["1077","world","Tacht-e Suleiman",36.60389,47.235,"Wo liegt die historische Anlage Tacht-e Suleiman im heutigen Iran?","Sie liegt im Hochland im Nordwesten des Landes."],
  ["1055","world","Altstadt von Lamu",-2.28444,40.8525,"Wo liegt die Altstadt von Lamu an der ostafrikanischen Küste?","Sie liegt auf einer Insel vor der Küste Kenias."],
  ["567","world","Tiwanaku",-16.555,-68.67328,"Wo liegen die Ruinen von Tiwanaku in den Anden?","Sie liegen in Bolivien nahe dem Titicacasee."],
  ["816","world","Changdeokgung",37.57889,126.99111,"Wo steht der koreanische Palast Changdeokgung?","Der Palast steht in Seoul."],
  ["715","world","Rapa Nui",-27.0744,-109.36568,"Wo liegt der Nationalpark Rapa Nui?","Rapa Nui heißt auch Osterinsel und gehört zu Chile."],
  ["661","world","Burg Himeji",34.83333,134.7,"Wo steht die japanische Burg Himeji?","Sie steht westlich von Kobe auf Honshū."],
  ["566","world","Sucre",-19.04799,-65.25959,"Wo liegt die historische Altstadt von Sucre?","Sucre ist die verfassungsmäßige Hauptstadt Boliviens."],
  ["116","world","Djenné",13.90208,-4.55089,"Wo liegt die historische Lehmbaustadt Djenné?","Sie liegt in Mali, im Binnendelta des Niger."],
  ["411","world","Palenque",17.48333,-92.05,"Wo liegen die Maya-Ruinen von Palenque?","Die Ruinen liegen im mexikanischen Bundesstaat Chiapas."],
  ["444","world","Aït-Ben-Haddou",31.04722,-7.12889,"Wo liegt das befestigte Lehmdorf Aït-Ben-Haddou?","Es liegt in Marokko südlich des Hohen Atlas."],
  ["377-001","world","Hattuša",40.01389,34.62056,"Wo lag die hethitische Hauptstadt Hattuša?","Die Ausgrabung liegt in Anatolien bei Boğazkale."],
  ["124","world","Ouro Preto",-20.38889,-43.50556,"Wo liegt die frühere brasilianische Bergbaustadt Ouro Preto?","Sie liegt im Bundesstaat Minas Gerais."],
  ["27","world","Mesa Verde",37.26167,-108.48556,"Wo liegt der Nationalpark Mesa Verde mit den Felsbehausungen der Ancestral Puebloans?","Er liegt im Südwesten Colorados."],
  ["26","world","Insel Gorée",14.66722,-17.40083,"Wo liegt die Insel Gorée?","Sie liegt vor der senegalesischen Hauptstadt Dakar."],
];

// Euro 2024 venues named in the UEFA venue guide. Pins mark the pitches.
const stadiums = [
  ["munich","München, Allianz Arena",48.2188,11.6247,"Wo wurde die Männer-Fußball-EM 2024 mit Deutschland gegen Schottland eröffnet?","Im Münchner Stadion im Stadtteil Fröttmaning."],
  ["leipzig","Leipzig, Stadion am Sportforum",51.3458,12.3483,"Wo liegt das Stadion am Sportforum, in dem bei der Männer-Fußball-EM 2024 drei Gruppenspiele und ein Achtelfinale stattfanden?","Gesucht ist das Leipziger Stadion neben der Festwiese am Sportforum."],
  ["stuttgart","Stuttgart, Arena im Neckarpark",48.7923,9.232,"Wo wurde das Viertelfinale der Männer-Fußball-EM 2024 zwischen Deutschland und Spanien ausgetragen?","In der Stuttgarter Arena im Neckarpark."],
  ["frankfurt","Frankfurt am Main, Waldstadion",50.0686,8.6455,"Wo steht das Waldstadion, in dem bei der Männer-Fußball-EM 2024 das Achtelfinale Portugal gegen Slowenien gespielt wurde?","Im Frankfurter Stadtwald."],
  ["berlin","Berlin, Olympiastadion",52.5147,13.2395,"Wo wurde das Endspiel der Männer-Fußball-EM 2024 ausgetragen?","Spanien gewann im Berliner Olympiastadion gegen England."],
  ["duesseldorf","Düsseldorf, Arena am Rhein",51.2617,6.7331,"Wo fand bei der Männer-Fußball-EM 2024 das Viertelfinale England gegen die Schweiz statt?","In der Arena am Rhein in Düsseldorf."],
  ["hamburg","Hamburg, Volksparkstadion",53.5873,9.8986,"Wo steht das Volksparkstadion, in dem bei der Männer-Fußball-EM 2024 Portugal und Frankreich im Viertelfinale spielten?","Am Altonaer Volkspark in Hamburg."],
  ["koeln","Köln, Stadion in Müngersdorf",50.9335,6.8752,"Wo steht das EM-Stadion im Stadtteil Müngersdorf?","Im Kölner Westen. Dort fanden 2024 fünf EM-Spiele statt."],
];

module.exports = [
  ...heritage.map(([ref,region,place,lat,lon,prompt,note])=>({
    id:'atlas-unesco-'+ref,region,place,answer:{lat,lon},prompt,note,topic:'Welterbe',
    themes:region==='germany'?['de','wissen']:['wissen'],
  })),
  ...stadiums.map(([key,place,lat,lon,prompt,note])=>({
    id:'atlas-euro24-'+key,region:'germany',place,answer:{lat,lon},prompt,note,topic:'Sport',themes:['de','sport'],
  })),
].map(q=>({type:'map',category:'Geografie · '+q.topic,unit:'km',...q}));
