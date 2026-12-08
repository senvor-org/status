# senvor Status

Public status page for [senvor](https://usesenvor.com) at https://status.usesenvor.com.

- `monitor/components.json` lists the groups and components. A component either has a `url` (checked over HTTPS from GitHub Actions) or `"source": "mail"` (health read from `https://app.usesenvor.com/api/public/status`, which measures queue and event lag inside senvor). SMTP also gets a TLS check once senvor reports it enabled.
- `monitor/check.mjs` runs every 5 minutes (`.github/workflows/monitor.yml`) and keeps `status.json` on the `data` branch: each component's state, 366 days of daily check counts and incidents. Each target gets three tries over 30 seconds; if every target fails and the runner cannot reach Google, GitHub or Cloudflare either, the run is discarded as a runner network problem. Incidents open after two bad runs in a row (about 10 minutes) and close on the next good one. Sub-components inherit an API outage without opening their own incidents.
- `monitor/false-alarms.json` lists ISO time prefixes (such as `"2026-11-23T09:1"`) of runs that were false alarms. The monitor removes incidents that started then and the failed checks recorded then.
- `monitor/notes.json` adds a write-up to an incident: `{ "<incident id>": { "title": "...", "note": "..." } }`.
- `site/build.mjs` pre-renders `index.html`, `history/`, `status.json`, `llms.txt`, `robots.txt` and `sitemap.xml` from that data, so search engines and link previews see the current status. `.github/workflows/pages.yml` publishes it to GitHub Pages every 30 minutes and whenever the monitor sees the status change. In the browser, `site/app.mjs` refreshes from the data branch and the live senvor endpoint every minute.
- senvor emails subscribers (double opt-in from the Subscribe button) when an incident opens and when it resolves.

History before December 2026 comes from the same checks run against senvor when it was called Forke Mail.

## Going live

1. Point a `CNAME` record for `status` at `senvor-org.github.io`.
2. Set the repository variable `MONITOR_ENABLED` to `true` once `app.usesenvor.com` is serving.

## Preview locally

`node site/build.mjs <status.json> .preview`, then open `.preview/index.html` through any static server, adding `?data=/status.json` to read the local file.

## License

MIT. The senvor name and logo are not covered by the license.
