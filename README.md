# Pi mal Duell

Browserbasierte 1v1-Gameshow zum Selfhosting: 502 Schätzfragen, 223 Kartenorte und 423 Sortierkombinationen. Keine npm-Abhängigkeiten. Die Spielmechanik läuft vollständig lokal.

## Studio ansehen

Auf der Startseite öffnet **Studio ansehen** eine rund 34 Sekunden lange Vorschau mit Einflug, Tribünenfahrt, Studiowechsel und Tomatenwurf. Escape oder **Verlassen** beendet sie. Die Show ist auf Desktop-Browser mit WebGL 2 ausgelegt. Bei reduzierter Bewegung entfallen die schnellen Kameraschnitte. Ohne WebGL bleiben die Spielformulare verfügbar.

Die Bühne in `public/stage.js` nutzt eine lokale Auswahl aus Three.js 0.188.0 mit Reflector. In `public/cast.js` entstehen die Gesichter, Kleidung und Bewegungen der 84 Studiogäste. Ihre Geometrien werden mehrfach verwendet. Die Uhr für die erste Frage erhält bei aktivierter Inszenierung 4,6 Sekunden Vorlauf, weitere Runden 1,05 Sekunden. Wer vor dem Gegner einloggt, kann während der Wartezeit einen kurzen Schwenk ins Publikum sehen.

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
node test-geo.js
node test-sort.js
node server.js
```

Lokal läuft der Server auf Port 8080, im Compose-Setup auf 18743. Änderbar über `PORT` bzw. das Port-Mapping.

## Spielregeln

- 5, 10, 15 oder 20 Runden; 60 Sekunden für Schätzen und Karten, 35 Sekunden für Sortieren. Tipps werden fest eingeloggt, aber erst nach beiden Tipps oder Ablauf der Zeit angezeigt.
- Der kleinere absolute Abstand bzw. die größere Zahl korrekt sortierter Paare gewinnt einen Punkt; bei Gleichstand bekommen beide einen Punkt. Wer die Zeit verpasst, verliert gegen einen gültigen Tipp. Zwei fehlende Tipps ergeben keine Punkte.
- Nach der Auflösung geht es nach 18 Sekunden automatisch weiter; beide können früher bestätigen.
- Revanchen verwenden andere Fragen, solange genug unverbrauchte Fragen für ein komplettes Duell verfügbar sind.
- Der Server hält alle Spielstände im Arbeitsspeicher; ein Container-Neustart beendet offene Räume. Ein Browser-Reload im selben Tab behält den Zugang zum Raum.
- Die Fragen verwenden gerundete, fest definierte Referenzwerte, historische Werte und explizite Rechenmodelle. Bei biologischen Größen und Entfernungen ist der angezeigte Richtwert keine exakte universelle Zahl.
- Im reinen Schätzmodus sind etwa 70 Prozent der Fragen physische Größen, Gewichte und Volumina; ca. 20 Prozent Geschwindigkeiten und 10 Prozent sonstige Schätzungen. Bei fünf Schätzrunden sind es vier physische Fragen und eine Geschwindigkeit. Kuriose Guinness- und individuelle Rekordfragen sind im aktiven Pool deaktiviert.
- Die Auflösung zählt den richtigen Wert animiert hoch, zoomt in das Studio und zeigt dann den Abstand, den Rundensieg und die aktualisierten Punktestände. Publikum und Showmaster reagieren auf Tippqualität, verpasste Tipps, Volltreffer und das Matchresultat. Bei reduzierter Bewegung erfolgt die Auflösung ohne Animation.

## Beispielbilder

Jede aktive Frage besitzt ein kuratiertes Bildmotiv (Wikipedia-Artikel). Vier lokale Bildatlanten mit zusammen 144 KI-Illustrationsmotiven und eine eigene virtuelle Studiokulisse sind direkt im Container enthalten. Ein passendes Beispiel- bzw. Symbolbild erscheint sofort, ohne Internetzugriff. Wenn verfügbar, ersetzt ein frei lizenziertes Wikimedia-Foto die Illustration; Urheber und Lizenz stehen unter dem Foto. Die KI-Bilder sind ausdrücklich keine dokumentarischen Aufnahmen und geben kein exaktes Modell oder einen Maßstab wieder. Die NAS-Anfragen enthalten nur die Bildmotive, keine Spielernamen oder Raumcodes. Fotos werden im Arbeitsspeicher und im Docker-Volume `pictures` gecacht. Optional: `PMD_IMAGES=off` deaktiviert externe Bildabrufe; `WIKIMEDIA_USER_AGENT` kann für einen eigenen, aussagekräftigen Wikimedia-User-Agent einschließlich Kontakt gesetzt werden.

## Sound und Publikum

Nach dem ersten Klick spielt das Studio zwei lokal gespeicherte Instrumentalstücke. Vom Bläsersound der Eröffnung wechselt die Show beim Raten in einen pulsierenden Rhythmus. In den letzten zwölf Sekunden steigt das Tempo. Die Bühnenbeleuchtung reagiert auf den Bass. Bei Sprachaufnahmen sinkt die Musiklautstärke automatisch. Falls die Musikdateien fehlen, springt eine im Browser erzeugte Begleitung ein.

Eigene Effekte begleiten Flug, Aufprall, Fallschirm, Studiowechsel, Buzzer, Tomatentreffer, Punkte und Finale. Die Vorschau unter „Studio ansehen“ zeigt die Lichtwechsel und spielt die Show in rund 34 Sekunden durch.

In `public/media/stimmen/` liegen 46 deutsche ElevenLabs-Aufnahmen (Eleven v4). Jay moderiert als Max. Elf Publikumsstimmen reagieren auf den Spielverlauf. Die Clips werden lokal ausgeliefert. Im Spiel werden weder ein ElevenLabs-Schlüssel noch eine Verbindung zum Sprachdienst benötigt. Die Anmeldedaten für das Codex-Plugin gehören nicht in dieses Projekt.

Im Lautsprechermenü lassen sich Effekte, Musik und Stimmen getrennt schalten. **Vorlesen** aktiviert zusätzlich die deutsche Browserstimme für Fragen und dynamische Kommentare. Die Option ist standardmäßig ausgeschaltet. Einstellungen werden pro Gerät gespeichert.

Die mitgelieferten Effekte liegen unter `public/media/`. Der Endpunkt `/health` listet die verfügbaren WAV-Dateien unter `sounds`.

| Datei | Ereignis |
|---|---|
| `applause.wav` | Sehr guter Tipp und Finale |
| `boo.wav` | Extrem falscher oder verpasster Tipp |
| `gasp.wav` | Überraschende Auflösung |
| `drumroll.wav` | Hochzähl-Animation |

### Weitere Referenzwerte der neuen Fragen

- [San Diego Zoo – Tiersteckbriefe](https://animals.sandiegozoo.org/animals) (Gewicht, Größe, Geschwindigkeiten; z. B. Löwe, Tiger, Grauwolf, Tapir, Kasuar, Steinadler).
- [Animal Diversity Web – Schimpanse](https://animaldiversity.org/accounts/Pan_troglodytes/) und [Orang-Utan](https://animaldiversity.org/accounts/Pongo/).
- [VW – Golf VIII / Golf Variant](https://www.volkswagen-newsroom.com/en/the-new-golf-variant-and-golf-alltrack-international-media-drive-6540/important-facts-short-summary-6541), [Golf GTI 2024](https://www.volkswagen-newsroom.com/de/der-neue-golf-gti-und-golf-gti-clubsport-18404/der-legendaere-gti-turbomotor-in-zwei-leistungsstufen-18408).
- [Tesla Model 3](https://www.tesla.com/de_de/model3), [Abmessungen](https://www.tesla.com/ownersmanual/model3/de_de/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html).
- [BMW Group – MINI Cooper 5-Türer 2024](https://www.press.bmwgroup.com/deutschland/article/detail/T0442895DE/der-neue-mini-cooper-5-tuerer?language=de), [Toyota – Yaris 1999 und 2024](https://media.toyota.co.uk/the-toyota-yaris-25-years-of-success/).
- [Porsche 911 Carrera S Modelljahr 2025 – Datenblatt](https://newsroom.porsche.com/dam/jcr%3Ad82be7c2-6e6d-451f-9e60-44d11dfa0c10/Vehicle%20information%20911%20Carrera%20S%20S-GO%204008.pdf).
- [Boeing 787](https://www.boeing.com/Commercial/787), [737 MAX](https://www.boeing.com/commercial/737max.html) und [777](https://www.boeing.com/commercial/777).
- [DB ICE 3neo](https://www.deutschebahn.com/de/Der-ICE-3neo-7032650), [JR Central – Tokaido Shinkansen](https://global.jr-central.co.jp/en/company/about_shinkansen/).
- [Yamaha U-Serie](https://de.yamaha.com/de/musical-instruments/pianos/products/upright-pianos/u-series/specs.html), [Apple iPhone 15](https://support.apple.com/de-at/111831), [MacBook Air M3](https://support.apple.com/de-at/118551), [EZB Euro-Münzen](https://www.ecb.europa.eu/euro/coins/common/html/index.de.html).

## Quellen für ausgewählte Referenzfragen

## Duell-Arena und Kartenmodus

Der Gastgeber wählt im Warteraum **Mix**, **Schätzen**, **Karten** oder **Sortieren**. Mix enthält etwa 50 % Schätz-, 25 % Karten- und 25 % Sortierrunden. Die 223 Kartenfragen verteilen sich über Deutschland, Europa und die Welt; der Server prüft die geographischen Koordinaten und berechnet die Luftlinie auf der Erdoberfläche (Haversine). Pins sind bis zur Auflösung geheim. Der kürzere Abstand gewinnt den Punkt. Die Karte funktioniert völlig offline, ohne Karten-API, Konto oder Schlüssel. Zoomen, Ziehen und Tastaturbedienung sind möglich. Stadtmittelpunkte und Landmarkenkoordinaten sind gerundete Referenzpunkte, keine amtlichen Vermessungsdaten.

### Karten und Bedienung

Die Spielkarte lädt [Ländergrenzen](https://github.com/topojson/world-atlas), [Flüsse](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) und [Schummerung](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/) von Natural Earth im Maßstab 1:50 Mio. aus den lokalen Spieldateien. Das Höhenrelief SR_50M wurde als WebP mit 5400 × 2700 Pixeln gespeichert. Die Flussläufe sind auf drei Nachkommastellen gerundet. Der Globus nutzt den kleineren Datensatz 1:110 Mio. Die Lizenz für World Atlas liegt unter `public/media/world-atlas-LICENSE.txt`.

Klick auf die Karte setzt den Pin. Ziehe ihn direkt zum Korrigieren. Mit dem Mausrad zoomst du um den Mauszeiger, durch Ziehen am Kartenhintergrund verschiebst du den Ausschnitt. Alternativ funktionieren Pfeiltasten und +/−. Bei der Auflösung stellt die Regie beide Tipps und das Ziel gemeinsam dar.

Im Sortierwerk kannst du die ganze Zeile greifen. Die übrigen Karten rücken während des Ziehens zur Seite. Loslassen übernimmt die Reihenfolge, Escape bricht ab. Mit Fokus auf dem Griff funktionieren die Pfeiltasten sowie Pos1 und Ende.

## Quick Sort – fünf Karten, 35 Sekunden

423 unterschiedliche Fünfer-Kombinationen aus 19 kuratierten Themenpools (Tiergewicht, Geburtsgewicht, Länge, Tempo, Fahrzeuge, Bauwerke, Himmelskörper, Alltagsgegenstände, Sport, Geografie und Zeitreise). Grundlage sind die bestehenden überprüften Referenzfragen; Einheiten werden intern normalisiert. Sehr nahe oder gleiche Vergleichswerte werden bei der Auswahl ausgeschlossen. Beide Spieler erhalten dieselbe zufällige Reihenfolge. Ziehen mit Maus/Finger (auf Touch am Griff), Auf-/Ab-Buttons oder Pfeiltasten am fokussierten Griff. Der eigene Entwurf bleibt bei einem Seiten-Reload erhalten; einloggen muss man vor Ende der 35 Sekunden.

Die zehn möglichen Paarvergleiche werden serverseitig gewertet. Ein vertauschtes Paar kostet einen Vergleich; die Reihenfolge mit mehr richtigen Paaren gewinnt den Rundenpunkt. Gleichstand gibt beiden einen Punkt, kein eingereichter Tipp keinen. Beim Reveal erscheinen die fünf korrekten Positionen nacheinander samt Referenzwerten, anschließend werden die Vergleichspunkte und die Abweichungen beider Reihenfolgen angezeigt. Die Werte und der Gegnertipp werden erst nach dem Reveal an die Browser gesendet.

Die Rundentypen sind unabhängig implementiert, sodass weitere Minispiele später ergänzt werden können. Tests: `node test-geo.js`, `node test-sort.js`, `node test.js`, `node test-ui.js`, `node test-audio.js`.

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
