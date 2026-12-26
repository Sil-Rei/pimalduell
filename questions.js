// Stable reference values, dated launch prices, and explicitly approximate or modelled quantities.
// Only the server imports this file; answers are never shipped with the frontend.
const raw = {
  'Tierwelt': `Wie schwer kann ein ausgewachsener Blauwal ungefähr werden?|150|Tonnen|Ein sehr großer Blauwal; Individuen unterscheiden sich stark.
Wie lang werden große Nilkrokodile ungefähr?|5|Meter|Große ausgewachsene Männchen erreichen rund fünf Meter.
Wie viele Herzen hat ein Oktopus?|3|Herzen|Zwei für die Kiemen, eines für den Körper.
Wie schnell kann ein Gepard auf kurzen Strecken ungefähr sprinten?|100|km/h|Richtwert für einen kurzen Sprint, kein Dauertempo.
Wie hoch kann ein großer männlicher Giraffenbulle ungefähr werden?|5.5|Meter|Die langen Beine und der Hals machen ihn zum höchsten Landtier.
Wie viel wiegt ein großes Straußenei ungefähr?|1.5|kg|Ein typisches großes Ei wiegt etwa 1,5 Kilogramm.
Wie viele Tage dauert die Tragzeit eines Afrikanischen Elefanten ungefähr?|660|Tage|Etwa 22 Monate, eine der längsten Tragzeiten unter Säugetieren.
Wie viele Beine hat ein erwachsener Hummer einschließlich seiner Scherenbeine?|10|Beine|Hummer gehören zu den Zehnfußkrebsen.
Wie groß ist die Flügelspannweite eines Wanderalbatros ungefähr?|3.3|Meter|Große Exemplare erreichen über drei Meter Spannweite.
Wie schwer wird ein erwachsener männlicher Eisbär ungefähr?|450|kg|Ein grober Richtwert; Gewicht variiert erheblich.
Wie vielen Flügelschlägen pro Sekunde kommt eine Honigbiene ungefähr nahe?|230|pro Sekunde|Grob rund 200 bis 250 Schläge je Sekunde.
Wie lang kann ein ausgewachsener Komodowaran ungefähr werden?|3|Meter|Eines der größten heute lebenden Reptilien.
Wie viele Zähne besitzt ein ausgewachsener Hund normalerweise?|42|Zähne|Das klassische vollständige Hundegebiss.
Wie lange ist ein typisches Känguru bei der Geburt ungefähr?|2.5|cm|Winzig, bevor es im Beutel weiterwächst.
Wie schwer ist ein durchschnittliches ausgewachsenes Kaiserpinguin-Männchen grob?|30|kg|Das Körpergewicht verändert sich stark im Jahresverlauf.
Wie viele Augen hat eine typische Honigbiene einschließlich ihrer Punktaugen?|5|Augen|Zwei Facettenaugen und drei kleine Punktaugen.
Wie viele Tage dauert das Ausbrüten eines Hühnereis ungefähr?|21|Tage|Bei üblichen Brutbedingungen.
Wie viele Meter kann eine große Riesenkrake ausgebreitet ungefähr erreichen?|5|Meter|Grobe Spannweite eines großen Exemplars.`,
  'Welt & Reisen': `Wie hoch ist der Mount Everest nach der gemeinsamen Messung von Nepal und China 2020?|8848.86|Meter|Die offiziell bekanntgegebene Höhe über dem Meeresspiegel.
Wie lang ist der Äquator der Erde ungefähr?|40075|km|Die Erde ist nicht exakt kugelförmig.
Wie groß ist die Fläche des Saarlands ungefähr?|2570|km²|Gerundete Landesfläche.
Wie tief ist der Bodensee an seiner tiefsten Stelle ungefähr?|251|Meter|Die tiefste Stelle liegt im Obersee.
Wie viele Bundesländer hat Deutschland?|16|Bundesländer|Die drei Stadtstaaten zählen mit.
Wie groß ist die Fläche von Deutschland ungefähr?|357600|km²|Gerundeter Wert einschließlich Binnengewässern.
Wie lang ist der Rhein ungefähr?|1230|km|Von der Quelle bis zur Mündung; gerundet.
Wie hoch ist der Eiffelturm inklusive Antenne seit 2022?|330|Meter|Mit der 2022 installierten Antenne.
Wie hoch ist der Burj Khalifa?|828|Meter|Architektonische Gesamthöhe.
Wie viele Meter misst die Cheops-Pyramide ursprünglich ungefähr in der Höhe?|146.6|Meter|Vor dem Verlust ihrer äußeren Verkleidung und Spitze.
Wie lang ist die Chinesische Mauer inklusive aller erfassten Abschnitte nach der chinesischen Vermessung 2012?|21196|km|Dazu zählen verschiedenste Mauerabschnitte und Befestigungen.
Wie lang ist der Eurotunnel zwischen Frankreich und England ungefähr?|50.5|km|Gesamtlänge der Tunnelverbindung.
Wie groß ist die Fläche des Vatikanstaats ungefähr?|0.44|km²|Nicht einmal ein halber Quadratkilometer.
Wie viele Zeitzonen hat Russland seit 2014?|11|Zeitzonen|Von Kaliningrad bis Kamtschatka.
Wie lang ist der Panamakanal ungefähr?|82|km|Die Wasserstraße verbindet Atlantik und Pazifik.
Wie viele Meter tief liegt das Challenger-Tief im Marianengraben ungefähr?|10900|Meter|Der Messwert variiert je nach Expedition und Verfahren.
Wie viel Prozent der Erdoberfläche sind ungefähr von Wasser bedeckt?|71|%|Der größte Teil davon ist Ozean.
Wie groß ist die Fläche Australiens ungefähr?|7690000|km²|Gerundete Landesfläche.
Wie breit ist die Straße von Gibraltar an ihrer engsten Stelle ungefähr?|14|km|Zwischen Europa und Afrika.
Wie viele Kilometer misst der Gotthard-Basistunnel?|57.1|km|Eisenbahntunnel durch die Schweizer Alpen.
Wie viele Stockwerke hat das Empire State Building nach seiner üblichen offiziellen Zählung?|102|Stockwerke|Die bekannteste Aussichtsplattform liegt im 86. Stock.
Wie hoch ist die Zugspitze?|2962|Meter|Deutschlands höchster Berg.`,
  'Weltraum': `Wie weit ist der Mond im Mittel von der Erde entfernt?|384400|km|Die Entfernung schwankt während seiner Umlaufbahn.
Wie groß ist der Äquatordurchmesser des Jupiter ungefähr?|142984|km|Mehr als elf Erddurchmesser. Quelle: NASA Planetary Fact Sheet.
Wie lange dauert ein Sonnentag auf dem Mars ungefähr?|24.7|Stunden|Fast so lange wie auf der Erde. Quelle: NASA Planetary Fact Sheet.
Wie groß ist der Äquatordurchmesser des Mars ungefähr?|6792|km|Quelle: NASA Planetary Fact Sheet.
Wie groß ist der Durchmesser des Mondes ungefähr?|3475|km|Quelle: NASA Planetary Fact Sheet.
Wie viele Erdentage dauert ein Umlauf des Merkur um die Sonne ungefähr?|88|Tage|Ein Merkurjahr ist sehr kurz.
Wie lange braucht Licht von der Sonne zur Erde im Mittel?|499|Sekunden|Etwa acht Minuten und 19 Sekunden.
Wie schnell ist Licht im Vakuum in Kilometern pro Sekunde gerundet?|299792|km/s|Exakt definiert: 299.792.458 Meter pro Sekunde.
Wie viele Kilometer ist die Sonne im Mittel von der Erde entfernt?|149600000|km|Eine Astronomische Einheit, gerundet.
Wie hoch fliegt die ISS typischerweise ungefähr über der Erdoberfläche?|400|km|Die genaue Orbithöhe verändert sich.
Wie viele Minuten braucht die ISS ungefähr für eine Erdumrundung?|92|Minuten|Ein Richtwert für die niedrige Erdumlaufbahn.
Wie viele Erdenjahre braucht Neptun ungefähr für einen Umlauf um die Sonne?|165|Jahre|Seit seiner Entdeckung hat er erst wenige Umläufe absolviert.
Wie viel Prozent der Masse des Sonnensystems stecken ungefähr in der Sonne?|99.86|%|Der Rest sind Planeten und andere Objekte.
Wie groß ist der Durchmesser der Sonne ungefähr?|1392700|km|Rund 109 Erddurchmesser.
Wie viele Menschen landeten insgesamt während Apollo-Missionen auf dem Mond?|12|Menschen|Zwei pro erfolgreicher Landemission, insgesamt sechs Landungen.
In welchem Jahr landeten erstmals Menschen auf dem Mond?|1969|Jahr|Apollo 11.
Wie viele Erdentage dauert ein Sonnentag auf der Venus ungefähr?|116.75|Tage|Quelle: NASA Planetary Fact Sheet (2802 Stunden).
Wie viele Minuten dauert ein Umlauf des Mondes um seine eigene Achse ungefähr?|39340|Minuten|Rund 27,3 Tage; gerundet.`,
  'Sport & Spiele': `Wie viele Kilometer beträgt die offizielle Marathonstrecke?|42.195|km|Seit 1921 standardisierte Distanz.
Wie viele Sekunden benötigte Usain Bolt 2009 für seinen 100-Meter-Weltrekord?|9.58|Sekunden|Berlin 2009. Quelle: World Athletics.
Wie viele Sekunden betrug Bolts 200-Meter-Weltrekord von 2009?|19.19|Sekunden|Quelle: World Athletics.
Wie hoch hängt ein regulärer Basketballkorb?|3.05|Meter|Zehn Fuß über dem Spielfeld.
Wie groß ist ein Fußballtor in der Breite?|7.32|Meter|Innenmaß zwischen den Pfosten.
Wie weit ist der Elfmeterpunkt vom Fußballtor entfernt?|11|Meter|Nach den Fußballregeln.
Wie viel wiegt die Kugel beim Kugelstoßen der Männer?|7.26|kg|16 englische Pfund, gerundet.
Wie lang ist eine olympische Schwimmbahn?|50|Meter|Die Langbahn, nicht das 25-Meter-Kurzbecken.
Wie viele Löcher hat eine reguläre Golfrunde?|18|Löcher|Eine vollständige Standardrunde.
Wie viele Felder hat ein Schachbrett?|64|Felder|Acht mal acht.
Wie viele Billiarden mögliche Stellungen hat ein klassischer 3×3-Zauberwürfel ungefähr?|43.252|Billiarden|43.252.003.274.489.856 mögliche Konfigurationen.
Wie viele Punkte sind mit drei Darts in einer Aufnahme maximal möglich?|180|Punkte|Dreimal Triple 20.
Wie viele Punkte hat ein Maximum Break im klassischen Snooker ohne Free-Ball-Sonderfall?|147|Punkte|15 Rote mit Schwarz und anschließend alle Farben.
Wie viele Tasten hat ein modernes Standardklavier?|88|Tasten|52 weiße und 36 schwarze Tasten.
Wie viele Steine hat ein normales Domino-Doppel-Sechs-Set?|28|Steine|Die Kombinationen von 0 bis 6.
Wie viele Karten hat ein französisches Standard-Kartenspiel ohne Joker?|52|Karten|Vier Farben mit 13 Karten.
Wie viele Felder hat ein klassisches Monopoly-Brett?|40|Felder|Zehn Felder pro Seite bei entsprechender Zählung der Ecken.
Wie viele Titel holte Michael Phelps bei Olympischen Spielen insgesamt?|23|Goldmedaillen|Seine olympischen Goldmedaillen, nicht die Gesamtmedaillen.
Wie lange ist ein reguläres American-Football-Feld inklusive beider Endzonen?|120|Yards|100 Yards Spielfeld plus zwei Endzonen à zehn Yards.
Wie viele Sekunden dauert die NBA-Angriffszeit zu Beginn eines vollständigen Ballbesitzes?|24|Sekunden|Ein offensiver Rebound kann die Uhr anders setzen.`,
  'Technik & Nerdkram': `Wie viele Pixel hat ein Bild in 4K UHD (3840×2160)?|8294400|Pixel|Die übliche TV-Auflösung 4K UHD.
Wie viele mögliche RGB-Farben gibt es bei 8 Bit pro Kanal?|16777216|Farben|256 hoch drei.
Wie viele Bytes stecken in einem Gibibyte (GiB)?|1073741824|Bytes|2 hoch 30, im Gegensatz zum dezimalen GB.
Wie viele Bits umfasst eine IPv6-Adresse?|128|Bits|Viermal so viele Bits wie IPv4.
Wie viele Zeichen umfasst ein hexadezimaler SHA-256-Hash?|64|Zeichen|256 Bits geteilt durch vier Bits pro Zeichen.
Wie viele Kilobyte Arbeitsspeicher hatte der Commodore 64 nominell?|64|KiB|64 KiB RAM.
Wie viele Kilobyte passten nominell auf eine 3,5-Zoll-HD-Diskette, umgangssprachlich 1,44 MB?|1440|KiB|1.474.560 Bytes entsprechen 1.440 KiB.
Wie viele Pixel hat das ursprüngliche Game-Boy-Display (160×144)?|23040|Pixel|160 mal 144 Bildpunkte.
In welchem Jahr erschien der erste Game Boy in Japan?|1989|Jahr|Das Original von Nintendo.
Wie viele Gramm wiegt ein ursprüngliches iPhone von 2007 ungefähr?|135|Gramm|Gewicht des ersten Modells.
Wie viele Millimeter misst eine Standard-CD im Durchmesser?|120|mm|Die normale große CD.
Wie viele Ziffern hat die längste reguläre ISBN heute (ISBN-13)?|13|Ziffern|Die früher übliche ISBN hatte zehn Ziffern.
Wie viele Stunden Video passen rechnerisch auf 1 TB, wenn jede Stunde genau 4 GB wiegt?|250|Stunden|Dezimale Speichereinheiten angenommen.
Wie schnell lädt man 1 GB bei exakt 100 Mbit/s ohne Overhead herunter?|80|Sekunden|8.000 Megabit geteilt durch 100.
Wie viele Kilometer legt Licht in einer Millisekunde ungefähr zurück?|300|km|Rund 300.000 km pro Sekunde.
Wie viele verschiedene Werte kann ein einzelnes Byte annehmen?|256|Werte|Von null bis 255 bei unsigned Integern.
Wie viele Gramm wiegt ein Nintendo-Switch-Joy-Con-Paar ungefähr ohne Halterung?|101|Gramm|Links rund 49 g, rechts rund 52 g.
Wie viele Millimeter ist ein 55-Zoll-Fernseher diagonal?|1397|mm|55 mal 25,4 Millimeter.
Wie viele mögliche PINs aus sechs Dezimalziffern gibt es mit führenden Nullen?|1000000|PINs|10 hoch 6.
Wie viele Minuten dauert es, 1 TB bei exakt 1 Gbit/s ohne Overhead zu übertragen?|133.33|Minuten|Gerundetes Rechenmodell.`,
  'Küche & Alltag': `Wie viele Milliliter passen in einen US-Gallon?|3785.41|ml|US liquid gallon, nicht die britische Gallone.
Wie viel wiegt ein Liter Wasser bei Raumtemperatur ungefähr?|998|Gramm|Die Dichte liegt knapp unter 1 kg/L.
Wie viel Flüssigkeit enthält eine klassische 0,33-Liter-Dose?|330|ml|Das Nennvolumen der Dose.
Wie viele Gramm wiegt ein Blatt DIN A4 bei 80 g/m² ungefähr?|5|Gramm|A4 entspricht annähernd einem Sechzehntel Quadratmeter.
Wie viele DIN-A4-Blätter ergeben exakt eine DIN-A0-Fläche nach dem Formatprinzip?|16|Blätter|Viermal halbiert.
Wie viele Teelöffel à 5 ml braucht man für einen halben Liter?|100|Teelöffel|Ein reines Volumen-Rechenmodell.
Wie viele Milliliter passen in eine klassische Weinflasche?|750|ml|Das gängigste Flaschenformat.
Wie viele Flaschen à 0,75 l ergeben eine Nebukadnezar-Weinflasche mit 15 Litern?|20|Flaschen|15 geteilt durch 0,75.
Wie viele Gramm enthält ein britisches avoirdupois pound?|453.592|Gramm|Das englische Pfund, gerundet.
Wie viel wiegt eine 1-Euro-Münze?|7.5|Gramm|Offizielle Masse der Münze.
Wie viel wiegen 100 Zwei-Euro-Münzen zusammen?|850|Gramm|Jede Münze wiegt 8,5 Gramm.
Wie lang ist eine DIN-A4-Seite an ihrer langen Kante?|297|mm|Das Standardformat ist 210 × 297 mm.
Wie viel Wasser passt in ein Aquarium mit exakt 80×35×40 cm Innenmaßen?|112|Liter|Ohne Bodengrund und bis zum Rand gefüllt.
Wie viele Gramm Kaffeebohnen braucht man für 100 Espressi à 18 g?|1800|Gramm|Ohne Mahlverluste gerechnet.
Wie viele Sekunden benötigt ein Wasserkocher mit 2000 Watt theoretisch für 1 Liter von 20 auf 100 °C?|167.4|Sekunden|Idealfall ohne Wärmeverlust, mit 4,185 kJ/kg/K.
Wie viel wiegt ein Kubikmeter massives Gold ungefähr?|19320|kg|Die Dichte von Gold beträgt rund 19,32 g/cm³.
Wie viele 500-g-Packungen Mehl wären eine metrische Tonne?|2000|Packungen|1.000 Kilogramm.
Wie viel mehr Fläche hat eine 40-cm-Pizza gegenüber einer 30-cm-Pizza ungefähr?|77.78|%|Fläche wächst mit dem Quadrat des Durchmessers.
Wie viele Millimeter ist eine Zwei-Euro-Münze im Durchmesser?|25.75|mm|Offizieller Münzdurchmesser.
Wie viel Liter Volumen hat ein Würfel mit 30 cm Kantenlänge?|27|Liter|30 × 30 × 30 Kubikzentimeter.`,
  'Geld & Preise': `Was kostete das erste iPad (16 GB, WLAN) bei seinem US-Start 2010?|499|US-Dollar|Offizieller US-Startpreis vor Umsatzsteuer. Quelle: Apple Newsroom.
Was kostete die PlayStation 5 mit Laufwerk bei ihrer US-Einführung 2020?|499.99|US-Dollar|US-UVP vor Steuer. Quelle: Sony Interactive Entertainment.
Was kostete die PS5 Digital Edition bei ihrem US-Start 2020?|399.99|US-Dollar|US-UVP vor Steuer. Quelle: Sony Interactive Entertainment.
Was kostete die ursprüngliche Nintendo Switch zum US-Start 2017?|299.99|US-Dollar|US-Start-UVP vor Steuer.
Was kostete das erste iPhone (4 GB) zum US-Start 2007 mit damaligem Vertrag?|499|US-Dollar|Historischer Gerätepreis, nicht die gesamten Vertragskosten.
Was kostete die Xbox One bei ihrer US-Einführung 2013 inklusive Kinect?|499|US-Dollar|Historischer US-Startpreis.
Wie viel kostet ein 2-kW-Heizlüfter rechnerisch für 8 Stunden bei 35 Cent/kWh?|5.6|Euro|16 kWh bei einem festgelegten Strompreis.
Was kostet ein täglicher 3,50-Euro-Kaffee in einem normalen Jahr?|1277.5|Euro|365 Tage lang.
Wie viel zahlt man im Jahr für drei Abos zu je 12,99 Euro im Monat?|467.64|Euro|Drei Abos, zwölf Monate.
Wie viel war die nominelle D-Mark-Gegenleistung für exakt 100 Euro zum festen Umrechnungskurs?|195.583|DM|1 Euro = 1,95583 DM.
Wie viel beträgt das gesamte Brutto-Monatseinkommen bei 40 Stunden pro Woche, 15 Euro/Stunde und 52 Wochen/Jahr im Monatsmittel?|2600|Euro|Rechenmodell: 40 × 15 × 52 / 12.
Wie viel kostet ein 24er-Kasten à 0,89 Euro pro Flasche ohne Pfand?|21.36|Euro|Der einzelne Flaschenpreis ist vorgegeben.
Wie viel Pfand sind 96 Einwegflaschen mit jeweils 25 Cent Pfand?|24|Euro|Keine Sonderfälle oder Mehrwegflaschen.
Wie viel Umsatz bringt ein ausverkauftes Konzert mit 18.000 Tickets zu je 78 Euro?|1404000|Euro|Brutto-Ticketerlös ohne Gebühren und Kosten.
Wie viel Bruttoerlös ergibt 1 Million Views bei einer hypothetischen Vergütung von 1,50 Euro pro 1.000 Views?|1500|Euro|Rechenbeispiel, keine Zusage realer Plattformvergütung.
Wie viel kostet der reine Kraftstoff für 700 km bei 6,5 l/100 km und 1,80 Euro/l?|81.9|Euro|Rechenmodell ohne sonstige Fahrzeugkosten.
Für wie viele Millionen US-Dollar versteigerte Christie’s das Gemälde Salvator Mundi im November 2017 inklusive Aufgeld?|450.3125|Millionen USD|Historischer Auktionserlös. Quelle: Christie’s.
Für wie viel US-Dollar wurde im Juli 2021 ein versiegeltes Exemplar von Super Mario 64 versteigert?|1560000|US-Dollar|Die Auktion fand bei Heritage Auctions statt. Quelle: Guinness World Records.
Was verlangte ein US-Anbieter 2011 für seinen 3,18 kg schweren Riesen-Hotdog?|40|US-Dollar|Historischer Angebotspreis. Quelle: Guinness World Records.
Für wie viel US-Dollar wurde 2011 ein über 350 kg schwerer kommerzieller Hamburger verkauft?|5000|US-Dollar|Juicys Foods und Ovations Foodservices. Quelle: Guinness World Records.`,
  'Popkultur & Gaming': `Wie viele Minuten dauert der Kinocut von Titanic (1997) ungefähr?|194|Minuten|Ohne Intermission; Abspielversionen können leicht variieren.
Wie viele Minuten dauert die Kinofassung von Der Herr der Ringe: Die Gefährten ungefähr?|178|Minuten|Nicht die Extended Edition.
Wie viele Folgen hat die originale Serie Breaking Bad insgesamt?|62|Folgen|Fünf Staffeln.
Wie viele Folgen hat Friends insgesamt?|236|Folgen|Zehn Staffeln, nach regulärer Episodenzählung.
Wie viele Folgen hat The Office in der US-Version nach üblicher Episodenzählung?|201|Folgen|Neun Staffeln; Doppelfolgen je nach Zählweise.
In welchem Jahr erschien die erste Staffel von The Simpsons als reguläre Fernsehserie?|1989|Jahr|Die erste Folge lief im Dezember 1989.
Wie viele Minuten dauert die Kinofassung von Oppenheimer (2023)?|180|Minuten|Rund drei Stunden.
Wie viele Hauptfilme umfasst die Skywalker-Saga von Star Wars?|9|Filme|Episode I bis IX.
Wie viele Seiten hat ein Würfel in Dungeons & Dragons, wenn er als W20 bezeichnet wird?|20|Seiten|Der Ikosaeder.
Wie viele Blöcke misst eine einzelne Minecraft-Chunk-Seite horizontal?|16|Blöcke|Ein Chunk ist horizontal 16×16 Blöcke groß.
Wie viele Gegenstände fasst ein normaler voller Minecraft-Stack (bei stackbaren Standard-Items)?|64|Items|Manche Gegenstände haben niedrigere Limits.
Wie viele Steine braucht man für ein klassisches Minecraft-Netherportal mit minimalem Rahmen ohne Ecken?|10|Obsidian|Je drei an den beiden Seiten, oben und unten je zwei.
Wie viele Spieler stehen bei einem regulären CS2-Wettkampf pro Team zu Beginn auf dem Server?|5|Spieler|Klassisches 5-gegen-5.
Wie viele Champions standen ursprünglich beim Start von League of Legends 2009 zur Auswahl?|40|Champions|Launch-Roster des Spiels.
Wie viele Tetris-Tetromino-Formen gibt es im klassischen Spiel?|7|Formen|I, J, L, O, S, T und Z.
Wie viele reguläre Bände umfasst die ursprüngliche Harry-Potter-Romanreihe?|7|Bände|Keine Begleitbücher oder Theaterstücke.
In welchem Jahr erschien Minecraft offiziell als Vollversion 1.0?|2011|Jahr|Nach Alpha und Beta.
Wie viele verschiedene Pokémon umfasst die ursprüngliche erste Generation komplett?|151|Pokémon|Bis einschließlich Mew.
Wie viele Minuten dauert die Kinofassung von Jurassic Park (1993) ungefähr?|127|Minuten|Die Laufzeit des Originals.
Wie viele Jahre lagen zwischen den Kinostarts von Avatar (2009) und Avatar: The Way of Water (2022)?|13|Jahre|2022 minus 2009.
Wie viele LEGO-Steine umfasst das Titanic-Set 10294?|9090|Teile|Herstellerangabe LEGO.
Wie lang ist das fertige LEGO-Titanic-Modell 10294?|135|cm|Herstellerangabe LEGO.`,
  'Mensch & Rekorde': `Wie groß war Robert Wadlow, der größte dokumentierte Mensch?|272|cm|Gemessen 1940. Quelle: Guinness World Records.
Wie lang waren Robert Wadlows Hände ungefähr?|32.4|cm|Quelle: Guinness World Records.
Wie schwer war Robert Wadlow bei seinem dokumentierten Höchstgewicht ungefähr?|222.71|kg|Gemessen an seinem 21. Geburtstag. Quelle: Guinness World Records.
Wie groß war Robert Wadlows Armspannweite?|288|cm|Gemessen von Hand zu Hand. Quelle: Guinness World Records.
Wie viele Knochen hat ein typischer erwachsener Mensch?|206|Knochen|Anatomische Standardzählung; individuelle Unterschiede möglich.
Wie viele Zähne hat ein vollständiges erwachsenes menschliches Gebiss inklusive Weisheitszähnen?|32|Zähne|Die vollständige Standardzahl.
Wie viele Rippen hat ein typischer Mensch insgesamt?|24|Rippen|Zwölf Paare.
Wie viele Herzen würden drei Kraken insgesamt besitzen?|9|Herzen|Drei je Krake.
Wie viele Meter ist der Dünndarm eines erwachsenen Menschen in vivo ungefähr lang?|3|Meter|Sehr variabel; nach dem Tod oft deutlich länger gemessen.
Wie viel Prozent der Trockenluft besteht ungefähr aus Sauerstoff?|20.95|%|Volumenanteil in trockener Luft.
Wie viele Chromosomen hat eine normale menschliche Körperzelle?|46|Chromosomen|23 Paare.
Wie viele Millimeter beträgt die Dicke einer normalen 1-Euro-Münze?|2.33|mm|Offizielle Spezifikation.
Wie viele Minuten pro Tag schläft eine Person rechnerisch bei genau 8 Stunden Schlaf?|480|Minuten|Ein einfaches Zeitmodell.
Wie viele Kilometer läuft jemand im Jahr mit täglich genau 8.000 Schritten à 75 cm?|2190|km|365 Tage bei einer festen Schrittlänge.
Wie viele Male schlägt ein Herz in einem Tag bei konstant genau 70 Schlägen pro Minute?|100800|Schläge|Rechenmodell, kein physiologischer Sollwert.
Wie viele Sekunden hat eine Woche?|604800|Sekunden|7 × 24 × 60 × 60.`,
  'Kuriose Weltrekorde': `Wie schwer war der riesige Hamburger aus Pilsting, der 2017 einen Guinness-Rekord aufstellte?|1164.2|kg|Ein Hamburger, der mehr wiegt als mancher Kleinwagen. Quelle: Guinness World Records.
Wie lang war der Hotdog, der 2011 in Paraguay für einen Weltrekord hergestellt wurde?|203.8|Meter|Im Anschluss in viele Portionen geteilt. Quelle: Guinness World Records.
Wie groß war die Riesenpizza, die Airrack 2023 in Los Angeles herstellen ließ?|1296.72|m²|Mehr als ein Dutzend durchschnittliche Wohnungen. Quelle: Guinness World Records.
Wie viele Salamischeiben wurden ungefähr für die Riesenpizza von Airrack 2023 verwendet?|630496|Scheiben|Quelle: Guinness World Records.
Wie viel Kilogramm Teig gingen in Airracks Rekordpizza von 2023?|6193|kg|Über sechs Tonnen Teig. Quelle: Guinness World Records.
Wie lang war die Rekordpizza, die 2017 in Fontana, Kalifornien entstand?|1930.39|Meter|Fast zwei Kilometer! Quelle: Guinness World Records.
Wie viele T-Shirts trug Ted Hastings 2019 gleichzeitig bei seinem Guinness-Rekord?|260|T-Shirts|Die Größen reichten bis 20X. Quelle: Guinness World Records.
Wie lang waren alle Fingernägel von Lee Redmond zusammen bei ihrem Höchstwert 2008?|8.65|Meter|Ihre Nägel wuchsen über Jahrzehnte. Quelle: Guinness World Records.
Wie viele Gummienten umfasste Charlotte Lees Sammlung nach der Rekordzählung am 6. November 2026?|12209|Gummienten|Quelle: Guinness World Records.
Wie schwer war der riesige Gummibandball, der in Johannesburg im Dezember 2026 einen Rekord aufstellte?|6045|kg|Über sechs Tonnen Gummibänder. Quelle: Guinness World Records.
Wie viel wog der 2011 dokumentierte kommerziell angebotene Riesen-Hamburger aus Oregon?|352.44|kg|Quelle: Guinness World Records.`,
  'Giganten der Technik': `Wie groß ist die Spannweite eines Airbus A380 ungefähr?|79.8|Meter|Quelle: Airbus A380 Facts and Figures, Dezember 2021.
Wie viel Treibstoff fasst der Airbus A380 maximal laut Airbus-Datenblatt 2021?|320000|Liter|Quelle: Airbus A380 Facts and Figures.
Wie viele Passagiere darf ein A380 laut Airbus-Datenblatt 2021 maximal befördern?|853|Passagiere|Maximale Belegung, normale Kabinen sind anders konfiguriert.
Wie schwer darf ein A380 in seiner schwersten 2021 dokumentierten Variante beim Start maximal sein?|575|Tonnen|Maximales Startgewicht, nicht das Leergewicht. Quelle: Airbus.
Wie lang ist die Boeing 747-8 ungefähr?|76.3|Meter|Die längere Variante der 747.
Wie viele Liter Kraftstoff fasst eine Boeing 747-8 Intercontinental laut Boeing-Datenblatt ungefähr?|238610|Liter|Quelle: Boeing 747-8 Intercontinental performance summary.
Wie viel kostet eine Boeing 747-8 maximal an Treibstoff, wenn der Tank mit 238.610 Litern bei angenommenen 0,75 Euro pro Liter gefüllt wird?|178957.5|Euro|Rechenbeispiel mit einem ausdrücklich angenommenen Preis.
Wie viele Meter hoch ist eine Saturn-V-Rakete ungefähr?|111|Meter|Die Mondrakete des Apollo-Programms.
Wie viel Tonnen wog eine startbereite Saturn V ungefähr?|2950|Tonnen|Rund drei Millionen Kilogramm.
Wie lang war die RMS Titanic ungefähr?|269|Meter|Gesamtlänge des realen Schiffs.`,
  'Zeitreise & Geschichte': `Wie viele Jahre lagen zwischen der ersten Moonlandung 1969 und 2020?|51|Jahre|1969 bis 2020.
In welchem Jahr fiel die Berliner Mauer?|1989|Jahr|Am 9. November.
In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?|1949|Jahr|Mit Inkrafttreten des Grundgesetzes.
In welchem Jahr wurde der Euro als Bargeld in Deutschland eingeführt?|2002|Jahr|Buchgeld bereits ab 1999.
In welchem Jahr wurde die Titanic fertiggestellt und trat ihre Jungfernfahrt an?|1912|Jahr|Das Schiff sank in jenem Jahr.
In welchem Jahr begann der Bau des Eiffelturms?|1887|Jahr|Fertigstellung 1889.
In welchem Jahr wurde die erste moderne Olympiade in Athen ausgetragen?|1896|Jahr|Die ersten Olympischen Spiele der Neuzeit.
In welchem Jahr wurde Wikipedia gegründet?|2001|Jahr|Start am 15. Januar.
In welchem Jahr erschien das erste öffentlich verkaufte iPhone?|2007|Jahr|Der Beginn dieser Smartphone-Produktlinie.
In welchem Jahr erschien die erste PlayStation in Japan?|1994|Jahr|Vor dem US- und Europastart 1995.
In welchem Jahr wurde die Magna Carta erstmals besiegelt?|1215|Jahr|Unter König Johann von England.
In welchem Jahr begann die Französische Revolution?|1789|Jahr|Unter anderem mit dem Sturm auf die Bastille.
In welchem Jahr wurde die Unabhängigkeitserklärung der USA verabschiedet?|1776|Jahr|Am 4. Juli.
In welchem Jahr fiel Konstantinopel an die Osmanen?|1453|Jahr|Das Ende des Byzantinischen Reichs.
In welchem Jahr wurde die Suezkanal-Schifffahrtsstraße offiziell eröffnet?|1869|Jahr|Sie verbindet Mittelmeer und Rotes Meer.
Wie viele Jahre dauerte der sogenannte Hundertjährige Krieg (1337–1453) nach den üblichen Eckdaten?|116|Jahre|Mit Unterbrechungen, nicht durchgehend.`,
  'Größenwahn & Rechnen': `Wie viele Sekunden sind eine Million Sekunden in Tagen ungefähr?|11.574|Tage|Knapp zwölf Tage.
Wie viele Jahre entsprechen einer Milliarde Sekunden bei 365 Tagen pro Jahr ungefähr?|31.71|Jahre|Vergleiche das mit einer Million Sekunden: knapp zwölf Tage.
Wie viele Kilometer hoch wäre ein Stapel aus einer Million DIN-A4-Blättern mit exakt 0,1 mm Dicke?|0.1|km|100 Meter, ohne Kompression.
Wie viele ganze Tennisbälle à 6,7 cm Durchmesser passen in einer geraden Reihe auf 100 Meter?|1492|Bälle|100 Meter geteilt durch 0,067 Meter, abgerundet.
Wie viele Liter fasst ein Schwimmbecken mit 50×25 m und durchgehend 2 m Tiefe?|2500000|Liter|2.500 Kubikmeter.
Wie viele Millionen Meter liegen zwischen zwei Punkten mit 12.000 km Abstand?|12|Millionen Meter|Ein Kilometer sind 1.000 Meter.
Wie viele Sekunden hat ein normales Jahr ohne Schaltsekunde?|31536000|Sekunden|365 Tage.
Wie viele Sekunden braucht man bei 100 km/h für einen Kilometer?|36|Sekunden|Konstante Geschwindigkeit.
Wie viele Kilometer schafft ein Flugzeug in 11 Stunden bei konstant 850 km/h?|9350|km|Modell: kein Wind, konstante Geschwindigkeit.
Wie viele Stunden braucht ein Auto mit konstant 100 km/h, um den Erdäquator (40.075 km) zu umrunden?|400.75|Stunden|Ohne Hindernisse und Pausen, hypothetisch.
Wie viel wiegen eine Million 1-Cent-Münzen à 2,3 g?|2300|kg|2,3 Tonnen.
Wie viele 1-Cent-Münzen müsste man stapeln, um bei 1,67 mm Dicke eine Höhe von 100 m zu erreichen?|59880.24|Münzen|Theoretischer Quotient ohne Rundung auf ganze Münzen.
Wie viel Prozent sind 17 von 68?|25|%|Ein Viertel.
Wie viele verschiedene Reihenfolgen gibt es für zehn unterschiedliche Bücher?|3628800|Reihenfolgen|10 Fakultät.
Wie viele Liter Regen fallen auf 1 m² bei 12 mm Niederschlag?|12|Liter|1 Millimeter Niederschlag entspricht 1 Liter je Quadratmeter.
Wie viele Quadratmeter hat ein Hektar?|10000|m²|Ein Quadrat von 100 × 100 m.
Wie viele Minuten hat ein Jahrzehnt aus exakt 3.652 Tagen?|5258880|Minuten|3.652 mal 1.440.
Wie viele Kilogramm wiegt die Luft in einem Raum von 50 m³ bei angenommener Dichte von 1,2 kg/m³?|60|kg|Rechenmodell bei typischer Raumluftdichte.`,
};
// Every active round has a curated Wikipedia/Commons subject. A generic picture
// of the object is used for record questions if the actual record photo is unavailable.
const oldImages = {
  1:'Blue whale',2:'Nile crocodile',3:'Octopus',4:'Cheetah',5:'Giraffe',6:'Ostrich egg',7:'African elephant',8:'Lobster',9:'Wandering albatross',10:'Polar bear',11:'Honey bee',12:'Komodo dragon',13:'Dog',14:'Kangaroo',15:'Emperor penguin',16:'Honey bee',17:'Egg as food',18:'Giant Pacific octopus',
  19:'Mount Everest',20:'Earth',21:'Saarland',22:'Lake Constance',23:'Germany',24:'Germany',25:'Rhine',26:'Eiffel Tower',27:'Burj Khalifa',28:'Great Pyramid of Giza',29:'Great Wall of China',30:'Channel Tunnel',31:'Vatican City',32:'Russia',33:'Panama Canal',34:'Mariana Trench',35:'Earth',36:'Australia',37:'Strait of Gibraltar',38:'Gotthard Base Tunnel',39:'Empire State Building',40:'Zugspitze',
  41:'Moon',42:'Jupiter',43:'Mars',44:'Mars',45:'Moon',46:'Mercury (planet)',47:'Sun',48:'Sun',49:'Sun',50:'International Space Station',51:'International Space Station',52:'Neptune',53:'Sun',54:'Sun',55:'Apollo 11',56:'Apollo 11',57:'Venus',58:'Moon',
  59:'Marathon',60:'Usain Bolt',61:'Usain Bolt',62:'Basketball',63:'Goal (sports)',64:'Penalty kick (association football)',65:'Shot put',66:'Swimming pool',67:'Golf course',68:'Chessboard',69:"Rubik's Cube",70:'Darts',71:'Snooker',72:'Piano',73:'Dominoes',74:'Playing card',75:'Monopoly (game)',76:'Michael Phelps',77:'American football field',78:'Basketball',
  79:'Ultra-high-definition television',84:'Commodore 64',85:'Floppy disk',86:'Game Boy',87:'Game Boy',88:'iPhone (1st generation)',89:'Compact disc',93:'Sun',95:'Joy-Con',96:'Television set',
  99:'Gallon',100:'Water',101:'Drink can',102:'Paper',103:'Paper size',104:'Teaspoon',105:'Wine bottle',106:'Wine bottle',107:'Weighing scale',108:'1 euro coin',109:'2 euro coin',110:'Paper size',111:'Aquarium',112:'Coffee bean',113:'Electric kettle',114:'Gold bar',115:'Flour',116:'Pizza',117:'2 euro coin',118:'Cube',
  119:'iPad (1st generation)',120:'PlayStation 5',121:'PlayStation 5',122:'Nintendo Switch',123:'iPhone (1st generation)',124:'Xbox One',125:'Fan heater',126:'Coffee',128:'Deutsche Mark',130:'Beer bottle',131:'Bottle',132:'Concert',134:'Fuel dispenser',135:'Salvator Mundi (Leonardo)',136:'Nintendo 64',137:'Hot dog',138:'Hamburger',139:'Titanic',140:'The Lord of the Rings',141:'Breaking Bad',142:'Friends',143:'The Office (American TV series)',144:'The Simpsons',145:'J. Robert Oppenheimer',146:'Star Wars',147:'Icosahedron',148:'Minecraft',149:'Minecraft',150:'Minecraft',151:'Counter-Strike 2',152:'League of Legends',153:'Tetris',154:'Harry Potter',155:'Minecraft',156:'Pokémon',157:'Jurassic Park',158:'Avatar (franchise)',159:'Lego',160:'Lego',
  161:'Robert Wadlow',162:'Robert Wadlow',163:'Robert Wadlow',164:'Robert Wadlow',165:'Human skeleton',166:'Human tooth',167:'Rib cage',168:'Octopus',169:'Small intestine',171:'Chromosome',172:'1 euro coin',174:'Walking',175:'Human heart',
  177:'Hamburger',178:'Hot dog',179:'Pizza',180:'Pepperoni',181:'Pizza',182:'Pizza',183:'T-shirt',184:'Nail (anatomy)',185:'Rubber duck',186:'Rubber band',187:'Hamburger',188:'Airbus A380',189:'Airbus A380',190:'Airbus A380',191:'Airbus A380',192:'Boeing 747-8',193:'Boeing 747-8',194:'Boeing 747-8',195:'Saturn V',196:'Saturn V',197:'Titanic',
  198:'Apollo 11',199:'Berlin Wall',200:'Germany',201:'Euro banknotes',202:'Titanic',203:'Eiffel Tower',204:'1896 Summer Olympics',205:'Wikipedia',206:'iPhone (1st generation)',207:'PlayStation (console)',208:'Magna Carta',209:'French Revolution',210:'United States Declaration of Independence',211:'Constantinople',212:'Suez Canal',213:'Hundred Years War',216:'Paper',217:'Tennis ball',218:'Swimming pool',222:'Airliner',223:'Earth',224:'1 euro cent coin',225:'1 euro cent coin',227:'Book',228:'Rain',229:'Field (agriculture)',231:'Room'
};
// Additional rounds – subject names are explicit rather than automatically guessed.
const extra = {
  'Tierwelt': `Wie groß ist die maximale Länge eines Blauwals nach Angaben der NOAA ungefähr?|31|Meter|Sehr große Tiere erreichen die Länge eines Basketballfelds.|Blue whale
Wie viele Zentimeter Durchmesser kann das Auge eines Riesenkalmars erreichen?|25.4|cm|Zum Vergleich: ungefähr so groß wie ein Essteller. Quelle: Smithsonian.|Giant squid
Wie schnell kann ein Strauß laut National Geographic beim Sprint ungefähr werden?|69|km/h|Rund 43 Meilen pro Stunde.|Ostrich
Wie viele Insekten kann ein Großer Ameisenbär an einem Tag ungefähr fressen?|35000|Insekten|Ameisen und Termiten; grober Richtwert laut National Geographic.|Giant anteater
Wie lang kann ein Großer Ameisenbär inklusive Schwanz ungefähr werden?|2.44|Meter|Bis zu acht Fuß laut National Geographic.|Giant anteater
Welche Geschwindigkeit kann ein Wanderfalke im Sturzflug ungefähr erreichen?|320|km/h|Rund 200 Meilen pro Stunde; kein horizontaler Flug. Quelle: National Geographic.|Peregrine falcon
Wie groß kann ein ausgewachsener männlicher Afrikanischer Elefant an der Schulter ungefähr werden?|3.3|Meter|Ein großer Bulle, individuelle Unterschiede sind erheblich.|African bush elephant
Wie schwer wiegt ein gerade geborenes Elefantenkalb ungefähr?|100|kg|Ein grober Richtwert für ein afrikanisches Elefantenkalb.|African elephant
Wie viel wiegt ein neugeborener Großer Panda ungefähr?|100|Gramm|Panda-Babys sind im Verhältnis zur Mutter besonders winzig.|Giant panda
Wie groß kann ein männliches Flusspferd an der Schulter ungefähr werden?|1.5|Meter|Erwachsene Tiere variieren in ihrer Körpergröße.|Hippopotamus
Wie schwer ist ein ausgewachsenes Wasserschwein ungefähr?|50|kg|Das größte lebende Nagetier; typischer grober Richtwert.|Capybara
Wie viel wiegt ein durchschnittlicher erwachsener Golden Retriever ungefähr?|30|kg|Bei erwachsenen Hunden sind Geschlecht und individuelle Statur relevant.|Golden Retriever
Wie schwer kann ein männlicher südlicher See-Elefant ungefähr werden?|3500|kg|Sehr große Bullen, nicht die deutlich kleineren Weibchen.|Southern elephant seal
Wie lang kann ein Schwertwal-Männchen ungefähr werden?|8|Meter|Ein großer erwachsener Orca.|Orca
Wie breit kann die Beinspannweite einer Japanischen Riesenkrabbe ungefähr werden?|3.7|Meter|Mit ausgestreckten Beinen.|Japanese spider crab
Wie groß ist der Durchmesser des Auges eines Straußes ungefähr?|5|cm|Sehr groß für ein Landtier. National Geographic nennt knapp zwei Zoll.|Ostrich
Wie viel wiegt ein ausgewachsener männlicher Gorilla ungefähr?|160|kg|Gerundeter typischer Richtwert für einen Silberrücken.|Gorilla
Wie lang wird eine ausgewachsene Lederschildkröte als grober Richtwert?|1.8|Meter|Panzerlänge großer Tiere; die Art ist stark variabel.|Leatherback sea turtle
Wie hoch kann ein großer männlicher Elch an der Schulter ungefähr werden?|2|Meter|Ohne Geweih gemessen.|Moose
Wie schwer ist eine große erwachsene Galápagos-Riesenschildkröte ungefähr?|200|kg|Besonders große Exemplare wiegen mehr.|Galápagos tortoise
Wie groß kann die Flügelspannweite eines Andenkondors ungefähr werden?|3.2|Meter|Einer der größten flugfähigen Vögel.|Andean condor
Wie schwer kann ein männlicher Walrossbulle ungefähr werden?|1200|kg|Große erwachsene Männchen.|Walrus
Wie lang wird eine erwachsene Grüne Anakonda als ungefährer Richtwert für ein großes Weibchen?|5|Meter|Nicht die häufig übertriebenen Rekordangaben.|Green anaconda
Wie lang kann ein großes männliches Salzwasserkrokodil ungefähr werden?|6|Meter|Sehr große Exemplare können die Sechs-Meter-Marke erreichen.|Saltwater crocodile
Wie viel wiegt ein sehr großes ausgewachsenes Weißes Nashorn ungefähr?|2300|kg|Ein großer Bulle, gerundeter Richtwert.|White rhinoceros
Wie lange ist die durchschnittliche Körperlänge einer Honigbienenarbeiterin ungefähr?|13|mm|Grob 12 bis 15 Millimeter.|Western honey bee
Wie viel wiegt ein ausgewachsener Igel ungefähr?|800|Gramm|Körpergewicht schwankt saisonal und zwischen Individuen.|European hedgehog
Wie lang ist der Körper eines erwachsenen Axolotls ungefähr?|25|cm|Grobe typische Länge inklusive Schwanz.|Axolotl
Wie groß ist die Spannweite eines großen Steinadlers ungefähr?|2.2|Meter|Weibchen sind tendenziell größer.|Golden eagle
Wie groß kann ein Walhai ungefähr werden?|12|Meter|Richtwert eines großen erwachsenen Tiers, nicht ein eindeutiger Maximalrekord.|Whale shark`,
  'Welt & Reisen': `Wie hoch ist die Freiheitsstatue in New York vom Boden bis zur Fackel ungefähr?|93|Meter|Inklusive Sockel. Quelle: National Park Service.|Statue of Liberty
Wie viele Tonnen wiegt die Freiheitsstatue ohne Sockel laut National Park Service ungefähr?|254|Tonnen|Der Sockel ist wesentlich schwerer.|Statue of Liberty
Wie lang ist die Golden Gate Bridge von Widerlager zu Widerlager ungefähr?|2737|Meter|Inklusive Zufahrten; Quelle: Brückenbetreiber.|Golden Gate Bridge
Wie hoch ragen die Türme der Golden Gate Bridge über dem Wasser auf?|227|Meter|Quelle: Golden Gate Bridge District.|Golden Gate Bridge
Wie hoch ist das Atomium in Brüssel?|102|Meter|Quelle: Atomium, offizielle Daten.|Atomium
Wie groß ist der Durchmesser einer Kugel des Atomiums?|18|Meter|Quelle: Atomium, offizielle Daten.|Atomium
Wie viel wiegt eine einzelne Kugel des Atomiums ungefähr?|250|Tonnen|Quelle: Atomium, offizielle Daten.|Atomium
Wie hoch ist der Londoner Wolkenkratzer The Shard?|309.6|Meter|Quelle: Gebäudebetreiber.|The Shard
Wie hoch ist der Kölner Dom ungefähr?|157|Meter|Der Nordturm ist geringfügig höher als der Südturm.|Cologne Cathedral
Wie viele Treppenstufen führen zur Aussichtsplattform des Kölner Doms?|533|Stufen|Quelle: Kölner Dom.|Cologne Cathedral
Wie schwer ist die Petersglocke, der Dicke Pitter, im Kölner Dom?|24000|kg|Quelle: Kölner Dom.|Saint Peter's Bell
Wie viel wiegt der Kölner Dom inklusive Fundament ungefähr?|300000|Tonnen|Schätzung der Dombauhütte; Quelle: Kölner Dom.|Cologne Cathedral
Wie hoch ist der schiefe Turm von Pisa an der höheren Seite ungefähr?|56.7|Meter|Die beiden Seiten haben unterschiedliche Höhen.|Leaning Tower of Pisa
Wie hoch ist die Berliner Fernsehturmspitze über dem Boden?|368|Meter|Inklusive Antenne.|Fernsehturm Berlin
Wie hoch ist das Ulmer Münster bis zur Spitze?|161.53|Meter|Die Turmhöhe der Kirche.|Ulm Minster
Wie hoch ist die Christusstatue Cristo Redentor in Rio ohne Sockel?|30|Meter|Der Sockel kommt zusätzlich hinzu.|Christ the Redeemer (statue)
Wie breit ist die Armspannweite der Christusstatue in Rio de Janeiro?|28|Meter|Die große ausgebreitete Geste über der Stadt.|Christ the Redeemer (statue)
Wie hoch ist der Big Ben genannte Elizabeth Tower in London ungefähr?|96|Meter|Big Ben bezeichnet eigentlich die große Glocke.|Big Ben
Wie groß ist der Durchmesser des London Eye ungefähr?|120|Meter|Die Gesamthöhe der Konstruktion ist größer.|London Eye
Wie hoch ist die Sagrada Família nach der geplanten Höhe ihres zentralen Jesus-Turms?|172.5|Meter|Zielhöhe des Hauptturms.|Sagrada Família
Wie hoch ist die Niagarafälle-Hufeisenfallstufe ungefähr?|51|Meter|Die Höhe des Wasserfalls, nicht die Breite.|Horseshoe Falls
Wie groß ist die Fläche des Grand Canyon National Park ungefähr?|4926|km²|Gerundete Parkfläche.|Grand Canyon National Park
Wie tief ist der Baikalsee an seiner tiefsten Stelle ungefähr?|1642|Meter|Der tiefste See der Erde.|Lake Baikal
Wie groß ist die Fläche Grönlands ungefähr?|2166000|km²|Inkl. des gewaltigen Eisschildes.|Greenland
Wie hoch liegt der Mont Blanc ungefähr über dem Meeresspiegel?|4808|Meter|Die Schneekappe verändert die genaue Höhe.|Mont Blanc
Wie lang ist die Donau ungefähr?|2850|km|Gerundete Flusslänge.|Danube
Wie lang ist der Amazonas nach einer verbreiteten Schätzung ungefähr?|6400|km|Je nach gewählter Quelle und Messmethode unterschiedlich.|Amazon River
Wie breit ist das Kolosseum in Rom über seine kürzere Außenachse ungefähr?|156|Meter|Die andere Achse ist länger.|Colosseum
Wie groß ist die Fläche des Fürstentums Monaco ungefähr?|2.08|km²|Je nach Landgewinnung leicht veränderlich.|Monaco
Wie hoch ist der Silver Star im Europa-Park laut Betreiber?|73|Meter|Die Stahlachterbahn steht in Rust.|Silver Star (roller coaster)
Wie schnell wird die Achterbahn Silver Star im Europa-Park maximal?|130|km/h|Quelle: Europa-Park.|Silver Star (roller coaster)`,
  'Giganten der Technik': `Wie viel wiegt ein leerer 13-teiliger ICE 4 laut DB-Datenblatt 2024?|731|Tonnen|Der XXL-ICE ohne Fahrgäste.|ICE 4
Wie lang ist der 13-teilige XXL-ICE 4 der Deutschen Bahn?|374|Meter|Quelle: Deutsche Bahn, Januar 2024.|ICE 4
Wie viele Sitzplätze bietet der 13-teilige XXL-ICE 4?|918|Sitzplätze|Quelle: Deutsche Bahn.|ICE 4
Wie schnell fuhr der seriennahe Bugatti Chiron-Prototyp bei seiner Testfahrt 2019?|490.484|km/h|TÜV-zertifizierte Einzelfahrt, Quelle: Bugatti.|Bugatti Chiron
Wie lang ist ein klassischer 40-Fuß-ISO-Seecontainer außen ungefähr?|12.192|Meter|40 Fuß entspricht exakt 12,192 Metern.|Intermodal container
Wie viel wiegt ein leerer üblicher 40-Fuß-Standardcontainer ungefähr?|3750|kg|Die Tara variiert je nach Hersteller und Ausstattung.|Intermodal container
Wie lang ist ein typischer Gelenkbus ungefähr?|18|Meter|Viele Stadtbusse mit Gelenk sind etwa 18 Meter lang.|Articulated bus
Wie schwer war das Hubble-Weltraumteleskop ungefähr beim Start 1990?|11110|kg|Quelle: NASA Astrobiology, später schwerer durch Umbauten.|Hubble Space Telescope
Wie lang ist das Hubble-Weltraumteleskop laut NASA?|13.2|Meter|In etwa die Länge eines großen Busses.|Hubble Space Telescope
Wie groß ist der Hauptspiegeldurchmesser des James-Webb-Weltraumteleskops?|6.5|Meter|Quelle: NASA.|James Webb Space Telescope
Wie lang ist der Sonnenschutz des James-Webb-Teleskops ungefähr?|21.18|Meter|Quelle: NASA Scientific Visualization Studio.|James Webb Space Telescope
Wie viele Meter misst die Spannweite des Überschallflugzeugs Concorde ungefähr?|25.6|Meter|Die lange schmale Deltaflügelkonstruktion.|Concorde
Wie lang war eine Concorde ungefähr?|61.7|Meter|Die Gesamtlänge der Passagiervariante.|Concorde
Wie hoch war die Flughöhe einer Concorde im Reiseflug typischerweise?|18000|Meter|Rund 60.000 Fuß auf typischen Überschallstrecken.|Concorde
Wie viele Passagiere kann die Icon of the Seas bei Doppelbelegung laut Royal Caribbean ungefähr aufnehmen?|5610|Passagiere|Die maximale Belegung mit Zusatzbetten ist höher.|Icon of the Seas
Wie viele Besatzungsmitglieder hat die Icon of the Seas laut Royal Caribbean ungefähr?|2350|Menschen|Die reguläre Herstellerangabe.|Icon of the Seas
Wie breit ist eine europäische Normpalette im kürzeren Maß?|80|cm|Standardmaß 120 × 80 cm.|EUR-pallet
Wie schwer ist eine übliche hölzerne Europalette ungefähr?|25|kg|Typischer Richtwert; Holzfeuchtigkeit beeinflusst die Masse.|EUR-pallet
Wie groß ist das Volumen eines Standard-20-Fuß-Containers innen ungefähr?|33|m³|Je nach Ausführung geringfügig verschieden.|Intermodal container
Wie schnell flog die Concorde im normalen Überschall-Reiseflug ungefähr?|2150|km/h|Etwa Mach 2, abhängig von der Temperatur.|Concorde
Wie groß ist der Durchmesser eines Windradrotors mit 85 Meter langen Blättern, wenn die Blattlängen ab Rotormitte gerechnet werden?|170|Meter|Rechenmodell, doppelte Blattlänge.|Wind turbine`,
  'Technik & Nerdkram': `Wie schwer ist das iPhone 15 Pro laut Apple?|187|Gramm|Herstellerangabe ohne Hülle.|iPhone 15 Pro
Wie dick ist das iPhone 15 Pro laut Apple, ohne hervorstehende Kamera?|8.25|mm|Das Gehäusemaß.|iPhone 15 Pro
Wie schwer ist die Nintendo Switch 2 mit angeschlossenen Joy-Con 2 in der Variante mit nicht vom Nutzer wechselbarer Batterie?|534|Gramm|Herstellerangabe Nintendo.|Nintendo Switch 2
Wie breit ist die Nintendo Switch 2 inklusive angeschlossener Controller ungefähr?|272|mm|Quelle: Nintendo.|Nintendo Switch 2
Wie hoch ist die PS5 Slim mit Laufwerk ohne Standfuß laut Sony ungefähr?|358|mm|Das Gehäusemaß.|PlayStation 5
Wie viel wiegt eine normale 3,5-Zoll-Desktop-Festplatte als typischer Richtwert?|650|Gramm|Die genaue Masse variiert nach Modell und Anzahl der Platter.|Hard disk drive
Wie breit ist ein 3,5-Zoll-Diskettengehäuse ungefähr?|90|mm|3,5 Zoll beschreibt das nominelle Format.|Floppy disk
Wie groß ist der Durchmesser einer klassischen Langspiel-Schallplatte?|30.48|cm|12 Zoll.|LP record
Wie groß ist der Durchmesser einer typischen 7-Zoll-Single-Schallplatte?|17.78|cm|Sieben Zoll.|Single (music)
Wie groß ist die Diagonale eines 27-Zoll-Monitors in Zentimetern?|68.58|cm|Umrechnung von 27 Zoll.|Computer monitor
Wie breit ist ein 65-Zoll-Fernseher im 16:9-Format ungefähr, ohne Rahmen?|143.9|cm|Berechnet aus der Bildschirmdiagonale.|Television set
Wie hoch ist ein 24-Zoll-Monitor im 16:9-Format ungefähr, ohne Rahmen?|29.9|cm|Aus der Diagonale und dem Seitenverhältnis abgeleitet.|Computer monitor
Wie breit ist ein 19-Zoll-Serverrack nominell?|482.6|mm|Das Nennmaß der Rackfront.|19-inch rack
Wie viele Millimeter hoch ist eine Höheneinheit (1U) im Serverrack?|44.45|mm|1,75 Zoll.|19-inch rack
Wie groß ist der Durchmesser einer normalen AA-Batterie ungefähr?|14.5|mm|Nennmaß, ohne kleine Fertigungstoleranzen.|AA battery
Wie hoch ist eine übliche AA-Batterie inklusive Anschlüsse ungefähr?|50.5|mm|Batterieformat AA.|AA battery
Wie schwer ist ein typischer 9-Volt-Alkaline-Block ungefähr?|45|Gramm|Ein ungefährer Richtwert; andere Chemien wiegen anders.|Nine-volt battery
Wie groß ist die lange Kante einer microSD-Karte?|15|mm|Das Kartenformat ist 15 × 11 × 1 mm.|SD card
Wie viel Speicher hatte der allererste iPod aus dem Jahr 2001?|5|GB|Die Festplatte, nicht der RAM. Quelle: Apple.|iPod
Wie groß war die Bildschirmdiagonale des ersten iPhones?|3.5|Zoll|Das 2007 eingeführte Original.|iPhone (1st generation)`,
  'Kuriose Weltrekorde': `Wie viel wog die riesige Schokoladentafel von Thorntons aus dem Jahr 2011?|5792.5|kg|Quelle: Guinness World Records.|Chocolate bar
Wie viele Liter Kaffee fasste der riesige Kaffeebecher, der 2022 in León in Mexiko gefüllt wurde?|26939.22|Liter|Quelle: Guinness World Records.|Coffee cup
Wie schwer wog die riesige Erdbeereiskugel, die 2014 in Cedarburg geformt wurde?|1365.31|kg|Quelle: Guinness World Records.|Ice cream
Wie hoch war die Sandburg, die 2021 im dänischen Blokhus gebaut wurde?|21.16|Meter|Quelle: Guinness World Records.|Sandcastle
Wie viel wog der Kürbis, den Ian und Stuart Paton 2025 beim Wettbewerb in Wargrave vorstellten?|1278.8|kg|Quelle: Guinness World Records.|Giant pumpkin
Wie viele LEGO-Steine wurden 2016 für den Tower-Bridge-Nachbau von Land Rover verwendet?|5805846|Steine|Quelle: Guinness World Records.|Tower Bridge
Wie viele Zentimeter Schulterhöhe hatte die 2011 gemessene Deutsche Dogge Zeus?|111.8|cm|Quelle: Guinness World Records.|Great Dane
Wie viele Löffel balancierte Abolfazl Saber Mokhtari 2025 gleichzeitig auf seinem Körper?|96|Löffel|Quelle: Guinness World Records.|Spoon
Wie viele Teile hatte das 2011 in Vietnam zusammengesetzte XXL-Puzzle?|551232|Teile|Quelle: Guinness World Records.|Jigsaw puzzle
Wie viele Eiskugeln balancierte Dimitri Panciera bei seinem Rekordversuch von 2016 auf einer einzigen Waffel?|121|Kugeln|Quelle: Guinness World Records.|Ice cream cone
Wie groß war der Durchmesser des gigantischen Pfannkuchens aus Rochdale 1994?|15.01|Meter|Quelle: Guinness World Records.|Pancake
Wie hoch war die riesige norwegische Eiswaffel von Hennig-Olsen aus dem Jahr 2015?|3.08|Meter|Quelle: Guinness World Records.|Ice cream cone
Wie viele einzelne Schuhe umfasste die 2021 in Hyderabad aufgestellte Schuhreihe?|60214|Schuhe|Die Schuhe wurden anschließend gespendet. Quelle: Guinness World Records.|Shoe
Wie lange war der 1997 vermessene Mastiff Zorba von Nase bis Schwanzspitze?|2.554|Meter|Quelle: Guinness World Records.|English Mastiff
Wie viel wog Ron Wallaces Riesenkürbis beim Wiegen im Oktober 2026?|1431.5|kg|Quelle: Guinness World Records.|Giant pumpkin
Wie lang war der riesige funktionierende Eisportionierer, den Dimitri Panciera 2015 vorstellte?|1.95|Meter|Quelle: Guinness World Records.|Ice cream scoop
Wie viele Eiskugeln umfasste die 2017 aufgebaute Eiskugelpyramide in Strömstad?|5435|Kugeln|Quelle: Guinness World Records.|Ice cream
Wie lang war die 2023 von Guinness beschriebene neuseeländische aufblasbare Rekord-Wasserrutsche?|601.98|Meter|Quelle: Guinness World Records.|Water slide
Wie viel wog das von Guinness 2023 beschriebene Rekord-Eis am Stiel aus den Niederlanden?|9081|kg|Quelle: Guinness World Records.|Ice pop`,
  'Geld & Preise': `Für wie viel US-Dollar wurde Maurizio Cattelans Comedian – die mit Klebeband befestigte Banane – 2024 versteigert?|6240000|US-Dollar|Der Auktionserlös für das Kunstwerk samt Zertifikat. Quelle: Sotheby’s.|Banana
Für wie viel US-Dollar wurden Michael Jordans im NBA-Finale 1998 getragene Air Jordan XIII im April 2023 versteigert?|2200000|US-Dollar|Quelle: Sotheby’s bzw. Guinness World Records.|Air Jordan
Für wie viele Schweizer Franken wurde die stählerne Patek Philippe Grandmaster Chime 6300A bei Only Watch 2019 verkauft?|31000000|CHF|Eine Wohltätigkeitsauktion. Quelle: Christie’s.|Patek Philippe
Für wie viele US-Dollar wurde Paul Newmans Rolex Daytona im Oktober 2017 bei Phillips versteigert?|17752500|US-Dollar|Inklusive Aufgeld. Quelle: Guinness World Records.|Rolex Daytona
Für wie viel britische Pfund wurde eine Flasche Macallan 1926 im November 2023 bei Sotheby’s versteigert?|2187500|GBP|Inklusive Aufgeld. Quelle: Sotheby’s.|The Macallan
Was kostete das erste MacBook Air zum Deutschlandstart 2008 inklusive Mehrwertsteuer?|1699|Euro|Quelle: Apple Deutschland, Januar 2008.|MacBook Air
Was kostete der erste iPod beim US-Verkaufsstart 2001?|399|US-Dollar|Offizieller Startpreis laut Apple.|iPod
Was kostete die erste Apple Vision Pro mit 256 GB zum US-Start 2024?|3499|US-Dollar|Herstellerangabe vor Steuern.|Apple Vision Pro
Was kostete eine im April 2017 dokumentierte Luxus-Pizza des Restaurants Industry Kitchen in New York?|2700|US-Dollar|Unter anderem mit Kaviar und Gold. Quelle: Guinness World Records.|Pizza
Wie viel kanadische Dollar brachte ein für einen Kinder-Wohltätigkeitszweck versteigerter Pie auf der Harrow Fair 2023 ein?|15000|CAD|Quelle: Guinness World Records.|Pie
Wie viel US-Dollar kostete die 2006 verkaufte Platin- und Weißgold-Tequila-Flasche von Tequila Ley .925?|225000|US-Dollar|Der Preis galt vor allem dem wertvollen Gefäß. Quelle: Guinness World Records.|Tequila
Wie viel US-Dollar brachte die 2019 versteigerte Nike Moon Shoe von 1972 ein?|437500|US-Dollar|Quelle: Guinness World Records.|Nike, Inc.
Wie viel kosten 100 kg Gold, wenn man rein hypothetisch 90.000 Euro pro kg ansetzt?|9000000|Euro|Rechenmodell, kein aktueller Goldpreis.|Gold bar`,
  'Sport & Spiele': `Wie weit sprang Mike Powell bei seinem Weitsprung-Weltrekord 1991?|8.95|Meter|Quelle: World Athletics.|Mike Powell (long jumper)
Wie hoch sprang Javier Sotomayor bei seinem Hochsprung-Rekord 1993?|2.45|Meter|Quelle: World Athletics.|Javier Sotomayor
Wie hoch sprang Yaroslava Mahuchikh bei ihrem Hochsprung-Weltrekord 2024?|2.1|Meter|Quelle: World Athletics.|Yaroslava Mahuchikh
Wie viele Sekunden benötigte Roy Makaay 2007 für sein frühes Champions-League-Tor gegen Real Madrid?|10.12|Sekunden|Quelle: UEFA.|Roy Makaay
Wie schwer ist ein regulärer Männer-Olympia-Diskus?|2|kg|Gerät für die Männerwertung.|Discus throw
Wie viel wiegt ein regulärer Männer-Speer im Speerwurf?|800|Gramm|Wettkampfgewicht des Geräts.|Javelin throw
Wie lang ist ein Tischtennistisch beim offiziellen Wettkampf?|274|cm|Regelmaß.|Table tennis
Wie groß ist der Durchmesser eines Tischtennisballs?|40|mm|Reguläres ITTF-Format.|Table tennis ball
Wie hoch ist ein Volleyballnetz im Männerwettbewerb?|2.43|Meter|Standard-Netzhöhe.|Volleyball
Wie hoch ist ein Volleyballnetz im Frauenwettbewerb?|2.24|Meter|Standard-Netzhöhe.|Volleyball
Wie lang ist ein Tennisplatz über beide Grundlinien hinweg?|23.77|Meter|Regelmaß des Spielfeldes.|Tennis court
Wie viel wiegt eine Bowlingkugel von 16 Pfund ungefähr?|7.26|kg|Das maximale übliche Wettkampfgewicht von 16 lb.|Bowling ball
Wie groß ist der vorgeschriebene Mindestdurchmesser eines Golfballs?|42.67|mm|Die Regelgrenze von 1,68 Zoll.|Golf ball
Wie lang ist ein reguläres Eishockey-Spielfeld nach NHL-Abmessung ungefähr?|61|Meter|200 Fuß.|Ice hockey rink
Wie viel wiegt eine Eishockey-Scheibe nach dem mittleren Wert des üblichen Regelbereichs ungefähr?|163|Gramm|Regelbereich etwa 156 bis 170 Gramm.|Hockey puck
Wie weit steht ein Dartspieler bei Steeldarts horizontal von der Boardfläche entfernt?|237|cm|Offizieller Abstand zur Vorderseite des Dartboards.|Darts
Wie groß ist der Durchmesser eines klassischen Basketballs der Größe 7 ungefähr?|24|cm|Abgeleitet aus üblichem Ballumfang.|Basketball
Wie groß ist ein Fußball der Größe 5 im Durchmesser ungefähr?|22|cm|Der Umfang liegt zwischen 68 und 70 cm.|Football (ball)`,
  'Küche & Alltag': `Wie viel wiegt ein durchschnittliches Hühnerei der EU-Gewichtsklasse M ungefähr?|58|Gramm|Die Klasse M umfasst 53 bis unter 63 g.|Egg as food
Wie viel wiegt ein 1-Liter-Messbecher, wenn er nur mit Öl der Dichte 0,92 kg/L gefüllt ist, ohne den Becher?|920|Gramm|Festgelegtes Rechenmodell.|Cooking oil
Wie viel wiegt ein Liter flüssiger Honig ungefähr?|1400|Gramm|Je nach Wasseranteil schwankt die Dichte.|Honey
Wie viel wiegt ein Liter frische Vollmilch bei normaler Temperatur ungefähr?|1030|Gramm|Typischer Dichtewert.|Milk
Wie viel wiegt eine typische ausgewachsene Ananas ungefähr?|1500|Gramm|Grobe Richtgröße für ein übliches Exemplar im Handel.|Pineapple
Wie viel wiegen 100 typische Kaffeebohnen, wenn jede durchschnittlich 0,15 g wiegt?|15|Gramm|Vorgegebener mittlerer Wert; einzelne Bohnen unterscheiden sich.|Coffee bean
Wie groß ist das tatsächlich für Flüssigkeit nutzbare Volumen einer genormten US-Cup-Kücheneinheit?|236.59|ml|US customary cup, nicht der metrische 250-ml-Cup.|Measuring cup
Wie viel wiegt ein Liter reines Olivenöl bei angenommener Dichte 0,915 g/ml?|915|Gramm|Rechenmodell mit typischem Dichtewert.|Olive oil
Wie viele Gramm schwer ist ein Eiswürfel aus 30 ml Wasser nach dem Gefrieren ungefähr?|30|Gramm|Gefrieren verändert das Volumen, nicht die Masse.|Ice cube
Wie schwer ist ein Kubikmeter massiver Normalbeton ungefähr?|2400|kg|Typische Rechenannahme für Normalbeton.|Concrete
Wie viel wiegt ein Kubikmeter massive, trockene Eiche ungefähr?|700|kg|Grobe Annahme für trockenes Eichenholz.|Oak
Wie schwer ist ein Würfel aus massivem Aluminium mit 10 cm Kantenlänge bei 2,7 g/cm³?|2.7|kg|Ein Liter Volumen; das Material ist vorgegeben.|Aluminium
Wie viel Volumen hat eine Badewanne mit idealisiertem Innenraum 150 × 50 × 35 cm?|262.5|Liter|Quaderförmiges Rechenmodell, echte Wannen sind unregelmäßig.|Bathtub
Wie viele Liter hat eine zylindrische Regentonne mit 60 cm Innendurchmesser und 90 cm Höhe ungefähr?|254.47|Liter|Ideale Zylinderform bis zum Rand.|Rainwater tank
Wie schwer ist ein massiver Stahlwürfel mit 10 cm Kantenlänge bei einer Dichte von 7,85 g/cm³?|7.85|kg|Ein Liter Stahl.|Steel
Wie viel wiegt ein leerer handelsüblicher großer 750-ml-Weinflaschen-Glaskörper ungefähr?|450|Gramm|Ein ungefährer Richtwert, Glasdicke variiert stark.|Wine bottle
Wie viel wiegt eine gefüllte übliche 500-ml-Getränkedose ungefähr?|520|Gramm|500 g Flüssigkeit plus etwas Aluminium; ein grober Richtwert.|Drink can
Wie schwer ist eine übliche zweiseitige 90×200 cm große Federkernmatratze ungefähr?|20|kg|Stark abhängig vom Modell; typischer grober Richtwert.|Mattress`,
  'Weltraum': `Wie viele Kilometer misst der Äquatordurchmesser des Saturn ungefähr?|120536|km|Quelle: NASA Planetary Fact Sheet.|Saturn
Wie viele Kilometer misst der Äquatordurchmesser der Venus ungefähr?|12104|km|Quelle: NASA Planetary Fact Sheet.|Venus
Wie viele Kilometer misst der Äquatordurchmesser des Merkur ungefähr?|4879|km|Quelle: NASA Planetary Fact Sheet.|Mercury (planet)
Wie viele Kilometer misst der Äquatordurchmesser des Neptun ungefähr?|49528|km|Quelle: NASA Planetary Fact Sheet.|Neptune
Wie viele Kilometer misst der Durchmesser von Pluto ungefähr?|2376|km|Quelle: NASA Planetary Fact Sheet.|Pluto
Wie viele Erdmassen hat der Jupiter ungefähr?|317.8|Erdmassen|Quelle: NASA Planetary Fact Sheet.|Jupiter
Wie lange dauert eine Rotation des Jupiter ungefähr?|9.9|Stunden|Der Planet dreht sich sehr schnell. Quelle: NASA.|Jupiter
Wie viele Kilometer groß ist der mittlere Durchmesser des größten Jupitermonds Ganymed ungefähr?|5268|km|Der Mond ist im Durchmesser größer als Merkur.|Ganymede (moon)
Wie viele Kilometer groß ist der Durchmesser der Erde am Äquator ungefähr?|12756|km|Quelle: NASA Planetary Fact Sheet.|Earth
Wie viele Meter pro Sekunde zum Quadrat beträgt die Fallbeschleunigung auf dem Mond ungefähr?|1.62|m/s²|Etwa ein Sechstel der Erdgravitation.|Moon
Wie hoch ist der Vulkan Olympus Mons auf dem Mars über dem lokalen ungefähren Basisniveau?|22|km|Die Referenzhöhe hängt von der Messmethode ab.|Olympus Mons
Wie groß ist der mittlere Durchmesser von Titan, dem größten Saturnmond, ungefähr?|5149|km|Etwas kleiner als Ganymed.|Titan (moon)
Wie viele Minuten braucht Sonnenlicht ungefähr bis zum Mars bei mittlerer Entfernung von 228 Millionen km?|12.67|Minuten|Aus Lichtgeschwindigkeit und mittlerer Entfernung berechnet.|Mars
Wie lang ist der Asteroid Eros an seiner längsten Achse ungefähr?|34|km|Unregelmäßig länglicher Asteroid.|433 Eros
Wie viele Millionen Kilometer liegt Jupiter im Mittel von der Sonne entfernt?|778.6|Millionen km|Mittlere Entfernung, die Bahn ist elliptisch.|Jupiter
Wie groß ist der Durchmesser eines typischen Neutronensterns ungefähr?|24|km|Neutronensterne komprimieren ungefähr Sonnenmassen in Stadtgröße.|Neutron star`,
  'Popkultur & Gaming': `Wie viele Teile enthält das LEGO-Eiffelturm-Set 10307?|10001|Teile|Quelle: LEGO.|Eiffel Tower
Wie hoch ist das fertig aufgebaute LEGO-Eiffelturm-Set 10307?|149|cm|Quelle: LEGO.|Lego
Wie viele Teile enthält das LEGO-Bruchtal-Set 10316?|6167|Teile|Herstellerangabe.|Lego
Wie breit ist das LEGO-Bruchtal-Set 10316 fertig aufgebaut?|72|cm|Quelle: LEGO.|Lego
Wie groß ist die typische Höhe einer klassischen LEGO-Minifigur ohne Kopfbedeckung ungefähr?|4|cm|Die meisten klassischen Minifiguren sind etwa vier Zentimeter hoch.|Lego minifigure
Wie groß ist ein klassischer LEGO-2×4-Stein an seiner längsten Kante ungefähr?|31.8|mm|Die Nennlänge eines klassischen Steins ohne Überstand.|Lego brick
Wie hoch ist ein üblicher LEGO-2×4-Standardstein ohne Noppen ungefähr?|9.6|mm|Drei flache LEGO-Platten sind so hoch wie ein Standardstein.|Lego brick
Wie viele Minuten dauert die Kinofassung von The Dark Knight aus dem Jahr 2008 ungefähr?|152|Minuten|Die veröffentlichte Kinofassung.|The Dark Knight (film)
Wie viele Minuten dauert die Kinofassung von Der Herr der Ringe: Die Rückkehr des Königs ungefähr?|201|Minuten|Nicht die längere Extended Edition.|The Lord of the Rings
Wie viele Gramm wog der originale iPod von 2001 ungefähr?|184|Gramm|Apple nannte 6,5 Unzen.|iPod
Wie viele Zentimeter ist ein 6-Zoll-Smartphone-Bildschirm diagonal ungefähr?|15.24|cm|Das Nennmaß in Zoll wurde umgerechnet.|Smartphone`
};
// Physical estimates: ranges are explicitly resolved to an upper or typical
// reference value; vehicle model/year and mass convention are named.
const freshEstimates = {
'Geschwindigkeit': `Wie schnell kann ein Zebra im Sprint ungefähr werden?|64|km/h|Laut San Diego Zoo können Zebras über 64 km/h erreichen.|Zebra
Wie schnell kann eine Löwin auf kurzer Strecke ungefähr laufen?|53|km/h|Der San Diego Zoo nennt bis zu 53 km/h.|Lion
Wie schnell kann ein Grauwolf auf der Jagd ungefähr sprinten?|61|km/h|Die kurzzeitig erreichte Geschwindigkeit kann rund 61 km/h betragen.|Wolf
Wie schnell kann eine Giraffe ungefähr galoppieren?|56|km/h|Die Geschwindigkeit kann auf kurzen Strecken um 56 km/h erreichen.|Giraffe
Wie schnell kann ein Känguru bei schnellem Hüpfen ungefähr werden?|48|km/h|National Geographic nennt mehr als 48 km/h als Größenordnung.|Kangaroo
Wie schnell kann ein Strauß über eine längere Strecke ungefähr laufen?|50|km/h|Die ungefähr haltbare Geschwindigkeit liegt bei 50 km/h; der Sprint ist schneller.|Ostrich
Wie schnell können Brillenpinguine bei der Jagd ungefähr schwimmen?|24|km/h|Der San Diego Zoo nennt bis zu etwa 15 mph.|African penguin
Wie schnell kann ein Steinadler im Jagdsturz ungefähr werden?|193|km/h|Im steilen Sturzflug bis rund 120 Meilen pro Stunde.|Golden eagle
Wie schnell ist ein ausgewachsenes Nilpferd auf dem Land bei kurzem Sprint ungefähr?|30|km/h|Gängiger zoologischer Richtwert; individuelle Tiere und Messmethoden variieren.|Hippopotamus
Wie schnell kann ein gut trainiertes Rennpferd im Galopp ungefähr werden?|65|km/h|Richtwert für sehr schnelle Pferde, kein Dauertempo und kein individueller Rekord.|Horse
Wie schnell geht ein Erwachsener bei normalem zügigem Spaziergang ungefähr?|5|km/h|Etwa 4–6 km/h sind eine typische Größenordnung.|Walking
Wie schnell fährt ein Mensch auf einem normalen Fahrrad auf ebener Strecke bei gemütlichem Tempo ungefähr?|15|km/h|Als Vergleichswert nehmen wir 15 km/h für Freizeittempo.|Bicycle
Wie schnell fährt ein typisches Pedelec maximal mit regulärer Motorunterstützung in Deutschland?|25|km/h|Die Unterstützung endet spätestens bei 25 km/h.|Electric bicycle
Wie schnell darf ein normaler zugelassener E-Scooter in Deutschland bauartbedingt maximal fahren?|20|km/h|Zulässige bauartbedingte Höchstgeschwindigkeit der regulären Klasse.|Electric scooter
Wie schnell fährt der Golf VIII GTI von 2024 laut Werk maximal (ohne optionales Race-Paket)?|250|km/h|Elektronisch auf 250 km/h begrenzt.|Volkswagen Golf Mk8
Wie schnell fährt der MINI Cooper S 5-Türer der 2024er Generation maximal?|242|km/h|Herstellerangabe 242 km/h.|Mini Hatch
Wie schnell fährt der Porsche 911 Carrera S Modelljahr 2025 maximal?|308|km/h|Porsche nennt 308 km/h für das Coupé.|Porsche 911
Wie schnell fährt das Tesla Model 3 Performance der Highland-Generation maximal?|262|km/h|Tesla nennt 262 km/h als maximale Geschwindigkeit.|Tesla Model 3
Wie schnell kann ein ICE 4 in der 12- oder 13-teiligen Ausführung nach dem Upgrade fahren?|265|km/h|Der Deutsche Bahn zufolge sind die längeren ICE 4 für 265 km/h zugelassen.|ICE 4
Wie schnell fährt der ICE 3neo laut Deutsche Bahn maximal?|320|km/h|Die Baureihe 408 erreicht maximal 320 km/h.|ICE 3
Wie schnell fährt der Tokaido-Shinkansen im japanischen Regelbetrieb höchstens?|285|km/h|JR Central gibt 285 km/h als maximale Betriebsgeschwindigkeit an.|Shinkansen
Wie schnell fliegt ein Airbus A380 bei normaler Reiseflughöhe relativ zur Luft ungefähr?|900|km/h|Reisemachzahl etwa 0,85; die tatsächliche Geschwindigkeit variiert mit Temperatur und Höhe.|Airbus A380
Wie schnell fährt ein großes Kreuzfahrtschiff normalerweise auf See ungefähr (20 Knoten)?|37|km/h|20 Knoten entsprechen ungefähr 37 km/h.|Cruise ship
Wie schnell bewegt sich die Internationale Raumstation etwa auf ihrer Umlaufbahn um die Erde?|28000|km/h|Die ISS bewegt sich grob mit 7,7 km/s.|International Space Station
Wie schnell bewegt sich der Mond im Mittel auf seiner Umlaufbahn um die Erde ungefähr?|3680|km/h|Etwa 1,02 km/s als mittlere Bahngeschwindigkeit.|Moon
Wie schnell bewegt sich die Erde auf ihrer Umlaufbahn um die Sonne ungefähr?|107000|km/h|Mittlere Bahngeschwindigkeit etwa 29,8 km/s.|Earth
Wie schnell breitet sich Schall in Luft bei 20 °C ungefähr aus?|1235|km/h|Ungefähr 343 m/s, abhängig von der Lufttemperatur.|Sound
Wie schnell ist eine rollende Bowlingkugel nach einem üblichen kräftigen Wurf ungefähr?|30|km/h|Spieltypischer Vergleichswert, je nach Wurf stark variabel.|Bowling ball
Wie schnell bewegt sich ein typischer schneller Tennisaufschlag im Herren-Profibereich ungefähr?|190|km/h|Ein anschaulicher Richtwert, kein Rekord und keine feste Durchschnittszahl.|Tennis ball
Wie lang braucht der Golf VIII GTI von 2024 laut Hersteller von 0 bis 100 km/h?|5.9|Sekunden|VW nennt 5,9 Sekunden.|Volkswagen Golf Mk8`,
'Tiergrößen & Gewichte': `Wie schwer kann ein stattlicher ausgewachsener männlicher Löwe ungefähr werden?|260|kg|Oberer Richtwert laut San Diego Zoo: ca. 150–260 kg für Männchen.|Lion
Wie lang ist der Körper eines besonders großen männlichen Löwen ohne Schwanz ungefähr?|2.5|Meter|Die Spannweite für Löwenmännchen liegt bei etwa 1,7–2,5 m.|Lion
Wie schwer wiegt ein neu geborenes Löwenbaby ungefähr?|1.4|kg|Das Geburtsgewicht liegt bei rund 1,4 kg.|Lion
Wie schwer kann ein besonders großer Tiger laut zoologischen Größenangaben ungefähr werden?|325|kg|Das obere Ende der Größenangabe des San Diego Zoo; Unterarten variieren stark.|Tiger
Wie lang kann der Körper eines großen Tigers ohne Schwanz ungefähr werden?|2.9|Meter|Der San Diego Zoo nennt bis zu 2,9 m, zuzüglich Schwanz.|Tiger
Wie schwer ist ein Tigerbaby direkt nach der Geburt ungefähr?|1|kg|Rund ein Kilogramm als Richtwert.|Tiger
Wie viel wiegt ein großer männlicher Roter Panda ungefähr?|6.2|kg|Typische Männchen liegen etwa zwischen 4,5 und 6,2 kg.|Red panda
Wie lang kann der flauschige Schwanz eines Roten Pandas ungefähr werden?|49|cm|Der Schwanz erreicht ungefähr 28 bis 49 cm.|Red panda
Wie lang ist ein erwachsener Roter Panda ohne Schwanz etwa?|58|cm|Mittelwert der ungefähren Spanne von 51 bis 64 cm.|Red panda
Wie schwer kann ein großer Grauwolf ungefähr werden?|62|kg|Oberer Richtwert des San Diego Zoo für Grauwölfe.|Wolf
Wie lang kann ein Grauwolf von Schnauze bis Schwanzansatz ungefähr werden?|130|cm|Bei großen Exemplaren bis zu 130 cm Körperlänge.|Wolf
Wie schwer ist ein neugeborener Wolf ungefähr?|450|Gramm|Ein halbes Kilogramm, genauer etwa 450 g.|Wolf
Wie lang kann ein großer Braunbär von Kopf bis Rumpf ungefähr werden?|3|Meter|Körperlänge bis rund 3 m, je nach Unterart.|Brown bear
Wie schwer ist ein Braunbärenbaby bei der Geburt im Durchschnitt der üblichen Spanne etwa?|580|Gramm|Die zoologische Spanne liegt bei etwa 454–709 g.|Brown bear
Wie groß ist die Schulterhöhe eines großen Braunbären auf vier Beinen ungefähr?|120|cm|Etwa 90–120 cm Schulterhöhe.|Brown bear
Wie schwer ist ein neugeborenes Zebra ungefähr in der Mitte der üblichen Spanne?|32.5|kg|Je nach Art etwa 25–40 kg.|Zebra
Wie hoch kann ein Zebra an der Schulter ungefähr werden?|1.5|Meter|Je nach Art liegt die Größe bei circa 1,3–1,5 m.|Zebra
Wie viel wiegt ein großer weiblicher Flachlandgorilla ungefähr?|90|kg|Richtwert; ausgewachsene Weibchen variieren deutlich.|Gorilla
Wie schwer ist ein männlicher Schimpanse in freier Wildbahn in der Mitte der typischen Gewichtsspanne etwa?|52|kg|Animal Diversity Web nennt für Männchen etwa 34–70 kg.|Chimpanzee
Wie hoch kann ein erwachsener Schimpanse aufrecht stehend ungefähr sein?|1.7|Meter|Die dokumentierte ungefähre Spanne reicht von 1 bis 1,7 m.|Chimpanzee
Welche Spannweite können die ausgestreckten Arme eines sehr großen Orang-Utans ungefähr erreichen?|2.4|Meter|Sie können etwa 8 Fuß Spannweite erreichen.|Orangutan
Wie schwer kann ein großer männlicher Orang-Utan ungefähr werden?|136|kg|Rund 300 US-Pfund als oberer Richtwert.|Orangutan
Wie schwer kann ein großer Rosaflamingo ungefähr werden?|4.1|kg|Der Rosaflamingo gehört mit 2,1–4,1 kg zu den größten Flamingos.|Greater flamingo
Wie hoch kann ein großer Rosaflamingo ungefähr werden?|145|cm|Etwa 120–145 cm.|Greater flamingo
Welche Flügelspannweite können besonders große Pelikane ungefähr erreichen?|3.6|Meter|Je nach Art etwa 2–3,6 m.|Pelican
Wie schwer kann ein großer Rosapelikan ungefähr werden?|15|kg|Oberer Richtwert von ungefähr 9–15 kg für diese Art.|Great white pelican
Wie lang kann ein Krauskopfpelikan ungefähr werden?|1.8|Meter|Die Art erreicht etwa 1,6–1,8 m Körperlänge.|Dalmatian pelican
Wie schwer kann ein großer weiblicher Helmkasuar ungefähr werden?|76|kg|Die Weibchen sind größer und können ungefähr 76 kg erreichen.|Southern cassowary
Wie schwer ist ein Ei eines Kasuars ungefähr?|580|Gramm|Der San Diego Zoo nennt rund 580 g.|Cassowary
Wie hoch kann ein großer Helmkasuar ungefähr werden?|1.7|Meter|Etwa 1,2–1,7 m.|Southern cassowary
Wie lang kann ein Schabrackentapir ungefähr werden?|2.4|Meter|Der Schabrackentapir ist die größte Tapirart.|Malayan tapir
Wie viel wiegt ein neugeborener Tapir ungefähr in der Mitte des Richtwertbereichs?|8.5|kg|Das typische Geburtsgewicht liegt bei etwa 7–10 kg.|Tapir
Wie lang kann ein Amerikanischer Bison ungefähr werden?|3.8|Meter|Oberer Richtwert der Körperlänge laut San Diego Zoo.|American bison
Wie schwer kann ein ausgewachsener männlicher Puma ungefähr werden?|72|kg|Die angegebenen männlichen Gewichte reichen von rund 53–72 kg.|Cougar
Wie lang kann ein Puma-Schwanz ungefähr werden?|97|cm|Er misst etwa 60–97 cm.|Cougar
Wie lang kann der Körper eines Nebelparders ohne Schwanz ungefähr werden?|106|cm|Die Spanne liegt bei 68 bis 106 cm.|Clouded leopard
Wie schwer kann ein großer männlicher Seelöwe je nach Art ungefähr werden?|1000|kg|Das obere Ende der Spanne von rund 200–1.000 kg für männliche Seelöwen.|Sea lion
Welche Flügelspannweite kann ein großer Steinadler ungefähr erreichen?|230|cm|Die Flügelspannweite liegt bei 1,9–2,3 m.|Golden eagle
Wie viel wiegt ein großer weiblicher Steinadler ungefähr?|6.6|kg|Bei Weibchen etwa 3,6 bis 6,6 kg.|Golden eagle
Wie groß ist der Durchmesser eines Auges eines Straußes ungefähr?|5|cm|Eines der größten Augen eines Landtieres.|Ostrich
Wie hoch kann ein großer männlicher Strauß ungefähr werden?|270|cm|Die größten Männchen erreichen rund 2,7 m.|Ostrich
Wie breit ist der Fuß einer ausgewachsenen Giraffe ungefähr?|30.5|cm|Ungefähr so breit wie ein großer Teller.|Giraffe
Wie schwer kann ein weiblicher Eisbär typischerweise am oberen Ende ungefähr sein (nicht trächtig)?|250|kg|Die übliche Spanne für Weibchen liegt bei 150–250 kg.|Polar bear
Wie viel wiegt ein frisch geborenes Eisbärenbaby ungefähr?|500|Gramm|Nur etwa ein halbes Kilogramm bei der Geburt.|Polar bear
Wie schwer ist der Schädel eines erwachsenen Elefanten ungefähr?|52|kg|Richtwert für den Schädel; seine Knochen enthalten viele Hohlräume.|African elephant
Wie hoch ist ein Elefantenbaby direkt nach der Geburt ungefähr in der Mitte des üblichen Bereichs?|87|cm|Die Größenangaben bei der Geburt liegen bei rund 66–107 cm.|African elephant`,
'Auto & Verkehr': `Wie lang ist ein VW Golf VIII als normaler Fünftürer (Modellvorstellung 2020) ungefähr?|4.284|Meter|Herstellerangabe 4.284 mm für den Golf VIII, nicht den Variant.|Volkswagen Golf Mk8
Wie groß ist der Radstand eines VW Golf VIII Fünftürers von 2020 ungefähr?|261.9|cm|Laut VW 2.619 mm zwischen den Achsen.|Volkswagen Golf Mk8
Wie lang ist der VW Golf R Variant (2021) ungefähr?|4.644|Meter|Herstellerangabe für den Kombi.|Volkswagen Golf Mk8
Wie schwer ist das Tesla Model 3 mit Hinterradantrieb laut deutschem Datenblatt ungefähr?|1772|kg|Herstellerwert 1.772 kg; Ausführungen und Modelljahre unterscheiden sich.|Tesla Model 3
Wie lang ist das Tesla Model 3 nach dem Facelift ungefähr?|472|cm|Herstellerangabe 4.720 mm.|Tesla Model 3
Wie hoch ist das Tesla Model 3 mit Hinterradantrieb ungefähr?|144|cm|Das Handbuch nennt 1.440 mm Gesamthöhe.|Tesla Model 3
Wie breit ist ein Tesla Model 3 mit ausgeklappten Außenspiegeln ungefähr?|208.9|cm|Die Breite mit Spiegeln liegt bei 2.089 mm.|Tesla Model 3
Wie lang ist ein MINI Cooper 5-Türer der im Jahr 2024 vorgestellten Generation ungefähr?|403.6|cm|Herstellermaß 4.036 mm.|Mini Hatch
Wie hoch ist ein MINI Cooper 5-Türer von 2024 ungefähr?|146.4|cm|Herstellerhöhe 1.464 mm.|Mini Hatch
Wie viel wiegt ein MINI Cooper S 3-Türer der 2024er Generation leer nach DIN ungefähr?|1285|kg|Der BMW-Group-Datensatz nennt 1.285 kg DIN bzw. 1.360 kg nach EU.|Mini Hatch
Wie lang ist ein Toyota Yaris Hybrid Modelljahr 2024 ungefähr?|394|cm|Toyota nennt 3.940 mm Gesamtlänge.|Toyota Yaris
Wie breit ist der Toyota Yaris Hybrid 2024 ohne Außenspiegel ungefähr?|174.5|cm|Herstellermaß 1.745 mm.|Toyota Yaris
Wie hoch ist ein Toyota Yaris Hybrid des Modelljahrs 2024 ungefähr?|150|cm|Toyota nennt 1,5 m Höhe.|Toyota Yaris
Wie lang war der allererste Toyota Yaris aus dem Jahr 1999 ungefähr?|361.5|cm|Toyota nennt in seinem 25-Jahre-Rückblick 3.615 mm.|Toyota Yaris
Wie viel wiegt ein Porsche 911 Carrera S Coupé Modelljahr 2025 leer nach DIN ungefähr?|1540|kg|Porsche nennt 1.540 kg DIN-Leergewicht.|Porsche 911
Wie breit ist der Porsche 911 Carrera S 2025 mit Spiegeln ungefähr?|203.3|cm|Herstellerangabe 2.033 mm.|Porsche 911
Wie hoch ist der Porsche 911 Carrera S 2025 ungefähr?|130.3|cm|Herstellerangabe für das Coupé.|Porsche 911
Wie lang ist eine Boeing 787-9 Dreamliner ungefähr?|62.8|Meter|Boeing nennt 62,8 m für die mittlere Dreamliner-Variante.|Boeing 787 Dreamliner
Wie breit ist eine Boeing 787 Dreamliner von Flügelspitze zu Flügelspitze ungefähr?|60.1|Meter|Alle drei 787-Varianten haben rund 60,1 m Spannweite.|Boeing 787 Dreamliner
Wie hoch ist die maximal zulässige Startmasse einer Boeing 787-9 ungefähr?|259|Tonnen|Boeing nennt 259.220 kg maximale Startmasse.|Boeing 787 Dreamliner
Wie lang ist ein Boeing 737-8 MAX Passagierflugzeug ungefähr?|39.5|Meter|Die Variante 737-8 misst rund 39,5 m.|Boeing 737 MAX
Wie breit ist die Flügelspannweite einer Boeing 737 MAX ungefähr?|35.9|Meter|Boeing gibt 35,9 m als Spannweite an.|Boeing 737 MAX
Wie viel darf eine Boeing 737-8 MAX beim Abheben maximal wiegen?|82.64|Tonnen|Die veröffentlichte maximale Startmasse beträgt 82.640 kg.|Boeing 737 MAX
Wie lang ist die Boeing 777-300ER ungefähr?|73.9|Meter|73,9 m nach Boeing-Daten.|Boeing 777
Wie hoch ist die Boeing 777-300ER vom Boden bis zur Leitwerkspitze ungefähr?|18.5|Meter|Die höchste Stelle liegt rund 18,5 m über dem Boden.|Boeing 777
Wie viel wiegt die Boeing 777-300ER bei ihrer maximalen Startmasse ungefähr?|351.53|Tonnen|Herstellerwert 351.530 kg.|Boeing 777
Wie lang darf ein üblicher EU-Sattelzug ohne Sondergenehmigung sein?|16.5|Meter|Regelmäßige maximale Gesamtlänge eines Sattelkraftfahrzeugs in der EU.|Semi-trailer truck
Wie viel darf ein üblicher fünfachsiger Sattelzug in Deutschland regulär höchstens wiegen?|40|Tonnen|Reguläres Gesamtgewicht ohne besondere Ausnahmen.|Semi-trailer truck
Wie hoch darf ein LKW in Deutschland regulär höchstens sein?|4|Meter|Übliche höchstzulässige Fahrzeughöhe nach StVZO.|Truck
Wie breit darf ein gewöhnlicher LKW in Deutschland ohne Außenspiegel regulär höchstens sein?|2.55|Meter|Normale maximale Breite; es gibt Ausnahmen z. B. für Kühlfahrzeuge.|Truck`,
'Alltag & Giganten': `Wie schwer ist ein Würfel aus massivem Gold mit 10 cm Kantenlänge bei Raumtemperatur ungefähr?|19.3|kg|Ein Liter Gold hat bei einer Dichte von rund 19,3 kg pro Liter diese Masse.|Gold bar
Wie schwer ist eine Tafel Aluminium mit 1 Quadratmeter Fläche und 1 cm Dicke?|27|kg|10 Liter Aluminium mit etwa 2,7 kg pro Liter.|Aluminium
Wie schwer ist ein massiver Stahlwürfel mit 10 cm Kantenlänge etwa?|7.85|kg|Ein Liter Stahl wiegt je nach Legierung rund 7,85 kg.|Steel
Wie viel wiegen 100 Liter Wasser ungefähr?|100|kg|Ein Liter Wasser wiegt näherungsweise ein Kilogramm.|Water
Wie viel wiegt ein Liter Olivenöl ungefähr?|920|Gramm|Typische Dichte etwa 0,92 kg pro Liter.|Olive oil
Wie viel wiegt ein Liter Honig ungefähr?|1.42|kg|Die Dichte liegt je nach Wasseranteil ungefähr um 1,4 kg/l.|Honey
Wie viel wiegt ein Kubikmeter massiver gewöhnlicher Beton ungefähr?|2400|kg|Normalbeton hat häufig eine Rohdichte um 2.400 kg/m³.|Concrete
Wie viel wiegt ein Paket mit 500 Blatt A4-Papier bei 80 g/m² ungefähr?|2.5|kg|Ein A4-Blatt hat knapp 0,0624 m² Fläche.|Paper size
Wie lang ist die längste Kante eines DIN-A0-Blattes?|118.9|cm|DIN A0 ist 841 × 1.189 mm groß.|Paper size
Wie breit ist ein DIN-A3-Blatt an seiner kürzeren Seite?|29.7|cm|DIN A3 entspricht 297 × 420 mm.|Paper size
Wie viel wiegen einhundert 1-Euro-Münzen zusammen ungefähr?|750|Gramm|Eine 1-Euro-Münze wiegt 7,5 g.|1 euro coin
Wie viel wiegen tausend 2-Euro-Münzen zusammen?|8.5|kg|Eine 2-Euro-Münze wiegt 8,5 g.|2 euro coin
Wie lang ist die Seite eines 40-Fuß-ISO-Containers außen ungefähr?|12.192|Meter|40 Fuß entsprechen 12,192 m.|Intermodal container
Wie hoch ist ein Standard-ISO-Container (nicht High Cube) ungefähr?|259.1|cm|Die Standardhöhe beträgt 8 Fuß und 6 Zoll.|Intermodal container
Wie breit ist ein normaler ISO-Frachtcontainer außen ungefähr?|243.8|cm|Die Breite beträgt standardmäßig 8 Fuß.|Intermodal container
Wie groß ist der Durchmesser einer Pizza mit einem Flächeninhalt von 1.000 Quadratzentimetern ungefähr?|35.7|cm|Aus der Kreisfläche folgt ein Durchmesser von rund 35,7 cm.|Pizza
Wie lang ist eine normale 12-Zoll-Schallplatte einmal quer gemessen?|30.48|cm|12 Zoll zu jeweils 2,54 cm.|LP record
Wie groß ist der Durchmesser eines Standard-Basketballrings?|45.7|cm|Rund 18 Zoll Innendurchmesser.|Basketball
Wie hoch hängt ein Basketballkorb auf dem regulären Spielfeld?|305|cm|Die Oberkante des Rings befindet sich in 3,05 m Höhe.|Basketball
Wie breit ist ein Fußballtor in voller Größe zwischen den Pfosten?|7.32|Meter|Offizielles Innenmaß eines normalen Fußballtors.|Goal (sports)
Wie hoch ist ein Fußballtor in voller Größe bis zur Unterkante der Querlatte?|2.44|Meter|Offizielles Innenmaß.|Goal (sports)
Wie lang ist eine klassische olympische Schwimmbahn?|50|Meter|Ein olympisches Langbahnbecken misst 50 Meter.|Swimming pool
Wie viel wiegt das Wasser in einem Aquarium mit 120 Litern Nettofüllmenge ungefähr?|120|kg|Nur das Wasser, ohne Aquarium und Dekoration.|Aquarium
Wie schwer ist ein akustisches Yamaha U1 Klavier ungefähr?|228|kg|Herstellerangabe 228 kg, also deutlich mehr als ein Digitalpiano.|Piano
Wie viel wiegt das höhere Yamaha U3 Klavier ungefähr?|246|kg|Yamaha nennt 246 kg für das U3.|Piano
Wie breit ist ein Yamaha U1 Klavier ungefähr?|153|cm|Herstellerangabe 153 cm.|Piano
Wie viel wiegt ein normales iPhone 15 ohne Hülle?|171|Gramm|Apple nennt 171 g für die Standardversion von 2023.|iPhone 15
Wie hoch ist das Gehäuse eines iPhone 15 ungefähr?|147.6|mm|Apple gibt 147,6 mm Höhe an.|iPhone 15
Wie dünn ist ein geschlossenes MacBook Air 13 Zoll mit M3 (2024) ungefähr?|11.3|mm|Die Herstellerangabe lautet 1,13 cm.|MacBook Air
Wie viel wiegt das MacBook Air 13 Zoll mit M3 (2024) ungefähr?|1.24|kg|Apple nennt 1,24 kg ohne Netzteil.|MacBook Air
Wie groß ist der Durchmesser einer 2-Euro-Münze?|25.75|mm|Die Europäische Zentralbank nennt 25,75 mm.|2 euro coin`
};
let id = 0;
module.exports = [...Object.entries(raw),...Object.entries(extra),...Object.entries(freshEstimates)].flatMap(([category, lines]) => lines.split('\n').map(line => {
  const [prompt, answer, unit, note, subject] = line.split('|');
  const value = Number(answer);
  if (!prompt || !Number.isFinite(value) || value <= 0 || !unit || !note) throw new Error(`Ungültige Frage: ${line}`);
  id++;
  return {id, category, prompt, answer:value, unit, note, imageTitle:subject||oldImages[id]||null};
}));
