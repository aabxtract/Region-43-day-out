# Regional December Day Out: Great Joy

Registration site for RCCG DTCE Region 43 Teens Affairs. Saturday, 26 December 2026, RCCG Breakthrough Cathedral, Osogbo.

## Pages
- `/` registration, payment choice and final slip with QR code
- `/admin.html` admin table, mark paid or not paid, export to Excel (password protected)
- `/verify.html` QR check page: shows registration and payment status; signed-in team can confirm payment and check teens in

## Setup on Cloudflare (one time)
The site runs as a Cloudflare Worker: static pages in `public/`, the API in `src/` (`src/worker.js` routes `/api/*`). Settings are in `wrangler.jsonc`.

1. In the Cloudflare dashboard, open **Workers & Pages → Create → Import a repository**, pick this repo and keep the default deploy command (`npx wrangler deploy`). Leave the build command empty.
2. On the first deploy, Wrangler creates the D1 database `great-joy` and binds it as `DB`. The tables are created on first use.
3. In the Worker, open **Settings → Variables and Secrets** and add `ADMIN_PASSWORD` as a **Secret** with a strong password only the team knows.

If the deploy log says the D1 database needs an ID, open **Storage & Databases → D1 → great-joy**, copy its Database ID and add `"database_id": "<that id>"` under `database_name` in `wrangler.jsonc`.

Bank details for transfers are at the top of the script in `public/index.html` (`BANK`).
