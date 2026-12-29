# Pi mal Duell

Browserbasierte 1v1-Gameshow zum Selfhosting: 23 Spiele mit 19.007 spielbaren Fragen und Aufgaben. Keine npm-Abhängigkeiten. Die Spielmechanik läuft vollständig lokal.

## Studio ansehen

Auf der Startseite öffnet **Studio ansehen** eine rund 34 Sekunden lange Vorschau mit Einflug, Tribünenfahrt, Studiowechsel und Tomatenwurf. Escape oder **Verlassen** beendet sie. Die Show ist auf Desktop-Browser mit WebGL 2 ausgelegt. Bei reduzierter Bewegung entfallen die schnellen Kameraschnitte. Ohne WebGL bleiben die Spielformulare verfügbar.

Die Bühne liegt in `public/studio/` und nutzt eine lokale Auswahl aus Three.js 0.188.0. `wool.mjs` rechnet Strick, Häkel, Filz und Pappe beim Start selbst aus, `figures.mjs` baut die Figuren, `crowd.mjs` das Publikum, `gags.mjs` dessen Benehmen, `arena.mjs` das Haus, `set.mjs` Tafel, Pulte und Kulissen je Spiel, `worlds.mjs` Böden, Großrequisiten und die Verwandlungen (Tsunami, Geldregen, Bilderblitz), `partyworlds.mjs` Kasino, Bibliothek, Ohrenkino, Konzertbühne und Badezimmer samt Riesenwürfeln, Riesenbuch und Klospülung, `fx.mjs` Intro, Tomaten und Konfetti, `post.mjs` Unschärfe, Leuchten und Farblook, `stage.mjs` führt Regie. Wird es für die Grafikkarte eng, schaltet die Bühne stufenweise Flaum, Tiefenunschärfe und Kontaktschatten ab und senkt danach ihre Auflösung. Karten und Text bleiben scharf. Das Intro und die Spielansagen laufen vor dem Start der jeweiligen Frage. Wer vor dem Gegner einloggt, kann während der Wartezeit einen kurzen Schwenk ins Publikum sehen.

## Docker

Den gesamten Ordner nach `/volume2/docker/pi-mal-duell` kopieren. Auf dem NAS:

```sh
cd /volume2/docker/pi-mal-duell
docker compose up -d --build
docker compose ps
curl http://127.0.0.1:18743/health
```

Danach `http://NAS-IP:18743` auf beiden Geräten öffnen. Ein Spieler erstellt einen Raum und teilt den Code oder Einladungslink, der andere tritt bei. Nicht öffentlich ins Internet weiterleiten; für Fernzugriff das private Tailscale-Netz nutzen.

## Lokal testen (Node.js 22+)

```sh
node test.js
node test-ui.js
node test-audio.js
node test-studio.js
node test-props.js
node test-draft.js
node test-color.js
node test-geo.js
node test-sort.js
node test-desk.js
node test-party.js
node test-iq.js
node test-joker.js
node test-pick.js
node test-pause.js
node test-closet.js
node test-emote.js
node test-music.js
node server.js
```

Lokal läuft der Server auf Port 8080, im Compose-Setup auf 18743. Änderbar über `PORT` bzw. das Port-Mapping.

## Die Spiele

