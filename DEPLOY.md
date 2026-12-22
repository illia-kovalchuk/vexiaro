# Deploying Vexiaro Studio (GitHub + Vercel + Name.com)

This guide covers deploying **Vexiaro Studio** to **Vercel** and connecting a custom domain registered on **Name.com** (including free domains from the **GitHub Student Developer Pack**).

---

## 1. Deploy to Vercel

1. Push this repository to GitHub.
2. Open [Vercel Dashboard](https://vercel.com/dashboard) → **Add New → Project**.
3. Import your GitHub repository (`vexiaro`).
4. Confirm the detected build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. *(Optional)* Under **Environment Variables**, set:
   - `VITE_SITE_URL` = `https://vexiaro.dev` (replace with your custom domain if different)
6. Click **Deploy**. `vercel.json` automatically handles SPA rewrites (`/index.html`) and security headers.

---

## 2. Connect Custom Domain from Name.com (Direct DNS)

1. In your Vercel project, go to **Settings → Domains**.
2. Add your apex domain (e.g. `vexiaro.dev`) and `www.vexiaro.dev` (recommended: redirect `www` → apex with `308`).
3. Log in to **Name.com** → **My Domains** → select your domain → **Manage DNS Records**.
4. Remove any conflicting default `A`, `AAAA`, or `URL Redirect` records for `@` and `www`.
5. Add the exact DNS records shown in Vercel (standard Vercel defaults below — always verify in your Vercel Domains panel):

| Type | Host | Answer / Target | TTL |
| :--- | :--- | :--- | :--- |
| `A` | `@` *(leave blank)* | `76.76.21.21` *(or Vercel's assigned IP)* | `300` |
| `CNAME` | `www` | `cname.vercel-dns.com` *(or project-specific target)* | `300` |

6. Wait 5–15 minutes for DNS propagation; Vercel will automatically issue and renew the TLS/SSL certificate.

---

## 3. Optional: Using Cloudflare DNS in Front of Name.com

If your domain uses Cloudflare nameservers (recommended for faster DNS, email routing, or Zoho Mail records alongside Vercel):

1. In **Name.com → Manage Nameservers**, point your domain to the two Cloudflare nameservers assigned to your zone.
2. In **Cloudflare Dashboard → DNS → Records**, add the `A` record(s) for `@` and the `CNAME` record for `www` provided by Vercel.
3. **Important:** Set Proxy Status to **DNS only (grey cloud)** for both `@` and `www` so Vercel can verify the domain and auto-provision Let's Encrypt SSL certificates without redirect loops.
4. If you enable Cloudflare proxy later, set **SSL/TLS → Overview** to **Full (strict)** only after Vercel has issued its certificate.
5. Keep any existing `MX`, `TXT` (SPF/DKIM/DMARC), or verification records untouched.
