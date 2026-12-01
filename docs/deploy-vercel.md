# Deploy BooHood to Vercel and Neon

**English** · [Español](deploy-vercel.es.md)

This guide puts BooHood on a public URL at no cost. The app runs on **Vercel (Hobby plan)** and PostgreSQL runs on **Neon (Free plan)**. Both are free with no card. Neon's free plan has no time limit, so the app can stay online until judging ends on 29 Jan 2027.

Vercel's Hobby plan is for personal, non-commercial use. A hackathon demo fits. A commercial BooHood would need Vercel Pro or another host.

## Overview

| Step | Who | Where |
| --- | --- | --- |
| 1. Push the code to GitHub | You | Terminal |
| 2. Create the database | You | neon.com |
| 3. Migrate and seed the database | Kiro or you | `make prod-migrate`, `make prod-seed` |
| 4. Import the repository | You | vercel.com |
| 5. Check the deployment | Kiro or you | `make prod-check` |
| 6. Add `boohood.faresoft.tech` | You in Vercel, then the DNS (Terraform) step | Vercel and Namecheap |

## 1. Push the code to GitHub

Vercel builds from GitHub, so the repository must contain the latest commits.

```bash
git push origin main
```

Then check on <https://github.com/yoplait/boohood> that the repository is **public** and that **About** shows the MIT license.

## 2. Create the database in Neon

1. Sign in at <https://neon.com> and create a project:
   - **Name:** `boohood`
   - **Postgres version:** 17
   - **Region:** AWS Europe Central (Frankfurt), `eu-central-1`
2. Open **Connect** and copy two connection strings:
   - **Pooled** (the host contains `-pooler`). The app uses this one.
   - **Direct** (turn off "Connection pooling"). Migrations use this one.

   Both must end in `?sslmode=require`.

## 3. Migrate and seed the production database

On your machine, create `src/.env.production` from the example. Git ignores this file, so it is never committed.

```bash
cp src/.env.production.example src/.env.production
```

Fill in the values:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** string |
| `DIRECT_DATABASE_URL` | Neon **direct** string |
| `APP_URL` | `https://boohood.faresoft.tech` |
| `DEMO_PASSWORD` | A new long random password, different from your local one. Generate it with `openssl rand -base64 18` |

Then run:

```bash
make prod-migrate     # creates the tables in Neon
make prod-seed        # asks for confirmation, then loads the synthetic demo data
```

`make prod-seed` prints a demo invitation link. Keep it for testing. It only replaces accounts ending in `@demo.boohood.app`.

## 4. Import the repository in Vercel

1. On <https://vercel.com/new>, choose **Import Git Repository**, then **GitHub**, and authorize access to `yoplait/boohood`.
2. Configure the project:

   | Setting | Value |
   | --- | --- |
   | Project name | `boohood` |
   | Framework preset | Next.js (detected automatically) |
   | **Root Directory** | **`src`** (click **Edit**, choose `src`). This is required: the app lives in `src/` |
   | Build command | default (`npm run build`, which runs `prisma generate && next build`) |
   | Install command | default |
   | Node.js version | 24.x (read from `package.json`) |

3. Under **Environment Variables**, add these for **Production** and **Preview**:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon **pooled** string |
   | `APP_URL` | `https://boohood.faresoft.tech`. Until the domain works, use the `https://boohood-….vercel.app` address Vercel gives you, then change it in step 6 |

   Do not add `DEMO_PASSWORD` or `DIRECT_DATABASE_URL`. The running app does not need them.

4. Click **Deploy**. The first build takes about a minute.

## 5. Check the deployment

Replace the address with your Vercel URL:

```bash
make prod-check DEPLOY_URL=https://boohood-xxxx.vercel.app
```

Expected output:

```text
{"status":"ok","db":"ok"}
Landing: 200
Unknown pass page: ok
```

Then test on a phone over mobile data:

1. Sign in as `judge@demo.boohood.app` with the production `DEMO_PASSWORD`.
2. Open a recipe and check the warning.
3. Switch the season and back.
4. Open the invitation link from step 3 in a private window.

## 6. Custom domain `boohood.faresoft.tech`

1. In Vercel, open **BooHood**, then **Settings**, then **Domains**, then **Add**, and type `boohood.faresoft.tech`.
2. Vercel shows a DNS record to create:

   | Type | Name | Value |
   | --- | --- | --- |
   | CNAME | `boohood` | the value shown by Vercel (for example `xxxx.vercel-dns-xxx.com`) |

3. **Hand-off to the DNS step:** copy the **Value** exactly as shown, or take a screenshot. The zone `faresoft.tech` is managed in the separate infrastructure Terraform repository (`dns-faresoft`), not in this repo. That step adds the CNAME, applies it in Namecheap and checks that it resolves publicly.
4. Wait until Vercel shows **Valid Configuration**. Vercel then issues the HTTPS certificate on its own.
5. If `APP_URL` still points at the `vercel.app` address, change it to `https://boohood.faresoft.tech` (**Settings**, then **Environment Variables**) and redeploy (**Deployments**, then **⋯**, then **Redeploy**). Invitation links and QR codes are built from `APP_URL`.
6. Run the check again:

   ```bash
   make prod-check DEPLOY_URL=https://boohood.faresoft.tech
   ```

   Then create a new Ghost Pass in the app, so its QR code uses the final domain.

## Judge access

- Put `judge@demo.boohood.app` and the production `DEMO_PASSWORD` **only** in the Devpost testing field. Never put them in the repository or the video.
- Keep the Vercel project and the Neon database until **29 Jan 2027, 13:00 PT**.
- Neon suspends the database after 5 minutes without traffic. The first request after that takes under a second longer.

## Updates and rollback

- Every push to `main` deploys automatically. Pull requests get preview URLs.
- If a new deployment breaks, open **Deployments**, choose the last good one, then **⋯** and **Promote to Production**. This is instant.
- New migrations: run `make prod-migrate` **before** pushing the code that needs them.

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| Build fails with "No Next.js version detected" | Root Directory is not `src`. Fix it in **Settings**, then **General** |
| `/api/health` returns 503 `db: unreachable` | `DATABASE_URL` missing or wrong in Vercel, or the string lacks `?sslmode=require` |
| Sign-in works but data is missing | `make prod-migrate` or `make prod-seed` was not run against this database |
| Invitation links point to `localhost` or `vercel.app` | `APP_URL` is wrong. Update it and redeploy |
| Domain stuck on "Invalid Configuration" | The CNAME is not published yet. Check with `dig +short boohood.faresoft.tech CNAME` |
