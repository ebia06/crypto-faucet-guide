# Crypto Faucet Guide

Bilingual Persian/English directory of 20 cryptocurrency faucet services.

## Production
- Site: https://cryptofaucet-guide.hadadd0680.workers.dev/
- Admin: https://cryptofaucet-guide.hadadd0680.workers.dev/admin.html
- Primary Persian search intent: «ارز دیجیتال رایگان»
- Hosting: Cloudflare Worker with static assets from `public/`
- Deployment: GitHub Actions on pushes to `main`

## Project structure
- `public/index.html`: Persian homepage and primary SEO landing page.
- `src/index.js`: Worker routes, English homepage and detail pages, dynamic sitemap and robots.txt.
- `public/sites.json`: 20 service records and user-provided referral URLs/codes.
- `public/sites/<slug>/index.html`: Persian service detail pages.
- `public/faucet-guide.html` and `public/free-crypto.html`: Persian educational guides.
- `public/admin.html` and `public/admin.js`: browser-based editor for service records.
- `scripts/validate_site.py`: pre-deployment checks for directory records, referral codes, pages, sitemap and SEO controls.

## Admin security
The admin page is marked `noindex,nofollow`. It uses a GitHub fine-grained personal access token restricted to this repository with Contents read/write permission. The token is stored in the browser's local storage and sent directly to the GitHub API; it is not sent to the Worker. Use only a trusted personal device and disconnect after editing. Revoke the token in GitHub if it is exposed.

The admin editor is intended for maintaining the existing 20 listings. Do not change referral URLs or codes without confirming the user's original values.

## SEO and evidence policy
The homepage targets «ارز دیجیتال رایگان». The site publishes a bilingual sitemap, language alternates, canonical URLs, structured data and safety guidance. The current host is a Cloudflare `workers.dev` subdomain; no custom domain is configured in this repository.

Some service detail pages include dated terms transcribed from the respective official service pages. Those are claims published by the service operators, not independent verification. No service is presented as having independently verified withdrawals unless supporting evidence is actually reviewed and published. Never promise income or payment.

The site build passing does not prove Google indexing or ranking. Search Console data and Google search visibility must be checked separately. No ranking position is guaranteed.
