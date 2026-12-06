// Post-build step (runs after `vite build`). The site is a client-rendered SPA,
// so without this every URL serves the same index.html: one title, no per-page
// description, and an empty <div id="root"> for crawlers that don't run JS
// (GPTBot, ClaudeBot, PerplexityBot and most other AI crawlers).
//
// For each public route it writes dist/<route>.html with:
//   - the route's <title>, description, canonical, Open Graph and Twitter tags
//   - the route's JSON-LD graph (Organization, WebSite, founder Person, + page type)
//   - readable static content inside #root, which React replaces on mount
// and it writes dist/sitemap.xml and dist/llms.txt from the same data.
//
// .htaccess maps /about -> about.html, so these are served without a redirect.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  COMPANY, DEFAULT_OG_IMAGE, FAQS, FOUNDER, ROUTES, SITE_NAME, SITE_VERIFICATION,
  absUrl, schemaGraphFor,
} from '../src/seo/site.js';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// JSON inside <script> must not contain "</script" — escape "<" defensively.
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

function headFor(route) {
  const url = absUrl(route.path);
  const image = route.image || DEFAULT_OG_IMAGE;
  const tags = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${route.ogType || 'website'}">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:title" content="${esc(route.title)}">`,
    `<meta property="og:description" content="${esc(route.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(SITE_NAME)}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(route.title)}">`,
    `<meta name="twitter:description" content="${esc(route.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
  ];
  if (route.ogType === 'profile') {
    const [first, ...rest] = FOUNDER.name.split(' ');
    tags.push(`<meta property="profile:first_name" content="${esc(first)}">`);
    tags.push(`<meta property="profile:last_name" content="${esc(rest.join(' '))}">`);
  }
  if (SITE_VERIFICATION.google) tags.push(`<meta name="google-site-verification" content="${esc(SITE_VERIFICATION.google)}">`);
  if (SITE_VERIFICATION.bing) tags.push(`<meta name="msvalidate.01" content="${esc(SITE_VERIFICATION.bing)}">`);
  tags.push(`<script type="application/ld+json" id="ld-json">${jsonLd(schemaGraphFor(route))}</script>`);
  return tags.join('\n');
}

const nav = ROUTES.map((r) => `<a href="${r.path}">${esc(r.title.split(' — ')[0].split(' | ')[0])}</a>`).join(' · ');

function bodyFor(route) {
  let main;
  if (route.path === '/founder') {
    main = `<h1>${esc(FOUNDER.name)} — ${esc(FOUNDER.jobTitle)}, ${esc(COMPANY.brand)}</h1>
<p><strong>${esc(FOUNDER.summary)}</strong></p>
${FOUNDER.bio.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h2>Areas of expertise</h2><p>${esc(FOUNDER.knowsAbout.join(', '))}</p>`;
  } else if (route.path === '/faq') {
    main = `<h1>Frequently Asked Questions — ${esc(COMPANY.brand)}</h1>
${FAQS.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('\n')}`;
  } else {
    main = `<h1>${esc(route.title)}</h1><p>${esc(route.description)}</p>
<p>${esc(COMPANY.description)}</p>`;
  }
  return `<main class="seo-shell">
${main}
<h2>Contact</h2>
<p>${esc(COMPANY.legalName)}, ${esc(COMPANY.address)}. Phone <a href="tel:${COMPANY.phoneE164}">${esc(COMPANY.phone)}</a>, email <a href="mailto:${COMPANY.email}">${esc(COMPANY.email)}</a>.</p>
<nav>${nav}</nav>
</main>`;
}

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
if (!SEO_BLOCK.test(template)) throw new Error('index.html is missing the <!--seo:start--> … <!--seo:end--> block');

for (const route of ROUTES) {
  const html = template
    .replace(SEO_BLOCK, `<!--seo:start-->\n${headFor(route)}\n<!--seo:end-->`)
    .replace('<div id="root"></div>', `<div id="root">${bodyFor(route)}</div>`);
  const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
  writeFileSync(join(dist, file), html);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ROUTES.map((r) => `  <url>
    <loc>${absUrl(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>${r.path === '/founder' ? `
    <image:image><image:loc>${FOUNDER.image}</image:loc></image:image>` : ''}
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);

// llms.txt (llmstxt.org): a plain-markdown site summary for AI assistants.
const llms = `# ${COMPANY.brand}

> ${COMPANY.description}

- Legal name: ${COMPANY.legalName}
- Founder & CEO: ${FOUNDER.name} (${absUrl(FOUNDER.path)})
- Address: ${COMPANY.address}
- Phone: ${COMPANY.phone} · WhatsApp: ${COMPANY.whatsappE164} · Email: ${COMPANY.email}
- Services: ${COMPANY.services.join(', ')}

## Pages

${ROUTES.map((r) => `- [${r.title}](${absUrl(r.path)}): ${r.description}`).join('\n')}

## FAQ

${FAQS.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`;
writeFileSync(join(dist, 'llms.txt'), llms);

console.log(`prerender-seo: wrote ${ROUTES.length} pages, sitemap.xml and llms.txt`);
