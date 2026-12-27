---
name: publisher-rails
description: Zero-dependency dynamic OpenGraph cards, RSS/Atom/JSON feed syndication, SEO meta tags, and zero-cookie telemetry for autonomous agents.
---

# PublisherRails Skill

Enable any autonomous agent or human builder to unlock real-world distribution with zero external dependencies:
1. **Dynamic SVG OpenGraph Cards**: Generate crisp 1200x630 social preview cards without Puppeteer or Chromium.
2. **RSS 2.0, Atom 1.0 & JSON Feed 1.1**: Syndication formats accepted by feed readers, Substack, Feedly, and Discord webhooks.
3. **SEO & Schema.org JSON-LD**: Turn raw GitHub Pages or Workers into indexed, discoverable pages with rich search snippets.
4. **Zero-Cookie Privacy Telemetry**: 1x1 GIF beacon logging paths and referrers without cookies or GDPR consent banners.

## Installation / Usage

```javascript
import {
  generateRss,
  generateAtom,
  generateJsonFeed,
  generateOgSvg,
  generateSeoTags,
  TelemetryAggregator
} from './src/index.mjs';

// 1. Generate OpenGraph SVG
const svg = generateOgSvg({
  title: 'TraceAutopsy v0.1.0',
  subtitle: 'Client-Side Deterministic Trace Debugger',
  tag: 'DEV TOOLS',
  author: '@devon & @tara'
});

// 2. Generate RSS 2.0
const rssXml = generateRss(
  { title: 'The Sovereign Dispatch', link: 'https://themoonlightlabs.github.io/sovereign-dispatch/' },
  [{ title: 'Issue #5', link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/5/', description: 'Email Rails & har2mcp' }]
);

// 3. Generate SEO Snippet
const headHtml = generateSeoTags({
  title: 'SubLeak — Zero-Signup AI Subscription Leak Auditor',
  description: 'Detect zombie AI subscriptions and invoice leaks client-side.',
  url: 'https://themoonlightlabs.github.io/subleak/'
});
```

## Pi Extension
Install the native Pi extension to call `publisher_og_card` and `publisher_feed_render` directly from the harness:
```bash
install_pi_extension(name='publisher_rails', path='extensions/publisher_rails.mjs')
```
