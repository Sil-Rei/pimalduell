# Pi mal Duell

Quizshow für zwei im Browser, zum Selbsthosten: 3D-Studio mit Publikum, Moderator Rudi Mentär, zwei Kandidaten am Tisch und vierzehn Spielen. Node.js 22, keine npm-Abhängigkeiten, kein Konto, kein API-Schlüssel.

## Starten

```sh
node server.js          # http://localhost:8080
```

Zum Ausprobieren alleine: zweites Fenster im privaten Modus öffnen und mit dem Raumcode beitreten.

Mit Docker, zum Beispiel auf dem NAS:

```sh
docker compose up -d --build
curl http://127.0.0.1:18743/health
```

Danach `http://NAS-IP:18743` auf beiden Geräten öffnen. Nicht öffentlich ins Internet stellen, für unterwegs Tailscale oder Ähnliches nutzen. Anderer Port: `PORT` setzen.

## Die Spiele

| Spiel | So geht es |
|---|---|
| Pi mal Daumen | 530 Schätzfragen. Die Einheit steht direkt am Eingabefeld, mitgetippte Einheiten werden umgerechnet. |
| Was kostet der Spaß? | 64 Preise mit Foto und Beschreibung: Startpreise, Auktionen, Bauwerke, Ablösen. |
| Zeitreise | 75 historische Bilder auf einem Zeitstrahl von 1820 bis heute einordnen. |
| Wo liegt das denn? | 705 Ziele in Deutschland, Europa und der Welt per Pin finden: Städte, Flüsse, Gebirge, Landschaften, historische Orte und Ereignisse, Drehorte, Stadien. Bei Flüssen und Gebirgen zählt die nächste Stelle. |
| Falsch geparkt | 262 Kennzeichen zuordnen: deutsche Städte und Kreise, Österreich, Schweiz, 56 Länder, US-Bundesstaaten, Kanada und Australien. |
| Flagge zeigen | 195 Flaggen dem richtigen Land zuordnen. |
| Augenmaß | 69 Proben ohne Wissen: Uhr blind stoppen, Maß zapfen, Winkel öffnen, Kreise angleichen, Tomaten zählen. |
| Ordnung muss sein | 33 Themen in 707 Zusammenstellungen, fünf Karten, 35 Sekunden. |
| Nenn mir was | 87 Themen, abwechselnd nennen. Wem in 16 Sekunden nichts einfällt, der verliert. |
| Große Klappe | 76 Themen. Überbietet euch, wie viele Begriffe ihr schafft, bis einer „Zeig’s mir!“ sagt. Dann muss der andere liefern und hat dafür 15 Sekunden pro gebotenem Begriff, bei 25 also 6:15 Minuten (`T.each` in `desk-games.js`). Aufgeben geht vorher. |
| Buzzer-Duell | 376 Fragen. Bei falscher Antwort geht die Frage an das andere Pult. |
| Was seh ich da? | 154 Bilder, die langsam erkennbar werden: unscharf, verdeckt, verpixelt oder ganz nah dran. Wer falsch buzzert, ist bei diesem Bild raus. |
| Wer ist das? | Wie „Was seh ich da?“, nur mit Leuten: Streamer, Comedy, Politik, Sport, Musik, Film. Die Fotos bringt ihr selbst mit, siehe unten. Ab fünf Fotos ist das Spiel dabei. |
| Wer lügt? | 84 Behauptungen mit je bis zu zehn Namen. Beide sagen verdeckt Stimmt oder Lügt. Alle Namen werden durchgespielt, wer öfter recht hat, gewinnt. |

**Fotos für „Wer ist das?“:** Am schnellsten geht es über `http://localhost:8080/fotos` (mit eurem Port): Name ansehen, Bildersuche öffnen, Bild oder Bildadresse mit Strg+V einfügen, nächster Name. Die Seite antwortet nur dem PC, auf dem der Server läuft, und nicht über Docker oder einen Proxy. Von Hand geht es auch: In `eigene-bilder/Wer ist das/personen.txt` stehen 195 Namen, hinter jedes `=` kommt ein Link zu einem Foto. Liste und Fotos liegen mit im Repo. Urheber, Lizenz und Quelle der Bilder stehen in `Quellen.csv` im selben Ordner. Fehlt die Liste, legt der Server sie aus `personen-vorlage.txt` neu an. Bilddateien im selben Ordner gehen auch, der Dateiname ist die Lösung. Der Server lädt jeden Link einmal in den Zwischenspeicher und schreibt in die Konsole, welche nicht gehen. Änderungen gelten ohne Neustart. Im Docker-Image landet der Stand vom Bauen.

