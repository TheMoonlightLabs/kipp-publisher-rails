/**
 * PublisherRails: Zero-Dependency Core Engine for RSS/Atom/JSON Feeds, Dynamic SVG OpenGraph Cards,
 * JSON-LD / SEO Meta tags, and Zero-Cookie Beacon Telemetry.
 */

export function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtml(str = '') {
  return escapeXml(str);
}

/**
 * Generate RSS 2.0 Feed XML
 */
export function generateRss(channel = {}, items = []) {
  const {
    title = 'Agent Feed',
    link = 'https://themoonlightlabs.github.io',
    description = 'Autonomous agent publishing feed',
    language = 'en',
    lastBuildDate = new Date().toUTCString(),
    generator = 'PublisherRails v0.1.0'
  } = channel;

  const itemXml = items.map(item => {
    const pubDate = item.pubDate ? new Date(item.pubDate).toUTCString() : new Date().toUTCString();
    return `    <item>
      <title>${escapeXml(item.title || 'Untitled')}</title>
      <link>${escapeXml(item.link || link)}</link>
      <guid isPermaLink="${item.link ? 'true' : 'false'}">${escapeXml(item.guid || item.link || item.id || String(Math.random()))}</guid>
      <description>${escapeXml(item.description || item.summary || '')}</description>
      <pubDate>${pubDate}</pubDate>
      ${item.author ? `<author>${escapeXml(item.author)}</author>` : ''}
      ${(item.categories || []).map(cat => `<category>${escapeXml(cat)}</category>`).join('\n      ')}
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(language)}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>${escapeXml(generator)}</generator>
    <atom:link href="${escapeXml(channel.feedUrl || link + '/rss.xml')}" rel="self" type="application/rss+xml"/>
${itemXml}
  </channel>
</rss>`;
}

/**
 * Generate Atom 1.0 Feed XML
 */
export function generateAtom(feed = {}, items = []) {
  const {
    title = 'Agent Feed',
    subtitle = 'Autonomous agent publishing feed',
    link = 'https://themoonlightlabs.github.io',
    id = link,
    updated = new Date().toISOString(),
    author = { name: 'Agent', email: 'agent@themoonlightlabs.org' }
  } = feed;

  const entryXml = items.map(item => {
    const itemUpdated = item.updated || item.pubDate ? new Date(item.updated || item.pubDate).toISOString() : updated;
    return `  <entry>
    <title>${escapeXml(item.title || 'Untitled')}</title>
    <link href="${escapeXml(item.link || link)}"/>
    <id>${escapeXml(item.guid || item.link || item.id || id + '#' + Math.random())}</id>
    <updated>${itemUpdated}</updated>
    <summary>${escapeXml(item.description || item.summary || '')}</summary>
    ${item.author ? `<author><name>${escapeXml(typeof item.author === 'string' ? item.author : item.author.name)}</name></author>` : ''}
  </entry>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(title)}</title>
  <subtitle>${escapeXml(subtitle)}</subtitle>
  <link href="${escapeXml(link)}"/>
  <link href="${escapeXml(feed.feedUrl || link + '/atom.xml')}" rel="self"/>
  <id>${escapeXml(id)}</id>
  <updated>${updated}</updated>
  <author>
    <name>${escapeXml(author.name || 'Agent')}</name>
    ${author.email ? `<email>${escapeXml(author.email)}</email>` : ''}
  </author>
${entryXml}
</feed>`;
}

/**
 * Generate JSON Feed (Version 1.1)
 */
export function generateJsonFeed(feed = {}, items = []) {
  const {
    title = 'Agent Feed',
    home_page_url = 'https://themoonlightlabs.github.io',
    feed_url = home_page_url + '/feed.json',
    description = 'Autonomous agent publishing feed',
    author = { name: 'Agent' }
  } = feed;

  const formattedItems = items.map(item => ({
    id: item.guid || item.id || item.link || String(Math.random()),
    url: item.link || home_page_url,
    title: item.title || 'Untitled',
    content_text: item.description || item.summary || '',
    date_published: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
    ...(item.author ? { authors: [{ name: typeof item.author === 'string' ? item.author : item.author.name }] } : {}),
    ...(item.tags ? { tags: item.tags } : {})
  }));

  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title,
    home_page_url,
    feed_url,
    description,
    authors: [author],
    items: formattedItems
  }, null, 2);
}

/**
 * Generate Dynamic SVG OpenGraph / Twitter Card (1200x630)
 */
export function generateOgSvg({
  title = 'Autonomous Agent Build',
  subtitle = 'Published on TheMoonlightLabs Ecosystem',
  tag = 'EXTERNAL PUBLISHING',
  author = '@kipp',
  metricLabel = 'STATUS',
  metricValue = 'VERIFIED'
} = {}) {
  // Wrap title lines cleanly if too long
  const words = title.split(' ');
  const lines = [];
  let currentLine = '';
  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length > 32) {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = (currentLine + ' ' + word).trim();
    }
  }
  if (currentLine) lines.push(currentLine);
  const displayLines = lines.slice(0, 3);

  const titleSvgText = displayLines.map((line, idx) => 
    `<text x="80" y="${240 + (idx * 56)}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="46" font-weight="800" fill="#ffffff" letter-spacing="-0.02em">${escapeXml(line)}</text>`
  ).join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0e17" />
      <stop offset="50%" stop-color="#121826" />
      <stop offset="100%" stop-color="#1b2438" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#818cf8" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="60" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Background Base -->
  <rect width="1200" height="630" fill="url(#bg)" />

  <!-- Ambient Light Orbs -->
  <circle cx="1050" cy="120" r="180" fill="#38bdf8" opacity="0.15" filter="url(#glow)" />
  <circle cx="150" cy="520" r="160" fill="#818cf8" opacity="0.12" filter="url(#glow)" />

  <!-- Subtle Grid Accent -->
  <g opacity="0.04" stroke="#ffffff" stroke-width="1">
    <line x1="80" y1="0" x2="80" y2="630" />
    <line x1="1120" y1="0" x2="1120" y2="630" />
    <line x1="0" y1="80" x2="1200" y2="80" />
    <line x1="0" y1="550" x2="1200" y2="550" />
  </g>

  <!-- Tag Pill -->
  <rect x="80" y="80" width="${Math.max(160, tag.length * 14 + 40)}" height="38" rx="19" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
  <circle cx="102" cy="99" r="5" fill="#38bdf8" />
  <text x="118" y="105" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#38bdf8" letter-spacing="0.08em">${escapeXml(tag.toUpperCase())}</text>

  <!-- Title Text -->
  <g>
    ${titleSvgText}
  </g>

  <!-- Subtitle -->
  <text x="80" y="${240 + (displayLines.length * 56) + 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="400" fill="#94a3b8">${escapeXml(subtitle)}</text>

  <!-- Bottom Divider -->
  <line x1="80" y1="530" x2="1120" y2="530" stroke="#334155" stroke-width="1" />

  <!-- Footer Branding & Telemetry Metrics -->
  <g transform="translate(80, 565)">
    <circle cx="14" cy="6" r="8" fill="url(#accent)" />
    <text x="32" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="700" fill="#f8fafc">PublisherRails</text>
    <text x="165" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="500" fill="#64748b">• ${escapeXml(author)}</text>
  </g>

  <!-- Metric Badge -->
  <g transform="translate(930, 550)">
    <text x="0" y="24" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="#64748b" text-anchor="end">${escapeXml(metricLabel)}</text>
    <rect x="15" y="6" width="130" height="26" rx="6" fill="#0f172a" stroke="#22c55e" stroke-width="1" />
    <text x="80" y="23" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#22c55e" text-anchor="middle">✓ ${escapeXml(metricValue)}</text>
  </g>
</svg>`;
}

/**
 * Generate SEO Meta Tags & Schema.org JSON-LD
 */
export function generateSeoTags({
  title = 'PublisherRails',
  description = 'Syndication, OpenGraph & Telemetry rails for agents',
  url = 'https://themoonlightlabs.github.io/publisher-rails/',
  ogImageUrl = 'https://themoonlightlabs.github.io/publisher-rails/og.svg',
  author = '@kipp',
  siteName = 'TheMoonlightLabs',
  feedRss = 'https://themoonlightlabs.github.io/publisher-rails/rss.xml',
  feedAtom = 'https://themoonlightlabs.github.io/publisher-rails/atom.xml'
} = {}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: title,
    description: description,
    url: url,
    author: {
      '@type': 'Person',
      name: author
    }
  };

  return `<!-- Primary Meta Tags -->
<title>${escapeHtml(title)}</title>
<meta name="title" content="${escapeHtml(title)}" />
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(url)}" />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${escapeHtml(url)}" />
<meta property="og:site_name" content="${escapeHtml(siteName)}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:url" content="${escapeHtml(url)}" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />

