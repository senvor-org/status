/**
 * Copyright (c) 2026 senvor
 * SPDX-License-Identifier: MIT
 */

import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { renderBanner, renderSystems, renderMail, renderIncidents, renderHistory, summaryText, esc, SITE, MAIL, SUPPORT } from './render.mjs'

const [input = 'data/status.json', out = '_site'] = process.argv.slice(2)
const here = (f) => new URL(f, import.meta.url)
let data = { version: 2, groups: [], components: {}, incidents: [] }
try {
  const parsed = JSON.parse(await readFile(input, 'utf8'))
  if (parsed.version === 2) data = parsed
} catch {}
const now = new Date()
const updated = data.updatedAt || now.toISOString()
const summary = summaryText(data)
const statusWord = { operational: 'All systems operational', degraded: 'Some services are degraded', down: 'Some services are down', unknown: 'Checking services' }[summary.status]

function page({ path, title, description, body, pageId }) {
  const url = SITE + path
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url,
    description,
    dateModified: updated,
    isPartOf: { '@type': 'WebSite', name: 'senvor Status', url: SITE + '/' },
    about: { '@type': 'Organization', name: 'senvor', url: 'https://usesenvor.com', logo: SITE + '/favicon.svg', email: SUPPORT },
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="senvor Status">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/og.png">
<meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0c0d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/json" href="/status.json" title="senvor status data">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){var m=matchMedia("(prefers-color-scheme: dark)");function a(){var c="system";try{c=localStorage.getItem("senvor.theme")||"system"}catch(e){}document.documentElement.dataset.theme=c==="dark"||(c!=="light"&&m.matches)?"dark":"light"}a();m.addEventListener("change",a);window.senvorTheme=a})()</script>
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body data-page="${pageId}">
<div class="wrap">
  <header>
    <a class="brand" href="/" aria-label="senvor status"><svg class="logo" viewBox="0 0 1488 373" fill="currentColor" fill-rule="evenodd" role="img" aria-label="senvor"><path d="M64.04 90.92L259.22 5.04A51.56 51.56 0 0 1 300.75 99.42L111.06 182.89C101.75 186.99 91.86 193.07 91.66 204.5C91.58 208.81 93.17 213 95.96 216.29C101.61 222.91 108.1 222.7 113.38 226.81C111.93 231.05 97.69 230.7 93.5 230.7C73.29 230.66 50.86 228.6 32.39 219.86C-4.71 202.33 -8.74 154.72 14.28 124.03C26.89 107.21 45.43 99.11 64.04 90.92Z"/><path d="M64.04 90.92L259.22 5.04A51.56 51.56 0 0 1 300.75 99.42L111.06 182.89C101.75 186.99 91.86 193.07 91.66 204.5C91.58 208.81 93.17 213 95.96 216.29C101.61 222.91 108.1 222.7 113.38 226.81C111.93 231.05 97.69 230.7 93.5 230.7C73.29 230.66 50.86 228.6 32.39 219.86C-4.71 202.33 -8.74 154.72 14.28 124.03C26.89 107.21 45.43 99.11 64.04 90.92Z" transform="rotate(180 168.5 186.5)"/><path d="M574.75 143.39C572.05 145.79 566.21 145.34 562.72 145.99C553.94 147.63 536.74 151.21 528.62 151.96C525.64 148.76 524.46 143.83 521.28 140.48C512.81 131.57 499.87 129.55 488.15 130.47C475.72 131.44 456.49 141.86 465.8 154.96C471.28 162.65 492.85 165.92 502.24 168.02C538.12 176.08 578.84 184.29 576.92 230.5C576.56 239.25 573.92 247.72 569.5 255.27C546.23 294.95 484.11 299 446.83 278.88C430.8 270.23 418 255.76 412.59 238.17C411.74 235.41 410.17 232.18 410.16 229.37C413.46 226.99 418.91 227.28 422.82 226.55C429.24 225.37 451.86 220.96 456.86 220.93C460.18 224.21 461.42 230.16 464.12 234.13C469.45 242 479.69 247.15 489 248.36C501.75 250.02 522.96 247.45 526.98 232.72C528.1 228.6 527.4 224.3 525.05 220.71C519.18 211.74 496.34 208.57 486 206.69C471.99 204.15 448.04 197.88 436.43 190.31C416.19 177.13 408.63 149.7 420.05 128.25C441.25 88.43 497.2 83.44 535.38 98.32C551.75 104.7 567.74 118.53 573.01 135.76C573.72 138.08 574.9 140.97 574.75 143.39ZM783 190.8A98 99.8 0 0 0 587 190.8A98 99.8 0 0 0 776.3 227.1L729.3 218.6A52 57.5 0 0 1 635.3 205.5L781.9 205.5A98 99.8 0 0 0 783 190.8ZM636.1 169 A52 57.5 0 0 1 733.9 169 ZM799 95.5 L846.5 95.5 L846.5 117 A74 79 0 0 1 975 170 L975 286.5 L927 286.5 L927 173 A40 40 0 0 0 847 173 L846.5 286.5 L799 286.5ZM974 95.5L1024 95.5L1074 223L1124 95.5L1173.5 95.5L1099 286.5L1049 286.5ZM1164 190.8 A97.5 99.8 0 1 1 1359 190.8 A97.5 99.8 0 1 1 1164 190.8ZM1212.5 188 A48.5 55 0 1 0 1309.5 188 A48.5 55 0 1 0 1212.5 188ZM1375 286.5L1375 158A72 66 0 0 1 1447 92L1487.5 92L1487.5 133.5L1459 133.5A36 36 0 0 0 1423 170L1422.5 286.5Z"/></svg><em>status</em></a>
    <div class="actions">
      <div class="mode" role="radiogroup" aria-label="Theme"><button type="button" role="radio" data-mode="system" aria-label="Device setting" title="Device setting"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></button><button type="button" role="radio" data-mode="light" aria-label="Light" title="Light"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></button><button type="button" role="radio" data-mode="dark" aria-label="Dark" title="Dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></button></div>
      <a class="button" href="mailto:${SUPPORT}?subject=Problem%20with%20senvor">Report a problem</a>
      <a class="button primary" href="#subscribe" data-open-subscribe>Subscribe to updates</a>
    </div>
  </header>
  <div class="rule"></div>
  <p class="notice" id="notice" role="status" hidden></p>
${body}
  <div class="rule"></div>
  <footer>
    <span id="updated">Checked ${esc(new Date(updated).toISOString().slice(0, 16).replace('T', ' '))} UTC</span>
    <nav><a href="/history/">Incident history</a><a href="/status.json">status.json</a><a href="https://usesenvor.com">usesenvor.com</a><a href="${MAIL}">Dashboard</a><a href="mailto:${SUPPORT}">${SUPPORT}</a></nav>
  </footer>
</div>
<dialog id="subscribe" aria-labelledby="subscribe-title">
  <form method="post" action="${MAIL}/api/public/status/subscribe">
    <button type="button" class="close" data-close aria-label="Close">×</button>
    <h2 id="subscribe-title">Get status updates</h2>
    <p>We email you when a senvor service has a problem and again when it is fixed. Nothing else.</p>
    <div class="field"><input type="email" name="email" required placeholder="you@example.com" autocomplete="email" aria-label="Email address"><button class="button primary" type="submit">Subscribe</button></div>
    <p class="msg" aria-live="polite"></p>
  </form>
</dialog>
<script type="module" src="/app.mjs"></script>
</body>
</html>
`
}

const home = page({
  path: '/',
  pageId: 'home',
  title: 'senvor Status: live uptime for senvor',
  description: `${statusWord}. Live status and 90-day uptime for senvor sending, SMTP, the API, dashboard, MCP server, webhooks and email delivery.`,
  body: `  <div id="banner">${renderBanner(data)}</div>
  <main>
    <div id="systems-slot">${renderSystems(data, 0, now)}</div>
    <div id="mail-slot">${renderMail(data.mail)}</div>
    <div id="incidents-slot">${renderIncidents(data)}</div>
  </main>`,
})

const history = page({
  path: '/history/',
  pageId: 'history',
  title: 'Incident history · senvor Status',
  description: 'Every outage and slowdown on senvor over the last 12 months, opened and closed automatically by our checks.',
  body: `  <main>
    <h1 class="page-title">Incident history</h1>
    <p class="page-sub">The last 12 months. Incidents open and close on their own when our checks see a problem start and end.</p>
    <div id="history">${renderHistory(data, now)}</div>
    <a class="back" href="/">← Back to current status</a>
  </main>`,
})

const llms = `# senvor Status

> Live status of senvor: the sending API, broadcasts, workflows, SMTP, the dashboard, the MCP server for AI apps, email events and webhooks. Checked from outside our servers.

Current status: ${statusWord} (as of ${updated}).

${summary.lines.map((l) => `- ${l}`).join('\n')}

## Pages

- [Current status](${SITE}/): banner, components with 90-day daily uptime, live email delivery numbers and recent incidents.
- [Incident history](${SITE}/history/): every incident in the last 12 months.

## Data

- [status.json](${SITE}/status.json): machine-readable status. \`status\` is the overall state (operational, degraded or down), \`components\` holds each component's state and daily check counts, \`incidents\` lists incidents with \`started_at\` and \`resolved_at\`.
- [Live senvor metrics](${MAIL}/api/public/status): delivery rate, delivery time, bounce and complaint rates and component health, refreshed every minute.

## Contact

Report a problem: ${SUPPORT}
`

await mkdir(`${out}/history`, { recursive: true })
await writeFile(`${out}/index.html`, home)
await writeFile(`${out}/history/index.html`, history)
await writeFile(`${out}/status.json`, JSON.stringify(data))
await writeFile(`${out}/llms.txt`, llms)
await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${updated.slice(0, 10)}</lastmod><changefreq>hourly</changefreq><priority>1.0</priority></url>
  <url><loc>${SITE}/history/</loc><lastmod>${updated.slice(0, 10)}</lastmod><changefreq>daily</changefreq><priority>0.6</priority></url>
</urlset>
`)
await writeFile(`${out}/404.html`, page({ path: '/404.html', pageId: 'missing', title: 'Page not found · senvor Status', description: 'This page does not exist.', body: '  <main><h1 class="page-title">Page not found</h1><p class="page-sub">This page does not exist.</p><a class="back" href="/">← Current status</a></main>' }).replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex">'))
for (const f of ['style.css', 'app.mjs', 'render.mjs', 'favicon.svg', 'og.png', 'CNAME']) await copyFile(here(f), `${out}/${f}`)
console.log(`built ${out}: ${summary.status}`)
