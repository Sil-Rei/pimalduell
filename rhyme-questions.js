'use strict';
/* Reim dich!: Ein Wort, und beide Pulte reimen abwechselnd darauf.
   Jede Reimfamilie: Endungen, die sauber klingen | Endungen, die nur mit viel gutem Willen klingen | Reimwörter | je Zeile ein Startwort mit Zweizeiler.
   Zusammengesetzte Wörter stehen nicht in der Liste: „Fledermaus“ zählt automatisch als „Maus“ und verbraucht sie. */
const themes=Object.keys(require('./themes').THEMES);
const raw=`aus auss | ausch | Haus Maus Laus raus aus Klaus Strauß Applaus Graus Schmaus heraus hinaus voraus daraus Nikolaus Saus Braus kraus Flaus überaus geradeaus durchaus
Haus: Der Opa zieht die Hose aus / und rennt in Socken durch das Haus.
Maus: Der Käse weg, die Falle aus, / am Kühlschrank lehnt ’ne satte Maus.

ose | osse öse | Hose Dose Rose Lose Mimose Narkose Diagnose Prognose Neurose Psychose Matrose Franzose Pose Hypnose Symbiose Thrombose Zirrhose Arthrose Virtuose Glukose Laktose Osteoporose grandiose famose kuriose Arbeitslose kose tose Sklerose Skoliose Metamorphose Schose Moose Zellulose Tuberkulose rigorose
Hose: Der ganze Zug riecht nach Fisch aus der Dose. / Doch nein, das kommt aus Günters Hose.

ier ir ihr yr | ür ühr | Bier Tier vier hier Stier Gier wir mir dir ihr Zier Papier Klavier Quartier Revier Turnier Offizier Kavalier Passagier Souvenir Vampir Saphir Elixier Klistier Geschmier Spalier Manier Barbier Juwelier Pionier Grenadier Musketier Furnier Scharnier Visier Pläsier Getier schier Fakir Emir Brevier Kürassier Tapir Panier Zephir Kaschmir Porphyr frier verlier probier kapier rasier spazier studier ruinier
Bier: Der Kellner bringt mir Nummer vier. / Ich glaub, ich heirate das Bier.
Tier: Um drei Uhr früh, da schnarcht bei mir / kein Mann, kein Mensch. Das ist ein Tier.

ecken äcken | öcken egen | Schnecken Zecken stecken lecken wecken necken decken recken schmecken erschrecken Flecken Becken Ecken Strecken Hecken checken verrecken Säcken bezwecken blecken Zwecken schlecken vollstrecken entdecken verstecken anstecken Schrecken abschrecken aushecken
Schnecken: Der Koch will uns heut was entdecken: / Er schwört, das wären gar keine Schnecken.

atz ats | atsch ass | Schatz Platz Katz Satz Latz Spatz Ratz Fratz Matz Hatz Schmatz Ersatz Einsatz Rabatz Schwatz Batz Patz Kratz Absatz Umsatz Zusatz Vorsatz Gegensatz
Platz: Ich ruf ins Dunkle: „Komm, mein Schatz!“ / Jetzt hat der Hund im Bett den Platz.

acken | acke agen | kacken backen hacken packen knacken schnacken Nacken Zacken Macken Jacken Schlacken sacken placken zwacken Attacken Baracken Schabracken gebacken lacken piesacken anpacken
kacken: Der Opa wollte Kuchen backen, / doch vorher musste er noch kacken.

asse | asche ase | Tasse Kasse Klasse Masse Rasse Gasse nasse blasse krasse Terrasse Grimasse Trasse hasse lasse fasse passe prasse verpasse Melasse Insasse Brasse Barkasse Karkasse Kalebasse Asse Sasse erblasse umfasse verlasse veranlasse
Tasse: Da schwimmt was Dunkles, das ich hasse, / seit gestern früh in meiner Tasse.

umm um | uhm ung ümm | dumm krumm stumm brumm rum herum warum darum drum um Publikum Museum Mausoleum Gymnasium Studium Aquarium Stadium Medium Podium Datum Album Votum Faktum Latinum Praktikum Ultimatum Vakuum Trumm Gebrumm bumm wiederum kurzum Opium Helium Natrium Kalzium Magnesium Evangelium Solarium Terrarium Ministerium Delirium Kolosseum Serum Zentrum Visum Optimum Maximum Minimum Gesumm linksrum andersrum summ Kolloquium Unikum Imperium Kriterium Individuum Territorium Laboratorium Sanatorium Krematorium Linoleum Petroleum
dumm: Zum neunten Mal im Kreis herum: / Mein Navi ist nicht nett, nur dumm.
Publikum: Der Saal ist leer, der Clown bleibt stumm. / Ein Hund schläft ein. Mein Publikum.

ein ain eyn ayn | eim eun äun | Schwein Wein Stein Bein fein klein rein mein dein sein kein nein ein herein hinein allein gemein Schein Rhein Hain Pein Verein Latein Schrein Main Stelldichein obendrein Gestein Gebein Hein jein Kain überein ungemein Design darein querfeldein insgemein
Schwein: Der Bräutigam fiel kopfüber rein / ins kalte Buffet und küsste das Schwein.
Bein: Der Hund vom Nachbarn ist gemein: / Er sucht keinen Baum. Er nimmt mein Bein.

und unt | ond ung ünd | Hund Mund Grund rund Fund bunt gesund Schlund Pfund Schwund Bund wund und Spund Vagabund Befund Verbund Burgund Schund kund profund moribund Sund Stund Abgrund Untergrund Hintergrund ungesund kunterbunt
Hund: Die Oma küsst ihn auf den Mund. / Nein, nicht den Opa. Nur den Hund.

ack ak ac | acke ag | Sack Pack Lack Frack Wrack Geschmack Schnack Tabak Hack Knack Anorak Schabernack Zwieback Huckepack Kack Schnickschnack Klack zack Ticktack Cognac Biwak Kulak Kosak Kajak
Sack: Der Nikolaus roch stark nach Lack / und kam im Juli. Ohne Sack.

ase aase | asse ose | Nase Hase Vase Blase Phase Gase Base Oase Ekstase Phrase rase grase Metastase Emphase Ase Paraphrase Periphrase verglase vergase
Nase: Der Hase sitzt im grünen Grase / und hat den Finger in der Nase.

ette ätte | ete ötte ettle | Toilette Kette Wette fette nette Zigarette Tablette Klarinette Marionette Etikette Pinzette Serviette Omelette Manschette Operette Silhouette Statuette Bulette Brünette Stafette Kassette Diskette Facette Palette Plakette rette hätte Stätte Glätte Lafette Lanzette Motette Rosette Soubrette Vignette Klette Mette Städte bette Krevette Kokette adrette violette honette Pipette Epaulette Pirouette Bankette Quartette Korvette Lorgnette Tapette
Toilette: Seit gestern Mittag, jede Wette, / sitzt Günter auf der Toilette.

ingen | inken üngen ingern | singen bringen springen klingen ringen schwingen zwingen dringen schlingen gelingen Dingen fingen gingen hingen misslingen wringen vollbringen umringen Thüringen Tübingen Göttingen Meiningen Solingen bedingen Schmetterlingen Lingen Reutlingen Sigmaringen bezwingen Frühlingen Zwillingen Lieblingen Säuglingen Heringen
singen: Kein Hund, kein Arzt kann das bezwingen: / Die Oma fängt jetzt an zu singen.

acht | agt ächt ocht | Nacht macht lacht wacht Pracht acht Schlacht Fracht Tracht Verdacht gedacht gebracht Schacht sacht Yacht Andacht Eintracht Niedertracht Bedacht kracht vollbracht gemacht entfacht Obacht umgebracht schmacht erwacht bewacht verlacht verbracht Zwietracht überdacht angebracht hausgemacht ausgelacht aufgewacht durchdacht
Nacht: Wer hat im Kühlschrank Licht gemacht? / Der Vati isst dort jede Nacht.
Schlacht: Buffet eröffnet um halb acht. / Um acht Uhr zwei beginnt die Schlacht.

icht | ischt ücht echt | Gesicht Licht Gewicht Gedicht Bericht Gericht Pflicht Sicht dicht nicht schlicht Schicht bricht spricht sticht Gicht Wicht Verzicht Unterricht Nachricht erpicht verspricht Dickicht Kehricht Habicht Angesicht ficht Zuversicht töricht entspricht verbricht zerbricht widerspricht besticht Bösewicht Gleichgewicht flicht verflicht
Gesicht: Er sah die Tür aus Glas halt nicht, / jetzt klebt die Scheibe am Gesicht.
Gedicht: Ich reim und reim, es klappt halt nicht. / Egal. Auch das ist ein Gedicht.

ahn an aan | ann ang on | Zahn Bahn Hahn Wahn Kahn Schwan Plan Kran Orkan Vulkan Tran Titan Pelikan Kaplan Enzian Roman Organ Ozean Porzellan Dekan Veteran Sopran Iran Japan Thymian Elan vegan human profan spontan getan Fasan Marzipan Baldrian Grobian Dummerjan Satan Untertan Ahn urban Kumpan Meridian Leguan Sudan Pakistan Afghanistan Dorian Sebastian Florian Tukan Pavian Galan simultan momentan
Zahn: Der Boxer hat ’nen neuen Plan: / Er wettet um den letzten Zahn.

and ant annt andt | ang änd amt | Hand Wand Sand Land Band Strand Rand Brand Stand Pfand Verband Gewand Elefant Diamant Tand Verstand Zustand bekannt gebrannt genannt verwandt galant elegant arrogant Praktikant Musikant Demonstrant Trabant Proviant Garant Emigrant Kant pikant riskant markant tolerant charmant fand verschwand gerannt gekannt gespannt entspannt Brillant Hydrant Versand allerhand gewandt rasant brisant interessant militant ignorant Lieferant Ministrant Spekulant Simulant Querulant Intrigant Sextant Konsonant kurzerhand außerstand Widerstand Gegenstand gebannt verbrannt verkannt erkannt entbrannt Leutnant Adjutant Fabrikant
Hand: Ich dacht, das wär ein Häufchen Sand. / Doch es war warm in meiner Hand.
Wand: Den Dübel hat er gut gekannt. / Jetzt fehlt mit dem Regal die Wand.

ade aade | abe ate atte | Schokolade Marmelade Limonade Fassade Gnade Wade Made Lade schade gerade Parade Ballade Barrikade Kaskade Olympiade Blockade Promenade Roulade Serenade Nomade Dekade Eskapade Maskerade Pfade bade Brigade Remoulade Pomade Arkade Tirade Jade Grade Zikade fade Scharade Kanonade Balustrade Rochade Kolonnade begnade Orangeade Akkolade Spartakiade Estrade Marinade
Schokolade: Die Waage flüstert leise: „Schade.“ / Ich sag: „Das war die Schokolade.“

ist isst iest | üst ischt | Mist bist ist isst frisst List Christ Frist vermisst Polizist Tourist Optimist Pessimist Journalist Artist Pianist Bassist Gitarrist Terrorist Florist Drogist Jurist Kapitalist Kommunist Sozialist Zwist trist misst vergisst Rist wisst Egoist Faschist Statist Realist Internist Exorzist Hornist Rassist Nudist Perfektionist Humanist Buddhist Zivilist Publizist Solist Cellist Lobbyist Spezialist Aktivist Separatist pisst hisst Putschist Populist Moralist Anarchist Komponist Extremist Flötist Linguist Germanist Gardist Reservist Obrist Protagonist Saxofonist Idealist Kabarettist
Mist: Der Bauer sagt zum Herrn Tourist: / „Das ist kein Moos. Das, Herr, ist Mist.“
Polizist: „Mein Rad ist weg! So ein Mist!“ / Der Dieb sagt: „Ich bin Polizist.“

ell otel | elt öll all | Hotel schnell hell Fell grell Duell Modell Karussell Gestell Bordell Naturell Quell Kartell Rebell Pedell Appell Kastell Aquarell Flanell Skalpell Motel aktuell visuell generell speziell finanziell offiziell kriminell reell sensationell originell virtuell universell konventionell emotionell Gesell Mademoiselle Pimpernell Kapitell Tell Bell intellektuell professionell traditionell materiell potenziell individuell manuell industriell eventuell sexuell rituell
Hotel: Im Bett lag schon ein fremdes Fell. / Ein halber Stern. Nie mehr dies Hotel!

ei eih ai ay ey | eu äu | Papagei drei zwei Blei Brei Schrei Hai Mai Geweih Polizei Bäckerei Metzgerei Arznei Partei Allerlei Mogelei Schweinerei Sauerei Prügelei frei dabei vorbei herbei sei bei Kartei Datei Türkei Mongolei Walachei Slowakei Abtei Bücherei Druckerei Gärtnerei Fischerei Lorelei Konditorei Zauberei Ferkelei Keilerei Raserei Spielerei Träumerei Heuchelei Detektei Hexerei Kanzlei leih verzeih entzwei einerlei Ei Schmeichelei Schlägerei Knutscherei Tüftelei Quälerei Wäscherei Brauerei Molkerei Jägerei Kumpanei Nackedei Tyrannei Litanei Auskunftei Lakai Shanghai Uruguay Paraguay Schalmei Ziegelei Räuberei Meuterei Malerei Bummelei Blödelei Fummelei Barbarei Mandschurei
Papagei: Er ruft seit Tagen „Polizei!“, / und jeder glaubt dem Papagei.
Brei: Was gibt es heute? Allerlei. / Doch Oma kaut nicht. Also Brei.

ucken | ücken ocken uggen | spucken gucken zucken schlucken Mucken jucken ducken drucken rucken Glucken beeindrucken aufmucken verschlucken pucken begucken kucken
spucken: Kein Grund, so angeekelt zu gucken: / Das Lama will nur freundlich spucken.

agen aagen | aken aben ägen | Magen sagen fragen tragen jagen Wagen klagen schlagen plagen ragen nagen Kragen Tagen Lagen vertragen ertragen versagen Unbehagen behagen zagen betragen Kopenhagen Hagen Etagen Garagen getragen geschlagen verschlagen Bandagen Blamagen Massagen Passagen Reportagen Montagen Sabotagen beantragen übertragen vorschlagen beauftragen Collagen sozusagen
Magen: Drei Döner in den letzten Tagen. / Jetzt redet nur noch er: mein Magen.

ohne one | öne onne ohle | Bohne ohne Krone wohne Zone Kanone Zitrone Ikone Melone Schablone Drohne Patrone Matrone Anemone Hormone Balkone Barone Spione lohne schone Throne Telefone Mikrofone Saxofone Epigone Amazone Makrone Klone betone belohne Dublone Polygone Skorpione Legione Neutrone Elektrone Megafone verschone entlohne Mormone bewohne Pylone Zyklone Marone Wallone Limone Calzone Minestrone Mascarpone
Bohne: Der Opa räumt die ganze Zone. / Schuld war mal wieder nur die Bohne.

al ahl aal | all ahr ählt | egal Wahl Qual Tal Schal Saal Stahl Strahl mal Zahl kahl schmal Pokal Lokal Kanal Skandal Regal Moral Material Personal Ideal Journal Portal Signal Choral General Admiral Kardinal Festival Karneval Pfahl Mahl Gemahl fahl real total brutal genial banal fatal normal sozial zentral global legal illegal liberal national oval neutral feudal fundamental sentimental katastrophal phänomenal horizontal vertikal Original Potenzial Hospital Kapital Tribunal Arsenal Schicksal Rinnsal Scheusal Areal Pedal Ritual Vokal einmal Aal Opal Wal Merkmal Denkmal Grabmal Diebstahl befahl empfahl Portugal Senegal Quartal Plural Lineal Mineral infernal kolossal minimal maximal optimal rational regional diagonal digital Futteral Integral Manual Terminal Labsal Trübsal
egal: Die Hose riss beim Festtagsmahl. / Man sah den halben Mond. Egal.
Skandal: Die Suppe kalt, der Kellner kahl, / und doch ein Haar drin. Ein Skandal!

eis eiss ais | eisch eus eiz | Schweiß heiß weiß Fleiß Kreis Preis Reis Greis Gleis leis Beweis Verweis Hinweis Ausweis Verschleiß Scheiß Steiß Geiß Gneis Edelweiß Geheiß Mais naseweis Eis Paradeis beiß reiß schmeiß Nachweis Speis Geschmeiß Umkreis verreis Geleis Erweis vergreis Schneis weis teilweis
Schweiß: Im Aufzug steht ein alter Greis / und tropft. Das ist kein Regen. Schweiß.

ohr or oor | uhr ort ohl | Ohr Chor Tor Rohr Moor Flor Humor Tenor Labor Dekor Major vor zuvor empor hervor davor bevor Kontor Meteor Korridor Matador Tresor Chlor Theodor Ecuador Salvador schwor fror verlor gor erkor Toreador Labrador Dior Marmor Motor Autor Direktor Doktor Professor Moderator Terror Horror Reaktor Traktor Pastor Rektor Senator Diktator Generator Katalysator Radiator Alligator Ventilator Gladiator Terminator Tumor Sektor Faktor Vektor Lektor Sponsor Revisor Fluor beschwor
Ohr: Der Doktor leuchtet, liest mir vor: / „Da wächst Basilikum im Ohr.“
Chor: Erst Bier, dann Schnaps, dann singt man vor: / So probt bei uns der Kirchenchor.

ut uht uth ud | utt üt | Hut Mut Blut gut Wut Glut Brut Flut tut ruht Rekrut Institut Tribut Disput Attribut absolut akut resolut Armut Wermut Demut Anmut Salut Konvolut Sud lud Helmut Knut Ruth Almut Beirut Statut Substitut Wehmut Hochmut Unmut Übermut
Hut: Das Zauberstück ging nicht so gut: / Der Hase kackte in den Hut.

eck äck | ecke eg öck | Dreck Speck weg Fleck Zweck Schreck Eck keck Leck Check Gepäck Gebäck Versteck Besteck Deck Reck Heck Geck Treck Scheck Beck Verdeck Gesteck Quebec Schneck Gemeck schleck Neck verreck durchweg hinweg vorneweg
Dreck: Das Huhn im Bett, das muss hier weg! / Es legt kein Ei. Es macht nur Dreck.

atte | ate atze ade | Ratte Matte Latte Platte Watte hatte Krawatte Debatte Rabatte Fregatte glatte Gatte Kasematte ermatte begatte bestatte gestatte erstatte satte Hängematte beschatte Patte überschatte
Ratte: Er teilt sich im Urlaub die Hängematte. / Sie schnarcht. Sie sabbert. Sie ist eine Ratte.

anne | ane ange anner | Pfanne Wanne Tanne Kanne Panne Spanne Susanne Hanne Anne Johanne Marianne banne verbanne Gespanne Schranne Tyranne Rosanne Manne Savanne entspanne überspanne ermanne Roxanne Joanne
Pfanne: Der Vati schrumpelt in der Wanne. / Die Mutti heizt schon mal die Pfanne.

ieben iben | üben iefen | schieben sieben lieben blieben trieben schrieben Dieben Hieben geblieben getrieben geschrieben belieben übertrieben verschrieben durchtrieben vertrieben rieben Grieben beschrieben zerrieben stieben Betrieben gerieben umschrieben unterschrieben verblieben vorgeschrieben
schieben: Der Trabi ist mal wieder stehen geblieben, / und Vati ruft: „Ihr müsst jetzt schieben!“

appen | appe aben ippen | Lappen schnappen klappen Wappen Kappen pappen Happen Rappen Knappen tappen Mappen Etappen Attrappen Schlappen trappen berappen schwappen ertappen verknappen überlappen jappen verkappen Zappen
Lappen: Das Klo, den Tisch und seine Schlappen: / Der Vati wischt mit einem Lappen.

ange | ande anke änge | Schlange Wange Stange Zange lange bange fange Range Spange verlange gelange empfange Belange Klange Gange Gesange Drange erlange solange prange
Schlange: Sie muss mal dringend, und schon lange. / Doch vor dem Klo steht eine Schlange.

alle | ale elle alte | Qualle Halle Kralle Galle Falle Schnalle alle knalle lalle Koralle Kristalle Metalle Intervalle pralle Vasalle Krawalle Malle walle verfalle gefalle Kalle Schalle Balle verschalle Walhalle
Qualle: Der Günter liegt am Strand von Malle / und flirtet dort mit einer Qualle.

itz iz itts | ütz itsch iss | Witz Blitz Sitz Spitz Ritz Fritz Schlitz Besitz Lakritz Antlitz Schmitz Moritz Kiebitz Stieglitz Notiz Miliz Justiz Hospiz Indiz Kitz Slibowitz Schnitz Hitz Leibniz verschmitz Chemnitz Görlitz Biarritz Malefiz Benefiz schwitz
Witz: Auf jeder Feier kommt der Fritz / seit vierzig Jahren mit einem Witz.

ock ok oc | ocke opp uck | Rock Stock Block Bock Schock Pflock Dock Barock Grog Lock Schmock Bangkok Gezock Hock Nock tock Amok Wok Smog Blog Sock Lok Knock Glock Woodstock Hitchcock Shock Log
Rock: Der Schotte kriegt ’nen Riesenschock: / Es zieht schon wieder untenrum. Der Rock.

aren ahren aaren | arren ären aaren | Haaren waren Jahren fahren Scharen sparen Paaren klaren Gefahren erfahren bewahren offenbaren Notaren Barbaren Kommentaren Exemplaren Honoraren Formularen Bulgaren Tataren Husaren Staren Talaren Kanaren Balearen Seminaren Fanfaren Missionaren Verfahren wahren Bahren sonderbaren wunderbaren baren Inventaren Vokabularen Aaren Maren Vorfahren garen
Haaren: Im Abfluss wohnt seit vielen Jahren / ein Tier aus unsren nassen Haaren.

anz ans ants | anze änz ann | Tanz Glanz ganz Kranz Schwanz Franz Gans Hans Distanz Ignoranz Eleganz Toleranz Bilanz Instanz Substanz Popanz Firlefanz Mummenschanz Monstranz Arroganz Ambulanz Konstanz Finanz Allianz Brisanz Rasanz Resonanz Dominanz Diskrepanz Vakanz Akzeptanz Relevanz Militanz Schanz Extravaganz Varianz Penetranz Observanz Pomeranz
Tanz: Beim Walzer tritt der dicke Hans / der Braut den Zeh ab. Schöner Tanz.
Schwanz: Der Kater übt am Tisch den Tanz / und trifft die Kerze. Mit dem Schwanz.

ick ik ic | ück ieg icke | dick Blick Trick Knick Tick Kick Strick schick Geschick Genick Klick Limerick Missgeschick Picknick Stick Rick Nick Quick Pick Slick Chick Musik Republik Fabrik Kritik Politik Physik Mathematik Mechanik Klinik Technik Panik Chronik Gotik Romantik Akrobatik Kolik Replik Rubrik Flick Bolschewik Mosaik Batik Tragik Komik Logik Optik Botanik Grammatik Gymnastik Hektik Statistik Problematik Thematik Schlick
dick: Der Hund kann einen neuen Trick: / Er rollt jetzt nur noch. Er ist dick.

essen ässen | assen esen ösen | fressen essen messen pressen vergessen dessen wessen indessen unterdessen Interessen gegessen besessen gemessen vermessen angemessen Hessen Finessen Mätressen Zypressen Delikatessen Raffinessen stressen Adressen Tressen Kompressen ermessen stattdessen Pässen Bässen Blessen Kressen nässen Karessen Noblessen gesessen Prozessen Kongressen Exzessen Abszessen Regressen
fressen: Die Tante hat den Herd vergessen. / Das können nur noch Hunde fressen.

ause | auße ausche aue | Pause Brause Hause Sause Krause zuhause Banause lause Flause Klause Jause zause grause mause Kartause Menopause Schmause Atempause behause
Pause: Der Handwerker kommt grad von zuhause, / packt aus, schaut hin und macht dann Pause.

u uh ou oo ue | ü üh ur | Kuh Schuh zu du Ruh Uhu Känguru muh buh Tabu Iglu Filou Clou tu Nu Gnu Kakadu Marabu Schmu huhu Shampoo Winnetou Rendezvous Karibu Emu dazu hinzu wozu immerzu partout Akku juhu Peru Timbuktu Kanu Tiramisu Sudoku Haiku Guru Ragout Interview Zulu Voodoo Bijou nanu Hindu Kung-Fu Tofu Malibu Tutu Passepartout Honolulu Lulu perdu Dessous Jiu-Jitsu Kathmandu
Kuh: Er küsst im Dunkeln, hört dann „Muh“. / Das war nicht Heidi. Das war die Kuh.

o oh eau ot oo ow | ö öh ohr | Klo so wo froh roh Stroh Floh Zoo Po Büro Niveau Trikot Bistro Depot Plateau Rokoko Sakko Risiko Mexiko Popo oh droh Gigolo Figaro Indigo Embargo Mikado Jumbo inkognito Domino irgendwo nirgendwo sowieso apropos Euro Foto Auto Radio Video Studio Casino Kino Kimono Flamingo Espresso Cappuccino Torso Tempo Tango Judo Dino Disko Chateau lichterloh ebenso Rondo desto hallo Show Limbo Bingo Hugo Udo Ingo Bruno Otto Lotto Motto Konto Porto Ghetto Risotto Kommando Macho Pesto Pinocchio Solo Polo Karo Tornado Avocado Torero Bolero Tokio Monaco Vibrato Kilo Silo Dynamo Esperanto Fiasko Banjo Echo Jojo Yo-Yo Logo Gazpacho Mango Info Kongo Togo Marokko Montenegro Tattoo Embryo Inferno Libido Ego Lego Gringo Manko Salto Tremolo Piano Cello Piccolo Zorro
Klo: Das Handy voll, das Herz so froh: / Der Vati wohnt jetzt auf dem Klo.
Floh: Der Zirkus macht uns gar nicht froh: / ein Zelt, ein Clown und bloß ein Floh.

ee eh | ie öh ä | Schnee Tee Klee See Fee Zeh Reh weh geh Idee Kaffee Armee Allee Gelee Püree Komitee Frikassee Klischee Soufflé Café Livree Tournee Matinee Resümee Dragee Moschee Odyssee Kanapee Filet Buffet ade Spree juchhe oje passé olé Renommee Varieté Dekolleté eh je steh seh dreh Porree Budget Attaché Exposé Negligé Canapé Chicorée Abbé versteh Separee Orchidee Bidet Coupé Chaussee he Aloe Rommé Defilee Portemonnaie
Schnee: Kind, lass das stehn und trink den Tee. / Man isst doch keinen gelben Schnee.
Idee: Die Haare selbst geschnitten? Oje. / Um drei Uhr nachts klang’s nach ’ner Idee.

ank | ang änk anke | Schrank Bank Dank schlank blank krank Trank Gestank Zank Rank sank stank versank Tank Frank Schwank ertrank Ausschank Undank
Schrank: Es knurrt, es klopft, es zieht Gestank: / Der Käse lebt in unserm Schrank.

ann an | ahn ang amm | Mann kann wann dann Bann ran an voran heran daran Tyrann Gespann begann gewann rann spann sann entrann irgendwann Johann nebenan obenan woran Tann ersann besann Talisman sodann hinan bergan fortan alsdann Hermann himmelan Ann Susann zerrann verbann entspann wohlan Caravan
Mann: Der Kühlschrank fängt zu weinen an: / Schon wieder leer. Es war der Mann.

eute äute | eude eite euter | Leute heute Beute Meute Häute Bräute Geläute bereute streute freute erneute läute betreute scheute zerstreute deute erbeute bedeute vertäute kräute reute Ausbeute verscheute erfreute verstreute befreute dräute bestreute
Leute: Drei Uhr. Er singt. Die ganze Meute / wirft Schuhe aus dem Fenster. Nette Leute!

eller äller | elle ella öller | Keller Teller schneller heller Preller Propeller greller Bestseller Muskateller Schriftsteller Hersteller Geller Weller Fallensteller Antragsteller Aufsteller origineller aktueller spezieller krimineller sensationeller offizieller finanzieller reeller Schweller
Keller: „Ich hol nur Bier!“, rief er, „geht schneller!“ / Seit Dienstag wohnt er jetzt im Keller.`;
/* Klein, ohne Akzente, ß wird ss. Leerzeichen und Bindestriche zählen nicht. */
const norm=text=>String(text).toLowerCase().normalize('NFC').replace(/[éèêë]/g,'e').replace(/[áàâ]/g,'a').replace(/ß/g,'ss').replace(/[^a-zäöü]/g,'');
const questions=raw.split('\n\n').flatMap(block=>{
  const [head,...starts]=block.split('\n'),[clean,near,words]=head.split(' | ').map(part=>part.split(' ')),family=clean[0];
  const list=new Map(words.map(word=>[norm(word),word]));
  return starts.map(line=>{const at=line.indexOf(': '),word=line.slice(0,at),verse=line.slice(at+2).split(' / ');return {type:'rhyme',id:'reim-'+norm(word),family,word,verse,clean,near,list,themes,title:word,prompt:verse.join(' '),category:'Reim dich!'};});
});
/* Bei diesen Vorsilben und Grundwörtern erkennt das Spiel Zusammensetzungen. Endungen wie -tor oder -ist sind keine eigenen Wörter. */
const PREFIX=/^(?:ab|an|auf|aus|be|bei|durch|ein|ent|er|fort|heim|her|herum|hin|hinter|los|mit|nach|nieder|über|um|unter|ver|vor|weg|wider|wieder|zer|zu|zurück|zusammen)+$/;
const SUFFIX=new Set(['tor','ist','tal','ase','asse','ahn','anne','ann','acht','ade','ode']);
const vowel=/[aeiouyäöü]/;
function root(word,q){
  const bases=[norm(q.word),...q.list.keys()].filter(base=>base.length>=3&&base.length<word.length&&word.endsWith(base)&&!SUFFIX.has(base)).sort((a,b)=>b.length-a.length);
  return bases.find(base=>{const front=word.slice(0,-base.length),noun=/^\p{Lu}/u.test(q.list.get(base)||q.word);return noun?front.length>=3&&vowel.test(front):PREFIX.test(front);});
}
/* Ein einziger Vertipper: ein Buchstabe zu viel, zu wenig oder falsch. */
function slip(a,b){
  if(a===b||Math.abs(a.length-b.length)>1||a.length===b.length&&a.length<8)return false;let i=0;while(a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i);
}
/* Was taugt das Wort? verdict: ok, taken, same, no oder maybe. Bei maybe entscheidet das andere Pult, why sagt, worum es geht.
   uses sind die Wörter, die damit weg sind. */
