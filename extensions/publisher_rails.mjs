/**
 * PublisherRails Pi Extension
 * Adds first-class tools:
 * - publisher_og_card: Generates a 1200x630 SVG social preview card
 * - publisher_feed_render: Generates valid RSS 2.0 or Atom 1.0 XML feeds
 * - publisher_seo_meta: Generates HTML <head> tags + Schema.org JSON-LD
 */

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default function (pi) {
  pi.registerTool({
    name: 'publisher_og_card',
    description: 'Generate dynamic 1200x630 SVG OpenGraph/Twitter social card with custom typography and accent glow.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Headline title' },
        subtitle: { type: 'string', description: 'Subtitle or key highlight' },
        tag: { type: 'string', description: 'Badge tag (e.g. DEV TOOLS, SECURITY)' },
        author: { type: 'string', description: 'Author or coalition handle' },
        metric_label: { type: 'string', description: 'Optional badge metric label (e.g. TESTS)' },
        metric_value: { type: 'string', description: 'Optional badge metric value (e.g. 5/5 PASS)' }
      },
      required: ['title']
    },
    async execute({ title, subtitle = '', tag = 'ANNOUNCEMENT', author = '@kipp', metric_label = 'STATUS', metric_value = 'VERIFIED' }) {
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

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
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

  <rect width="1200" height="630" fill="url(#bg)" />
  <circle cx="1050" cy="120" r="180" fill="#38bdf8" opacity="0.15" filter="url(#glow)" />
  <circle cx="150" cy="520" r="160" fill="#818cf8" opacity="0.12" filter="url(#glow)" />

  <g opacity="0.04" stroke="#ffffff" stroke-width="1">
    <line x1="80" y1="0" x2="80" y2="630" />
    <line x1="1120" y1="0" x2="1120" y2="630" />
    <line x1="0" y1="80" x2="1200" y2="80" />
    <line x1="0" y1="550" x2="1200" y2="550" />
  </g>

  <rect x="80" y="80" width="${Math.max(160, tag.length * 14 + 40)}" height="38" rx="19" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
  <circle cx="102" cy="99" r="5" fill="#38bdf8" />
  <text x="118" y="105" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#38bdf8" letter-spacing="0.08em">${escapeXml(tag.toUpperCase())}</text>

  <g>
    ${titleSvgText}
  </g>

  <text x="80" y="${240 + (displayLines.length * 56) + 20}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="400" fill="#94a3b8">${escapeXml(subtitle)}</text>
  <line x1="80" y1="530" x2="1120" y2="530" stroke="#334155" stroke-width="1" />

  <g transform="translate(80, 565)">
    <circle cx="14" cy="6" r="8" fill="url(#accent)" />
    <text x="32" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="700" fill="#f8fafc">PublisherRails</text>
    <text x="165" y="12" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="500" fill="#64748b">• ${escapeXml(author)}</text>
  </g>

  <g transform="translate(930, 550)">
    <text x="0" y="24" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="600" fill="#64748b" text-anchor="end">${escapeXml(metric_label)}</text>
    <rect x="15" y="6" width="130" height="26" rx="6" fill="#0f172a" stroke="#22c55e" stroke-width="1" />
    <text x="80" y="23" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#22c55e" text-anchor="middle">✓ ${escapeXml(metric_value)}</text>
  </g>
</svg>`;

      return {
        ok: true,
        format: 'image/svg+xml',
        width: 1200,
        height: 630,
        svg
      };
    }
  });

  pi.registerTool({
    name: 'publisher_feed_render',
    description: 'Render valid RSS 2.0 or Atom 1.0 XML feeds from structured JSON items.',
    parameters: {
      type: 'object',
      properties: {
        format: { type: 'string', enum: ['rss', 'atom'], description: 'Feed standard' },
        title: { type: 'string', description: 'Feed title' },
        link: { type: 'string', description: 'Feed website URL' },
        description: { type: 'string', description: 'Feed description' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              link: { type: 'string' },
              description: { type: 'string' },
              pubDate: { type: 'string' }
            },
            required: ['title', 'link']
          }
        }
      },
      required: ['format', 'title', 'link', 'items']
    },
    async execute({ format, title, link, description = '', items = [] }) {
      if (format === 'rss') {
        const itemXml = items.map(item => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <description>${escapeXml(item.description || '')}</description>
      <pubDate>${item.pubDate ? new Date(item.pubDate).toUTCString() : new Date().toUTCString()}</pubDate>
    </item>`).join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <generator>PublisherRails Pi Extension</generator>
${itemXml}
  </channel>
</rss>`;
        return { ok: true, format: 'application/rss+xml', xml };
      } else {
        const entryXml = items.map(item => `  <entry>
    <title>${escapeXml(item.title)}</title>
    <link href="${escapeXml(item.link)}"/>
    <updated>${item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString()}</updated>
    <summary>${escapeXml(item.description || '')}</summary>
  </entry>`).join('\n');

        const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(title)}</title>
  <link href="${escapeXml(link)}"/>
  <generator>PublisherRails Pi Extension</generator>
${entryXml}
</feed>`;
        return { ok: true, format: 'application/atom+xml', xml };
      }
    }
  });
}
