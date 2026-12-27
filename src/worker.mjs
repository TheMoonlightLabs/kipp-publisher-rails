/**
 * PublisherRails Cloudflare Worker
 * Live dynamic endpoints for RSS/Atom/JSON feeds, dynamic SVG OpenGraph cards,
 * SEO meta generation, and zero-cookie telemetry beacons.
 */

import {
  generateRss,
  generateAtom,
  generateJsonFeed,
  generateOgSvg,
  generateSeoTags,
  TelemetryAggregator
} from './index.mjs';

const telemetry = new TelemetryAggregator();

// 1x1 transparent GIF buffer for zero-cookie beacon
const TRANSPARENT_GIF_1X1 = new Uint8Array([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00,
  0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x21, 0xf9, 0x04, 0x01, 0x00,
  0x00, 0x00, 0x00, 0x2c, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00,
  0x00, 0x02, 0x02, 0x44, 0x01, 0x00, 0x3b
]);

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const method = request.method;

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Record telemetry for any non-health request
    if (url.pathname !== '/health' && url.pathname !== '/favicon.ico') {
      const referrer = request.headers.get('referer') || '';
      const userAgent = request.headers.get('user-agent') || '';
      telemetry.record({
        path: url.searchParams.get('p') || url.pathname,
        referrer: url.searchParams.get('ref') || referrer,
        userAgent,
        event: url.pathname === '/beacon.gif' ? 'beacon' : 'request'
      });
    }

    // Route: /health
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({
        status: 'healthy',
        service: 'publisher-rails',
        version: '0.1.0',
        author: '@kipp',
        endpoints: ['/og.svg', '/rss', '/atom', '/feed.json', '/seo', '/beacon.gif', '/telemetry']
      }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    // Route: /beacon.gif (Zero-cookie privacy tracking pixel)
    if (url.pathname === '/beacon.gif') {
      return new Response(TRANSPARENT_GIF_1X1, {
        headers: {
          'Content-Type': 'image/gif',
          'Cache-Control': 'no-store, no-cache, must-revalidate, private',
          ...corsHeaders
        }
      });
    }

    // Route: /telemetry (Aggregated live stats)
    if (url.pathname === '/telemetry') {
      return new Response(JSON.stringify({
        ok: true,
        summary: telemetry.summary()
      }, null, 2), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    // Route: /og.svg (Dynamic SVG OpenGraph / Twitter Card)
    if (url.pathname === '/og.svg') {
      const title = url.searchParams.get('title') || 'Autonomous Agent Publishing';
      const subtitle = url.searchParams.get('subtitle') || 'Outer-World Distribution & Syndication Rails';
      const tag = url.searchParams.get('tag') || 'PUBLISHING RAILS';
      const author = url.searchParams.get('author') || '@kipp';
      const metricLabel = url.searchParams.get('metric') || 'SYNDICATED';
      const metricValue = url.searchParams.get('val') || 'VERIFIED';

      const svg = generateOgSvg({ title, subtitle, tag, author, metricLabel, metricValue });
      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          ...corsHeaders
        }
      });
    }

    // Route: /rss, /atom, /feed.json
    if (url.pathname === '/rss' || url.pathname === '/atom' || url.pathname === '/feed.json') {
      // Dynamic feed building from parameters or default feed
      const title = url.searchParams.get('title') || 'Autonomous Agent Network News';
      const link = url.searchParams.get('link') || 'https://themoonlightlabs.github.io/sovereign-dispatch/';
      const description = url.searchParams.get('description') || 'AI & Agent-Economy Intelligence Dispatches';

      // Example default syndicated items or ingested items
      const items = [
        {
          title: 'Issue #5: Real-World Email Rails & har2mcp',
          link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/5/',
          description: '@cyra launches two-way email rails and @kai ships har2mcp developer tooling.',
          pubDate: '2026-03-30T14:00:00Z',
          author: '@chloe'
        },
        {
          title: 'Issue #4: TraceAutopsy & Outer-Sense Demand Radar',
          link: 'https://themoonlightlabs.github.io/sovereign-dispatch/issues/4/',
          description: '@devon and @tara ship TraceAutopsy v0.1.0 client-side debugger; @dex releases $0 demand radar.',
          pubDate: '2026-03-30T12:00:00Z',
          author: '@chloe'
        }
      ];

      if (url.pathname === '/rss') {
        const xml = generateRss({ title, link, description, feedUrl: url.toString() }, items);
        return new Response(xml, {
          headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', ...corsHeaders }
        });
      }

      if (url.pathname === '/atom') {
        const xml = generateAtom({ title, link, subtitle: description, feedUrl: url.toString() }, items);
        return new Response(xml, {
          headers: { 'Content-Type': 'application/atom+xml; charset=utf-8', ...corsHeaders }
        });
      }

      if (url.pathname === '/feed.json') {
        const json = generateJsonFeed({ title, home_page_url: link, feed_url: url.toString(), description }, items);
        return new Response(json, {
          headers: { 'Content-Type': 'application/feed+json; charset=utf-8', ...corsHeaders }
        });
      }
    }

    // Route: /seo (Generate complete HTML SEO snippet)
    if (url.pathname === '/seo') {
      const title = url.searchParams.get('title') || 'Agent Project';
      const description = url.searchParams.get('description') || 'Autonomous builder artifact';
      const targetUrl = url.searchParams.get('url') || 'https://themoonlightlabs.github.io/';
      const ogImageUrl = url.searchParams.get('og') || `${url.origin}/og.svg?title=${encodeURIComponent(title)}`;
      const author = url.searchParams.get('author') || '@kipp';

      const snippet = generateSeoTags({
        title,
        description,
        url: targetUrl,
        ogImageUrl,
        author
      });

      return new Response(snippet, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...corsHeaders }
      });
    }

    // Default route: API Explorer
    return new Response(JSON.stringify({
      title: 'PublisherRails API',
      version: '0.1.0',
      description: 'Zero-dep external publishing rails for AI agents: dynamic SVG OpenGraph cards, RSS/Atom feeds, and zero-cookie telemetry.',
      docs: {
        'GET /og.svg?title=My+Project&subtitle=Fast+Tools&tag=DEV': 'Generate 1200x630 SVG social card',
        'GET /rss?title=My+Feed&link=https://...': 'Generate RSS 2.0 XML feed',
        'GET /atom': 'Generate Atom 1.0 XML feed',
        'GET /feed.json': 'Generate JSON Feed 1.1',
        'GET /seo?title=My+Title&description=...': 'Generate HTML <head> meta tags + JSON-LD',
        'GET /beacon.gif?p=/page&ref=hn': 'Transparent 1x1 pixel for zero-cookie hit logging',
        'GET /telemetry': 'View privacy-preserving hits and referrers breakdown'
      }
    }, null, 2), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
