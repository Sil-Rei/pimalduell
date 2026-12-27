'use strict';
/* Was seh ich da? Motive für das Bilderrätsel samt Antwortprüfung.
   Eigene Bilder (Promis, Politiker, Freunde, was ihr wollt) kommen in den Ordner eigene-bilder/:
   Der Dateiname ist die Lösung, ein Unterordner wird als Hinweis angezeigt. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {norm,checkBuzzer}=require('./desk-questions');
const KINDS={tier:'Tier',bauwerk:'Bauwerk',person:'Berühmte Person',kunst:'Kunstwerk',essen:'Essen',ding:'Gegenstand',ort:'Ort oder Naturschauspiel'};
// Art | Lösung | weitere richtige Antworten | Wikipedia-Artikel | Datei bei Wikimedia
const raw=String.raw`tier|Elefant|afrikanischer elefant|African bush elephant|178 Male African bush elephant in Etosha National Park Photo by Giles Laurent.jpg
tier|Giraffe||Giraffe|Giraffe Mikumi National Park.jpg
tier|Zebra||Plains zebra|Equus quagga burchellii - Etosha, 2014.jpg
tier|Löwe||Lion|020 The lion king Snyggve in the Serengeti National Park Photo by Giles Laurent.jpg
tier|Tiger||Tiger|Bengal tiger (Panthera tigris tigris) female 3 crop.jpg
tier|Koala|koalabär|Koala|Koala climbing tree.jpg
tier|Panda|pandabär;großer panda|Giant panda|Grosser Panda.JPG
tier|Pinguin|königspinguin;kaiserpinguin|King penguin|SGI-2016-South Georgia (Fortuna Bay)–King penguin (Aptenodytes patagonicus) 04.jpg
tier|Flamingo||American flamingo|American Flamingo JG.jpg
tier|Eisbär||Polar bear|Polar Bear - Alaska (cropped).jpg
tier|Faultier||Brown-throated sloth|Bicho-preguiça 3.jpg
tier|Igel||European hedgehog|Erinaceus europaeus LC0119.jpg
tier|Eichhörnchen||Red squirrel|Squirrel posing.jpg
tier|Waschbär||Raccoon|Raccoon in Central Park (35264).jpg
tier|Erdmännchen||Meerkat|Meerkat (Suricata suricatta) Tswalu.jpg
tier|Schnabeltier||Platypus|Duck-billed platypus (Ornithorhynchus anatinus) Scottsdale.jpg
tier|Chamäleon||Panther chameleon|Panther chameleon (Furcifer pardalis) male Nosy Be.jpg
tier|Krake|oktopus;tintenfisch|Common octopus|Octopus2.jpg
tier|Seepferdchen||Hippocampus kuda|Hal - Hippocampus kuda - 4.jpg
tier|Nashorn|rhinozeros|White rhinoceros|109 Male White rhinoceros walking in the Kalahari Desert of Namibia Photo by Giles Laurent.jpg
tier|Nilpferd|flusspferd;hippo|Hippopotamus|Portrait Hippopotamus in the water.jpg
tier|Strauß|vogel strauß|Common ostrich|Struthio camelus - Etosha 2014 (3).jpg
tier|Känguru||Red kangaroo|Red kangaroo - melbourne zoo.jpg
tier|Lama|alpaka|Llama|Llamas, Vernagt-Stausee, Italy.jpg
tier|Uhu|eule|Eurasian eagle-owl|Bubo bubo 3 (Martin Mecnarowski).jpg
tier|Axolotl||Axolotl|Axolotl ganz.jpg
tier|Stinktier|skunk|Striped skunk|Skunk about to spray.jpg
tier|Gottesanbeterin||Mantis|Mantis (European).jpg
tier|Qualle||Jellyfish|Jelly cc11.jpg
tier|Orca|schwertwal;killerwal|Orca|Killerwhales jumping.jpg
bauwerk|Eiffelturm||Eiffel Tower|Tour Eiffel Wikimedia Commons (cropped).jpg
bauwerk|Freiheitsstatue|statue of liberty|Statue of Liberty|Front view of Statue of Liberty (cropped).jpg
bauwerk|Kolosseum||Colosseum|Colosseo 2020.jpg
bauwerk|Taj Mahal||Taj Mahal|Taj Mahal (Edited).jpeg
bauwerk|Brandenburger Tor||Brandenburg Gate|Brandenburger Tor abends.jpg
bauwerk|Schloss Neuschwanstein|neuschwanstein|Neuschwanstein Castle|Schloss Neuschwanstein (45 mm).jpg
bauwerk|Kölner Dom||Cologne Cathedral|Kölner Dom - Westfassade 2022 ohne Gerüst-0968 b.jpg
bauwerk|Big Ben|elizabeth tower|Big Ben|Elizabeth Tower and the north front of the Palace of Westminster, London.jpg
bauwerk|Opernhaus von Sydney|oper sydney;sydney oper;opernhaus sydney;oper von sydney;sydney opera house|Sydney Opera House|Sydney opera house side view.jpg
bauwerk|Stonehenge||Stonehenge|Stonehenge2007 07 30.jpg
bauwerk|Golden Gate Bridge|golden gate brücke;golden gate|Golden Gate Bridge|Golden Gate Bridge as seen from Battery East.jpg
bauwerk|Schiefer Turm von Pisa|turm von pisa;schiefer turm;der schiefe turm von pisa|Leaning Tower of Pisa|Italy - Pisa - Leaning Tower.jpg
bauwerk|Chinesische Mauer|große mauer|Great Wall of China|The Great Wall of China at Jinshanling-edit.jpg
bauwerk|Sphinx|sphinx von gizeh|Great Sphinx of Giza|Sphinx with the third pyramid.jpg
bauwerk|Burj Khalifa||Burj Khalifa|Burj Khalifa (worlds tallest building) and the Dubai skyline (25781049892).jpg
bauwerk|Christusstatue in Rio|christusstatue;cristo redentor;jesus statue;christus der erlöser;jesusstatue|Christ the Redeemer (statue)|Christ the Redeemer - Cristo Redentor.jpg
bauwerk|Sagrada Família||Sagrada Família|Fachada de la Sagrada Familia - 2026 - a.jpg
bauwerk|Machu Picchu||Machu Picchu|Machu Picchu, 2023 (012).jpg
bauwerk|Akropolis|parthenon|Parthenon|The Parthenon in Athens.jpg
bauwerk|Petra|felsenstadt petra;schatzhaus|Al-Khazneh|Al khazneh.jpg
bauwerk|Reichstag|bundestag;reichstagsgebäude|Reichstag building|Berlin reichstag west panorama 2.jpg
bauwerk|Tower Bridge||Tower Bridge|Tower Bridge at Dawn.jpg
bauwerk|Berliner Fernsehturm|fernsehturm;alex;fernsehturm berlin|Fernsehturm Berlin|Berliner Fernsehturm, Sicht vom Neptunbrunnen - Berlin Mitte.jpg
bauwerk|Elbphilharmonie|elphi|Elbphilharmonie|Elbphilharmonie 2025.jpg
bauwerk|Moai|osterinsel;osterinsel statuen;steinköpfe|Moai|AhuTongariki.JPG
bauwerk|Basilius-Kathedrale|kreml;basilius kathedrale;roter platz|Saint Basil's Cathedral|Saint Basil's Cathedral in Moscow.jpg
bauwerk|Angkor Wat||Angkor Wat|Angkor Wat.jpg
bauwerk|Hollywood-Schriftzug|hollywood sign;hollywood;hollywood zeichen|Hollywood Sign|Hollywood sign (8485145044).jpg
bauwerk|Pyramiden von Gizeh|pyramiden;pyramide;cheops pyramide|Giza pyramid complex|Pyramids of the Giza Necropolis.jpg
person|Goethe|johann wolfgang von goethe|Johann Wolfgang von Goethe|Goethe (Stieler 1828).jpg
person|Mozart|wolfgang amadeus mozart|Wolfgang Amadeus Mozart|The Mozart Family - Wolfgang Amadeus Mozart headshot.jpg
person|Beethoven|ludwig van beethoven|Ludwig van Beethoven|Joseph Karl Stieler's Beethoven mit dem Manuskript der Missa solemnis.jpg
person|Johann Sebastian Bach|bach|Johann Sebastian Bach|Johann Sebastian Bach.jpg
person|Martin Luther|luther|Martin Luther|Lucas Cranach d.Ä. - Martin Luther, 1528 (Veste Coburg).jpg
person|Napoleon|napoleon bonaparte;bonaparte|Napoleon|Jacques-Louis David - The Emperor Napoleon in His Study at the Tuileries - Google Art Project.jpg
person|Shakespeare|william shakespeare|William Shakespeare|William Shakespeare by John Taylor, edited.jpg
person|Friedrich der Große|alter fritz;friedrich der zweite;friedrich ii|Frederick the Great|Friedrich der Große - Johann Georg Ziesenis - Google Cultural Institute (cropped 2).jpg
person|Nofretete||Nefertiti Bust|Nofretete Neues Museum.jpg
person|Christoph Kolumbus|kolumbus;columbus|Christopher Columbus|Portrait of a Man, Said to be Christopher Columbus.jpg
person|Schiller|friedrich schiller|Friedrich Schiller|Friedrich Schiller by Ludovike Simanowiz.jpg
person|Ludwig der Vierzehnte|sonnenkönig;ludwig xiv;ludwig 14;ludwig der 14|Louis XIV|Louis XIV of France.jpg
person|Julius Caesar|caesar;cäsar;julius cäsar|Julius Caesar|Retrato de Julio César (26724093101) (cropped).jpg
person|Isaac Newton|newton|Isaac Newton|Portrait of Sir Isaac Newton, 1689 (brightened).jpg
person|Galileo Galilei|galileo;galilei|Galileo Galilei|Galileo Galilei (1564-1642) RMG BHC2700.tiff
person|Marie Antoinette||Marie Antoinette|Louise Elisabeth Vigée-Lebrun - Marie-Antoinette dit « à la Rose » - Google Art Project.jpg
person|George Washington|washington|George Washington|Gilbert Stuart Williamstown Portrait of George Washington.jpg
person|Heinrich der Achte|heinrich viii;heinrich 8;heinrich der 8|Henry VIII|After Hans Holbein the Younger - Portrait of Henry VIII - Google Art Project.jpg
person|Elisabeth die Erste|elisabeth i;queen elizabeth;elisabeth 1;königin elisabeth|Elizabeth I|Darnley stage 3.jpg
person|Immanuel Kant|kant|Immanuel Kant|Immanuel Kant - Gemaelde 1.jpg
person|Maria Theresia||Maria Theresa|Kaiserin Maria Theresia (HRR).jpg
person|Sokrates||Socrates|Socrates Louvre.jpg
person|Vincent van Gogh|van gogh|Vincent van Gogh|Vincent van Gogh - Self-Portrait - Google Art Project (454045).jpg
person|Albrecht Dürer|dürer|Albrecht Dürer|Dürer Alte Pinakothek.jpg
kunst|Mona Lisa||Mona Lisa|Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg
kunst|Das Mädchen mit dem Perlenohrring|mädchen mit dem perlenohrring;perlenohrring;mädchen mit perlenohrring|Girl with a Pearl Earring|1665 Girl with a Pearl Earring.jpg
kunst|Sternennacht|die sternennacht|The Starry Night|VanGogh-starry night ballance1.jpg
kunst|Der Schrei|schrei|The Scream|Edvard Munch, 1893, The Scream, oil, tempera and pastel on cardboard, 91 x 73 cm, National Gallery of Norway.jpg
kunst|Die Geburt der Venus|geburt der venus;venus|The Birth of Venus|Sandro Botticelli - La nascita di Venere - Google Art Project - edited.jpg
kunst|Das letzte Abendmahl|abendmahl;letztes abendmahl;das abendmahl|The Last Supper (Leonardo)|The Last Supper - Leonardo Da Vinci - High Resolution 32x16.jpg
kunst|Die große Welle|welle;die große welle vor kanagawa;große welle|The Great Wave off Kanagawa|Tsunami by hokusai 19th century.jpg
kunst|Der Kuss|kuss|The Kiss (Klimt)|The Kiss - Gustav Klimt - Google Cultural Institute.jpg
kunst|Die Erschaffung Adams|erschaffung adams;sixtinische kapelle;die erschaffung des adam|The Creation of Adam|Michelangelo - Creation of Adam (cropped).jpg
kunst|Der Wanderer über dem Nebelmeer|wanderer über dem nebelmeer;wanderer|Wanderer above the Sea of Fog|Caspar David Friedrich - Wanderer above the Sea of Fog.jpeg
kunst|Sonnenblumen|sonnenblumen von van gogh|Sunflowers (Van Gogh series)|Vincent Willem van Gogh 127.jpg
kunst|David|david von michelangelo;michelangelos david|David (Michelangelo)|Michelangelo's David - right view 2.jpg
kunst|Die Nachtwache|nachtwache|The Night Watch|La ronda de noche, por Rembrandt van Rijn.jpg
kunst|Feldhase|der hase;hase;dürers hase;dürer hase|Young Hare|Albrecht Dürer - Hare, 1502 - Google Art Project.jpg
essen|Döner|döner kebab;kebab|Doner kebab|Döner kebab slicing.jpg
essen|Brezel|breze;brezn|Pretzel|BrezelnSalz02 (cropped).JPG
essen|Pizza||Pizza|Pizza-3007395.jpg
essen|Sushi||Sushi|Sushi platter.jpg
essen|Burger|hamburger;cheeseburger|Hamburger|RedDot Burger.jpg
essen|Currywurst||Currywurst|20220430 currywurst.jpg
essen|Ananas||Pineapple|കൈതച്ചക്ക.jpg
essen|Erdbeere|erdbeeren|Strawberry|Garden strawberry (Fragaria × ananassa) single2.jpg
essen|Avocado||Avocado|Persea americana fruit 2.JPG
essen|Croissant||Croissant|Croissant-Petr Kratochvil.jpg
essen|Brokkoli|broccoli|Broccoli|Broccoli and cross section edit.jpg
essen|Popcorn||Popcorn|Popcorn - Studio - 2011.jpg
essen|Wassermelone|melone|Watermelon|Taiwan 2009 Tainan City Organic Farm Watermelon FRD 7962.jpg
essen|Pommes|pommes frites;fritten|French fries|French Fries.JPG
essen|Donut|donuts|Doughnut|Glazed-Donut.jpg
essen|Fondue|käsefondue|Fondue|Fondue dish.jpg
essen|Ramen|nudelsuppe|Ramen|Shoyu Ramen（Tokyo Ramen） - 01.jpg
essen|Spiegelei|spiegeleier|Fried egg|Fried Egg 2.jpg
ding|Fahrrad|rad|Bicycle|Left side of Flying Pigeon.jpg
ding|Klavier|flügel;piano|Grand piano|Steinway Vienna 002.JPG
ding|Schreibmaschine||Typewriter|MEK II-371.jpg
ding|Toaster||Toaster|Consumer Reports - Hamilton Beach Digital toaster.tiff
ding|Schach|schachbrett;schachspiel;schachfiguren|Chess|ChessSet.jpg
ding|Zauberwürfel|rubiks cube;rubik würfel|Rubik's Cube|Rubiks cube solved.jpg
ding|Geige|violine|Violin|Violin VL100.png
ding|Kompass||Compass|2016 Busola.JPG
ding|Sanduhr||Hourglass|Half-hour sand glass MET ES268.jpg
ding|Nähmaschine||Sewing machine|Sewingmachine1.jpg
ding|Roulette||Roulette|13-02-27-spielbank-wiesbaden-by-RalfR-094.jpg
ding|Gartenzwerg|zwerg|Garden gnome|ML-Wächter (cropped).JPG
ding|Staubsauger||Vacuum cleaner|Numatic Henry vacuum cleaner (3308986870) (cropped).jpg
ding|Heißluftballon|ballon|Hot air balloon|2006 Ojiya balloon festival 011.jpg
ding|U-Boot|unterseeboot|Submarine|US Navy 040730-N-1234E-002 PCU Virginia (SSN 774) returns to the General Dynamics Electric Boat shipyard.jpg
ding|Mähdrescher||Combine harvester|Corn combine harvest with grain cart-4.jpg
ding|Space Shuttle|raumfähre;spaceshuttle|Space Shuttle|STS120LaunchHiRes-edit1.jpg
ding|Fernglas|feldstecher|Binoculars|Binocular with 8x magnification and 42 mm lens diameter.jpg
ding|Dampflok|dampflokomotive;lokomotive;zug|Steam locomotive|Number 4468 Mallard in York.jpg
ding|Hubschrauber|helikopter|Helicopter|VH-SUF Taking Off.jpg
ding|Akkordeon|ziehharmonika;quetschkommode|Accordion|A converter free-bass piano-accordion and a Russian bayan.jpg
ding|Würfel||Dice|6sided dice (cropped).jpg
ding|Kettensäge|motorsäge|Chainsaw|Chainsaw.JPG
ort|Mond||Moon|FullMoon2010.jpg
ort|Saturn||Saturn|Saturn global view from Cassini, rings open Better Colour.png
ort|Erde||Earth|Meteosat-12-fci-march-equinox-2025-noon.jpg
ort|Grand Canyon||Grand Canyon|Canyon River Tree (165872763).jpeg
ort|Mount Everest|everest|Mount Everest|Mt. Everest from Gokyo Ri November 5, 2012.jpg
ort|Matterhorn||Matterhorn|Matterhorn from Domhütte - 2.jpg
ort|Niagarafälle|niagara|Niagara Falls|3Falls Niagara.jpg
ort|Ayers Rock|uluru|Uluru|ULURU.jpg
ort|Fuji|fujiyama;mount fuji;vulkan fuji|Mount Fuji|View of Mount Fuji from Ōwakudani 20211202.jpg
ort|Polarlichter|nordlicht;nordlichter;polarlicht|Aurora|Aurora borealis over Eielson Air Force Base, Alaska.jpg
ort|Venedig||Venice|Venezia aerial view.jpg
ort|Blitz|gewitter;blitze|Lightning|Port and lighthouse overnight storm with lightning in Port-la-Nouvelle.jpg
ort|Regenbogen||Rainbow|Double-alaskan-rainbow.jpg
ort|Tornado|wirbelsturm;windhose|Tornado|F5 tornado Elie Manitoba 2007.jpg
ort|Jupiter||Jupiter|Jupiter OPAL 2024.png
ort|Mars||Mars|Mars - August 30 2021 - Flickr - Kevin M. Gill.png
tier|Ameisenbär|Großer Ameisenbär;Myrmecophaga tridactyla|Giant anteater|Giant anteater (32016071232).jpg
tier|Schuhschnabel|Shoebill;Balaeniceps rex|Shoebill|Balaeniceps rex (Schuhschnabel - Shoebill) - Weltvogelpark Walsrode 2011.jpg
tier|Quokka|Kurzschwanzkänguru;Setonix brachyurus|Quokka|Quokka at rottnest.jpg
tier|Okapi|Waldgiraffe;Okapia johnstoni|Okapi|Okapi2.jpg
tier|Wasserschwein|Capybara;Kapibara;Hydrochoerus hydrochaeris|Capybara|Capybara. Hydrochoerus hydrochaeris.jpg
tier|Nautilus|Perlboot;Schiffsboot;Nautilus pompilius|Nautilus|Nautilus pompilius.jpg
bauwerk|Kloster Maulbronn|Maulbronn;Klosteranlage Maulbronn|Maulbronn Monastery|Maulbronn Kloster 01.jpg
bauwerk|Naumburger Dom|Dom zu Naumburg;Dom St. Peter und Paul;Naumburg|Naumburg Cathedral|Naumburger Dom, Westansicht.jpg
bauwerk|Völklinger Hütte|Völklingen;Weltkulturerbe Völklinger Hütte|Völklingen Ironworks|Förderanlage Völklinger Hütte.jpg
bauwerk|Alte Synagoge Erfurt|Alte Synagoge;Synagoge Erfurt;Erfurter Synagoge|Old Synagogue (Erfurt)|Alte Synagoge. Erfurt.jpg
essen|Falafel|Falafeln;Kichererbsenbällchen;Falafel mit Hummus|Falafel|Bowl of falafel.jpg
ding|Abakus|Soroban;Rechenbrett;Rechenrahmen;Abacus|Abacus|Vintage Tomoe Soroban (Abacus) Japanese Calculator, Made In Japan (15262059515).jpg`;
const accepts=(answer,more)=>[answer,...more].map(norm).filter(Boolean);
const questions=raw.split('\n').map((line,i)=>{
  const [kind,answer,more,title,file]=line.split('|');
  if(!KINDS[kind]||!answer||!file)throw Error('Ungültiges Bilderrätsel: '+line);
  return {id:'pic-'+i,kind,hint:KINDS[kind],answer,accept:accepts(answer,more.split(';')),photo:{file,title}};
});
const FOLDER=process.env.PMD_PICTURES_DIR||path.join(__dirname,'eigene-bilder'),TYPES=/\.(?:jpe?g|png|webp)$/i,MAX_BYTES=8_000_000;
/* Liest den Ordner bei jedem Spielstart neu. „Angela Merkel; Merkel.jpg“ lässt beide Antworten gelten. */
function own(){
  const found=[];
  const read=(dir,hint)=>{
    let list;try{list=fs.readdirSync(dir,{withFileTypes:true});}catch{return;}
    for(const e of list){
      const file=path.join(dir,e.name);
      if(e.isDirectory()){if(!hint&&!e.name.startsWith('.'))read(file,e.name);continue;}
      if(!e.isFile()||!TYPES.test(e.name)||e.name.startsWith('.'))continue;
      let size=0;try{size=fs.statSync(file).size;}catch{}
      const names=e.name.replace(TYPES,'').split(';').map(s=>s.replace(/_/g,' ').replace(/\s*\(\d+\)$/,'').trim()).filter(Boolean),accept=accepts(names[0]||'',names.slice(1));
      if(!accept.length||!size||size>MAX_BYTES)continue;
      found.push({id:'own-'+crypto.createHash('sha256').update(file).digest('hex').slice(0,16),kind:'own',hint:hint||'',answer:names[0],accept,photo:{local:file}});
    }
  };
  read(FOLDER,'');return found;
}
module.exports={questions,own,check:checkBuzzer,KINDS};