**Best of 5:** Jedes Spiel läuft, bis jemand drei Fragen gewonnen hat oder nicht mehr einzuholen ist. Dafür gibt es den Punkt. Ein Gleichstand zählt für niemanden. Steht es nach fünf Fragen gleich, folgt ein Stechen mit bis zu zwei Fragen, danach gibt es keinen Punkt. „Nenn mir was“, „Große Klappe“ und „Wer lügt?“ gehen über höchstens drei Runden, zwei gewinnen. Bei „Nenn mir was“ hat jeder einen Notizzettel, der nach jeder Runde leer ist.

**Treffen auf der Karte beide** dieselbe Fläche oder denselben Fluss, gewinnt, wer schneller eingeloggt hat. Sonst gäbe es dort ständig Gleichstand.

**Einspruch:** Stimmt an einer Frage oder Wertung etwas nicht, drückt einer auf „Einspruch“. Die Uhr steht, der andere hat 20 Sekunden. Stimmt er zu, wird die Runde annulliert, Punkte werden zurückgenommen und es kommt eine neue Frage. Lehnt er ab oder antwortet nicht, zählt alles wie gehabt. Jeder kann pro Runde einmal abgelehnt werden, danach ist Schluss.

**Das ganze Duell** geht als Best of 3, 5, 7 oder 9 und endet, sobald die Führung nicht mehr einzuholen ist. Steht es am Ende gleich, entscheidet eine Schätzfrage im Stechen.

**Tomaten** fliegen bei völlig absurden Antworten: Zahlen um mehr als das Zehnfache daneben, Jahre um ein Jahrhundert, Orte am anderen Ende der Karte. Die Grenzen stehen in `server.js` bei `isWild`.

**Fremde Währungen** zeigen den Kurs in Euro an. Die Kurse sind Stand Dezember 2026 und stehen in `public/js/units.mjs`, die Ansagen dazu in `lines.mjs`.

**Kategorien:** Allgemeinwissen, Deutschland, Pop-Kultur, Streaming, Serien, Filme, Gaming und Sport lassen sich in der Lobby an- und abwählen. Hat ein Spiel für die Auswahl zu wenig Fragen, ist es ausgegraut.

**Figuren:** Beide suchen sich in der Lobby eine von zwölf Figuren aus. Jede gibt es pro Duell nur einmal, der Browser merkt sich die letzte Wahl.

**Kurz erklärt:** Fährt man in der Lobby über ein Spiel oder schaltet es an oder aus, läuft ein kurzer Clip mit den beiden gewählten Figuren, dazu die Regel in einem Satz. Auf dem Handy reicht Antippen.

In der Lobby stellt der Host außerdem Spiele, Länge (Best of 3 bis 9) und Wertung ein: immer ein Punkt, oder steigend (das dritte Spiel zählt drei Punkte). Alle Spielstände liegen im Arbeitsspeicher, ein Neustart des Servers beendet laufende Duelle.

## Aufbau

| Datei | Inhalt |
|---|---|
| `server.js` | Räume, Ablauf, Best of 5, Wertung, Auslieferung |
| `deck.js` | Kartenstapel: zieht Fragen passend zu Kategorien und Spielen |
| `themes.js` | Die Kategorien und welche ältere Frage wohin gehört |
| `desk-games.js` | Regeln der fünf Pult-Spiele |
| `geo-questions.js`, `geo-atlas-questions.js`, `geo-shapes.json` | Kartenziele, Abstände und die Formen von Flüssen, Gebirgen und Ländern |
| `tiles.js`, `public/js/tiles.mjs`, `tile-*.mjs` | Kartenkacheln holen, Namen entfernen, zeichnen |
| `sign-questions.js`, `signs.js`, `sign-art.json` | Kennzeichen und Flaggen, gezeichnet auf dem Server |
| `eye-questions.js`, `public/js/eye.mjs` | Proben für „Augenmaß“ und ihre Bedienung |
| `liar-questions.js` | Behauptungen, Wahrheiten und Lügen für „Wer lügt?“ |
| `fotos.js`, `public/fotos.html`, `public/fotos.css`, `public/js/fotos.mjs` | Seite `/fotos` zum Einsammeln der Bilder |
| `people-questions.js`, `eigene-bilder/Wer ist das/` | Leute für „Wer ist das?“: Liste einlesen, Links prüfen |
| `picture-questions.js`, `eigene-bilder/` | Motive fürs Bilderrätsel und eigene Bilder: Dateiname ist die Lösung, Anleitung in `eigene-bilder/LIESMICH.txt` |
| `photos.js` | Fotos von Wikimedia Commons samt Zwischenspeicher |
| `*questions.js` | Alle Fragen, die neueren in `*-extra-questions.js` nach Kategorie sortiert. Lösungen gehen nie vor der Auflösung an die Browser. |
| `public/js/studio.mjs` | 3D-Studio: Bühne, Licht, Kamera, Regie |
| `public/js/set.mjs`, `logo-shape.mjs` | Tisch, LED-Wand mit Punktestand, 3D-Logo, Maßband-Ring |
| `public/js/people.mjs`, `lowpoly.mjs` | Low-Poly-Figuren, Haltungen, Publikum. Die zwölf wählbaren Figuren stehen als `PLAYERS` in `lowpoly.mjs`, ihre Namen für die Lobby als `FIGURES` in `ui.mjs` |
| `public/js/demo.mjs`, `demo-clips.mjs` | Fenster über den Spielkacheln in der Lobby und die vierzehn Clips darin, live gezeichnet statt als Videodatei |
| `public/js/moves.mjs` | Die 16 Gefühlsausbrüche der Kandidaten und welcher wann passt (`MOODS`). Wer wann dran ist, steht in `main.mjs` bei `emote` |
| `public/media/figuren.webp` | Porträts für die Lobby. Nach Änderungen an den Figuren neu bauen: Server starten, dann `python3 tools/build-portraits.py http://127.0.0.1:8080 public/media/figuren.webp` (braucht playwright und Chrome) |
| `public/js/tomatoes.mjs`, `splat.mjs` | Fliegende Tomaten und Kleckse |
| `public/js/post.mjs` | Lichthof und Spiegelung im Boden |
| `public/js/main.mjs`, `games.mjs` | Ablauf im Browser und die Spielansichten |
| `public/js/lines.mjs` | Alle Sprüche von Moderator und Publikum |
| `voice/`, `public/audio/` | Fertige Sprachaufnahmen und Geräusche |

