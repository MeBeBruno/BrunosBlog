(() => {
	'use strict';

	const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
	const WORDS_PER_MINUTE = 220;
	const PANORAMA_ASPECT_RATIO = 2.6;
	const TALL_ASPECT_RATIO = 0.55;
	const PIXEL_ART_MAX_WIDTH = 160;

	function normalizeText(value, fallbackText) {
		if (typeof value !== 'string') {
			return fallbackText;
		}
		const trimmed = value.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
		return trimmed.length > 0 ? trimmed : fallbackText;
	}

	function parseIsoDate(dateString) {
		if (typeof dateString !== 'string' || dateString.trim().length === 0) {
			return null;
		}
		const parsed = new Date(dateString);
		return Number.isNaN(parsed.getTime()) ? null : parsed;
	}

	function formatCompactDate(dateString) {
		const date = parseIsoDate(dateString);
		if (!date) {
			return 'Ohne Datum';
		}
		const year = String(date.getFullYear());
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	function formatLongDate(dateString) {
		const date = parseIsoDate(dateString);
		if (!date) {
			return 'Ohne Datum';
		}
		return new Intl.DateTimeFormat('de-DE', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		}).format(date);
	}

	function isSafeUrl(rawUrl) {
		if (typeof rawUrl !== 'string') {
			return false;
		}
		const candidate = rawUrl.trim();
		if (candidate.length === 0) {
			return false;
		}
		if (candidate.startsWith('#') || candidate.startsWith('/') || candidate.startsWith('./') || candidate.startsWith('../')) {
			return true;
		}
		if (!candidate.includes(':')) {
			return true;
		}
		try {
			const parsed = new URL(candidate);
			return SAFE_URL_PROTOCOLS.has(parsed.protocol);
		} catch {
			return false;
		}
	}

	function extractFileExtension(filePath) {
		if (typeof filePath !== 'string') {
			return 'UNBEKANNT';
		}
		const cleanPath = filePath.split('?')[0].split('#')[0];
		const lastDotIndex = cleanPath.lastIndexOf('.');
		if (lastDotIndex === -1 || lastDotIndex === cleanPath.length - 1) {
			return 'DATEI';
		}
		return cleanPath.slice(lastDotIndex + 1).toUpperCase().slice(0, 12);
	}

	function escapeXml(value) {
		return String(value)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&apos;');
	}

	function stripInlineMarkup(text) {
		if (typeof text !== 'string') {
			return '';
		}
		return text
			.replace(/`([^`\n]+)`/g, '$1')
			.replace(/\[\^([a-zA-Z0-9_-]+)\]/g, '')
			.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
			.replace(/\{(?:rtl|ltr|sub|sup):([^}]+)\}/g, '$1')
			.replace(/\{(?:lang|abbr):[^|}]+\|([^}]+)\}/g, '$1')
			.replace(/\*\*([^*\n]+)\*\*/g, '$1')
			.replace(/\*([^*\n]+)\*/g, '$1');
	}

	function countWordsInPost(post) {
		const parts = [post.title, post.deck];
		for (const block of post.blocks) {
			if (typeof block.text === 'string') {
				parts.push(stripInlineMarkup(block.text));
			}
			if (typeof block.caption === 'string') {
				parts.push(stripInlineMarkup(block.caption));
			}
			if (Array.isArray(block.items)) {
				for (const item of block.items) {
					parts.push(stripInlineMarkup(item));
				}
			}
			if (Array.isArray(block.rows)) {
				for (const row of block.rows) {
					if (Array.isArray(row)) {
						parts.push(row.join(' '));
					}
				}
			}
		}
		const combined = parts.filter(Boolean).join(' ').trim();
		if (combined.length === 0) {
			return 0;
		}
		return combined.split(/\s+/).length;
	}

	function calculateReadingMinutes(wordCount) {
		return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
	}

	function validateAndNormalizeBlogData(rawData) {
		if (!rawData || typeof rawData !== 'object') {
			throw new Error('Die Beitragsdatei (posts.js) konnte nicht geladen werden oder ist fehlerhaft.');
		}
		const siteSource = rawData.site && typeof rawData.site === 'object' ? rawData.site : {};
		const site = {
			title: normalizeText(siteSource.title, 'Brunos Blog'),
			subtitle: normalizeText(siteSource.subtitle, 'Blog'),
			author: normalizeText(siteSource.author, 'Bruno'),
			language: normalizeText(siteSource.language, 'de'),
			baseUrl: normalizeText(siteSource.baseUrl, '').replace(/\/+$/, '')
		};

		const rawPosts = Array.isArray(rawData.posts) ? rawData.posts : [];
		const seenSlugs = new Set();
		const posts = [];

		for (let index = 0; index < rawPosts.length; index += 1) {
			const entry = rawPosts[index];
			if (!entry || typeof entry !== 'object' || entry.draft === true) {
				continue;
			}
			const baseSlug = normalizeText(entry.slug, `beitrag-${index + 1}`);
			const uniqueSlug = seenSlugs.has(baseSlug) ? `${baseSlug}-${index + 1}` : baseSlug;
			seenSlugs.add(uniqueSlug);

			const tags = Array.isArray(entry.tags)
				? [...new Set(entry.tags.map((tag) => normalizeText(tag, '')).filter(Boolean))]
				: [];

			const blocks = Array.isArray(entry.blocks) ? entry.blocks : [];
			const corrections = Array.isArray(entry.corrections) ? entry.corrections : [];
			const footnotes = Array.isArray(entry.footnotes) ? entry.footnotes : [];

			const normalizedPost = {
				slug: uniqueSlug,
				title: normalizeText(entry.title, 'Ohne Titel'),
				deck: normalizeText(entry.deck, ''),
				published: normalizeText(entry.published, ''),
				updated: normalizeText(entry.updated, ''),
				section: normalizeText(entry.section, ''),
				tags,
				blocks,
				corrections,
				footnotes
			};
			normalizedPost.wordCount = countWordsInPost(normalizedPost);
			normalizedPost.readingMinutes = calculateReadingMinutes(normalizedPost.wordCount);
			posts.push(normalizedPost);
		}

		posts.sort((firstPost, secondPost) => {
			const firstTime = parseIsoDate(firstPost.published)?.getTime() ?? 0;
			const secondTime = parseIsoDate(secondPost.published)?.getTime() ?? 0;
			return secondTime - firstTime;
		});

		return { site, posts };
	}

	function collectAllTags(posts) {
		const counts = new Map();
		for (const post of posts) {
			for (const tag of post.tags) {
				counts.set(tag, (counts.get(tag) ?? 0) + 1);
			}
		}
		return [...counts.entries()].sort((first, second) => first[0].localeCompare(second[0], 'de'));
	}

	function renderInlineText(text) {
		const fragment = document.createDocumentFragment();
		if (typeof text !== 'string' || text.length === 0) {
			return fragment;
		}

		const tokenPattern = /`([^`\n]+)`|\[\^([a-zA-Z0-9_-]+)\]|\[([^\]]+)\]\(([^)\s]+)\)|\{(rtl|ltr|sub|sup):([^}]+)\}|\{(lang|abbr):([^|}]+)\|([^}]+)\}|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
		let lastIndex = 0;
		let match = tokenPattern.exec(text);

		while (match !== null) {
			if (match.index > lastIndex) {
				fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
			}

			if (match[1] !== undefined) {
				const codeElement = document.createElement('code');
				codeElement.textContent = match[1];
				fragment.appendChild(codeElement);
			} else if (match[2] !== undefined) {
				const supElement = document.createElement('sup');
				const linkElement = document.createElement('a');
				linkElement.className = 'footnote-ref';
				linkElement.href = `#fn-${encodeURIComponent(match[2])}`;
				linkElement.id = `fnref-${match[2]}`;
				linkElement.setAttribute('aria-label', `Fußnote ${match[2]}`);
				linkElement.textContent = match[2];
				supElement.appendChild(linkElement);
				fragment.appendChild(supElement);
			} else if (match[3] !== undefined && match[4] !== undefined) {
				if (isSafeUrl(match[4])) {
					const linkElement = document.createElement('a');
					linkElement.href = match[4];
					linkElement.textContent = match[3];
					if (/^https?:\/\//i.test(match[4])) {
						linkElement.rel = 'noopener noreferrer';
					}
					fragment.appendChild(linkElement);
				} else {
					fragment.appendChild(document.createTextNode(match[3]));
				}
			} else if (match[5] !== undefined && match[6] !== undefined) {
				const directive = match[5];
				const content = match[6];
				if (directive === 'rtl' || directive === 'ltr') {
					const bdiElement = document.createElement('bdi');
					bdiElement.dir = directive;
					bdiElement.textContent = content;
					fragment.appendChild(bdiElement);
				} else if (directive === 'sub' || directive === 'sup') {
					const scriptElement = document.createElement(directive);
					scriptElement.textContent = content;
					fragment.appendChild(scriptElement);
				}
			} else if (match[7] !== undefined && match[8] !== undefined && match[9] !== undefined) {
				const directive = match[7];
				if (directive === 'lang') {
					const spanElement = document.createElement('span');
					spanElement.lang = match[8];
					spanElement.textContent = match[9];
					fragment.appendChild(spanElement);
				} else if (directive === 'abbr') {
					const abbrElement = document.createElement('abbr');
					abbrElement.title = match[9];
					abbrElement.textContent = match[8];
					fragment.appendChild(abbrElement);
				}
			} else if (match[10] !== undefined) {
				const strongElement = document.createElement('strong');
				strongElement.textContent = match[10];
				fragment.appendChild(strongElement);
			} else if (match[11] !== undefined) {
				const emElement = document.createElement('em');
				emElement.textContent = match[11];
				fragment.appendChild(emElement);
			}

			lastIndex = tokenPattern.lastIndex;
			match = tokenPattern.exec(text);
		}

		if (lastIndex < text.length) {
			fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
		}

		return fragment;
	}

	function createMediaFallbackNode(sourcePath, altText, formatLabel) {
		const fallbackBox = document.createElement('div');
		fallbackBox.className = 'media-fallback';
		fallbackBox.setAttribute('role', 'img');
		fallbackBox.setAttribute('aria-label', altText);

		const labelElement = document.createElement('p');
		labelElement.className = 'media-fallback-label';
		labelElement.textContent = `Medienobjekt nicht verfügbar · ${formatLabel}`;
		fallbackBox.appendChild(labelElement);

		const altElement = document.createElement('p');
		altElement.className = 'media-fallback-alt';
		altElement.textContent = altText;
		fallbackBox.appendChild(altElement);

		if (sourcePath) {
			const sourceElement = document.createElement('p');
			sourceElement.className = 'media-fallback-source';
			sourceElement.textContent = `Quelle: ${sourcePath}`;
			fallbackBox.appendChild(sourceElement);
		}

		return fallbackBox;
	}

	function renderFigureBlock(block) {
		const figureElement = document.createElement('figure');
		figureElement.className = 'media-figure';

		const frameElement = document.createElement('div');
		frameElement.className = 'media-frame';

		if (block.darkAdapt === 'invert' || block.darkAdapt === 'paper') {
			frameElement.dataset.darkAdapt = block.darkAdapt;
		}

		const sourcePath = normalizeText(block.src, '');
		const altText = normalizeText(block.alt, 'Keine Bildbeschreibung hinterlegt.');
		const formatLabel = extractFileExtension(sourcePath);

		if (!sourcePath || !isSafeUrl(sourcePath)) {
			frameElement.appendChild(createMediaFallbackNode(sourcePath, altText, formatLabel));
		} else if (block.mediaType === 'audio' || block.mediaType === 'video') {
			const mediaElement = document.createElement(block.mediaType);
			mediaElement.controls = true;
			mediaElement.preload = 'metadata';
			mediaElement.src = sourcePath;
			mediaElement.addEventListener('error', () => {
				frameElement.replaceChildren(createMediaFallbackNode(sourcePath, altText, formatLabel));
			}, { once: true });
			frameElement.appendChild(mediaElement);
		} else {
			const imageElement = document.createElement('img');
			imageElement.alt = altText;
			imageElement.loading = 'lazy';
			imageElement.decoding = 'async';

			let hasSettled = false;

			const handleFailure = () => {
				if (hasSettled) {
					return;
				}
				hasSettled = true;
				frameElement.replaceChildren(createMediaFallbackNode(sourcePath, altText, formatLabel));
			};

			const handleSuccess = () => {
				if (hasSettled) {
					return;
				}
				hasSettled = true;
				const width = imageElement.naturalWidth;
				const height = imageElement.naturalHeight;
				if (width > 0 && height > 0) {
					const ratio = width / height;
					if (ratio >= PANORAMA_ASPECT_RATIO) {
						frameElement.dataset.orientation = 'panorama';
						frameElement.tabIndex = 0;
						frameElement.setAttribute('aria-label', `Breitbildansicht, horizontal scrollbar: ${altText}`);
					} else if (ratio <= TALL_ASPECT_RATIO) {
						frameElement.dataset.orientation = 'tall';
					}
					if (width <= PIXEL_ART_MAX_WIDTH && formatLabel !== 'SVG') {
						frameElement.dataset.pixelated = 'true';
					}
				}
			};

			imageElement.addEventListener('error', handleFailure, { once: true });
			imageElement.addEventListener('load', handleSuccess, { once: true });
			imageElement.src = sourcePath;

			if (imageElement.complete && imageElement.naturalWidth > 0) {
				handleSuccess();
			}

			frameElement.appendChild(imageElement);
		}

		figureElement.appendChild(frameElement);

		const captionText = normalizeText(block.caption, '');
		if (captionText) {
			const captionElement = document.createElement('figcaption');
			captionElement.appendChild(renderInlineText(captionText));
			figureElement.appendChild(captionElement);
		}

		return figureElement;
	}

	function renderTableBlock(block) {
		const wrapper = document.createElement('div');
		wrapper.className = 'table-scroll';
		wrapper.tabIndex = 0;
		wrapper.setAttribute('role', 'region');
		wrapper.setAttribute('aria-label', normalizeText(block.caption, 'Datentabelle'));

		const tableElement = document.createElement('table');

		if (block.caption) {
			const captionElement = document.createElement('caption');
			captionElement.appendChild(renderInlineText(block.caption));
			tableElement.appendChild(captionElement);
		}

		if (Array.isArray(block.headers) && block.headers.length > 0) {
			const theadElement = document.createElement('thead');
			const headerRow = document.createElement('tr');
			for (const headerText of block.headers) {
				const thElement = document.createElement('th');
				thElement.scope = 'col';
				thElement.appendChild(renderInlineText(String(headerText)));
				headerRow.appendChild(thElement);
			}
			theadElement.appendChild(headerRow);
			tableElement.appendChild(theadElement);
		}

		if (Array.isArray(block.rows) && block.rows.length > 0) {
			const tbodyElement = document.createElement('tbody');
			for (const row of block.rows) {
				if (!Array.isArray(row)) {
					continue;
				}
				const trElement = document.createElement('tr');
				row.forEach((cellValue, columnIndex) => {
					const cellElement = document.createElement(columnIndex === 0 ? 'th' : 'td');
					if (columnIndex === 0) {
						cellElement.scope = 'row';
					}
					cellElement.appendChild(renderInlineText(String(cellValue)));
					trElement.appendChild(cellElement);
				});
				tbodyElement.appendChild(trElement);
			}
			tableElement.appendChild(tbodyElement);
		}

		wrapper.appendChild(tableElement);
		return wrapper;
	}

	function renderContentBlock(block) {
		if (!block || typeof block !== 'object') {
			return null;
		}

		switch (block.type) {
			case 'paragraph': {
				const paragraphElement = document.createElement('p');
				paragraphElement.appendChild(renderInlineText(normalizeText(block.text, '')));
				return paragraphElement;
			}
			case 'heading': {
				const clampedLevel = Math.min(4, Math.max(2, Number(block.level) || 2));
				const headingElement = document.createElement(`h${clampedLevel}`);
				headingElement.appendChild(renderInlineText(normalizeText(block.text, '')));
				return headingElement;
			}
			case 'blockquote': {
				const quoteElement = document.createElement('blockquote');
				if (block.cite && isSafeUrl(block.cite)) {
					quoteElement.cite = block.cite;
				}
				const textParagraph = document.createElement('p');
				textParagraph.appendChild(renderInlineText(normalizeText(block.text, '')));
				quoteElement.appendChild(textParagraph);
				if (block.attribution) {
					const footerElement = document.createElement('footer');
					footerElement.appendChild(renderInlineText(block.attribution));
					quoteElement.appendChild(footerElement);
				}
				return quoteElement;
			}
			case 'code': {
				const preElement = document.createElement('pre');
				preElement.tabIndex = 0;
				const codeElement = document.createElement('code');
				if (block.language) {
					codeElement.dataset.language = String(block.language);
				}
				codeElement.textContent = typeof block.content === 'string' ? block.content : '';
				preElement.appendChild(codeElement);
				return preElement;
			}
			case 'list': {
				const listElement = document.createElement(block.ordered ? 'ol' : 'ul');
				const items = Array.isArray(block.items) ? block.items : [];
				for (const itemText of items) {
					const itemElement = document.createElement('li');
					itemElement.appendChild(renderInlineText(String(itemText)));
					listElement.appendChild(itemElement);
				}
				return listElement;
			}
			case 'figure':
				return renderFigureBlock(block);
			case 'table':
				return renderTableBlock(block);
			case 'divider':
				return document.createElement('hr');
			default:
				return null;
		}
	}

	function createTagListElement(tags) {
		const listElement = document.createElement('ul');
		listElement.className = 'tag-list';
		listElement.setAttribute('aria-label', 'Schlagwörter');

		for (const tag of tags) {
			const itemElement = document.createElement('li');
			const linkElement = document.createElement('a');
			linkElement.className = 'tag-link p-category';
			linkElement.href = `index.html?tag=${encodeURIComponent(tag)}`;
			linkElement.textContent = tag;
			itemElement.appendChild(linkElement);
			listElement.appendChild(itemElement);
		}
		return listElement;
	}

	function createNoticeElement(titleText, messageText, linkHref, linkLabel) {
		const container = document.createElement('div');
		container.className = 'notice-box';
		container.setAttribute('role', 'status');

		if (titleText) {
			const heading = document.createElement('h1');
			heading.textContent = titleText;
			container.appendChild(heading);
		}

		const paragraph = document.createElement('p');
		paragraph.textContent = messageText;
		container.appendChild(paragraph);

		if (linkHref && linkLabel) {
			const actionParagraph = document.createElement('p');
			const linkElement = document.createElement('a');
			linkElement.href = linkHref;
			linkElement.textContent = linkLabel;
			actionParagraph.appendChild(linkElement);
			container.appendChild(actionParagraph);
		}

		return container;
	}

	function buildPostPlainHtmlSummary(post) {
		const htmlParts = [];
		if (post.deck) {
			htmlParts.push(`<p><em>${escapeXml(stripInlineMarkup(post.deck))}</em></p>`);
		}
		for (const block of post.blocks) {
			if (block.type === 'paragraph' && block.text) {
				htmlParts.push(`<p>${escapeXml(stripInlineMarkup(block.text))}</p>`);
			} else if (block.type === 'heading' && block.text) {
				const level = Math.min(4, Math.max(2, Number(block.level) || 2));
				htmlParts.push(`<h${level}>${escapeXml(stripInlineMarkup(block.text))}</h${level}>`);
			} else if (block.type === 'blockquote' && block.text) {
				htmlParts.push(`<blockquote><p>${escapeXml(stripInlineMarkup(block.text))}</p></blockquote>`);
			} else if (block.type === 'code' && block.content) {
				htmlParts.push(`<pre><code>${escapeXml(block.content)}</code></pre>`);
			} else if (block.type === 'figure' && block.alt) {
				const caption = block.caption ? ` – ${stripInlineMarkup(block.caption)}` : '';
				htmlParts.push(`<p>[Abbildung: ${escapeXml(block.alt)}${escapeXml(caption)}]</p>`);
			}
		}
		return htmlParts.join('\n');
	}

	function resolveAbsoluteUrl(baseUrl, relativePath) {
		if (!baseUrl) {
			return relativePath;
		}
		return `${baseUrl}/${relativePath.replace(/^\/+/, '')}`;
	}

	function generateRssXml(blogData) {
		const { site, posts } = blogData;
		const siteUrl = resolveAbsoluteUrl(site.baseUrl, 'index.html');
		const feedUrl = resolveAbsoluteUrl(site.baseUrl, 'rss.xml');

		const itemsXml = posts.map((post) => {
			const postUrl = resolveAbsoluteUrl(site.baseUrl, `artikel.html?slug=${encodeURIComponent(post.slug)}`);
			const pubDate = (parseIsoDate(post.published) ?? new Date()).toUTCString();
			const categoriesXml = post.tags
				.map((tag) => `\t\t\t<category>${escapeXml(tag)}</category>`)
				.join('\n');
			return [
				'\t\t<item>',
				`\t\t\t<title>${escapeXml(post.title)}</title>`,
				`\t\t\t<link>${escapeXml(postUrl)}</link>`,
				`\t\t\t<guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
				`\t\t\t<pubDate>${escapeXml(pubDate)}</pubDate>`,
				categoriesXml,
				`\t\t\t<description>${escapeXml(stripInlineMarkup(post.deck || post.title))}</description>`,
				'\t\t</item>'
			].filter(Boolean).join('\n');
		}).join('\n');

		return [
			'<?xml version="1.0" encoding="utf-8"?>',
			'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
			'\t<channel>',
			`\t\t<title>${escapeXml(site.title)}</title>`,
			`\t\t<link>${escapeXml(siteUrl)}</link>`,
			`\t\t<description>${escapeXml(site.subtitle)}</description>`,
			`\t\t<language>${escapeXml(site.language)}</language>`,
			`\t\t<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
			itemsXml,
			'\t</channel>',
			'</rss>'
		].join('\n');
	}

	function generateJsonFeed(blogData) {
		const { site, posts } = blogData;
		const payload = {
			version: 'https://jsonfeed.org/version/1.1',
			title: site.title,
			description: site.subtitle,
			language: site.language,
			home_page_url: resolveAbsoluteUrl(site.baseUrl, 'index.html'),
			feed_url: resolveAbsoluteUrl(site.baseUrl, 'feed.json'),
			authors: [{ name: site.author }],
			items: posts.map((post) => {
				const url = resolveAbsoluteUrl(site.baseUrl, `artikel.html?slug=${encodeURIComponent(post.slug)}`);
				return {
					id: url,
					url,
					title: post.title,
					summary: stripInlineMarkup(post.deck),
					content_html: buildPostPlainHtmlSummary(post),
					date_published: parseIsoDate(post.published)?.toISOString(),
					date_modified: parseIsoDate(post.updated || post.published)?.toISOString(),
					tags: post.tags
				};
			})
		};
		return JSON.stringify(payload, null, '\t');
	}

	function renderFeedExportPanel(panelElement, blogData, format) {
		const normalizedFormat = format.toLowerCase();
		const generators = {
			rss: { filename: 'rss.xml', mime: 'application/rss+xml', content: generateRssXml(blogData) },
			json: { filename: 'feed.json', mime: 'application/feed+json', content: generateJsonFeed(blogData) }
		};
		const selected = generators[normalizedFormat] ?? generators.atom;

		panelElement.hidden = false;
		panelElement.replaceChildren();

		const heading = document.createElement('h2');
		heading.textContent = `Feed-Export (${selected.filename})`;
		panelElement.appendChild(heading);

		const info = document.createElement('p');
		info.textContent = 'Aktualisierte Feed-Datei für GitHub Pages herunterladen oder kopieren und im Repository speichern.';
		panelElement.appendChild(info);

		const textarea = document.createElement('textarea');
		textarea.readOnly = true;
		textarea.value = selected.content;
		textarea.setAttribute('aria-label', `Generierter Inhalt für ${selected.filename}`);
		panelElement.appendChild(textarea);

		const actions = document.createElement('div');
		actions.className = 'export-actions';

		const downloadButton = document.createElement('button');
		downloadButton.type = 'button';
		downloadButton.className = 'tag-button';
		downloadButton.textContent = `${selected.filename} herunterladen`;
		downloadButton.addEventListener('click', () => {
			const blob = new Blob([selected.content], { type: `${selected.mime};charset=utf-8` });
			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = objectUrl;
			link.download = selected.filename;
			link.click();
			URL.revokeObjectURL(objectUrl);
		});
		actions.appendChild(downloadButton);

		const closeLink = document.createElement('a');
		closeLink.className = 'tag-button';
		closeLink.href = 'index.html';
		closeLink.textContent = 'Schließen';
		actions.appendChild(closeLink);

		panelElement.appendChild(actions);
	}

	function renderIndexPage(blogData) {
		const tagBarElement = document.getElementById('tag-filter');
		const statusElement = document.getElementById('filter-status');
		const listElement = document.getElementById('post-list');
		const exportPanelElement = document.getElementById('feed-export-panel');

		if (!listElement || !tagBarElement) {
			return;
		}

		const params = new URLSearchParams(window.location.search);
		const exportFormat = params.get('feed-export');
		if (exportFormat && exportPanelElement) {
			renderFeedExportPanel(exportPanelElement, blogData, exportFormat);
		}

		const allTags = collectAllTags(blogData.posts);

		const getActiveTagFromUrl = () => {
			const queryTag = new URLSearchParams(window.location.search).get('tag');
			if (!queryTag) {
				return null;
			}
			const matched = allTags.find(([tag]) => tag.toLowerCase() === queryTag.trim().toLowerCase());
			return matched ? matched[0] : queryTag.trim();
		};

		const renderFilteredPosts = (activeTag, updateHistory) => {
			if (updateHistory && window.location.protocol !== 'file:') {
				const targetUrl = activeTag
					? `index.html?tag=${encodeURIComponent(activeTag)}`
					: 'index.html';
				window.history.pushState({ tag: activeTag }, '', targetUrl);
			}

			tagBarElement.replaceChildren();
			if (allTags.length > 0) {
				const allButton = document.createElement('button');
				allButton.type = 'button';
				allButton.className = 'tag-button';
				allButton.setAttribute('aria-pressed', String(activeTag === null));
				allButton.textContent = `Alle (${blogData.posts.length})`;
				allButton.addEventListener('click', () => renderFilteredPosts(null, true));
				tagBarElement.appendChild(allButton);

				for (const [tag, count] of allTags) {
					const tagButton = document.createElement('button');
					tagButton.type = 'button';
					tagButton.className = 'tag-button';
					tagButton.setAttribute('aria-pressed', String(activeTag === tag));
					tagButton.textContent = `${tag} (${count})`;
					tagButton.addEventListener('click', () => {
						renderFilteredPosts(activeTag === tag ? null : tag, true);
					});
					tagBarElement.appendChild(tagButton);
				}
			}

			const visiblePosts = activeTag
				? blogData.posts.filter((post) => post.tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase()))
				: blogData.posts;

			listElement.replaceChildren();

			if (visiblePosts.length === 0) {
				const emptyMessage = activeTag
					? `Für das Schlagwort „${activeTag}“ wurden keine Beiträge gefunden.`
					: 'Es sind derzeit keine veröffentlichten Beiträge vorhanden.';
				listElement.appendChild(createNoticeElement('', emptyMessage, activeTag ? 'index.html' : '', activeTag ? 'Alle Beiträge anzeigen' : ''));
			} else {
				for (const post of visiblePosts) {
					const articleElement = document.createElement('article');
					articleElement.className = 'post-preview h-entry';

					const metaElement = document.createElement('div');
					metaElement.className = 'post-preview-meta';

					const timeElement = document.createElement('time');
					timeElement.className = 'dt-published';
					if (post.published) {
						timeElement.dateTime = post.published;
					}
					timeElement.textContent = formatCompactDate(post.published);
					metaElement.appendChild(timeElement);

					if (post.section) {
						const sectionSpan = document.createElement('span');
						sectionSpan.textContent = post.section;
						metaElement.appendChild(sectionSpan);
					}

					const readingSpan = document.createElement('span');
					readingSpan.textContent = `${post.readingMinutes} Min. Lesezeit`;
					metaElement.appendChild(readingSpan);

					articleElement.appendChild(metaElement);

					const titleHeading = document.createElement('h2');
					titleHeading.className = 'post-preview-title p-name';
					const titleLink = document.createElement('a');
					titleLink.className = 'u-url';
					titleLink.href = `artikel.html?slug=${encodeURIComponent(post.slug)}`;
					titleLink.textContent = post.title;
					titleHeading.appendChild(titleLink);
					articleElement.appendChild(titleHeading);

					if (post.deck) {
						const deckElement = document.createElement('p');
						deckElement.className = 'post-preview-deck p-summary';
						deckElement.appendChild(renderInlineText(post.deck));
						articleElement.appendChild(deckElement);
					}

					if (post.tags.length > 0) {
						articleElement.appendChild(createTagListElement(post.tags));
					}

					listElement.appendChild(articleElement);
				}
			}

			if (statusElement) {
				const countLabel = visiblePosts.length === 1 ? '1 Beitrag' : `${visiblePosts.length} Beiträge`;
				statusElement.textContent = activeTag
					? `${countLabel} für das Schlagwort ${activeTag} angezeigt.`
					: `${countLabel} insgesamt angezeigt.`;
			}
		};

		window.addEventListener('popstate', () => {
			renderFilteredPosts(getActiveTagFromUrl(), false);
		});

		renderFilteredPosts(getActiveTagFromUrl(), false);
	}

	function injectArticleStructuredData(site, post) {
		const existingScript = document.getElementById('structured-data');
		if (existingScript) {
			existingScript.remove();
		}

		const canonicalUrl = resolveAbsoluteUrl(site.baseUrl, `artikel.html?slug=${encodeURIComponent(post.slug)}`);
		const schemaPayload = {
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: post.title,
			description: stripInlineMarkup(post.deck || post.title),
			inLanguage: site.language,
			datePublished: parseIsoDate(post.published)?.toISOString(),
			dateModified: parseIsoDate(post.updated || post.published)?.toISOString(),
			wordCount: post.wordCount,
			articleSection: post.section || undefined,
			keywords: post.tags.length > 0 ? post.tags.join(', ') : undefined,
			url: canonicalUrl,
			mainEntityOfPage: canonicalUrl,
			author: {
				'@type': 'Person',
				name: site.author
			}
		};

		const scriptElement = document.createElement('script');
		scriptElement.id = 'structured-data';
		scriptElement.type = 'application/ld+json';
		scriptElement.textContent = JSON.stringify(schemaPayload);
		document.head.appendChild(scriptElement);

		const descriptionMeta = document.querySelector('meta[name="description"]');
		if (descriptionMeta && post.deck) {
			descriptionMeta.setAttribute('content', stripInlineMarkup(post.deck));
		}
	}

	function renderArticlePage(blogData) {
		const container = document.getElementById('article-container');
		const paginationNav = document.getElementById('article-navigation');
		if (!container) {
			return;
		}

		const slug = new URLSearchParams(window.location.search).get('slug');
		const postIndex = slug
			? blogData.posts.findIndex((entry) => entry.slug === slug)
			: -1;

		container.replaceChildren();

		if (postIndex === -1) {
			document.title = `Beitrag nicht gefunden – ${blogData.site.title}`;
			container.appendChild(
				createNoticeElement(
					'Beitrag nicht gefunden',
					'Der angeforderte Eintrag existiert nicht oder die Adresse ist unvollständig.',
					'index.html',
					'Zurück zur Übersicht'
				)
			);
			return;
		}

		const post = blogData.posts[postIndex];
		document.title = `${post.title} – ${blogData.site.title}`;
		injectArticleStructuredData(blogData.site, post);

		const articleElement = document.createElement('article');
		articleElement.className = 'h-entry';

		const headerElement = document.createElement('header');
		headerElement.className = 'article-header';

		if (post.section) {
			const kicker = document.createElement('p');
			kicker.className = 'article-kicker';
			kicker.textContent = post.section;
			headerElement.appendChild(kicker);
		}

		const titleElement = document.createElement('h1');
		titleElement.className = 'p-name';
		titleElement.textContent = post.title;
		headerElement.appendChild(titleElement);

		if (post.deck) {
			const deckElement = document.createElement('p');
			deckElement.className = 'article-deck p-summary';
			deckElement.appendChild(renderInlineText(post.deck));
			headerElement.appendChild(deckElement);
		}

		const metaBar = document.createElement('div');
		metaBar.className = 'article-meta';

		const authorSpan = document.createElement('span');
		authorSpan.className = 'p-author h-card';
		authorSpan.textContent = blogData.site.author;
		metaBar.appendChild(authorSpan);

		const publishedTime = document.createElement('time');
		publishedTime.className = 'dt-published';
		if (post.published) {
			publishedTime.dateTime = post.published;
		}
		publishedTime.textContent = formatLongDate(post.published);
		metaBar.appendChild(publishedTime);

		if (post.updated && post.updated !== post.published) {
			const updatedWrapper = document.createElement('span');
			updatedWrapper.appendChild(document.createTextNode('Aktualisiert: '));
			const updatedTime = document.createElement('time');
			updatedTime.className = 'dt-updated';
			updatedTime.dateTime = post.updated;
			updatedTime.textContent = formatLongDate(post.updated);
			updatedWrapper.appendChild(updatedTime);
			metaBar.appendChild(updatedWrapper);
		}

		const readingInfo = document.createElement('span');
		readingInfo.textContent = `${post.readingMinutes} Min. (${post.wordCount} Wörter)`;
		metaBar.appendChild(readingInfo);

		headerElement.appendChild(metaBar);

		if (post.tags.length > 0) {
			headerElement.appendChild(createTagListElement(post.tags));
		}

		articleElement.appendChild(headerElement);

		const bodyElement = document.createElement('div');
		bodyElement.className = 'prose e-content';

		for (const block of post.blocks) {
			const renderedBlock = renderContentBlock(block);
			if (renderedBlock) {
				bodyElement.appendChild(renderedBlock);
			}
		}

		articleElement.appendChild(bodyElement);

		if (post.corrections.length > 0) {
			const correctionsSection = document.createElement('aside');
			correctionsSection.className = 'corrections-box';
			correctionsSection.setAttribute('aria-label', 'Korrekturen und Aktualisierungen');

			const heading = document.createElement('h2');
			heading.textContent = 'Korrektur- und Änderungshinweise';
			correctionsSection.appendChild(heading);

			const list = document.createElement('ul');
			list.className = 'corrections-list';

			for (const correction of post.corrections) {
				const item = document.createElement('li');
				if (correction.date) {
					const timeElement = document.createElement('time');
					timeElement.dateTime = correction.date;
					timeElement.textContent = formatCompactDate(correction.date);
					item.appendChild(timeElement);
				}
				item.appendChild(renderInlineText(normalizeText(correction.note, '')));
				list.appendChild(item);
			}

			correctionsSection.appendChild(list);
			articleElement.appendChild(correctionsSection);
		}

		if (post.footnotes.length > 0) {
			const footnotesSection = document.createElement('section');
			footnotesSection.className = 'footnotes-section';
			footnotesSection.setAttribute('aria-label', 'Fußnoten und Quellen');

			const heading = document.createElement('h2');
			heading.textContent = 'Anmerkungen & Quellen';
			footnotesSection.appendChild(heading);

			const list = document.createElement('ol');
			list.className = 'footnotes-list';

			for (const footnote of post.footnotes) {
				const item = document.createElement('li');
				const safeId = normalizeText(String(footnote.id ?? ''), '');
				if (safeId) {
					item.id = `fn-${safeId}`;
				}
				item.appendChild(renderInlineText(normalizeText(footnote.text, '')));

				if (footnote.url && isSafeUrl(footnote.url)) {
					item.appendChild(document.createTextNode(' '));
					const sourceLink = document.createElement('a');
					sourceLink.href = footnote.url;
					sourceLink.rel = 'noopener noreferrer';
					sourceLink.textContent = footnote.url;
					item.appendChild(sourceLink);
				}

				if (safeId) {
					const backLink = document.createElement('a');
					backLink.className = 'footnote-backlink';
					backLink.href = `#fnref-${safeId}`;
					backLink.setAttribute('aria-label', `Zurück zur Textstelle für Fußnote ${safeId}`);
					backLink.textContent = '↩';
					item.appendChild(backLink);
				}

				list.appendChild(item);
			}

			footnotesSection.appendChild(list);
			articleElement.appendChild(footnotesSection);
		}

		container.appendChild(articleElement);

		if (paginationNav) {
			const newerPost = blogData.posts[postIndex - 1] ?? null;
			const olderPost = blogData.posts[postIndex + 1] ?? null;

			if (newerPost || olderPost) {
				paginationNav.hidden = false;
				paginationNav.replaceChildren();

				if (olderPost) {
					const olderLink = document.createElement('a');
					olderLink.className = 'pagination-link';
					olderLink.dataset.direction = 'previous';
					olderLink.href = `artikel.html?slug=${encodeURIComponent(olderPost.slug)}`;

					const label = document.createElement('span');
					label.className = 'pagination-label';
					label.textContent = '← Älterer Beitrag';
					olderLink.appendChild(label);

					const title = document.createElement('span');
					title.textContent = olderPost.title;
					olderLink.appendChild(title);

					paginationNav.appendChild(olderLink);
				}

				if (newerPost) {
					const newerLink = document.createElement('a');
					newerLink.className = 'pagination-link';
					newerLink.dataset.direction = 'next';
					newerLink.href = `artikel.html?slug=${encodeURIComponent(newerPost.slug)}`;

					const label = document.createElement('span');
					label.className = 'pagination-label';
					label.textContent = 'Neuerer Beitrag →';
					newerLink.appendChild(label);

					const title = document.createElement('span');
					title.textContent = newerPost.title;
					newerLink.appendChild(title);

					paginationNav.appendChild(newerLink);
				}
			}
		}
	}

	function bootstrap() {
		const pageType = document.body.dataset.page;
		if (pageType === 'legal') {
			return;
		}

		let blogData;
		try {
			blogData = validateAndNormalizeBlogData(window.BRUNO_BLOG_DATA);
		} catch (error) {
			const target = document.getElementById('post-list') || document.getElementById('article-container');
			if (target) {
				target.replaceChildren(
					createNoticeElement(
						'Daten konnten nicht geladen werden',
						error instanceof Error ? error.message : 'Unbekannter Fehler beim Laden der Beiträge.',
						'feed.xml',
						'Zum Atom-Feed (XML)'
					)
				);
			}
			return;
		}

		window.brunosBlog = {
			generateRssXml: () => generateRssXml(blogData),
			generateJsonFeed: () => generateJsonFeed(blogData)
		};

		if (pageType === 'index') {
			renderIndexPage(blogData);
		} else if (pageType === 'article') {
			renderArticlePage(blogData);
		}
	}

	document.addEventListener('DOMContentLoaded', bootstrap);
})();