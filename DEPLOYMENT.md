# Deployment & Custom Domain Guide (Cloudflare Pages / Netlify)

FixMyDocs exports a static site to `out/` configured at root `/` (`output: "export"` in [next.config.ts](next.config.ts)) with zero server runtime dependencies.

## 1. Recommended Host: Cloudflare Pages

1. Connect `Zubair-471/fixmydocs` in **Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git**.
2. Configure build settings:
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Environment variables**: `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://fixmydocs.pk` (or your custom `.com` domain).
3. Cloudflare automatically creates isolated preview URLs (`<branch>.fixmydocs.pages.dev`) for every pull request.

## 2. Custom Domain, HTTPS & `www` Redirects

1. Register or connect your custom domain (`.pk` via PKNIC or `.com` via Cloudflare Registrar/Namecheap) and point nameservers to Cloudflare DNS.
2. In **Pages → Custom domains**, add both `fixmydocs.pk` (apex) and `www.fixmydocs.pk`.
3. Under **SSL/TLS → Overview**, enable **Full (strict)** and turn on **Always Use HTTPS** + **Automatic HTTPS Rewrites**.
4. Configure **Rules → Redirect Rules** (or Cloudflare Bulk Redirects) to redirect `www.fixmydocs.pk/*` → `https://fixmydocs.pk/$1` (`301`). Fallback Netlify-compatible rules are also shipped in [`public/_redirects`](public/_redirects).

## 3. Security Headers & CSP Verification

Static security headers are defined in [`public/_headers`](public/_headers) and copied verbatim to `out/_headers`:

- `Content-Security-Policy` restricting script, font, worker (`'self' blob:`), image (`'self' data: blob:`), and connect (`'self' blob: data:`) origins while banning framing (`frame-ancestors 'none'`) and object plugins (`object-src 'none'`).
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy: same-origin`.
- Long-lived cache headers for `/_next/static/*` and `/pdf.worker.min.mjs`.

## 4. CI Secrets (Optional CLI Deploy)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `eslint`, `tsc --noEmit`, `vitest run`, and `npm run build` on every push and PR. If you also want GitHub Actions to trigger Wrangler deployments directly, set:
- Repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- Repository variable (optional): `CLOUDFLARE_PAGES_PROJECT`, `NEXT_PUBLIC_SITE_URL`
