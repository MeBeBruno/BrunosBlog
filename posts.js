window.BRUNO_BLOG_DATA = {
	site: {
		title: 'Brunos Blog',
		subtitle: 'Notizen, Analysen und Fundstücke zu Informatik, Gestaltung und Medien.',
		author: 'Bruno',
		language: 'de',
		baseUrl: 'https://benutzername.github.io/brunos-blog'
	},
	posts: [
		{
			slug: 'architektur-kleiner-webseiten-und-fehlende-bilder',
			title: 'Archäologie des statischen Dokuments: Über Langlebigkeit, Typografie und die Physik fehlender Bilder',
			deck: 'Warum eine schlichte Textdatei im Netz oft drei Jahrzehnte überdauert, während komplexe Plattformen still zerfallen – ein Praxistest für Semantik, Sonderformate und typografische Grenzfälle.',
			published: '2026-12-01T18:30:00+01:00',
			updated: '2026-12-01T20:15:00+01:00',
			section: 'Informatik & Medien',
			tags: ['Informatik', 'Typografie', 'Web-Archäologie', 'Medientheorie'],
			corrections: [
				{
					date: '2026-12-01T20:15:00+01:00',
					note: 'Präzisierung der Zeichensatz-Beispiele um isolierte bidirektionale Textabschnitte und Ergänzung des Abschnitts zu Archivformaten.'
				}
			],
			blocks: [
				{
					type: 'paragraph',
					text: 'Als Tim Berners-Lee Anfang der 1990er-Jahre die ersten {abbr:HTML|Hypertext Markup Language}-Dokumente am {abbr:CERN|Europäische Organisation für Kernforschung} veröffentlichte, lag ihre Stärke nicht in visueller Opulenz, sondern in radikaler Genügsamkeit. Ein Dokument, das auf der Struktur seiner Aussagen beruht, bleibt lesbar, selbst wenn Schriften fehlen, Bildschirme schmal sind oder der Server eines eingebetteten Mediums längst abgeschaltet wurde.[^1]'
				},
				{
					type: 'heading',
					level: 2,
					text: 'Wenn Referenzen ins Leere laufen: Medien-Grenzfälle'
				},
				{
					type: 'paragraph',
					text: 'Im journalistischen und wissenschaftlichen Publizieren ist der Verlust externer Assets kein theoretischer Ausnahmefall, sondern statistische Gewissheit ({lang:en|Link Rot}). Ein robustes Dokument darf beim Ausfall einer Grafik weder das Layout zerreißen noch den Sinnzusammenhang zerstören. Die folgenden vier Abbildungen verweisen bewusst auf nicht existierende Dateien in unterschiedlichen Formaten und Proportionen.'
				},
				{
					type: 'figure',
					src: 'medien/abbildung-01-speicherhierarchie.svg',
					alt: 'Schematisches Vektordiagramm einer dreistufigen Publikationsarchitektur: statische HTML-Dokumente als Fundament, semantische Metadaten (h-entry und Atom-XML) in der Mitte, optionale Darstellungsschicht an der Spitze.',
					caption: 'Abbildung 1: Referenzierte Vektorgrafik im SVG-Format mit automatischer Dunkelmodus-Anpassung (Datei absichtlich nicht vorhanden).',
					darkAdapt: 'invert'
				},
				{
					type: 'figure',
					src: 'medien/abbildung-02-panorama-datenband.avif',
					alt: 'Extrem breite Panorama-Aufnahme (Seitenverhältnis 32:5) eines magnetischen Archivbandes mit aufgedruckten Sektor-Markierungen aus dem Jahr 1994.',
					caption: 'Abbildung 2: Ultra-Breitbild-Referenz im AVIF-Format zur Prüfung extremer Seitenverhältnisse ohne horizontalen Seitenumbruch.'
				},
				{
					type: 'figure',
					src: 'medien/abbildung-03-scroll-protokoll-hochformat.webp',
					alt: 'Extrem hohes Hochformat-Diagramm (Seitenverhältnis 1:4) einer vertikalen HTTP-Anfragekette über mehrere Proxy-Knoten.',
					caption: 'Abbildung 3: Hochformat-Referenz im WebP-Format; bei realer Auslieferung wird die Höhe auf 72 svh begrenzt.'
				},
				{
					type: 'figure',
					src: 'medien/abbildung-04-archivscan-uncompressed.tiff',
					alt: 'Unkomprimierter 16-Bit-Rasterscan einer gedruckten Normseite der DIN 1450 zur Leserlichkeit von Schriften.',
					caption: 'Abbildung 4: Exotisches bzw. im Browser typischerweise nicht nativ darstellbares TIFF-Archivformat.'
				},
				{
					type: 'heading',
					level: 2,
					text: 'Typografische Belastungsprobe: Komposita, Hashes und Schriftsysteme'
				},
				{
					type: 'paragraph',
					text: 'Deutsche Fachsprache erzeugt zusammengesetzte Substantive wie Hypertextübertragungsprotokollzustandslosigkeitsdokumentationsrichtlinienentwurf, die schmale Smartphone-Spalten ohne automatische Silbentrennung sprengen würden. Gleichzeitig dürfen maschinenlesbare Zeichenketten wie eine kryptografische Prüfsumme oder eine überlange Archiv-Adresse (`https://archiv.example.org/dokumente/1991/cern/proposal/sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`) niemals mit künstlichen Bindestrichen verfälscht werden, müssen aber dennoch sauber umbrechen.'
				},
				{
					type: 'paragraph',
					text: 'Auch gemischte Leserichtungen stellen ein typisches Problem dar: Stehen arabische Ausdrücke wie {rtl:مرحبا بالعالم الرقمي} oder hebräische Begriffe wie {rtl:ארכיון אינטרנט} direkt neben deutschen Satzzeichen, verhindert erst die explizite Isolation via `<bdi>`, dass Klammern oder Punkte umspringen. Wissenschaftliche Kurzschreibweisen wie H{sub:2}O, 2{sup:64} − 1 oder asymptotische Laufzeiten in *O(n log n)* dürfen zudem den gleichmäßigen Zeilenabstand nicht aufreißen.'
				},
				{
					type: 'blockquote',
					text: 'Perfektion ist nicht dann erreicht, wenn man nichts mehr hinzufügen, sondern wenn man nichts mehr weglassen kann – im Web-Design gilt dies insbesondere für jedes überflüssige Kilobyte Übertragungsgewicht.',
					attribution: 'Frei nach Antoine de Saint-Exupéry, übertragen auf Web-Performance-Budgets'
				},
				{
					type: 'heading',
					level: 2,
					text: 'Sichere Darstellung von Quelltext und tabellarischen Daten'
				},
				{
					type: 'paragraph',
					text: 'Ein technisches Journal muss fremde Auszeichnungssprachen wörtlich zitieren können, ohne jemals ausführbaren Code einzuschleusen. Die folgende Zeichenkette wird vollständig über reine Textknoten gerendert und bleibt garantiert inert:'
				},
				{
					type: 'code',
					language: 'html',
					content: '<article class="h-entry">\n\t<h1 class="p-name">Reiner Text statt Skript-Injektion</h1>\n\t<script>window.alert(\'Darf niemals ausgeführt werden\');</script>\n</article>'
				},
				{
					type: 'table',
					caption: 'Tabelle 1: Vergleich typischer Publikationsarchitekturen hinsichtlich Wartungsaufwand und Langzeitstabilität.',
					headers: ['Architektur', 'Übertragungsgröße (Erstaufruf)', 'Externe Abhängigkeiten', 'Feed-Fähigkeit (XML)', 'Typische Halbwertszeit'],
					rows: [
						['Statisches HTML + Minimal-JS', '< 15 KB (unkomprimiert)', '0', 'Atom 1.0 / RSS 2.0 (nativ)', '> 20 Jahre'],
						['Static Site Generator (Build)', '30 – 150 KB', 'Node / Ruby / Go-Ökosystem', 'Per Plugin / Template', '5 – 10 Jahre'],
						['Datenbankgestütztes CMS', '400 KB – 2,5 MB', 'PHP, SQL, Themes, Plugins', 'Eingebaut, wartungsintensiv', '3 – 6 Jahre'],
						['Single-Page-Application-Framework', '500 KB – 4 MB', 'Bundler, Runtime, API-Server', 'Oft fehlend oder nachgerüstet', '2 – 4 Jahre']
					]
				},
				{
					type: 'divider'
				},
				{
					type: 'paragraph',
					text: 'Wer das offene Web als persönliches Notizbuch begreift, profitiert von einer Struktur, die auch ein einfacher Texteditor im Jahr 2046 noch ohne Fehlermeldung öffnen kann.[^2]'
				}
			],
			footnotes: [
				{
					id: '1',
					text: 'Die erste Webseite des CERN von 1991 ist bis heute unverändert abrufbar und demonstriert die Beständigkeit semantischer Hypertext-Dokumente.',
					url: 'https://info.cern.ch/hypertext/WWW/TheProject.html'
				},
				{
					id: '2',
					text: 'Das Atom Syndication Format ist in RFC 4287 standardisiert und bildet gemeinsam mit Microformats2 (h-entry) das Rückgrat unabhängiger News-Reader.'
				}
			]
		},
		{
			slug: 'notiz-zu-xml-feeds-und-entschleunigtem-lesen',
			title: 'Kurze Notiz zu XML-Feeds und ruhigem Lesen',
			deck: 'Warum das Abonnieren einer statischen Atom-Datei noch immer das präziseste Werkzeug gegen algorithmische Aufmerksamkeitsökonomie bleibt.',
			published: '2026-11-24T09:15:00+01:00',
			section: 'Medienpraxis',
			tags: ['Medientheorie', 'Web-Archäologie'],
			blocks: [
				{
					type: 'paragraph',
					text: 'Ein Feed-Reader stellt eine einfache Frage: *Gibt es seit meinem letzten Besuch einen neuen Eintrag?* Keine Benachrichtigungspunkte, keine empfohlene Verweildauer, keine stillschweigende Umsortierung der Chronologie.'
				},
				{
					type: 'paragraph',
					text: 'Für kleine persönliche Webseiten genügt eine einzige Datei (`feed.xml`), um von klassischen News-Tickern, mobilen Lese-Apps und wissenschaftlichen Aggregatoren fehlerfrei eingelesen zu werden.'
				}
			]
		}
	]
};