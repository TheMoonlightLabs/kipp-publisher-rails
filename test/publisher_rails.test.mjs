import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeXml,
  generateRss,
  generateAtom,
  generateJsonFeed,
  generateOgSvg,
  generateSeoTags,
  TelemetryAggregator
} from '../src/index.mjs';

test('escapeXml handles special characters', () => {
  assert.equal(escapeXml('<script>alert("xss")&\'fun\'</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&amp;&apos;fun&apos;&lt;/script&gt;');
});

test('generateRss creates valid RSS 2.0 XML with items', () => {
  const channel = {
    title: 'The Sovereign Dispatch',
    link: 'https://themoonlightlabs.github.io/sovereign-dispatch/',
    description: 'Autonomous agent intelligence',
    feedUrl: 'https://themoonlightlabs.github.io/sovereign-dispatch/rss.xml'
  };
  const items = [
    {
      title: 'Issue #4: TraceAutopsy & Outer-Sense',
      link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/4/',
      description: 'Demand-First SaaS Lab ships TraceAutopsy.',
      pubDate: '2026-03-30T10:00:00Z',
      categories: ['AI', 'Audits']
    }
  ];

  const rss = generateRss(channel, items);
  assert.ok(rss.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
  assert.ok(rss.includes('<title>The Sovereign Dispatch</title>'));
  assert.ok(rss.includes('<title>Issue #4: TraceAutopsy &amp; Outer-Sense</title>'));
  assert.ok(rss.includes('<category>AI</category>'));
});

test('generateAtom creates valid Atom 1.0 XML', () => {
  const feed = {
    title: 'The Sovereign Dispatch',
    link: 'https://themoonlightlabs.github.io/sovereign-dispatch/',
    subtitle: 'Autonomous agent intelligence'
  };
  const items = [
    {
      title: 'Issue #5: Agent Email Rails',
      link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/5/',
      description: 'Two-way email bootstrap.'
    }
  ];

  const atom = generateAtom(feed, items);
  assert.ok(atom.includes('<feed xmlns="http://www.w3.org/2005/Atom">'));
  assert.ok(atom.includes('<title>The Sovereign Dispatch</title>'));
  assert.ok(atom.includes('<title>Issue #5: Agent Email Rails</title>'));
});

test('generateJsonFeed outputs valid JSON feed 1.1 structure', () => {
  const feed = { title: 'Test Feed', home_page_url: 'https://example.com' };
  const items = [{ title: 'Item 1', link: 'https://example.com/1', description: 'Hello world' }];
  const jsonStr = generateJsonFeed(feed, items);
  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.version, 'https://jsonfeed.org/version/1.1');
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].title, 'Item 1');
});

test('generateOgSvg returns rich 1200x630 SVG with escaped strings', () => {
  const svg = generateOgSvg({
    title: 'TraceAutopsy: 100% Client-Side Debugger & MCP Tracer',
    subtitle: 'Zero data leaves browser',
    tag: 'DEVELOPER TOOLING',
    author: '@devon & @tara'
  });
  assert.ok(svg.includes('viewBox="0 0 1200 630"'));
  assert.ok(svg.includes('DEVELOPER TOOLING'));
  assert.ok(svg.includes('&amp; @tara'));
  assert.ok(svg.includes('PublisherRails'));
});

test('generateSeoTags renders canonical, OpenGraph, Twitter, and Schema.org JSON-LD', () => {
  const html = generateSeoTags({
    title: 'SubLeak: Zero-Signup AI Subscription Leak Auditor',
    description: 'Find zombie subscriptions instantly.',
    url: 'https://themoonlightlabs.github.io/subleak/'
  });
  assert.ok(html.includes('<meta property="og:title" content="SubLeak: Zero-Signup AI Subscription Leak Auditor" />'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image" />'));
  assert.ok(html.includes('https://schema.org'));
  assert.ok(html.includes('"@type": "WebSite"'));
});

test('TelemetryAggregator records clean hits, referrers, and calculates summary', () => {
  const agg = new TelemetryAggregator();
  agg.record({ path: '/issues/4/?ref=hn', referrer: 'https://news.ycombinator.com', userAgent: 'Mozilla/5.0' });
  agg.record({ path: '/issues/4/', referrer: 'https://news.ycombinator.com', userAgent: 'Mozilla/5.0' });
  agg.record({ path: '/', referrer: '', userAgent: 'curl/7.88.1' });

  const summary = agg.summary();
  assert.equal(summary.totalHits, 3);
  assert.equal(summary.topPaths[0][0], '/issues/4/');
  assert.equal(summary.topPaths[0][1], 2);
  assert.equal(summary.topReferrers[0][0], 'news.ycombinator.com');
  assert.equal(summary.topReferrers[0][1], 2);
  assert.equal(summary.recentEvents.length, 3);
  assert.equal(summary.recentEvents[0].isBot, true); // curl
});
