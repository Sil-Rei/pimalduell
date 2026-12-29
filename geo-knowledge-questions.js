'use strict';

// UNESCO-ID | Karte | Ortstyp | Ziel | Breite | Länge | Frage | Land | Aufnahmejahr.
const raw=`1605|world|Welterbe|Jaipur|26.92428|75.82186|Wo liegt die Stadt Jaipur, die wegen ihrer Altstadt als Pink City bekannt ist?|Indien|2019
1588|world|Welterbe|Bagan|21.14275|94.90038|Wo stehen die Tempel und Pagoden der einstigen Königsstadt Bagan?|Myanmar|2019
1432|world|Naturlandschaft|Okavangodelta|-19.28333|22.90000|Wo breitet sich der Okavango in einem großen Binnendelta aus?|Botsuana|2014
1111|world|Welterbe|Reisterrassen der Honghe Hani|23.09328|102.77998|Wo liegen die Reisterrassen der Hani im südchinesischen Honghe?|China|2013
1112|world|Welterbe|Wehrtürme von Kaiping|22.31869|112.57115|Wo stehen die Diaolou, die stark befestigten Wohntürme von Kaiping?|China|2007
276|world|Historischer Ort|Archäologische Stadt Samarra|34.23321|43.83805|Wo steht das spiralförmige Minarett der Großen Moschee von Samarra?|Irak|2007
1214|world|Historischer Ort|Bergbaustadt Sewell|-34.08444|-70.38278|Wo liegt die in den Anden erbaute Bergbaustadt Sewell?|Chile|2006
1142|world|Welterbe|Pilgerstätten im Kii-Gebirge|34.03577|135.77522|Wo liegen die alten Pilgerrouten Kumano Kodō auf der Kii-Halbinsel?|Japan|2004
1143|europe|Welterbe|Vega-Archipel|65.61667|11.75000|Wo liegen die Vega-Inseln vor der norwegischen Atlantikküste?|Norwegen|2004
1101|world|Welterbe|Champaner-Pavagadh|22.49538|73.50976|Wo liegt der archäologische Park Champaner-Pavagadh im heutigen Gujarat?|Indien|2004
959|world|Historischer Ort|Hafenstadt Valparaíso|-33.04064|-71.62800|Wo liegt die Hafenstadt Valparaíso mit ihren steilen Aufzügen?|Chile|2003
1099|world|Welterbe|Mapungubwe|-22.19250|29.23889|Wo befand sich die historische Kultur von Mapungubwe am Zusammenfluss von Limpopo und Shashe?|Südafrika|2003
1061|world|Welterbe|Calakmul|18.05303|-89.73728|Wo liegen die Ruinen der Maya-Stadt Calakmul im tropischen Tiefland?|Mexiko|2002
940|world|Historischer Ort|Altstadt von Paramaribo|5.82611|-55.15000|Wo liegt die Altstadt von Paramaribo mit ihren charakteristischen Holzbauten?|Suriname|2002
1031|europe|Historischer Ort|Altstadt von Guimarães|41.44300|-8.29278|Wo liegt die Altstadt von Guimarães, die eng mit der Gründung Portugals verbunden ist?|Portugal|2001
603|world|Welterbe|Samarkand|39.65278|66.98213|Wo liegt Samarkand, eine der bekanntesten Stationen an den historischen Seidenstraßen?|Usbekistan|2001
1028|europe|Welterbe|Saltaire|53.83917|-1.78833|Wo liegt Saltaire, das im neunzehnten Jahrhundert um eine Textilmühle entstand?|Vereinigtes Königreich|2001
989|europe|Welterbe|Fundstätte Atapuerca|42.34972|-3.51528|Wo liegt Atapuerca, bekannt für Fossilien aus der frühen Menschheitsgeschichte Europas?|Spanien|2000
948|world|Historischer Ort|Altstadt von Hội An|15.88333|108.33333|Wo liegt die alte Handelsstadt Hội An an der Küste Vietnams?|Vietnam|1999
913|world|Welterbe|Schreine und Tempel von Nikkō|36.74750|139.61056|Wo liegt Nikkō mit dem Schrein, in dem Tokugawa Ieyasu verehrt wird?|Japan|1999
886|world|Welterbe|Historisches Merw|37.79479|62.13278|Wo lag Merw, eine bedeutende Oasenstadt an der Seidenstraße?|Turkmenistan|1999
949|world|Welterbe|Tempelbezirk Mỹ Sơn|15.77384|108.10917|Wo liegt Mỹ Sơn, ein bedeutender Tempelbezirk des einstigen Champa-Reiches?|Vietnam|1999
811|world|Historischer Ort|Altstadt von Lijiang|26.91111|100.22083|Wo liegt die Altstadt von Lijiang im Bergland von Yunnan?|China|1997
836|europe|Welterbe|Volubilis|34.07389|-5.55694|Wo liegen die römischen Ruinen von Volubilis im Norden Marokkos?|Marokko|1997
829|europe|Welterbe|Pompeji und Herculaneum|40.77716|14.41603|Wo lagen Pompeji und Herculaneum, bevor der Vesuv sie im Jahr 79 verschüttete?|Italien|1997
812|world|Historischer Ort|Altstadt von Pingyao|37.22021|112.19657|Wo liegt Pingyao mit seiner erhaltenen chinesischen Stadtmauer?|China|1997
794|europe|Welterbe|Dougga|36.42361|9.22028|Wo liegt die ehemals römische Stadt Dougga mit ihrem gut erhaltenen Kapitol?|Tunesien|1997
776|world|Welterbe|Itsukushima-Schrein|34.29442|132.32464|Wo steht der Itsukushima-Schrein mit seinem Tor, das bei Flut im Wasser steht?|Japan|1996
779|world|Welterbe|Leshan und Berg Emei|29.54541|103.56095|Wo liegen der Berg Emei und der monumentale Buddha von Leshan?|China|1996
774|europe|Welterbe|Laponia|67.33333|17.58333|Wo liegt das Laponia-Gebiet mit Gebirgen und Rentierweiden der Sámi in Schweden?|Schweden|1996
734|world|Welterbe|Shirakawa-gō und Gokayama|36.33611|136.90743|Wo stehen die steilen, strohgedeckten Bauernhäuser im Baustil Gasshō-zukuri?|Japan|1995
721|world|Naturlandschaft|Carlsbad Caverns|32.13747|-104.53810|Wo liegen die Carlsbad-Höhlen in den Guadalupe Mountains?|Vereinigte Staaten|1995
722|world|Welterbe|Philippinische Reisterrassen|16.86572|121.05722|Wo liegen historische Reisterrassen des Ifugao-Volks auf Luzon?|Philippinen|1995
723|europe|Welterbe|Kulturlandschaft Sintra|38.78333|-9.41667|Wo liegt Sintra mit seinen Palästen in den Hügeln nahe der Atlantikküste?|Portugal|1995
672|world|Naturlandschaft|Halong-Bucht|20.83278|107.16111|Wo befinden sich die markanten Kalksteininseln der Halong-Bucht?|Vietnam|1994
660|world|Welterbe|Hōryū-ji|34.61864|135.74018|Wo steht der buddhistische Tempelkomplex Hōryū-ji aus der frühen japanischen Geschichte?|Japan|1993
663|world|Naturlandschaft|Shirakami-Sanchi|40.45250|140.11556|Wo liegt das japanische Berggebiet Shirakami-Sanchi mit seinen natürlichen Buchenwäldern?|Japan|1993
555|europe|Historischer Ort|Birka und Hovgården|59.34778|17.53631|Wo lag der wikingerzeitliche Handelsplatz Birka im Mälarsee?|Schweden|1993
602|world|Historischer Ort|Altstadt von Buchara|39.77472|64.42861|Wo liegt Buchara mit seiner alten Handelsarchitektur an der Seidenstraße?|Usbekistan|1993
653|world|Naturlandschaft|Tubbataha-Riffe|8.95333|119.86750|Wo liegen die Tubbataha-Riffe in der Sulusee?|Philippinen|1993
668|world|Welterbe|Angkor|13.45800|103.93518|Wo liegt Angkor mit den Tempeln des Khmer-Reichs?|Kambodscha|1992
609|world|Naturlandschaft|Komodo-Nationalpark|-8.54333|119.48944|Wo liegt der Nationalpark, nach dem der Komodowaran benannt ist?|Indonesien|1991
642|world|Welterbe|Prambanan|-7.75222|110.49167|Wo steht der hinduistische Tempelkomplex Prambanan auf Java?|Indonesien|1991
574|world|Welterbe|Historisches Sukhothai|16.98003|99.66788|Wo lag Sukhothai, ein frühes thailändisches Königreichszentrum?|Thailand|1991
576|world|Welterbe|Historisches Ayutthaya|14.34778|100.56056|Wo liegen die Ruinen der einstigen thailändischen Residenzstadt Ayutthaya?|Thailand|1991
543|world|Welterbe|Itchan-Kala in Chiwa|41.37809|60.36025|Wo liegt Itchan-Kala, die ummauerte Altstadt von Chiwa?|Usbekistan|1990
529|world|Historischer Ort|Jesuitenmissionen der Chiquitos|-16.72055|-61.26702|Wo befinden sich die historischen Missionen der Chiquitos im bolivianischen Tiefland?|Bolivien|1990
551|world|Naturlandschaft|Te Wahipounamu|-45.03603|167.31961|Wo liegt das von Gletschern und Fjorden geprägte Schutzgebiet Te Wahipounamu?|Neuseeland|1990
421|world|Welterbe|Tongariro-Nationalpark|-39.14626|175.65010|Wo liegt der Tongariro-Nationalpark mit seinen heiligen Vulkanbergen?|Neuseeland|1990
524|world|Welterbe|Buddhistische Stätten von Sanchi|23.47944|77.73972|Wo steht der große buddhistische Stupa von Sanchi?|Indien|1989
505|europe|Welterbe|Kloster Alcobaça|39.55000|-8.97667|Wo steht das Zisterzienserkloster Alcobaça?|Portugal|1989
482|world|Welterbe|Historisches Guanajuato|21.01694|-101.25556|Wo liegt die frühere Silberbergbaustadt Guanajuato?|Mexiko|1988
496|europe|Welterbe|Kathedrale von Canterbury|51.27902|1.08810|Wo steht die Kathedrale, in der Thomas Becket im zwölften Jahrhundert ermordet wurde?|Vereinigtes Königreich|1988
425|europe|Welterbe|Blenheim Palace|51.84194|-1.36139|Wo liegt Blenheim Palace, der Geburtsort Winston Churchills?|Vereinigtes Königreich|1987
437|world|Welterbe|Tai Shan|36.26667|117.10000|Wo liegt Tai Shan, einer der heiligen Berge Chinas?|China|1987
428|europe|Historischer Ort|Historisches Bath|51.38131|-2.35906|Wo liegt Bath mit seinen römischen Bädern und georgianischen Häusern?|Vereinigtes Königreich|1987
353|world|Welterbe|Chaco Canyon|36.05424|-107.95643|Wo liegen die erhaltenen großen Baukomplexe der Pueblo-Kultur im Chaco Canyon?|Vereinigte Staaten|1987
440|world|Welterbe|Mogao-Grotten|40.13333|94.81667|Wo liegen die buddhistischen Mogao-Grotten nahe der Seidenstraßenstadt Dunhuang?|China|1987
415|world|Welterbe|Oaxaca und Monte Albán|17.05413|-96.74490|Wo liegt Monte Albán, ein bedeutendes Zentrum der Zapoteken?|Mexiko|1987
255|world|Welterbe|Fatehpur Sikri|27.09753|77.66650|Wo entstand unter Akbar die zeitweilige Hauptstadt Fatehpur Sikri?|Indien|1986
241|world|Welterbe|Hampi|15.31444|76.47167|Wo steht Hampi mit den Ruinen der einstigen Hauptstadt des Vijayanagara-Reiches?|Indien|1986
240|world|Welterbe|Khajuraho|24.84719|79.93050|Wo stehen die mittelalterlichen Tempel von Khajuraho?|Indien|1986
371|europe|Welterbe|Ironbridge Gorge|52.62639|-2.47278|Wo wurde die berühmte frühe Eisenbrücke über den Severn gebaut?|Vereinigtes Königreich|1986
385|world|Historischer Ort|Altstadt von Sanaa|15.35556|44.20806|Wo liegt Sanaa mit seinen traditionellen mehrstöckigen Turmhäusern?|Jemen|1986
364|world|Welterbe|Groß-Simbabwe|-20.27117|30.93327|Wo liegen die steinernen Mauern der einstigen Königsstadt Groß-Simbabwe?|Simbabwe|1986
366|world|Welterbe|Chan Chan|-8.10784|-79.07474|Wo liegt die große Lehmziegelstadt Chan Chan aus der Kultur der Chimú?|Peru|1986
379|europe|Welterbe|Historisches Toledo|39.85694|-4.02444|Wo liegt die von einer Schleife des Tajo umflossene Altstadt von Toledo?|Spanien|1986
355|world|Naturlandschaft|Brasilianischer Iguaçu-Nationalpark|-25.44815|-53.80014|Wo liegt die brasilianische Seite des großen Wasserfalls Iguaçu?|Brasilien|1986
357|europe|Welterbe|Göreme und Kappadokien|38.52506|34.89887|Wo liegt das Tal von Göreme mit seinen Feenkaminen und Felsenkirchen?|Türkei|1985
309|world|Historischer Ort|Altstadt von Salvador da Bahia|-12.97292|-38.51298|Wo liegt die historische Hafenstadt Salvador da Bahia?|Brasilien|1985
311|europe|Welterbe|Segovia|40.94847|-4.11675|Wo steht das römische Aquädukt von Segovia?|Spanien|1985
308|world|Naturlandschaft|Yosemite-Nationalpark|37.74611|-119.59667|Wo liegen El Capitan und Half Dome im Yosemite-Tal?|Vereinigte Staaten|1984
249|world|Welterbe|Mahabalipuram|12.62138|80.19378|Wo stehen die historischen Felstempel und der Küstentempel von Mahabalipuram?|Indien|1984
295|europe|Welterbe|Byblos|34.11917|35.64556|Wo liegt die antike Hafenstadt Byblos am östlichen Mittelmeer?|Libanon|1984
294|europe|Welterbe|Baalbek|34.00259|36.20417|Wo stehen die monumentalen römischen Tempel von Baalbek in der Bekaa-Ebene?|Libanon|1984
242|world|Welterbe|Ajanta-Höhlen|20.55311|75.70025|Wo liegen die buddhistischen Höhlentempel von Ajanta?|Indien|1983
264|europe|Welterbe|Kloster Batalha|39.65778|-8.82694|Wo steht das Kloster Batalha, errichtet nach der Schlacht von Aljubarrota?|Portugal|1983
243|world|Welterbe|Ellora-Höhlen|20.02639|75.17917|Wo liegt Ellora mit buddhistischen, hinduistischen und jainistischen Höhlenanlagen?|Indien|1983
179|world|Welterbe|Tassili n'Ajjer|25.50000|9.00000|Wo liegt das Felsplateau Tassili n'Ajjer mit prähistorischen Malereien?|Algerien|1982
188|europe|Welterbe|Tal des M'Zab|32.48158|3.69809|Wo liegt das M'Zab-Tal mit seinen befestigten Oasenstädten?|Algerien|1982
198|world|Welterbe|Cahokia Mounds|38.65861|-90.06139|Wo lag Cahokia mit den großen Erdhügeln der Mississippi-Kultur?|Vereinigte Staaten|1982
192|world|Historischer Ort|Ummauerte Altstadt von Shibam|15.92694|48.62667|Wo stehen die dicht gedrängten Lehmhochhäuser von Shibam?|Jemen|1982
147|world|Welterbe|Kakadu-Nationalpark|-12.42972|132.41815|Wo liegt Kakadu mit seinen Feuchtgebieten und Felsmalereien?|Australien|1981
156|world|Naturlandschaft|Serengeti-Nationalpark|-2.69100|34.81000|Wo liegt die Serengeti, bekannt für die großen Tierwanderungen?|Tansania|1981
158|world|Welterbe|Head-Smashed-In Buffalo Jump|49.70841|-113.65205|Wo liegt der historische Ort, an dem die Ureinwohner Nordamerikas Bisons über eine Klippe trieben?|Kanada|1981
15|world|Welterbe|Aksum|14.13019|38.71861|Wo stehen die steinernen Stelen von Aksum?|Äthiopien|1980
134|world|Naturlandschaft|Redwood-Nationalpark|41.37389|-123.99806|Wo liegt das Schutzgebiet für die Küstenmammutbäume im Norden Kaliforniens?|Vereinigte Staaten|1980
129|world|Welterbe|Maya-Stätte Copán|14.83800|-89.14200|Wo liegt Copán mit der großen Hieroglyphentreppe?|Honduras|1980
45|europe|Welterbe|Felsenkirchen von Iwanowo|43.69486|25.98789|Wo liegen die in eine Felswand gehauenen Kirchen von Iwanowo?|Bulgarien|1979
125|europe|Historischer Ort|Bucht und Altstadt von Kotor|42.48333|18.70000|Wo liegt Kotor mit seinen Befestigungen über der fjordähnlichen Bucht?|Montenegro|1979
39|world|Welterbe|Ngorongoro-Krater|-3.18722|35.54083|Wo liegt die große Caldera des Ngorongoro-Schutzgebiets?|Tansania|1979
81|europe|Welterbe|Kathedrale von Chartres|48.44750|1.48722|Wo steht die gotische Kathedrale mit dem berühmten Labyrinth auf dem Fußboden?|Frankreich|1979
37|europe|Welterbe|Ruinen von Karthago|36.85166|10.32812|Wo lag Karthago, die einstige phönizische Rivalin Roms?|Tunesien|1979
76|world|Naturlandschaft|Everglades|25.55444|-80.99639|Wo liegen die subtropischen Feuchtgebiete der Everglades?|Vereinigte Staaten|1979
4|world|Welterbe|L'Anse aux Meadows|51.58472|-55.55000|Wo liegt die nordamerikanische Fundstätte einer historischen Siedlung aus dem Wikingerzeitalter?|Kanada|1978
2|world|Historischer Ort|Altstadt von Quito|-0.22000|-78.51208|Wo liegt die hoch gelegene Hauptstadt Quito?|Ecuador|1978
18|world|Welterbe|Felsenkirchen von Lalibela|12.03333|38.81667|Wo stehen die tief aus dem Fels herausgearbeiteten Kirchen von Lalibela?|Äthiopien|1978`;

module.exports=raw.split('\n').map(line=>{
  const [id,region,topic,place,lat,lon,prompt,country,year]=line.split('|');
  return {id:'atlas-knowledge-'+id,type:'map',region,place,answer:{lat:Number(lat),lon:Number(lon)},
    prompt,note:country+' · UNESCO-Welterbe seit '+year+'.',topic,category:'Geografie · '+topic,themes:['wissen'],unit:'km'};
});
