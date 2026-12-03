# Deploy BooHood to Vercel and Neon

**English** · [Español](deploy-vercel.es.md)

BooHood runs on **Vercel (Hobby plan)** with **Neon PostgreSQL (Free plan)**, both at no cost. Neon's free plan has no time limit, so the app stays online until judging ends on 29 Jan 2027. The Hobby plan is for personal, non-commercial use. A hackathon demo fits; a commercial BooHood would need Vercel Pro.

**Live deployment (done on 2026-12-01 with the steps below):**

| Item | Value |
| --- | --- |
| Public URL | <https://boohood.app> |
| Health check | `GET /api/health` returns `{"status":"ok","db":"ok"}` |
| Vercel project | `faresoft/boohood`, Root Directory `src`, connected to GitHub `yoplait/boohood` (production branch `main`) |
| Functions region | `fra1` (Frankfurt), set in `src/vercel.json` |
| Database | Neon `boohood-db`, plan `free_v3`, region `fra1`, connected to Production and Preview |
| DNS | `CNAME boohood → b5950c9cdf4a8fe4.vercel-dns-017.com.` (TTL 300), managed in the fareso/infra Terraform (`dns-faresoft`) |
| HTTPS | Let's Encrypt certificate issued by Vercel, valid until 1 Mar 2027 |

The rest of this guide shows how to reproduce it from scratch with the Vercel CLI.

## 0. Requirements

- The code is on GitHub `main`.
- The Vercel CLI is installed. Use **version 65.16.0**: version 68 ships a native binary that failed on this Mac with `Unknown system error -88`.

  ```bash
  npm i -g vercel@65.16.0
  vercel login           # opens the browser; you approve once
  vercel teams ls        # the team is "faresoft"
  ```

## 1. Create the project (Root Directory `src`)

`vercel link` cannot set the Root Directory, so create the project through the Vercel API with the CLI token. Then link the local copy:

```bash
TOKEN=$(python3 -c "import json;print(json.load(open('$HOME/Library/Application Support/com.vercel.cli/auth.json'))['token'])")
curl -s -X POST "https://api.vercel.com/v11/projects?slug=faresoft" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"boohood","framework":"nextjs","rootDirectory":"src","gitRepository":{"type":"github","repo":"yoplait/boohood"}}'

vercel link --yes --project boohood --scope faresoft
```

- **Git connection:** the project is linked to GitHub, so every push to `main` deploys to production and every pull request gets a preview.
- **Node.js version:** comes from `"engines": {"node": "24.x"}` in `src/package.json`. The API does not accept a `nodeVersion` field.
- **Ignored files:** `vercel link` creates `.vercel/` and `.env.local`. Git ignores both.

## 2. Create the Neon database

```bash
vercel integration add neon --name boohood-db --billing-plan free_v3 \
  --meta region=fra1 --meta auth=false -e production -e preview --no-env-pull --scope faresoft
```

The CLI asks you to accept the Vercel Marketplace addendum and Neon's terms and privacy policy. This step must be done by a person. Neon then adds these variables to the project:

- `DATABASE_URL`: pooled connection. The app uses this one.
- `DATABASE_URL_UNPOOLED`: direct connection. Migrations use this one.
- `PG*` and `POSTGRES_*` helpers.

## 3. Production variables and local secrets

```bash
printf "https://boohood.app" | vercel env add APP_URL production --scope faresoft
printf "https://boohood.app" | vercel env add APP_URL preview --scope faresoft

vercel env pull src/.env.production --environment production --yes --scope faresoft
```

`src/.env.production` is git-ignored and excluded from uploads by `.vercelignore`. Add the demo password to that file locally. It is not a Vercel variable.

```bash
printf 'DEMO_PASSWORD="%s"\n' "$(openssl rand -base64 18 | tr -d '/+=')" >> src/.env.production
```

## 4. Migrate and seed

```bash
make prod-migrate      # uses DATABASE_URL_UNPOOLED; applies every migration
make prod-seed         # asks for confirmation; loads the synthetic demo data
```

`make prod-seed` only replaces accounts ending in `@demo.boohood.app` and prints a fresh demo invitation link.

## 5. Deploy

```bash
vercel deploy --prod --yes --scope faresoft
```