| Spiel | So geht es |
|---|---|
| Requisiten-Memory | 144 Bühnenaufbauten auf acht unterschiedlichen Anordnungen. Fünf Sekunden einprägen, dann 25 Sekunden zum Zurückstellen. Jeder richtige Platz zählt. |
| Farbgefühl | Acht Märchenfiguren mit 32 Wollfarben. 4,5 Sekunden merken, dann 25 Sekunden nachmischen. Der kleinere Abstand in OKLab gewinnt. |
| Diktat | 333 deutsche Aufnahmen mit der Windows-Stimme Katja. Gelegentlich startet die Partie mit einem kurzen Einstieg. In den ersten fünf Runden sind zwei Fachwort-Diktate vorgesehen. Die übrigen Sätze prüfen unter anderem Pflichtkommas sowie Groß-, Klein- und Zusammenschreibung. 45 Sekunden pro Satz. Weniger Zeichenfehler gewinnen. Bei gleich vielen Fehlern endet die Frage unentschieden. Leerzeichen werden vereinheitlicht. |
| Pi mal Daumen | 746 Schätzfragen. Die Einheit steht direkt am Eingabefeld, mitgetippte Einheiten werden umgerechnet. |
| Was kostet der Spaß? | 70 Preise mit Foto und Beschreibung: Startpreise, Auktionen, Bauwerke, Ablösen. |
| Zeitreise | 444 bebilderte Fragen von 1820 bis heute. Alle elf Lobby-Themen haben eigene Karten. Bei Filmstarts, Premieren und anderen Ereignissen kann das zugehörige Motiv auch aus einem anderen Jahr stammen. |
| Wo liegt das denn? | 1.146 Ziele in Deutschland, Europa und der Welt per Pin finden: Städte, Flüsse, Gebirge, Landschaften, historische Orte und Ereignisse, Drehorte, Stadien. Bei Flüssen und Gebirgen zählt die nächste Stelle. |
| Falsch geparkt | 262 Kennzeichen zuordnen: deutsche Städte und Kreise, Österreich, Schweiz, 56 Länder, US-Bundesstaaten, Kanada und Australien. |
| Flagge zeigen | 195 Flaggen dem richtigen Land zuordnen. |
| Augenmaß | 134 Proben ohne Wissen: Uhr blind stoppen, Maß zapfen, Winkel öffnen, Kreise angleichen, Tomaten zählen. |
| Ordnung muss sein | 179 Themen in 4.091 Zusammenstellungen, fünf Karten, 35 Sekunden. |
| Nenn mir was | 388 Listen und 9.717 Themenpaare. In jeder Runde stehen zwei Themen zur Wahl, ausgesucht wird abwechselnd. Wem in 16 Sekunden nichts einfällt, der verliert. |
| Große Klappe | 6.264 Themenpaare. In jeder Runde stehen zwei Themen zur Wahl. Abwechselnd sucht ein Pult aus und eröffnet das Bieten. Jedes Thema hat mindestens 14 Einträge. Überbietet euch, wie viele Begriffe ihr schafft, bis einer „Zeig’s mir!“ sagt. Dann muss der andere liefern. |
| Buzzer-Duell | 1.148 Fragen. Bei falscher Antwort geht die Frage an das andere Pult. |
| Was seh ich da? | 166 Bilder, die langsam erkennbar werden: unscharf, verdeckt, verpixelt oder ganz nah dran. Wer falsch buzzert, ist bei diesem Bild raus. |
| Wer lügt? | 194 Behauptungen mit je bis zu zehn Namen. Beide sagen verdeckt Stimmt oder Lügt. Alle Namen werden durchgespielt, wer öfter recht hat, gewinnt. |
| Alles oder nichts | 1.643 Fragen aus 187 Themen. Beide starten mit 100 Wollknäueln und sehen erst nur das Thema. Dann wird verdeckt gesetzt, der Mindesteinsatz steigt von 5 auf 40. Fiese Fragen zahlen doppelt. Wer pleite ist, bekommt einmal 25 Knäuel vom Pfandleiher. Nach sechs Fragen gewinnt der größere Haufen. |
| Fake-Lexikon | 211 Wörter, die es wirklich gibt. Beide erfinden eine Erklärung, dazu kommen die echte und zwei vom Haus. Die Wahrheit finden bringt einen Punkt, das andere Pult reinlegen auch. Bei drei Punkten ist Schluss, sofern einer vorn liegt, spätestens nach fünf Wörtern. |
| Ohren auf! | 348 Klänge: 149 Geräusche, 151 rückwärts gesprochene Sätze und 48-mal drei Atzen auf einmal. Buzzern, dann eine von vier Antworten wählen. Bei falscher Antwort darf das andere Pult. |
| Taktgefühl | 134 Rhythmen in steigender Schwierigkeit. Einmal hören, dann mit Leertaste oder Finger nachklopfen. Es zählt die mittlere Abweichung in Millisekunden. Ein gleichmäßiger Versatz durch träge Funkkopfhörer wird herausgerechnet. |
| Klorollen-Curling | 78 Bahnen mit Kleister, Seife, Gebläse und Hindernissen. Jeder schiebt abwechselnd drei Rollen, gegnerische dürfen weg. Wer am nächsten an der Schüsselmitte liegt, gewinnt die Bahn. |
| Tauziehen | Vorn auf der Bühne klappt der Boden auf, und beide Figuren ziehen über einer Matschgrube am Seil. 50 Themen, immer zwei Antworten zur Wahl. Beide antworten gleichzeitig und so schnell sie können. Richtig zieht das Seil zu sich, falsch lässt ausrutschen, jede dritte Richtige am Stück zieht doppelt. Mit der Zeit wächst die Matschgrube, bis ein Zug reicht. |
| Zoll! | 44 Reisen mit je vier Mitbringseln. Einer packt heimlich, der andere stellt bis zu drei Fragen, lässt einmal Dackel Uwe schnüffeln und winkt durch oder reißt auf. Je dreister die Ware, desto mehr Punkte. Wer einen harmlosen Koffer aufreißt, zahlt zwei Punkte. Schluss ist bei fünf Punkten, sobald beide gleich oft geschmuggelt haben. |
| Reim dich! | 64 Startwörter mit je einem Zweizeiler und rund 2.400 hinterlegten Reimen. Beide reimen abwechselnd. Mit jedem Reim schrumpft die Zeit, von 16 auf bis zu 3 Sekunden. Doppelte Wörter und das Startwort selbst zählen nicht. Kennt das Spiel ein Wort nicht, entscheidet das andere Pult, ob es gilt. Nach einem Nein gibt es zweimal etwas Zeit zurück. Wem nichts mehr einfällt, der verliert die Runde. |
| IQ-Test | 956 Aufgaben nach klassischem Vorbild: Zahlen-, Buchstaben- und Figurenreihen, 3×3-Matrizen, gedrehte Figuren, Analogien, Logikfallen, Ausreißer und ein paar Reihen aus dem echten Leben. Beide knobeln gleichzeitig und haben je einen Versuch pro Aufgabe. Wer zuerst richtig liegt, bekommt den Punkt. Der mitlaufende IQ ist reiner Unfug und zählt nicht. |