function check(q,text,used){
  const word=norm(text),start=norm(q.word),shown=String(text).replace(/\s+/g,' ').trim();
  if(word===start)return {verdict:'same'};
  const known=(key,label)=>used.has(key)?{verdict:'taken',base:label}:{verdict:'ok',text:label,uses:[key]};
  if(used.has(word))return {verdict:'taken'};
  if(q.list.has(word))return known(word,q.list.get(word));
  const base=root(word,q);
  if(base===start)return {verdict:'same',base:q.word};
  if(base)return used.has(base)?{verdict:'taken',base:q.list.get(base)}:{verdict:'ok',text:shown,uses:[word,base]};
  const typo=word.length>=6&&[...q.list.keys()].find(key=>key.length>=6&&key[0]===word[0]&&key.slice(-2)===word.slice(-2)&&slip(key,word));
  if(typo)return known(typo,q.list.get(typo));
  if(word.length<2||!vowel.test(word))return {verdict:'no'};
  const ends=list=>list.some(end=>word.endsWith(end));
  if(ends(q.clean))return {verdict:'maybe',why:'word',text:shown,uses:[word]};
  if(ends(q.near))return {verdict:'maybe',why:'sound',text:shown,uses:[word]};
  return {verdict:'no'};
}
module.exports={questions,check,norm};