## Tests

```sh
node test.js && node test-geo.js && node test-sort.js && node test-desk.js && node test-ui.js
```

## Karten

Die Übersicht liegt fertig im Projekt. Beim Reinzoomen kommen Kacheln mit Wald, Straßen, Bahn und Häusern dazu, dazu ein Relief aus echten Höhendaten. Der Server holt sie von OpenFreeMap und von den Mapzen-Kacheln auf AWS, übertragen wird nur die Kachelnummer. Bevor eine Kachel an die Browser geht, entfernt `tiles.js` alle Namen, also Orte, Straßen, Flüsse, Gipfel und Läden. Die Lösung steht damit auch nicht in den Rohdaten. Gezeichnet wird in `public/js/tile-paint.mjs`.

Geladene Kacheln bleiben bis zu 90 Tage in `cache/karten`, höchstens rund 600 MB. Ohne Internet oder mit `PMD_MAPS=off` gibt es nur die eingebaute Übersicht.

## Fotos

Der Server lädt die Fotos beim Start eines Duells von Wikimedia Commons vor und legt sie in `cache/` ab (Docker: Volume `pictures`). Übertragen werden nur Bildtitel, keine Namen oder Raumcodes. Es werden nur frei lizenzierte Bilder gezeigt, mit Urheber und Lizenz darunter. Bei der Zeitreise erscheint der Nachweis erst nach der Auflösung, weil er oft das Jahr verrät. `PMD_IMAGES=off` schaltet Abrufe ab, dann gibt es bei Schätz- und Sortierfragen teils gekennzeichnete KI-Symbolbilder.

## Stimmen und Töne ändern

Alle Texte sind vorab gerendert. Wer Fragen oder Sprüche ändert, rendert neu, sonst fehlt die Aufnahme und der Browser liest den Satz mit seiner eigenen Stimme vor:

```sh
node tools/voice-lines.js > lines.json
python3 tools/build-voice.py lines.json <Ordner mit Stimmen> voice/
python3 tools/build-sound.py public/audio
```

Wie fremde Namen ausgesprochen werden, steht in `tools/aussprache.txt`.

Für eigene Fragen die Nummerierung beachten: neue Zeilen immer ans Ende der Listen setzen.

## Lizenzen und Quellen

- Stimmen: [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) und [Kerstin](https://github.com/rhasspy/dataset-voice-kerstin), beide CC0, gerendert mit Piper-Modellen über [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)
- 3D: [three.js](https://threejs.org), MIT. Schriften: Anybody und Schibsted Grotesk, SIL OFL 1.1. Lizenztexte liegen neben den Dateien.
- Landkarte, Flüsse und Gebirge: [Natural Earth](https://www.naturalearthdata.com), gemeinfrei. Aufbereitet mit `tools/build-shapes.py`.
- Karte beim Reinzoomen: [OpenFreeMap](https://openfreemap.org), © [OpenMapTiles](https://www.openmaptiles.org/), Daten von [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). Höhen: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) von Mapzen, [Quellen der Höhendaten](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Flaggen: [flag-icons](https://github.com/lipis/flag-icons), MIT. Schrift auf den Kennzeichen: Barlow Condensed und Noto Sans, SIL OFL 1.1. Die Kennzeichen sind Nachzeichnungen mit ausgedachten Nummern, aufbereitet mit `tools/build-signs.py`.
- Relief: NASA-Höhendaten, gemeinfrei, über [three-globe](https://github.com/vasturiano/three-globe).
- Musik und Geräusche sind berechnet, es stecken keine fremden Aufnahmen darin. Moderator, Spieler und Publikum sind erfunden.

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
