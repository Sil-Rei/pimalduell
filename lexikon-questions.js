'use strict';
/* Fake-Lexikon: echte Wörter mit echter Bedeutung und drei Lügen vom Haus.
   Wort | Bedeutung | verräterische Wortteile (Komma: eins reicht, +: alle nötig) | Lüge | Lüge | Lüge */
const themes=Object.keys(require('./themes').THEMES);
const raw=`Klabusterbeere|Kotrest, der in der Pobehaarung hängen bleibt|kot,kack,scheiß,popo+haar,arsch+haar,klopapier|Wilde Beere, von der man drei Tage Schluckauf bekommt|Knubbel am Ende einer Pudelmütze|Rostiger Niet am Schiffsrumpf
Lümmelbeschlag|Gelenk, das auf Segelbooten Baum und Mast verbindet|segel,mast,boot,schiff|Metallplatte an Schulbänken gegen Schnitzereien|Alte Strafe für Lehrlinge, die zu spät kamen|Schutzkappe vorn an Arbeitsschuhen
Bourdaloue|Tragbares Nachtgeschirr für Damen, geformt wie eine Sauciere|urin,pinkel,pipi,nachttopf,nachtgeschirr,toilette,klo|Französischer Eintopf aus Innereien|Tanz, bei dem man den Hut nicht berühren darf|Puderquaste für Perücken
Abtrittanbieter|Mann mit Eimer und weitem Mantel, der auf der Straße als Klo diente|klo,toilette,eimer,notdurft|Makler für gebrauchte Treppenstufen|Beamter, der Grundstücke für den Bahnbau aufkaufte|Theaterhelfer, der Schauspieler von der Bühne holt
Hurenkind|Letzte Zeile eines Absatzes, die allein oben auf einer neuen Seite steht|zeile,absatz,seite+text|Abgelaufener Fahrschein, den man noch einmal benutzt|Verbogener Nagel beim Dachdecker|Brotlaib ohne Kruste
Schusterjunge|Erste Zeile eines Absatzes, die allein unten auf der Seite steht|zeile,absatz,seite+text|Kleiner Hocker für die Anprobe von Stiefeln|Nebelbank, die nur bis zu den Knöcheln reicht|Kurzer Pfiff als Warnung vor der Polizei
Zwiebelfisch|Einzelner Buchstabe, der in der falschen Schriftart gedruckt ist|buchstabe,schrift,druck|Hering, der drei Tage in Essig liegt|Plattfisch, dessen Augen beim Kochen tränen|Mehrfach geflicktes Fischernetz
Gautschen|Drucker nach der Lehre in einen Wasserbottich tauchen|wasser,bottich,tauch,taufe,druck+lehr|Mit vollem Mund über Politik reden|Heu mit den Füßen festtreten|Beim Kartenspielen heimlich nachschauen
Philtrum|Rinne zwischen Nase und Oberlippe|nase,lippe|Liebestrank aus Rosenblättern|Sieb für besonders feines Mehl|Sockel einer griechischen Säule
Lunula|Weißer Halbmond am unteren Rand des Fingernagels|nagel,nägel,halbmond|Zweites Augenlid bei Eulen|Kleinster Krater auf dem Mond|Glocke an Schlittengeschirren
Petrichor|Geruch von Regen auf trockener Erde|regen,geruch,duft|Männerchor in einer Steinkirche|Versteinerter Farn aus der Kreidezeit|Klebstoff für Mosaike
Muselet|Drahtkörbchen über dem Sektkorken|sekt,champagner,korken,draht|Maulkorb für bissige Ziegen|Kleines Museum mit nur einem Raum|Musterkarte für Vorhangstoffe
Borborygmus|Knurren des Magens|magen,bauch,darm,knurr|Zerstörter Versuch, ein Regal aufzubauen|Bohrgeräusch von Holzwürmern|Sumpfgebiet mit Gasblasen
Singultus|Schluckauf|schluckauf,hicks|Solo eines Opernsängers|Ewiger Junggeselle|Einzelner Socken nach dem Waschen
Horripilation|Gänsehaut|gänsehaut,haare+berg,haare+steh|Verbotene Haarverlängerung bei Pferden|Angst vor gruseligen Filmen|Vergrößerung einer Apotheke
Defenestration|Jemanden aus dem Fenster werfen|fenster|Einen Teich trockenlegen|Türen mit Holz vernageln|Einem Schiff den Namen wegnehmen
Koprolith|Versteinerter Kot|kot,kack,scheiß,exkrement|Kopfhörer aus Speckstein|Säule vor Kupferminen|Besonders harte Zahnfüllung
Omphaloskopie|Betrachtung des eigenen Bauchnabels|nabel,bauch|Untersuchung von Elefantenrüsseln|Fernrohr mit zwei Spiegeln|Vorhersage des Wetters aus Olivenöl
Arachibutyrophobie|Angst, dass Erdnussbutter am Gaumen kleben bleibt|erdnuss,gaumen|Angst vor Spinnen in der Butterdose|Angst vor Buttermessern|Angst davor, auf Schalen auszurutschen
Hippopotomonstrosesquippedaliophobie|Angst vor langen Wörtern|wort,wörter|Angst vor Nilpferden im Wasser|Angst, auf einem Pferd einzuschlafen|Angst vor Monstern unter dem Bett
Pogonophobie|Angst vor Bärten|bart,bärt|Angst vor Hüpfbällen|Angst, beim Tanzen gesehen zu werden|Angst vor Ponys
Triskaidekaphobie|Angst vor der Zahl 13|13,dreizehn|Angst vor Dreirädern|Angst vor dreieckigen Räumen|Angst vor Eidechsen
Onychophagie|Fingernägel kauen|nägel,nagel|Ernährung nur aus Zwiebeln|Verschlucken von Kaugummi|Aberglaube, dass Einhörner Glück bringen
Rhinotillexomanie|Zwanghaftes Nasenbohren|nase,popel|Sammelwut für Nashornfiguren|Drang, Telefonnummern zu wählen|Unstillbarer Hunger auf Käse
Bruxismus|Zähneknirschen|zähne,zahn,knirsch|Abneigung gegen die belgische Hauptstadt|Malstil mit groben Bürsten|Religion ohne Feiertage
Nykturie|Nächtlicher Drang, aufs Klo zu gehen|klo,toilette,pinkel,urin,wasserlassen|Kult um die Göttin der Nacht|Nächtliches Heulen von Wölfen|Schlaflied für Fledermäuse
Ailurophobie|Angst vor Katzen|katze|Angst vor Knoblauch|Angst vor Fluren|Angst vor Alufolie
Spaghettisierung|Langziehen von Dingen, die einem Schwarzen Loch zu nahe kommen|schwarz+loch,schwarze+l,weltall,gravitation|Verdrängung der Kartoffel durch Nudeln in den Siebzigern|Verheddern von Kabeln in der Schublade|Friseurtechnik für sehr dünne Strähnen
Pareidolie|Gesichter in Wolken oder Steckdosen erkennen|gesicht,wolken|Verehrung von Zwillingen als Götter|Streit zwischen Papageien|Abschiedsrede auf einem Schiff
Mondegreen|Falsch verstandener Liedtext|lied,song,text+falsch,verhör|Schimmel auf Mondgestein|Golfplatz, der nur nachts öffnet|Grüner Tee aus Dänemark
Kakistokratie|Herrschaft der Schlechtesten|herrsch,regier,schlechtest|Leidenschaft für stachelige Pflanzen|Staat, der vom Kakaohandel lebt|Amtsstube ohne Fenster
Ochlokratie|Herrschaft des Pöbels|herrsch,pöbel,regier,masse|Zucht besonders starker Ochsen|Verwaltung eines Augenarztes|Handel mit achteckigen Münzen
Akrostichon|Gedicht, bei dem die Anfangsbuchstaben ein Wort ergeben|anfangsbuchstabe,buchstabe|Kunststück auf einem Hochseil|Stich eines Skorpions|Turngerät mit zwei Griffen
Kolophonium|Harz, mit dem man Geigenbögen einreibt|harz,geige,bogen|Orchester mit nur einem Musiker|Telefon mit Kurbel|Festsaal in einem Kurhaus
Theremin|Instrument, das man spielt, ohne es zu berühren|instrument,berühr|Medikament gegen Seekrankheit|Beheizter Sitz im Schwimmbad|Holzgestell zum Trocknen von Tee
Serpent|Schlangenförmiges Blasinstrument|instrument,blas|Gewundene Rutsche für Briefe|Steuer auf Reptilien|Sehr kurviger Radweg
Teufelsgeige|Besenstiel mit Blechdosen und Schellen zum Krachmachen|instrument,besen,blech,krach|Pilz, der nach Schwefel riecht|Verbotene Falle für Wildschweine|Schmale Brücke über eine Schlucht
Schellenbaum|Tragbares Militärinstrument voller Glöckchen|glöck,glocke,instrument,schellen+musik|Baum, an dem früher Diebe geohrfeigt wurden|Tannenart mit klingelnden Zapfen|Fahnenstange auf einem Zirkuszelt
Brummtopf|Trommel, bei der man an einem Stab reibt|trommel,instrument|Bienenkorb aus Ton|Schlecht gelaunter Koch|Vorläufer der Waschmaschine
Sackpfeife|Dudelsack|dudelsack|Undichte Stelle in einem Weinschlauch|Pfeife, die man nach dem Rauchen isst|Zugluft in einer Getreidemühle
Vatermörder|Hoher, steifer Hemdkragen|kragen,hemd|Giftiger Verwandter der Petersilie|Sehr steile Kellertreppe|Zu lange gereifter Käse
Tournure|Gestell, das unter dem Kleid den Hintern vergrößerte|hintern,po,gesäß,kleid|Drehscheibe für Eisenbahnwagen|Rundreise eines Wanderzirkus|Soße, die beim Rühren gerinnt
Schamkapsel|Ausgestopfter Beutel vorn an Männerhosen im 16. Jahrhundert|hose,männerhose,penis,genital,schritt|Zelle für Leute, die in der Kirche lachten|Samenhülle der Mimose|Umkleidekabine auf Rädern am Strand
Merkin|Perücke für den Intimbereich|perücke,toupet,schamhaar,intim|Erinnerungsknoten im Taschentuch|Kleiner Messstab für Kochtöpfe|Schwedischer Weihnachtskobold
Kaltmamsell|Angestellte, die in der Küche die kalten Speisen macht|speise,küche,buffet,kalt+essen|Eisfigur vor Hotels in den Alpen|Unverheiratete Tante mit frostigem Blick|Wärmflasche, die über Nacht ausgekühlt ist
Saaltochter|Kellnerin in der Schweiz|kellner,bedien,service|Kleiner Nebenraum einer Festhalle|Junge Frau, die auf Bällen niemand auffordert|Zweitgrößter Kronleuchter
Bönhase|Handwerker, der heimlich ohne Zunft arbeitete|zunft,handwerk,schwarzarbeit|Hase, der sich von Bohnen ernährt|Kind, das am Tisch nicht stillsitzt|Schlechteste Karte beim Skat
Zeidler|Imker, der wilde Bienen im Wald hielt|bien,imker,honig|Drucker von Zeitungen|Schneider für Soldatenmützen|Mann, der die Kirchturmuhr aufzog
Reepschläger|Handwerker, der Seile herstellt|seil,tau|Musiker, der die große Pauke schlägt|Seemann, der Robben jagt|Schläger für ein altes Ballspiel
Posamentierer|Hersteller von Borten, Quasten und Fransen|quaste,borte,franse|Berufsmäßiger Ausstopfer von Kissen|Modell, das für Bildhauer stillsteht|Beamter, der Grenzsteine setzt
Ameisler|Mann, der im Wald Ameisenpuppen sammelte und verkaufte|ameise|Spitzname für fleißige Schüler|Zwergenhafter Bergmann|Lakritzbonbon aus Tirol
Lichtputzer|Theaterangestellter, der die Kerzendochte kürzte|kerze,docht,theater|Insekt, das Straßenlaternen umkreist|Reinigungsmittel für Brillen|Mann, der Leuchttürme anstrich
Fischbeinreißer|Handwerker, der aus Walbarten Korsettstangen machte|wal,korsett|Angler, der ohne Rute fischt|Seevogel mit gezacktem Schnabel|Stürmische Welle an der Nordsee
Kaffeeriecher|Preußischer Beamter, der nach heimlich geröstetem Kaffee schnüffelte|beamt,kontroll,schnüffel,preuß,illegal|Nachbar, der immer zum Kuchen auftaucht|Hund, der im Hafen die Säcke bewacht|Fläschchen gegen Ohnmacht
Abdecker|Mann, der tote Tiere beseitigt und verwertet|kadaver,tier,tote|Dachdecker, der nur Dächer abbaut|Kellner, der den Tisch abräumt|Schminke für Pferde
Rosstäuscher|Pferdehändler, der gern betrügt|pferd|Attrappe für die Reiterstatue|Dressurreiter im Zirkus|Gewürz, das Fleischgeschmack vorgaukelt
Schnapphahn|Berittener Wegelagerer|räuber,wegelager,überfall,dieb|Hahn, der Besucher beißt|Verschluss an alten Schatztruhen|Wasserhahn, der von selbst zugeht
Bärenhäuter|Faulenzer|faul|Kürschner in Sibirien|Mensch mit starker Brustbehaarung|Zelt aus dicken Fellen
Pfeffersack|Spottname für reiche Kaufleute|reich,kaufm,kaufl,händler|Sandsack zum Boxtraining|Niespulver aus dem Scherzladen|Unterhose der Matrosen
Hagestolz|Älterer eingefleischter Junggeselle|junggesell,unverheirat,ledig|Alleinstehende Eiche auf einem Hügel|Stolzer Besitzer einer Hecke|Hagelkorn in Taubeneigröße
Eidam|Schwiegersohn|schwiegersohn,schwieger|Niederländische Stadt mit eigenem Käse|Feierlicher Schwur im Stehen|Deich aus Lehm und Stroh
Schnur|Altes Wort für die Schwiegertochter|schwieger|Altes Wort für einen Monatslohn|Altes Wort für den Milchzahn|Altes Wort für schlechte Laune
Kebse|Nebenfrau|nebenfrau,geliebt,mätresse|Kleiner Krebs aus dem Wattenmeer|Tasche für Angelhaken|Feuchtes Brötchen vom Vortag
Muhme|Altes Wort für Tante|tante,verwandt|Altes Wort für ein Kopftuch|Altes Wort für den Kuhstall|Altes Wort für Grießbrei
Mutterklötzchen|Holzstück, das Bergleute aus der Grube zum Anfeuern mit heimnahmen|holz,feuer,ofen,bergmann,bergleute|Bauklotz, mit dem jedes Kind anfängt|Hartes Hustenbonbon|Letztes Stück Seife im Bad
Arschleder|Lederschurz, den Bergleute hinten trugen|bergm,bergl,bergwerk,schurz,schürze|Sohle, die ein Schuster verschnitten hat|Zähes Stück vom Rind|Strafpolster im Klassenzimmer
Bullenkloster|Wohnheim für unverheiratete Bergleute|wohnheim,bergleute,arbeiter,unterkunft|Stall für preisgekrönte Zuchtstiere|Kantine einer Polizeiwache|Kirche mit einem Stier im Wappen
Kaue|Umkleide- und Waschraum im Bergwerk|umkleid,wasch,dusch,bergwerk|Kaugummi aus Fichtenharz|Käfig für Singvögel|Raum, in dem Kühe wiederkäuen
Nachzehrer|Untoter, der im Grab an seinem Leichentuch kaut|untot,vampir,grab,zombie,leiche|Gast, der die Reste vom Buffet mitnimmt|Kerze, die nach dem Auspusten weiterglüht|Beamter, der alte Steuern eintreibt
Aufhocker|Kobold, der nächtlichen Wanderern auf den Rücken springt|rücken,kobold,geist,wanderer|Zweiter Barhocker, den man oben draufstellt|Vogel, der auf fremden Eiern brütet|Gast, der einfach nicht heimgeht
Roggenmuhme|Weiblicher Geist, der im Kornfeld lauert|geist,dämon,gespenst,feld|Brotaufstrich aus Sauerteig|Vogelscheuche mit Strohhut|Bäuerin, die Schnaps brennt
Bilwis|Dämon mit Sicheln an den Füßen|dämon,geist,sichel|Rechenbrett ohne Kugeln|Fuchs mit weißem Schwanz|Kartenspiel für fünf Leute
Elwetritsch|Hühnerartiges Fabeltier aus der Pfalz|fabel,huhn,hühn,pfalz,pfälz|Rutsche in einem Weinkeller|Kaputter Regenschirm|Elfte Kegelbahn im Wirtshaus
Neidkopf|Geschnitzte Fratze am Haus, die Böses abwehren soll|fratze,haus+böse,geister,abwehr|Kopfschmerz nach einer fremden Beförderung|Salatkopf, den der Nachbar größer hat|Türklopfer in Löwenform
Schandgeige|Holzbrett, in das man Hals und Hände von Übeltätern sperrte|hals,pranger,hände,straf|Geige, die beim Spielen verstimmt|Spottlied auf einer Hochzeit|Abflussrohr mit Loch
Muggeseggele|Schwäbische Maßeinheit für etwas winzig Kleines|klein,winzig,wenig,maß|Schwäbischer Hefezopf mit Rosinen|Schwäbischer Kinderwagen|Schwäbisches Schimpfwort für Mücken
Dubbeglas|Pfälzer Weinschorleglas mit runden Dellen|glas,schorle,wein|Doppelt verglastes Kirchenfenster|Dicke Brille aus der Apotheke|Linse in einem Leuchtturm
Loamsieder|Bairisch für einen langweiligen, trägen Menschen|langweil,träge,lahm|Bairisch für einen Ziegelbrenner|Bairisch für zu lange gekochte Knödel|Bairisch für einen Föhntag
Fetzenlaberl|Österreichischer Fußball aus alten Stoffresten|ball,fußball|Österreichischer Lumpensammler|Österreichische Frikadelle aus Zeitungspapier|Österreichischer Klatsch im Treppenhaus
Pantscherl|Österreichisch für eine kleine Liebschaft|lieb,affäre,verhältnis|Österreichisch für verdünnten Wein|Österreichisch für einen Hausschuh|Österreichisch für einen platten Reifen
Döntje|Kurze lustige Geschichte auf Norddeutsch|geschichte,anekdote,witz|Kleiner Steg für Ruderboote|Eingelegter Hering mit Kopf|Norddeutscher Türstopper
Spökenkieker|Norddeutscher, der Geister oder die Zukunft sieht|geist,zukunft,hellseh,gespenst|Norddeutsches Fernglas|Norddeutscher Kirchenschlaf|Norddeutsche Windmühle ohne Flügel
Pomuchel|Ostpreußisches Wort für Dorsch|fisch,dorsch|Ostpreußisches Wort für einen Pelzmantel|Ostpreußisches Wort für Pampe|Ostpreußisches Wort für einen Schneemann
Nonnenfürzle|In Fett ausgebackenes Schmalzgebäck|gebäck,schmalz,teig,krapfen|Zischen beim Öffnen einer Flasche|Winzige Kirchenglocke|Kinderlied über ein Kloster
Versoffene Jungfern|Gebäck, das in Wein getränkt wird|gebäck,wein,kuchen,süßspeise|Weiden, die im Hochwasser stehen|Alte Bezeichnung für ein Wirtshaus voller Frauen|Libellen kurz nach dem Schlüpfen
Beamtenstippe|Berliner Hackfleischsoße für Leute mit wenig Geld|hack,soße,fleisch,essen|Berliner Stempelkissen|Berliner Mittagsschlaf am Schreibtisch|Berliner Schlange vor dem Amt
Großer Hans|Norddeutscher Mehlpudding|pudding,mehl,essen,speise|Größte Kanone einer Festung|Oberkellner auf einem Dampfer|Rekordwels aus der Elbe
Tote Oma|Gericht aus gebratener Grützwurst|wurst,gericht,essen|Verlassener Schrebergarten|Stiller Akteur beim Doppelkopf|Verwelkte Zimmerpflanze
Kölscher Kaviar|Blutwurst mit Zwiebeln|blutwurst,wurst|Fischeier aus dem Rhein|Konfetti nach dem Rosenmontagszug|Schwarze Oliven zum Bier
Bettelmann|Auflauf aus altem Brot und Äpfeln|auflauf,brot,äpfel,speise|Klingelbeutel mit langem Stiel|Bettdecke ohne Bezug|Kleinstes Paket bei der Post
Schillerlocke|Geräucherter Bauchlappen vom Hai|hai,fisch,geräuchert|Lockenstab aus dem 18. Jahrhundert|Zeile, die sich am Ende nicht reimt|Hobelspan von Birnenholz
Judasohr|Essbarer Pilz, der an Holunder wächst|pilz|Undichte Stelle in einer Klosterwand|Geheimer Lauschkanal in Burgen|Knick in einer Spielkarte
Hundsrute|Pilz in unanständiger Form|pilz|Angelrute aus Weidenholz|Heftiger Schlag mit der Zeitung|Längster Fluss in der Eifel
Teufelszwirn|Pflanze ohne Blätter, die andere Pflanzen aussaugt|pflanze,schmarotz,parasit|Reißfester Faden für Schuster|Dichter Nebel im Harz|Knoten, den niemand mehr aufbekommt
Mönchspfeffer|Heilpflanze, die früher die Lust dämpfen sollte|lust,pflanze,kraut|Staub hinter der Kirchenorgel|Strafpredigt im Kloster|Scharfer Klosterlikör
Ziegenmelker|Nachtaktiver Vogel|vogel|Bauer in den Hochalpen|Melkmaschine mit nur zwei Schläuchen|Wind, der Zäune umwirft
Neuntöter|Vogel, der Insekten auf Dornen spießt|vogel|Kegelwurf, der alle neun abräumt|Giftigster Pilz Europas|Muskete mit neun Läufen
Pillendreher|Käfer, der Kugeln aus Mist rollt|käfer,mist,insekt|Hustensaft in fester Form|Werkzeug zum Öffnen von Dosen|Turner am Reck
Pfeifhase|Hasentier aus den Bergen, das schrille Rufe ausstößt|tier,berg,nager|Schokohase mit Loch im Boden|Schiedsrichter, der ständig unterbricht|Feuerwerk, das am Boden kreist
Fingertier|Lemur mit einem extrem langen Finger|lemur,affe,tier+finger,madagaskar|Handpuppe aus einem alten Handschuh|Warze am Zeigefinger|Klavierübung für Anfänger
Quagga|Ausgestorbenes, nur halb gestreiftes Zebra|zebra,pferd,ausgestorben|Laubfrosch aus Neuguinea|Breiiges Frühstück in Lappland|Holländische Schlittschuhkufe
Losung|Kot von Wildtieren|kot,kack,scheiß|Übergabe eines Tombolapreises|Vertrag über ein Lagerfeuer|Pause zwischen zwei Jagden
Pürzel|Schwanz des Wildschweins|schwanz|Haarknoten einer Balletttänzerin|Misslungener Purzelbaum|Letzter Tropfen aus der Flasche
Fähe|Weiblicher Fuchs|fuchs,füchs|Kleine Fähre ohne Motor|Verschlissener Vorhang|Schmaler Waldweg
Zibbe|Weibliches Kaninchen oder Schaf|kaninchen,schaf,hase|Zipfel einer Bettdecke|Säuerliche Pflaumensorte|Spitze eines Zirkuszelts
Dengeln|Eine Sense durch Hämmern schärfen|sense,schärf,hämmer|Glocken schief läuten|Teig gegen die Wand werfen|Auf einem Bein hüpfen
Kalfatern|Die Fugen eines Holzschiffs abdichten|schiff,abdicht,boot|Ein Fass über den Hof rollen|Beim Essen laut schmatzen|Kaffee mit Wasser strecken
Bilge|Tiefster Raum im Schiff, in dem sich das Wasser sammelt|schiff,boot|Bucht mit starkem Echo|Getrockneter Seetang|Beule in einem Kochtopf
Ortscheit|Querholz am Pferdewagen, an dem die Zugstränge hängen|pferd,wagen,holz,kutsche|Verwaltungsgrenze eines Dorfes|Klügster Mann der Gemeinde|Zu früh gekommener Besuch
Schlempe|Rückstand beim Schnapsbrennen|schnaps,brenn,rückst|Zu weite Hose|Nasser Schnee am Straßenrand|Lappen an der Kuhzunge
Smoot|Längenmaß von 1,70 Metern, benannt nach einem Studenten|länge,maß,meter|Milchshake mit Räucheraroma|Stiller Pups in der Oper|Glättstein für Hemdkragen
Mandel|Altes Zählmaß für 15 Stück|15,fünfzehn,stück,zähl|Altes Wort für einen halben Tag|Altes Wort für einen Mantelknopf|Altes Wort für Halsweh
Ries|Packung mit 500 Blatt Papier|papier,blatt|Sehr großer Zeh|Tasche für Reiskörner|Riss in einem Fass
Fuder|Weinmaß von rund 1.000 Litern|wein,liter,maß,heu|Innenfutter eines Wintermantels|Schnelles Schlittenrennen|Trog für junge Ferkel
Spontanvegetation|Amtsdeutsch für Unkraut|unkraut,pflanz|Amtsdeutsch für ein Picknick|Amtsdeutsch für Bartwuchs|Amtsdeutsch für Schimmel im Kühlschrank
Raumübergreifendes Großgrün|Amtsdeutsch für Bäume|baum,bäum|Amtsdeutsch für einen Golfplatz|Amtsdeutsch für ein Fußballstadion|Amtsdeutsch für eine Kleingartenanlage
Personenvereinzelungsanlage|Amtsdeutsch für ein Drehkreuz|drehkreuz,dreh|Amtsdeutsch für eine Ausnüchterungszelle|Amtsdeutsch für ein Standesamt, das Ehen scheidet|Amtsdeutsch für eine Telefonzelle
Nicht lebende Einfriedung|Amtsdeutsch für einen Zaun|zaun,mauer|Amtsdeutsch für ein Grab|Amtsdeutsch für eine Schaufensterpuppe|Amtsdeutsch für einen Waffenstillstand
Raufutterverzehrende Großvieheinheit|Amtsdeutsch für eine Kuh|kuh,kühe,rind|Amtsdeutsch für einen Kantinengast|Amtsdeutsch für einen Mähdrescher|Amtsdeutsch für ein Festzelt`;
const clean=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();
/* Groß anfangen, ohne Punkt aufhören: Am Stil soll niemand die Lüge erkennen. */
function tidy(text){
  let t=clean(text).replace(/[.!;,\s]+$/,'').slice(0,90).trim();
  t=t.replace(/^(?:das|es)\s+(?:ist|bedeutet)\s+/i,'');return t?t[0].toLocaleUpperCase('de')+t.slice(1):'';
}
const tooTrue=(text,item)=>{const t=text.toLowerCase();return item.tells.some(all=>all.every(part=>new RegExp('(?:^|[^a-zäöüß])'+part+'|'+(part.length>4?part:'(?!)')).test(t)));};
const questions=[...raw.split('\n'),...require('./lexikon-version2-questions').split('\n'),...require('./lexikon-round3-questions').split('\n'),...require('./lexikon-fill-questions').split('\n')].map((line,i)=>{
  const [word,meaning,tells,...fakes]=line.split('|').map(s=>s.trim());
  return {type:'lexikon',id:'lex-'+i,title:word,word,meaning,tells:tells.split(',').map(x=>x.split('+')),fakes,themes,category:'Fake-Lexikon'};
});
module.exports={questions,tidy,tooTrue};
