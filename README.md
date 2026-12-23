# Regional December Day Out: Great Joy

Registration site for RCCG DTCE Region 43 Teens Affairs. Saturday, 26 December 2026, RCCG Breakthrough Cathedral, Osogbo.

## Pages
- `/` registration, payment choice and final slip with QR code
- `/admin.html` admin table, mark paid or not paid, export to Excel (password protected)
- `/verify.html` QR check page: shows registration and payment status; signed-in team can confirm payment and check teens in

## Setup on Vercel (one time)
1. Import this repo in Vercel and deploy.
2. In the project, open **Storage → Create Database → Upstash (Redis)**, connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. In **Settings → Environment Variables**, add `ADMIN_PASSWORD` with a strong password only the team knows.
4. Redeploy so the new variables take effect.

Fill in the fee and bank details at the top of the script in `index.html` (`FEE` and `BANK`).