**Best of 5:** Jedes Spiel läuft, bis jemand drei Fragen gewonnen hat. Dafür gibt es den Punkt. Antwortet niemand oder steht es unentschieden, zählt die Frage für keinen und es kommt einfach die nächste. Ein Spiel endet nie ohne Sieger, außer die Bilder beim Bilderrätsel sind nicht erreichbar. Bei „Nenn mir was“, „Große Klappe“, „Wer lügt?“, beim Curling, beim Tauziehen und bei „Reim dich!“ reichen zwei gewonnene Runden. Der „IQ-Test“ braucht vier gelöste Aufgaben. Sind beide Browser länger als eine Minute weg, wartet das Spiel. „Alles oder nichts“, „Fake-Lexikon“ und „Zoll!“ sind je ein einziges Spiel am Stück. Liegt nach den sechs Fragen von „Alles oder nichts“ keiner vorn, geht es weiter, bis einer mehr Knäuel hat. Bei „Nenn mir was“ hat jeder einen Notizzettel, der nach jeder Runde leer ist.

Bei Spielen mit einem einstellbaren Tipp zählt bei Zeitablauf die letzte gespeicherte Einstellung. Wer vorher abschließen möchte, kann wie gewohnt einloggen.

**Gleich gute Antworten** ergeben ein Unentschieden ohne Punkt. Das gilt auch, wenn auf der Karte beide dieselbe Zielfläche oder denselben Fluss treffen.

**Einspruch:** Stimmt an einer Frage oder Wertung etwas nicht, drückt einer auf „Einspruch“. Die Uhr steht, der andere hat 20 Sekunden. Stimmt er zu, wird die Runde annulliert, Punkte werden zurückgenommen und es kommt eine neue Frage. Lehnt er ab oder antwortet nicht, zählt alles wie gehabt. Jeder kann pro Runde einmal abgelehnt werden, danach ist Schluss.

**Joker:** Jeder hat alle drei einmal pro Duell, in der Lobby lassen sie sich einzeln abschalten. Den *Großmaul-Joker* setzt man bei der Ansage, bevor die erste Frage kommt: Das Spiel zählt einen Punkt mehr, egal wer gewinnt. Das andere Pult hat dann mindestens sieben Sekunden zum Kontern, nur im Stechen gibt es ihn nicht. Der *Klopapier-Joker* wickelt mitten in der Frage den Bildschirm des anderen Pults ein. Von allein fällt es nicht ab: Erst wenn genug weggewischt oder in die Tasten gehauen ist, sieht man wieder alles. Bei der *Törken Tücke* wird Joachim Jürgen zum Eisverkäufer: Auf dem anderen Bildschirm steht kurz alles auf Türkisch, und das Eis am langen Spieß weicht dreimal aus, bevor man es bekommt. Hinten wächst ein Minarett aus der Bühne, und ein Muezzin mit Megafon kommentiert das Ganze. Wer es gar nicht erwischt, ist nach zwölf Sekunden wieder frei.

**Spielauswahl:** Vor jedem Spiel hängen drei Vorschläge an der Leine, und abwechselnd sucht ein Pult einen davon aus. Wer anfängt, wird ausgelost, bei der Revanche ist das andere Pult dran. Nach 16 Sekunden ohne Entscheidung wählt Joachim Jürgen. In der Lobby lässt sich stattdessen *Zufall* einstellen.

**Garderobe:** Über *Figur umstylen* in der Lobby und im Finale zieht jeder seine Figur um: Haut, Haare, Gesicht, Hut, Umgehängtes und Pullimuster. Jedes gewonnene Duell bringt einen Pokal, damit lassen sich 35 besondere Teile freischalten, von der Klorolle bis zur Krone. Anprobieren geht immer. Pokale, Teile und Aussehen liegen im Browser des jeweiligen Geräts, ein Konto gibt es nicht. Wer die Browserdaten löscht, fängt wieder bei null an.

**Pause:** Der Knopf oben hält das Spiel für beide an, ohne Zeitlimit und ohne Rückfrage. Die Frage ist solange abgedeckt. Weiter geht es, wenn beide *Startklar* sind, nach einem kurzen Countdown. In der Auflösung wird die Pause nur vorgemerkt und beginnt danach.