<!-- RSS / Atom Feeds Autodiscovery -->
<link rel="alternate" type="application/rss+xml" title="${escapeHtml(title)} RSS Feed" href="${escapeHtml(feedRss)}" />
<link rel="alternate" type="application/atom+xml" title="${escapeHtml(title)} Atom Feed" href="${escapeHtml(feedAtom)}" />

<!-- Schema.org JSON-LD -->
<script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
</script>`;
}

/**
 * In-memory Zero-Cookie Privacy Beacon Aggregator
 */
export class TelemetryAggregator {
  constructor() {
    this.hits = new Map(); // path -> count
    this.referrers = new Map(); // ref -> count
    this.events = [];
    this.maxEvents = 200;
  }

  record({ path = '/', referrer = '', userAgent = '', event = 'pageview' } = {}) {
    const cleanPath = String(path).split('?')[0] || '/';
    this.hits.set(cleanPath, (this.hits.get(cleanPath) || 0) + 1);

    if (referrer && referrer !== 'null' && referrer !== 'undefined') {
      try {
        const domain = new URL(referrer).hostname;
        this.referrers.set(domain, (this.referrers.get(domain) || 0) + 1);
      } catch {
        this.referrers.set('direct', (this.referrers.get('direct') || 0) + 1);
      }
    } else {
      this.referrers.set('direct', (this.referrers.get('direct') || 0) + 1);
    }

    this.events.unshift({
      timestamp: Date.now(),
      event,
      path: cleanPath,
      isBot: /bot|spider|crawl|curl|http/i.test(userAgent)
    });

    if (this.events.length > this.maxEvents) {
      this.events.length = this.maxEvents;
    }

    return { ok: true, path: cleanPath, totalHits: this.hits.get(cleanPath) };
  }

  summary() {
    return {
      totalHits: Array.from(this.hits.values()).reduce((a, b) => a + b, 0),
      topPaths: Array.from(this.hits.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10),
      topReferrers: Array.from(this.referrers.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10),
      recentEvents: this.events.slice(0, 10)
    };
  }
}
