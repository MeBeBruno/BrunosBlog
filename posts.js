window.BRUNO_BLOG_DATA = {
	site: {
		title: 'Brunos Blog',
		subtitle: 'Brunos Blog',
		author: 'Bruno',
		language: 'de',
		baseUrl: 'https://mebebruno.github.io/BrunosBlog'
	},
	posts: [
		{
			slug: 'wenn-das-geigensolo-so-verfickt-geil-ist-dass-du-dich-in-einen-zwiebelring-verwandelst',
			title: '„Wenn das Geigensolo so verfickt geil ist, dass du dich in einen Zwiebelring verwandelst“',
			published: '2026-12-02T15:35:00+01:00',
			section: 'Spaß',
			tags: ['Meme', 'Mittelalter', 'Hyperflexibilität'],
			blocks: [
				{
					type: 'figure',
					src: 'medien/Geigensolo.svg',
					alt: 'Wenn das Geigensolo so verfickt geil ist, dass du dich in einen Zwiebelring verwandelst',
					caption: '[^1]'
				}
			],
			footnotes: [
				{
					id: '1',
					text: '',
					url: 'https://www.medievalmemes.org/swirl'
				}
			]
		},
		{
			slug: 'i-hate-chess',
			title: '„I hate chess“',
			published: '2026-12-04T19:06:00+01:00',
			section: 'Spaß',
			tags: ['Meme', 'Schach', 'Bobby Fischer'],
			blocks: [
				{
					type: 'blockquote',
					text: '“In the early 1970s, photographer Harry Benson followed Bobby Fischer as his photographer. He photographed him at the 1972 World Chess Championship, which Fischer won. In one photograph from the event, Fischer is seen looking exhausted, sitting against a wall under a blackboard. Benson has been quoted as saying, ‘I got along with Bobby Fischer because I knew nothing about chess. Bobby thought anyone who knew about chess was a moron.’”',
					attribution: 'Know Your Meme',
					cite: 'https://knowyourmeme.com/memes/i-hate-chess'
				},
				{
					type: 'figure',
					src: 'medien/I_hate_chess.svg',
					alt: '“I hate chess”',
					caption: '[^1]'
				}
			],
			footnotes: [
				{
					id: '1',
					text: '',
					url: 'https://aphelis.net/bobby-fischer-against-the-world-liz-garbus-2011/'
				}
			]
		},
		{
			slug: 'ein-jahr-snb',
			title: 'Ein Jahr SnB!',
			published: '2026-07-01T00:00:00+02:00',
			updated: '2026-12-04T19:09:00+01:00',
			section: 'Persönliches',
			tags: ['Beziehung', 'Samma', 'Jahrestag'],
			blocks: [
				{
					type: 'paragraph',
					text: 'Nun sind wir schon *ein* Jahr zusammen. Ich habe echt schöne Momente mit dir erlebt Samma. Ich lieeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee…eeeeeeeeeeeeeebe dich!'
				},
				{
					type: 'code',
					language: 'py',
					content: 'for message in range(1000):\n    print("Ich liebe dich!")'
				}
			]
		},
	]
};
