# Deployment & Custom Domain Guide (Cloudflare Pages / Netlify)

**Docly** (*"Documents, sorted."*) exports a static site to `out/` configured at root `/` (`output: "export"` in [next.config.ts](next.config.ts)) with zero server runtime dependencies.

## 1. Cloudflare Workers (Static Assets) & Cloudflare Pages

**Cloudflare Workers (with Git auto-deploy `npx wrangler deploy`):**
- [`wrangler.jsonc`](wrangler.jsonc) configures Cloudflare Workers Static Assets (`"directory": "./out"`, `"html_handling": "auto-trailing-slash"`, `"not_found_handling": "404-page"`).
- **Build command**: `npm run build`
- **Deploy command**: `npx wrangler deploy`
- This serves the pre-rendered static `./out` export directly from Cloudflare's edge without triggering `@opennextjs/cloudflare`.

**Cloudflare Pages (Git integration):**
1. Connect your repository in **Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git**.
2. Configure build settings:
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Environment variables**: `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://<your-custom-domain>` (and `NEXT_PUBLIC_CONTACT_EMAIL=hello@<your-custom-domain>`).
3. Cloudflare automatically creates isolated preview URLs (`<branch>.docly.pages.dev`) for every pull request.

## 2. Custom Domain, HTTPS & `www` Redirects

1. Register or connect your custom domain (`.pk` or `.com`) and point nameservers to Cloudflare DNS.
2. In **Pages → Custom domains**, add both your apex domain and `www` subdomain.
3. Under **SSL/TLS → Overview**, enable **Full (strict)** and turn on **Always Use HTTPS** + **Automatic HTTPS Rewrites**.
4. Configure **Rules → Redirect Rules** (or Cloudflare Bulk Redirects) to redirect `www.<your-domain>/*` → `https://<your-domain>/$1` (`301`). (Cloudflare Workers Static Assets `_redirects` only supports relative paths and standard `301`/`302` codes, so domain-level `www` redirects belong in Cloudflare Redirect Rules.)

## 3. Security Headers & CSP Verification

Static security headers are defined in [`public/_headers`](public/_headers) and copied verbatim to `out/_headers`:

- `Content-Security-Policy` restricting script, font, worker (`'self' blob:`), image (`'self' data: blob:`), and connect (`'self' blob: data:`) origins while banning framing (`frame-ancestors 'none'`) and object plugins (`object-src 'none'`).
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy: same-origin`.
- Long-lived cache headers for `/_next/static/*` and `/pdf.worker.min.mjs`.

## 4. CI Secrets (Optional CLI Deploy)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `eslint`, `tsc --noEmit`, `vitest run`, and `npm run build` on every push and PR. If you also want GitHub Actions to trigger Wrangler deployments directly, set:
- Repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- Repository variables: `CLOUDFLARE_PAGES_PROJECT`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`


## Search Engine Indexing (Google Search Console & Bing Webmaster Tools)

1. Confirm your final custom domain is set via `NEXT_PUBLIC_SITE_URL` (e.g., `https://docly.pk`) so `sitemap.xml`, `robots.txt`, canonical links, and JSON-LD URLs match your live domain.
2. Verify domain ownership in **Google Search Console** (DNS TXT record recommended, or set `NEXT_PUBLIC_GSC_VERIFICATION=<token>` in Cloudflare Pages env vars to emit `<meta name="google-site-verification" ...>`).
3. Verify domain ownership in **Bing Webmaster Tools** (import from GSC or set `NEXT_PUBLIC_BING_VERIFICATION=<token>`).
4. Submit `https://<your-domain>/sitemap.xml` in both Google Search Console and Bing Webmaster Tools, then inspect a couple of tool URLs (`/tools/image-compressor`, `/tools/cnic-print`) with URL Inspection to confirm indexing.