**Glücksrad:** Nach jedem gewonnenen Spiel kracht ein Wollrad auf die Bühne, und Joachim Jürgen dreht für die Person, die gewonnen hat. Von acht Feldern bringen zwei eine Klorolle und zwei eine Törken Tücke, beides lässt sich sammeln. Auf den anderen vier kleben Haufen, Kaktus, Fisch und Furzkissen, und jede Niete hat ihren eigenen Auftritt. Ist nur einer der beiden Joker eingeschaltet, klebt er auf allen vier Gewinnfeldern. Sind beide aus oder ist das Duell entschieden, bleibt das Rad im Keller.

**Emotes:** Über den Knopf in der Kopfzeile, die Taste `E` oder das eigene Namensschild lässt jeder seine Figur turnen: Six Seven, Klorollen, Prost, Gähn, Eimer und Oma Inges Gruß stammen aus dem Publikum, neu sind Dab, Floss, Feiges Huhn, die kleinste Geige der Welt, Muckis und Heul doch. Beide sehen es am Pult und in einer Blase neben dem Namensschild, die eigene Kurve macht mit. Auf Uhr und Punkte hat das keinen Einfluss, danach sind 2,5 Sekunden Pause. In Hörspielen bleibt es stumm. Bewegungen stehen in `public/studio/emotes.mjs`, Namen und Geräusche in `public/js/emotes.mjs`, die Tänze der Gäste in `public/studio/crowd.mjs`.

**Das ganze Duell** geht als Best of 3, 5, 7 oder 9 und endet, sobald die Führung nicht mehr einzuholen ist. Steht es am Ende gleich, entscheidet eine Schätzfrage im Stechen.

**Tomaten** fliegen bei völlig absurden Antworten: Zahlen um mehr als das Fünffache daneben, Jahre um ein Jahrhundert, Orte am anderen Ende der Karte. Die Grenzen stehen in `server.js` bei `isWild`. Höchstens einmal pro Duell, und auch dann nur bei etwa jeder dritten absurden Antwort, artet es aus: Entweder stürmt das Publikum das Pult und Joachim Jürgen räumt mit Panzer und Schwimmnudeln auf, oder jemand hält es nicht mehr aus und fliegt mit der Rakete durchs Dach. Der Platz bleibt leer und das Loch offen, bis das Duell vorbei ist (`studio/scandal.mjs`, Auswahl und Dauer in `server.js` bei `SCANDALS`).

**Fremde Währungen** zeigen den Kurs in Euro an. Die Kurse sind Stand Dezember 2026 und stehen in `public/js/units.mjs`, die Ansagen dazu in `lines.mjs`.

**Themen:** Gefragt wird aus einem großen Topf. Allgemeinwissen, Deutschland, Pop-Kultur, Streaming, Serien, Filme, Gaming, Sport, Naturwissenschaften, Zeitgeschehen und 2010er lassen sich in der Lobby einzeln rauswerfen. Rausgeworfen heißt raus, auch wenn eine Frage zusätzlich in ein anderes Thema passt. Allgemeinwissen ist die Ausnahme, es reißt nichts anderes mit. Zeitgeschehen umfasst datierte politische, kulturelle und wissenschaftliche Ereignisse seit der Jahrtausendwende. Die 2010er reichen von 2010 bis einschließlich 2019. Hat ein Spiel für die Auswahl zu wenig Fragen, ist es ausgegraut.

In der Lobby stellt der Host außerdem Spiele, Länge (Best of 3 bis 9) und Wertung ein: immer ein Punkt, oder steigend (das dritte Spiel zählt drei Punkte). Alle Spielstände liegen im Arbeitsspeicher, ein Neustart des Servers beendet laufende Duelle.

## Fragenkatalog prüfen

Das Skript durchsucht den tatsächlich geladenen Katalog. Es zeigt IDs, damit sich Treffer gezielt im Quellcode finden lassen. Beispiele in PowerShell:

```powershell
node tools/questions.mjs --mode name --search "Endivie" --limit 8
node tools/questions.mjs --snapshot "$env:TEMP/pimalduell-fragen.json"
node tools/questions.mjs --baseline "$env:TEMP/pimalduell-fragen.json" --near --check
```

Den Snapshot vor dem Import anlegen. Der Vergleich markiert dann nur Konflikte, an denen ein neuer oder geänderter Eintrag beteiligt ist. `--check` liefert bei doppelten IDs oder exakten Duplikaten einen Fehlercode. `--near` zeigt ähnliche Formulierungen und Listenüberschneidungen zur manuellen Prüfung. `--cross` vergleicht Textfragen auch zwischen Modi. `--json` eignet sich für weitere Importwerkzeuge. Generierte Themenpaare stehen in der Rundenzahl und werden über ihre Einzellisten geprüft.

## Fotos

Der Server lädt die Fotos beim Start eines Duells von Wikimedia Commons vor und legt sie in `cache/` ab (Docker: Volume `pictures`). Übertragen werden nur Bildtitel, keine Namen oder Raumcodes. Es werden nur frei lizenzierte Bilder gezeigt, mit Urheber und Lizenz darunter. Bei der Zeitreise erscheint der Nachweis erst nach der Auflösung, weil er oft das Jahr verrät. `PMD_IMAGES=off` schaltet Abrufe ab, dann gibt es bei Schätz- und Sortierfragen teils gekennzeichnete KI-Symbolbilder.