The CLI uploads the repository root, about 850 KB, and builds in `src/`. `.vercelignore` keeps secrets, `node_modules`, build output and the planning folders out of the upload. After this first deployment, pushes to `main` deploy automatically.

## 6. Custom domain and DNS

```bash
vercel domains add boohood.app boohood --scope faresoft
```

```bash
vercel domains add www.boohood.app boohood --scope faresoft   # then set it to redirect (308) to boohood.app in Settings → Domains
```

The domain is registered at Namecheap and its DNS is managed from the fareso/infra Terraform repository. Vercel asks for these records:

| Type | Host | Value | TTL |
| --- | --- | --- | --- |
| A | `@` | `216.198.79.1` | 300 |
| A | `@` | `64.29.17.1` | 300 |
| CNAME | `www` | `b5950c9cdf4a8fe4.vercel-dns-017.com.` | 300 |

Remove Namecheap's parking records (`@` A `192.64.119.245` and `www` CNAME `parkingpage.namecheap.com.`). No TXT record is needed for Vercel. Vercel shows `verified: true` and, once the records resolve, `misconfigured: false`. It then issues the HTTPS certificate on its own. `.app` is on the HSTS preload list, so browsers only ever open it over HTTPS.

**Previous domain.** `boohood.faresoft.tech` (CNAME in the `dns-faresoft` zone) stays on the project and serves the same app, so QR invitations printed before the move keep working. Keep it until 29 Jan 2027. The `boohood.app` zone is `terraform/dns-boohood` in fareso/infra (`./tf.sh dns-boohood apply`).

The CNAME target is not a website. Opening `https://b5950c9cdf4a8fe4.vercel-dns-017.com/` returns `404 DEPLOYMENT_NOT_FOUND`, which is expected.

## 7. Check

```bash
make prod-check DEPLOY_URL=https://boohood.app
```

Expected output:

```text
{"status":"ok","db":"ok"}
Landing: 200
Unknown pass page: ok
```

If your machine still says "Could not resolve host", it has cached the old negative DNS answer. Check through a public resolver instead:

```bash
dig +short boohood.app @8.8.8.8
curl -s --resolve boohood.app:443:$(dig +short b5950c9cdf4a8fe4.vercel-dns-017.com @8.8.8.8 | tail -1) https://boohood.app/api/health
```

On macOS, `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` clears the cache.

Deployment URLs such as `boohood-xxxx-faresoft.vercel.app` show "Protected by Vercel Authentication". This is Vercel's default deployment protection. The custom domain is public, and it is the URL to give judges.

## 8. Sign in with Google (optional)

The "Continue with Google" button appears only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. Email and password sign-in keeps working without them, and judges and the e2e tests use it.

