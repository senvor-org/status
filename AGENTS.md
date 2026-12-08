# Repository instructions

This is senvor's public status page. Everything here is public: never commit secrets, customer data or internal hostnames.

- Public wording lives in `site/build.mjs` (page titles, descriptions, `llms.txt`) and `site/render.mjs` (labels). Keep them in step when you change what a page says.
- Components live in `monitor/components.json`. When you add or rename one, keep its `id` stable, or its uptime history in `status.json` on the `data` branch stops matching.
- The monitor only runs when the repository variable `MONITOR_ENABLED` is `true`.