## Lizenzen und Quellen

Für die neuen Diktatsätze dient das [Amtliche Regelwerk der deutschen Rechtschreibung](https://grammis.ids-mannheim.de/rechtschreibung) als Referenz.

Referenzen für neue Aufzählthemen:

- [Nationalparks beim Bundesamt für Naturschutz](https://www.bfn.de/nationalparke), [Berliner Linie U2 bei der BVG](https://www.bvg.de/de/verbindungen/linienuebersicht/u2) und [Münchner Stadtbezirke](https://stadt.muenchen.de/rathaus/daten-fakten/bezirke.html)
- [Internationales Buchstabieralphabet](https://nato.int/en/about-us/nato-history/history-by-theme/symbols-of-nato/nato-phonetic-alphabet), [OBS-Ausgabeformate](https://obsproject.com/kb/audio-video-formats-guide) und [Stream-Deck-Geräte](https://www.elgato.com/us/en/explorer/products/stream-deck/stream-deck-device-comparison/)
- [Mario-Kart-Strecken bei Nintendo](https://www.nintendo.com/ph/switch/aabp/course/index.html), [Pokédex](https://www.pokemon.com/de/pokedex) und [Studio-Ghibli-Filmografie](https://www.ghibli.jp/works/)
- [Formel-1-Rennkalender 2024](https://www.formula1.com/en/racing/2024), [Olympische Sommerspiele](https://stillmed.olympics.com/media/Documents/Olympic-Games/Factsheets/The-Games-of-the-Olympiad.pdf) und [Olympische Winterspiele](https://stillmed.olympics.com/media/Documents/Olympic-Games/Factsheets/The-Olympic-Winter-Games.pdf)
- Neue Wissens- und Sportthemen stützen sich unter anderem auf diese Kataloge. [IUPAC-Periodensystem](https://iupac.org/what-we-do/periodic-table-of-elements/), [USGS-Atlas der Mondnamen](https://planetarynames.wr.usgs.gov/Page/Moon1to1MAtlas), [Indische Verfassung, achter Anhang](https://www.indiacode.nic.in/bitstream/123456789/16124/1/the_constitution_of_india.pdf#page=222), [Offizieller Pokédex](https://www.pokemon.com/de/pokedex/chelast), [FIFA-Spielplan der Frauen-WM 2023](https://www.fifa.com/en/articles/fifa-womens-world-cup-australia-and-new-zealand-2023-match-schedule-football-soccer).

- Runde zwei nutzt die Ortskoordinaten von Natural Earth, die Welterbe-Daten der UNESCO und benannte Monde aus der Entdeckungsliste des Jet Propulsion Laboratory. [Natural Earth Populated Places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/), [UNESCO World Heritage List](https://data.unesco.org/explore/dataset/whc001/), [JPL Planetary Satellite Discovery Circumstances](https://ssd.jpl.nasa.gov/sats/discovery.html).
- Die neuen Sortierthemen nutzen unter anderem dokumentierte Starts und Preisverleihungen. [NASA-Missionsarchiv](https://science.nasa.gov/missions/), [Academy Awards Database](https://awardsdatabase.oscars.org/), [BVG-Linienübersicht](https://www.bvg.de/de/verbindungen/linienuebersicht), [Bundesliga-Archiv](https://www.bundesliga.com/de/bundesliga/tabelle/2024-2025).

- Quellen für Runde drei sind die [Booker-Preisträgerliste](https://thebookerprizes.com/the-booker-library/features/full-list-of-booker-prize-winners-shortlisted-and-longlisted-authors), die [Stuttgarter Stadtbezirke](https://www.stuttgart.de/rathaus/stadtbezirke/), die [BVG-Linienübersicht](https://www.bvg.de/de/verbindungen/linienuebersicht) und die [Formel-Eins-Fahrerwertung 2024](https://www.formula1.com/en/results/2024/drivers).
- Die neuen Sortierthemen nutzen unter anderem die [Beaufort-Tabelle des DWD](https://www.dwd.de/DE/fachnutzer/landwirtschaft/dokumentationen/isabel/windgeschwindigkeit_dokumentation.pdf?__blob=publicationFile&v=4#page=2), die [Euro-Banknotenübersicht der EZB](https://www.ecb.europa.eu/euro/banknotes/current/html/index.en.html), die [offizielle Zelda-Chronik](https://www.nintendo.com/us/explore/characters/zelda/history/) und das [US-Open-Siegerinnenarchiv](https://www.usopen.org/en_US/visit/history/wschamps.html).
- Die Zeitreise-Karten aus Runde vier nutzen feste Bilddateien von Wikimedia Commons. Die Ereignisdaten stützen sich unter anderem auf das [NASA-Missionsarchiv](https://science.nasa.gov/missions/), das [AFI-Filmarchiv](https://catalog.afi.com/), die [Nintendo-Chronik](https://www.nintendo.co.jp/corporate/en/history/index.html), die [PlayStation-Chronik](https://sonyinteractive.com/en/our-company/expanded-company-timeline/) und die [Olympiageschichte des IOC](https://www.olympics.com/ioc/history).
- Naturwissenschaften, Zeitgeschehen und 2010er nutzen unter anderem die [SI-Broschüre des BIPM](https://www.bipm.org/en/publications/si-brochure), die [Chronik des Europäischen Parlaments](https://www.europarl.europa.eu/infographic/european-parliament-timeline/index_en.html), die [EZB zur Euro-Einführung in Bulgarien](https://www.ecb.europa.eu/euro/changeover/bulgaria/html/index.en.html), die [NATO-Chronik](https://www.nato.int/en/about-us/organization/nato-member-countries), die [UN-Klimakonferenz in Belém](https://unfccc.int/cop30/about-cop30) und die [BIE zur Expo in Osaka](https://expo.bie-paris.org/site/en/2025-osaka).

- Die breitere Katalogrunde nutzt für Listen und Reihenfolgen unter anderem die [Academy Awards Database](https://awardsdatabase.oscars.org/), den [UN-Sicherheitsrat](https://main.un.org/securitycouncil/en/content/countries-elected-members), den [EU-Rat zum Schengen-Raum](https://www.consilium.europa.eu/en/policies/schengen-area/), den [UNESCO-Katalog für Deutschland](https://whc.unesco.org/en/statesparties/de), [BVG zur U3](https://www.bvg.de/de/verbindungen/linienuebersicht/u3), die [NASA-Planetendaten](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) und die [Bundeswahlleiterin zur Wahlbeteiligung](https://www.bundeswahlleiterin.de/service/glossar/w/wahlbeteiligung.html).

- Die Allgemeinwissen-Runde nutzt als Referenzen unter anderem die [UNESCO-Welterbeliste](https://data.unesco.org/explore/dataset/whc001/information/) für die neuen Kartenpins, den [Internationalen Wolkenatlas der WMO](https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html) und [NASA-Planetendaten](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) für Naturkunde sowie das [Science Museum zu Rocket](https://collection.sciencemuseumgroup.org.uk/objects/co26704), die [Weltbank zu Bretton Woods](https://www.worldbank.org/en/archive/history/exhibits/Bretton-Woods-and-the-Birth-of-the-World-Bank), die [APEC-Mitgliederliste](https://www.apec.org/who-we-are/our-members) und die [Commonwealth-Mitgliederliste](https://thecommonwealth.org/our-member-countries).

- Für die zweite Allgemeinwissen-Runde dienen unter anderem das [National Museum of Australia](https://www.nma.gov.au/exhibitions/defining-symbols-australia/sydney-harbour-bridge), die [UNESCO zu Brasília](https://whc.unesco.org/en/list/445/), die [EU-Chronik zu den ersten Europawahlen](https://european-union.europa.eu/principles-countries-history/history-eu/1970-79_en), der [Missionsbericht der NASA zu NEAR Shoemaker](https://science.nasa.gov/mission/near-shoemaker/), das [Archiv der Tate](https://archive.tate.org.uk/Record.aspx?id=TG+12&src=CalmView.Catalog) und die [Panamakanalbehörde](https://pancanal.com/en/game-changer-inauguration-of-the-expanded-panama-canal-ushers-in-new-era-of-global-trade/) als Referenzen.

Weitere Referenzen für Buzzer, Schätzfragen, Sortieren und Aufzählspiele:

- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) für Planetenmaße und Umlaufzeiten
- [Pixar-Filmografie](https://www.pixar.com/feature-films/), [Oscars 2020](https://www.oscars.org/oscars/ceremonies/2020) und [Star Trek: Deep Space Nine](https://www.startrek.com/series/deep-space-nine) für Film und Fernsehen
- [Nintendo-Hardwaregeschichte](https://www.nintendo.com/en-gb/Hardware/Nintendo-History/Nintendo-History-625945.html), [OBS-Filter](https://obsproject.com/kb/Filters-Guide) und [OBS-Übersicht](https://obsproject.com/kb/OBS-studio-overview) für Games und Streaming
- [Eurovision-Handbuch 2023](https://eurovision.tv/sites/default/files/uploads/2023-04/EUROVISION%202023%20MEDIA%20HANDBOOK_0.pdf) und [Eurovision-Handbuch 2025](https://eurovision.tv/document/165924) für die Austragungsorte
- [Deutscher Bundestag zur Frankfurter Nationalversammlung](https://www.bundestag.de/parlament/geschichte/parlamentarismus/1848) für deutsche Geschichte
- [FIFA zu Deutschlands WM-Titeln](https://www.fifa.com/de/tournaments/mens/worldcup/articles/wm-titel-deutschland-ueberblick-ergebnisse-torschuetzen-kader), [UEFA-Siegerliste](https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board-which-teams-have-won-the-european/), [IOC zu den Winterspielen](https://stillmed.olympics.com/media/Documents/Olympic-Games/Factsheets/The-Olympic-Winter-Games.pdf) und [World Curling](https://worldcurling.org/about/curling/) für Sport


Die neuen Welterbe-Pins nutzen gerundete Koordinaten und, wo vorhanden, die Koordinaten einzelner Bauwerke. Die EM-Pins markieren das jeweilige Stadion. [UNESCO World Heritage List](https://data.unesco.org/explore/dataset/whc001/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [UEFA-Spielortführer](https://www.uefa.com/news/0273-14ac084902cc-9ef59ec61319-1000--euro-2024-host-cities/).

- Periodensystem, SI-Vorsätze, Sternbilder und Amtssprachen. [IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/), [BIPM](https://www.bipm.org/en/measurement-units/si-prefixes/), [IAU](https://www.iau.org/IAU/IAU/Astronomy-FAQs/Constellations.aspx) und [Europäische Union](https://european-union.europa.eu/principles-countries-history/languages_de).
- Berliner U-Bahn und kreisfreie Städte. [BVG U7](https://www.bvg.de/de/verbindungen/linienuebersicht/u7), [BVG U8](https://www.bvg.de/de/verbindungen/linienuebersicht/u8) und [Statistisches Gemeindeverzeichnis](https://www.statistikportal.de/de/gemeindeverzeichnis).
- Brettspiel-Auszeichnungen, Dateiformate und Stream-Meilensteine. [Spiel des Jahres](https://www.spiel-des-jahres.de/preistraeger/), [IANA Media Types](https://www.iana.org/assignments/media-types) und [YouTube Creator Awards](https://support.google.com/youtube/answer/7682560).
- Stanley Cup, Pokal- und Konstrukteurstitel. [NHL](https://records.nhl.com/awards/stanley-cup/winners), [DFB](https://www.dfb.de/maenner/wettbewerbe/dfb-pokal/statistik/bisherige-sieger) und [Formel 1](https://www.formula1.com/en/latest/article/the-beginners-guide-to-the-f1-constructors-championship.66nTfWSqrUYv3bnbosPkHV).
- Weitere US-Startpreise. [MacBook Air](https://www.apple.com/newsroom/2008/01/15Apple-Introduces-MacBook-Air-The-Worlds-Thinnest-Notebook/), [Xbox 360](https://news.microsoft.com/source/2005/08/17/microsoft-announces-xbox-360-price-for-europe-and-north-america-starts-at-299-99-u-s-e299-99209-99/), [PlayStation VR2](https://blog.playstation.com/2022/11/02/playstation-vr2-launches-in-february-at-549-99/) und [Nintendo Switch 2](https://www.nintendo.com/us/whatsnew/nintendo-switch-2-launches-june-5-bringing-new-forms-of-game-communication-to-life/).

- Joachim Jürgen und das Publikum sind KI-Stimmen von [ElevenLabs](https://elevenlabs.io) (Modell Eleven v4, Moderator: „Jay“). Die Sprüche stehen in `public/js/lines.mjs`. `node tools/voices.mjs` zeigt, welche Zeilen nach einer Änderung neu aufgenommen werden müssen.
- Beim Aufzählen, Bieten, „Wer lügt?“, Jahr, Preis, Sortieren, Augenmaß, Kennzeichen, Flaggen und im Fake-Lexikon liest Joachim Jürgen auch Fragen vor. Die neue Katalogrunde hat zusätzliche lokale Katja-Aufnahmen. Der Aufnahmestatus weist sie getrennt aus.
- Übrige Fragen und Antworten: Thorsten und Kerstin (CC0) wurden mit Piper-Modellen über sherpa-onnx aufgenommen. Weitere Fragen und Diktate nutzen die deutsche Windows-Stimme Katja. [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice), [Kerstin](https://github.com/rhasspy/dataset-voice-kerstin), [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx).
- 3D: [three.js](https://threejs.org), MIT. Schriften: Anybody und Schibsted Grotesk, SIL OFL 1.1. Lizenztexte liegen neben den Dateien.
- Landkarte, Flüsse und Gebirge: [Natural Earth](https://www.naturalearthdata.com), gemeinfrei. Aufbereitet mit `tools/build-shapes.py`.
- Flaggen: [flag-icons](https://github.com/lipis/flag-icons), MIT. Schrift auf den Kennzeichen: Barlow Condensed und Noto Sans, SIL OFL 1.1. Die Kennzeichen sind Nachzeichnungen mit ausgedachten Nummern, aufbereitet mit `tools/build-signs.py`.
- Relief: NASA-Höhendaten, gemeinfrei, über [three-globe](https://github.com/vasturiano/three-globe).
- Jede Studiowelt hat eigene Musik, dazu wechseln Lobby- und Spannungsstücke durch. 24 Stücke hat ElevenLabs erzeugt (Modell Eleven Music v2.5), die übrigen drei und die Bühnengeräusche sind berechnet. Schleifen, Lautstärke und Zuordnung stehen in `public/js/tracks.mjs`. Die 149 Geräusche aus „Ohren auf!“ hat ElevenLabs erzeugt, einige davon laufen auch bei den Studiowechseln. Fremde Aufnahmen stecken nicht darin. Moderator, Spieler und Publikum sind erfunden.

Referenzwerte sind gerundet, historische Preise beziehen sich auf den genannten Zeitpunkt. Quellen für ausgewählte Fragen:


- [San Diego Zoo – Tiersteckbriefe](https://animals.sandiegozoo.org/animals) (Gewicht, Größe, Geschwindigkeiten; z. B. Löwe, Tiger, Grauwolf, Tapir, Kasuar, Steinadler).
- [Animal Diversity Web – Schimpanse](https://animaldiversity.org/accounts/Pan_troglodytes/) und [Orang-Utan](https://animaldiversity.org/accounts/Pongo/).
- [VW – Golf VIII / Golf Variant](https://www.volkswagen-newsroom.com/en/the-new-golf-variant-and-golf-alltrack-international-media-drive-6540/important-facts-short-summary-6541), [Golf GTI 2024](https://www.volkswagen-newsroom.com/de/der-neue-golf-gti-und-golf-gti-clubsport-18404/der-legendaere-gti-turbomotor-in-zwei-leistungsstufen-18408).
- [Tesla Model 3](https://www.tesla.com/de_de/model3), [Abmessungen](https://www.tesla.com/ownersmanual/model3/de_de/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html).
- [BMW Group – MINI Cooper 5-Türer 2024](https://www.press.bmwgroup.com/deutschland/article/detail/T0442895DE/der-neue-mini-cooper-5-tuerer?language=de), [Toyota – Yaris 1999 und 2024](https://media.toyota.co.uk/the-toyota-yaris-25-years-of-success/).
- [Porsche 911 Carrera S Modelljahr 2025 – Datenblatt](https://newsroom.porsche.com/dam/jcr%3Ad82be7c2-6e6d-451f-9e60-44d11dfa0c10/Vehicle%20information%20911%20Carrera%20S%20S-GO%204008.pdf).
- [Boeing 787](https://www.boeing.com/Commercial/787), [737 MAX](https://www.boeing.com/commercial/737max.html) und [777](https://www.boeing.com/commercial/777).
- [DB ICE 3neo](https://www.deutschebahn.com/de/Der-ICE-3neo-7032650), [JR Central – Tokaido Shinkansen](https://global.jr-central.co.jp/en/company/about_shinkansen/).
- [Yamaha U-Serie](https://de.yamaha.com/de/musical-instruments/pianos/products/upright-pianos/u-series/specs.html), [Apple iPhone 15](https://support.apple.com/de-at/111831), [MacBook Air M3](https://support.apple.com/de-at/118551), [EZB Euro-Münzen](https://www.ecb.europa.eu/euro/coins/common/html/index.de.html).

- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
- [Apple – iPad Startpreis 2010](https://www.apple.com/newsroom/2010/03/29iPad-Arrives-This-Saturday/)
- [Sony – PS5 Startpreis 2020](https://sonyinteractive.com/en/press-releases/2020/playstation-5-launches-this-november-at-399-for-ps5-digital-edition-and-499-for-ps5-with-ultra-hd-blu-ray-disc-drive/)
- [LEGO – Titanic](https://www.lego.com/de-de/product/lego-titanic-10294)
- [Christie's – Salvator Mundi](https://press.christies.com/christies-sells-leonardo-da-vincis-500-year/?lang=eng)
- [Airbus A380 Datenblatt 2021](https://www.airbus.com/sites/g/files/jlcbta136/files/2021-12/EN-Airbus-A380-Facts-and-Figures-December-2021_0.pdf)
- [Kölner Dom in Zahlen](https://www.koelner-dom.de/erleben/der-dom-in-zahlen)
- [Golden Gate Bridge – technische Daten](https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/)
- [National Park Service – Freiheitsstatue](https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm)
- [Atomium – Zahlen](https://atomium.be/the_atomium_in_figures?lang=en)
- [Deutsche Bahn – ICE 4](https://www.deutschebahn.com/de/presse/suche_Medienpakete/medienpaket_ice4-6854650)
- [Sotheby's – Comedian](https://www.sothebys.com/en/videos/the-banana-that-broke-the-internet-maurizio-cattelans-comedian-heads-to-auction)
- [NOAA – Wale](https://www.fisheries.noaa.gov/national/outreach-and-education/fun-facts-about-wonderful-whales)
- [Nintendo Switch 2 – Spezifikationen](https://www.nintendo.com/de-de/Hardware/Nintendo-Switch-2/Nintendo-Switch-2-Spezifikationen-2785627.html)
