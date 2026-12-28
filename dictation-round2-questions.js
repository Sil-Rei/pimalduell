'use strict';

const blocks = `Die Wärmebildkamera zeigte einen merkwürdigen Umriss neben dem Sicherungskasten.
Obwohl der Zug längst abgefahren war, behielt die Schaffnerin ihre Durchsage im Kopf.
Am nächsten Morgen fand jemand einen durchnässten Wollschal hinter der Bushaltestelle.
Die Großmutter nähte den abgerissenen Knopf mit einem Stück gezwirntem Garn fest.
Draußen schlug der Wind das Gartentor auf, drinnen fiel ein Bilderrahmen von der Wand.
Niemand wusste, ob der Rasenmäher tatsächlich kaputt war oder bloß keinen Treibstoff mehr hatte.
Beim Abschied steckte ihr der Nachbar ein zerknittertes Päckchen mit Blumensamen zu.
Das unangekündigte Klingeln unterbrach die stillschweigende Übereinkunft zwischen den beiden Geschwistern.
Irgendjemand hatte die Streichholzschachtel aus Versehen im Gewürzregal abgelegt.
Die zuversichtliche Bewerberin entdeckte erst am Empfang den Fettfleck auf ihrem Ärmel.
Der Schiedsrichter bemerkte die unzulässige Auswechslung erst kurz vor dem Abpfiff.
Nach dem Auftritt zog ein unerklärlicher Pfefferminzgeruch durch die Garderobe.
Der Schlüssel drehte sich zwar widerstandslos, doch die Schublade blieb verschlossen.
Auf dem Couchtisch lag eine frisch gedruckte Broschüre über ungewöhnliche Zimmerpflanzen.
Mitten im Schneegestöber versuchte der Hausmeister, die widerspenstige Tür aufzustemmen.
Sie schrieb die Lieferanschrift auf einen Notizzettel und klebte ihn an die Fensterscheibe.
Der ausgeschilderte Fußweg führte an einer überraschend hohen Lärmschutzwand entlang.
Für den Ausflug waren ausreichend Trinkwasser und eine wetterfeste Jacke vorgesehen.
Das allmähliche Verstummen der Lautsprecher fiel zuerst einem aufmerksamen Zuschauer auf.
Unser misslungener Versuch kostete uns zwei Stunden und ein halbes Glas Aprikosenmarmelade.
Vor lauter Vorfreude vergaß der Auszubildende, die Gebrauchsanweisung vollständig durchzulesen.
Die Schulklasse musste auf der gegenüberliegenden Straßenseite auf den Ersatzbus warten.
Beim Zusammenräumen entdeckte der Regisseur zwei unbenutzte Eintrittskarten zwischen den Requisiten.
Entgegen der Wettervorhersage blieb der niedrige Wolkenvorhang bis zum Sonnenuntergang geschlossen.
#
Die Geophysikerin entzifferte die seismografische Aufzeichnung trotz eines beträchtlichen Signalrauschens.
Das unvermeidliche Missverständnis beruhte auf einer mehrdeutigen Formulierung in der Ausschreibung.
Ein exzentrischer Mäzen stiftete der Sammlung ein überraschend gut erhaltenes Renaissanceporträt.
In der Vitrine zersetzte sich die spröde Zelluloidfolie, ohne dass jemand den Vorgang bemerkte.
Auf dem alten Pergament konnte die Paläografin mehrere übereinanderliegende Textschichten unterscheiden.
Die Sachverständige beanstandete die unzureichende Dokumentation der Flüssigkeitsentnahme.
Das rhythmische Pulsieren der Vakuumpumpe irritierte die Praktikantin bei der Versuchsreihe.
Die Archivarin untersuchte die wellenförmige Verfärbung am Einband des mittelalterlichen Manuskripts.
Für die Rekonstruktion des ursprünglichen Farbtons benötigte der Restaurator eine mikroskopische Probe.
Der Zwischenbericht erwähnte eine ungewöhnliche Konzentration winziger Quarzkristalle in der Sedimentschicht.
Die Dramaturgin ergänzte das Vorwort um eine kurze Erläuterung zur Entstehungsgeschichte.
Aufgrund der unerwarteten Asymmetrie verwarf die Architektin die vorläufige Fassadenzeichnung.
Unter der Lupe zeigte sich eine schlecht kaschierte Beschädigung an der vergoldeten Kartusche.
Die keramische Auskleidung verhinderte, dass sich der Schmelztiegel bei großer Hitze verformte.
Beim Sortieren stieß der Numismatiker auf eine außergewöhnlich scharf geprägte Silbermünze.
Das vermeintlich unverwüstliche Akkordeon verstummte nach einem Sturz auf die gepflasterte Auffahrt.
Der Bevollmächtigte verlangte einen vollständigen Nachweis über die zweckgebundene Rückerstattung.
Erst die chromatografische Untersuchung bestätigte den Verdacht auf eine unbeabsichtigte Verunreinigung.
Die Gutachterin entdeckte einen gravierenden Widerspruch zwischen den Messergebnissen und der Schlussfolgerung.
Ohne zusätzliche Stichproben ließ sich die außergewöhnlich gleichmäßige Verteilung kaum nachvollziehen.
Das improvisierte Gegengewicht verschob den Schwerpunkt des schiefen Bühnenpodests geringfügig nach hinten.
Während der Renovierung wurde im Mauerwerk ein zugemauerter Lüftungsschacht mit verschlissener Auskleidung entdeckt.
Der eigens angefertigte Schutzumschlag ließ sich ausschließlich mit einem schmalen Magnetverschluss öffnen.
Vor dem entscheidenden Durchlauf kontrollierte der gewissenhafte Techniker die Eichmarkierungen auf dem Glaszylinder.`.split('\n#\n');
module.exports = blocks.flatMap((block,i)=>block.split('\n').map(answer=>({answer,difficulty:i===0?'spelling':'advanced'})));
