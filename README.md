# Regional December Day Out: Great Joy

Registration site for RCCG DTCE Region 43 Teens Affairs. Saturday, 26 December 2026, RCCG Breakthrough Cathedral, Osogbo.

## Pages
- `/` registration, payment choice and final slip with QR code
- `/admin.html` admin table, mark paid or not paid, export to Excel (password protected)
- `/verify.html` QR check page: shows registration and payment status; signed-in team can confirm payment and check teens in

## Setup on Cloudflare Pages (one time)
1. In the Cloudflare dashboard, open **Workers & Pages → Create → Pages → Connect to Git**, pick this repo. Framework preset: **None**, build command: empty, build output directory: `/`. Deploy.
2. Open **Storage & Databases → D1 → Create database**, name it `great-joy`. The tables are created automatically on first use.
3. In the Pages project, open **Settings → Bindings → Add → D1 database**. Variable name `DB`, database `great-joy`.
4. In **Settings → Variables and Secrets**, add `ADMIN_PASSWORD` as a **Secret** with a strong password only the team knows.
5. **Deployments → Retry deployment** (or push a commit) so the binding and secret take effect.

The API lives in `functions/api/` (Cloudflare Pages Functions) with shared helpers in `lib/db.js`.

Bank details for transfers are at the top of the script in `index.html` (`BANK`).