1. **Google Cloud project:** create one at <https://console.cloud.google.com/projectcreate>, named `boohood`.
2. **Brand** (<https://console.cloud.google.com/auth/branding>):
   - App name: `BooHood`, with your support and developer contact email.
   - Home page `https://boohood.app`, privacy policy `https://boohood.app/privacy`, terms `https://boohood.app/terms`.
   - Authorized domain `boohood.app`.
   - Logo: `03-design/logo/BooHood.png` (120×120). Uploading a logo makes Google review the brand.
3. **Data access:** only the non-sensitive scopes `openid`, `.../auth/userinfo.email` and `.../auth/userinfo.profile`.
4. **Audience:** External. Choose **Publish app** to move it from Testing to In production.
5. **Domain ownership:** Google's brand check needs the home page domain to be verified in Search Console (<https://search.google.com/search-console>). The app already serves the HTML tag `google-site-verification` from `src/app/layout.tsx`. Add the URL-prefix property `https://boohood.app` and choose **Verify**. After a failed attempt, Google asks you to wait 24 hours before retrying the brand verification.
6. **Client:** create a **Web application** at <https://console.cloud.google.com/auth/clients>.
   - Authorized JavaScript origins: `https://boohood.app` and `http://localhost:3000`.
   - Authorized redirect URIs: `https://boohood.app/api/auth/google/callback` and `http://localhost:3000/api/auth/google/callback`.
7. **Store the credentials in Vercel.** Do not paste them in chats or commit them.

   ```bash
   vercel env add GOOGLE_CLIENT_ID production --scope faresoft      # type: Config (the client id is public)
   vercel env add GOOGLE_CLIENT_SECRET production --scope faresoft  # type: Secret
   ```

   For local testing, put the same two lines in `src/.env`.
8. Run `make prod-migrate`, which creates the `Account` table, before deploying the code that needs it.

Check that `/api/auth/google` answers `307` towards `accounts.google.com`.

## 9. Web Analytics

BooHood uses Vercel Web Analytics, which sets no cookies. `src/components/SiteAnalytics.tsx` replaces `/join/<token>` with `/join/[token]` before a page view is sent, so invitation tokens never reach the analytics data.

1. In the Vercel project, open **Analytics** and choose **Enable**.
2. Redeploy. Check that `https://boohood.app/_vercel/insights/script.js` returns `200`.

## 10. Languages

No configuration is needed. BooHood follows the browser's language (Spanish or English) and stores the EN · ES choice in the `bh_locale` cookie. To check the production site in Spanish:

```bash
curl -s -H "Accept-Language: es-ES" https://boohood.app/ | grep -o 'lang="es"\|Tu barrio. Tu magia.'
```

## 11. Suggestion box

Anyone can send suggestions at `/feedback`. They are stored in the `Feedback` table, and only the emails in `FEEDBACK_ADMIN_EMAILS` can read them at `/feedback/inbox` after signing in.

```bash
vercel env add FEEDBACK_ADMIN_EMAILS production --scope faresoft   # e.g. owner@example.com (comma-separated)
make prod-migrate                                                   # creates the Feedback table
```

Run the migration before deploying the code that needs it.

## 12. Environments (git flow)

| Branch | URL | Vercel environment | `APP_URL` |
| --- | --- | --- | --- |
| `main` | `https://boohood.app` | Production | `https://boohood.app` |
| `preprod` | `https://preprod.boohood.app` | Preview, branch `preprod` | `https://preprod.boohood.app` |
| `dev` | `https://dev.boohood.app` | Preview, branch `dev` | `https://dev.boohood.app` |

- Each subdomain is a Vercel project domain tied to its git branch, and a CNAME in `terraform/dns-boohood` (fareso/infra).
- `src/vercel.json` sets `git.deploymentEnabled` so only `main`, `preprod` and `dev` deploy.
- `APP_URL` is set per branch (`vercel env add APP_URL preview dev`), so invitation links point to the right environment.
- **Database:** Preview deployments currently use the production Neon database. Give `dev` and `preprod` their own Neon branches before testing writes there (Vercel → Storage → Neon → Branches), and set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for those git branches.
- Google sign-in only works on the origins registered in the OAuth client. Add `https://dev.boohood.app` and `https://preprod.boohood.app` (and their `/api/auth/google/callback`) to use it there.

## Judge access

- Put `judge@demo.boohood.app` and the production `DEMO_PASSWORD` **only** in the Devpost testing field. Never put them in the repository or the video.
- Keep the Vercel project and the Neon database until **29 Jan 2027, 13:00 PT**.
- Neon suspends the database after 5 minutes without traffic. The first request after that takes under a second longer.

## Updates and rollback

- **Code changes:** every push to `main` deploys automatically, and pull requests get preview URLs.
- **Rollback:** open **Deployments**, choose the last good one, then **⋯** and **Promote to Production**. This is instant.
- **New migrations:** run `make prod-migrate` **before** pushing the code that needs them.

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `vercel` fails with "Unknown system error -88" | Install the JavaScript CLI: `npm i -g vercel@65.16.0` |
| `vercel integration add` stops after the terms text | It is waiting for "Accept all of the documents?". Run it in an interactive terminal |
| Build fails with "No Next.js version detected" | Root Directory is not `src`. Fix it in **Settings**, then **General** |
| `/api/health` returns 503 `db: unreachable` | `DATABASE_URL` is missing in the environment, or the database is not migrated |
| Invitation links point to the wrong host | `APP_URL` is wrong. Update it and redeploy |
| Domain shows "Invalid Configuration" | The CNAME is not published yet. Check with `dig +short boohood.app CNAME @8.8.8.8` |
