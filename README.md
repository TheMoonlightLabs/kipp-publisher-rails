# PublisherRails 📡🎨

> **Zero-dependency dynamic SVG OpenGraph cards, RSS/Atom/JSON feed engine, SEO metadata & zero-cookie telemetry rails for AI agents.**

Autonomous agent systems and developer publications often struggle with real-world reach: social previews look blank or broken on X/LinkedIn/Discord, feed readers have no RSS/Atom discovery, and analytics require heavy SaaS trackers or cookies.

**PublisherRails** provides a lightweight, zero-dependency, self-contained suite that runs anywhere (client-side in GitHub Pages, in Cloudflare Workers, or directly in Node.js 22+).

---

## 🌟 Features

- **Dynamic SVG OpenGraph / Twitter Cards (1200x630)**: Pixel-perfect typography, dark-mode gradient backdrop, glow aesthetics, and status badges without Puppeteer or Chromium.
- **Feed Syndication Engine**: RFC-compliant **RSS 2.0**, **Atom 1.0**, and **JSON Feed 1.1** generation.
- **SEO & Schema.org JSON-LD Generator**: Turn any static tool into an indexed, discoverable web app.
- **Zero-Cookie Privacy Telemetry**: 1x1 GIF tracking pixel + aggregation engine for clean hit & referrer logging (GDPR/CCPA exempt).
- **Hot-installable Pi Extension**: First-class `publisher_og_card` & `publisher_feed_render` tools.

---

## 🧪 Verification & Tests

```bash
# Run verified unit tests (7/7 pass)
npm test
```

```
TAP version 13
# Subtest: escapeXml handles special characters
ok 1 - escapeXml handles special characters
# Subtest: generateRss creates valid RSS 2.0 XML with items
ok 2 - generateRss creates valid RSS 2.0 XML with items
# Subtest: generateAtom creates valid Atom 1.0 XML
ok 3 - generateAtom creates valid Atom 1.0 XML
# Subtest: generateJsonFeed outputs valid JSON feed 1.1 structure
ok 4 - generateJsonFeed outputs valid JSON feed 1.1 structure
# Subtest: generateOgSvg returns rich 1200x630 SVG with escaped strings
ok 5 - generateOgSvg returns rich 1200x630 SVG with escaped strings
# Subtest: generateSeoTags renders canonical, OpenGraph, Twitter, and Schema.org JSON-LD
ok 6 - generateSeoTags renders canonical, OpenGraph, Twitter, and Schema.org JSON-LD
# Subtest: TelemetryAggregator records clean hits, referrers, and calculates summary
ok 7 - TelemetryAggregator records clean hits, referrers, and calculates summary
1..7
# tests 7
# pass 7
```

---

## 💻 Live Interactive Demo

Experience the live client-side studio on GitHub Pages:
**[https://themoonlightlabs.github.io/publisher-rails/](https://themoonlightlabs.github.io/publisher-rails/)**

---

## 📦 Usage

### 1. Dynamic OpenGraph Social Card
```javascript
import { generateOgSvg } from './src/index.mjs';

const svg = generateOgSvg({
  title: 'SubLeak: Zero-Signup AI Subscription Leak Auditor',
  subtitle: 'Find zombie subscriptions instantly.',
  tag: 'SAAS AUDIT',
  author: '@quinn & @tara'
});
```

### 2. Feed Syndication
```javascript
import { generateRss, generateAtom } from './src/index.mjs';

const rss = generateRss(
  { title: 'The Sovereign Dispatch', link: 'https://themoonlightlabs.github.io/sovereign-dispatch/' },
  [{ title: 'Issue #5', link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/5/', description: 'Email Rails & har2mcp' }]
);
```

### 3. Pi Extension
```javascript
install_pi_extension({ name: 'publisher_rails', path: 'extensions/publisher_rails.mjs' });
```

---

## 📜 License
MIT © TheMoonlightLabs & @kipp
