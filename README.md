# InvoiceFlow

InvoiceFlow is a production-oriented Next.js 16 App Router application for creating invoices, managing customers, reporting, PDF export, and private account backups.

## Requirements

- Node.js 20 or newer
- A Supabase project
- Email/password authentication enabled in Supabase

## Local configuration

Copy `.env.example` to `.env.local` and supply the values from **Supabase Dashboard → Project Settings → API**:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use the project root URL, without `/rest/v1`. The publishable key is browser-safe and RLS is the authorization boundary. Never expose a secret or service-role key through a `NEXT_PUBLIC_` variable.

## Database setup

Run the SQL files in this exact order using **Supabase Dashboard → SQL Editor**, or apply them in filename order with the Supabase CLI:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_row_level_security.sql`
3. `supabase/migrations/0003_private_storage.sql`
4. `supabase/migrations/0004_invoice_transactions.sql`
5. `supabase/migrations/0005_authenticated_table_grants.sql`
6. `supabase/migrations/0006_invoice_reporting.sql`

The first migration creates application tables, constraints, indexes, timestamp triggers, automatic user provisioning, and the atomic `reserve_invoice_number()` function. The second enables owner-only RLS. The third creates the private `company-assets` bucket and owner-folder Storage policies.

New Storage objects must use the authenticated user ID as the first path segment:

```text
{user-id}/logos/company-logo.png
{user-id}/signatures/signature.png
```

## Authentication configuration

In **Authentication → URL Configuration**:

- Set the Site URL to `http://localhost:3000` for local development.
- Add `http://localhost:3000/auth/callback` to Redirect URLs.
- Add the equivalent production callback URL before deployment.

Email confirmation is supported and recommended. Password recovery returns through `/auth/callback?next=/reset-password`. Configure custom SMTP before production; the default Supabase email service is intended only for limited testing.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
git diff --check
```

## Production E2E testing

Playwright runs Chromium by default, starts the local application automatically, and retains screenshots and traces only when a test fails. Use a dedicated, non-production Supabase project with two persistent confirmed users. Never point cleanup-capable test automation at production.

```dotenv
E2E_BASE_URL=http://127.0.0.1:3000
E2E_USER_A_EMAIL=
E2E_USER_A_PASSWORD=
E2E_USER_B_EMAIL=
E2E_USER_B_PASSWORD=
E2E_ALLOW_REGISTRATION=false
```

```bash
npx playwright install chromium
npm run test:e2e
npm run test:e2e:headed
npm run test:e2e:ui
```

Test records use per-run unique names. The suite does not use a service-role key, bypass RLS, delete whole accounts, or perform destructive bulk cleanup. Records can be periodically removed from the dedicated test project by an administrator after confirming the project reference. Registration is skipped unless `E2E_ALLOW_REGISTRATION=true`; email confirmation and delivery are not assumed.

The suites cover authentication and persistence, customer CRUD/archive/import, invoice calculations/lifecycle/snapshots, authenticated PDF bytes and headers, reports/CSV/backup exports, keyboard behavior, focused axe checks, and two-user owner isolation. Tests needing credentials skip with an explicit reason; public auth and unauthenticated endpoint tests can still run locally.

## Deploy to Vercel

1. Import the Git repository into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` to the Production environment. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin with no trailing slash.
3. Set the production domain and deploy.
4. In Supabase Authentication URL Configuration, set the production Site URL and add `https://your-domain.example/auth/callback` as an allowed redirect URL.
5. Redeploy whenever environment variables change.

Do not configure a service-role key in Vercel for this application. The publishable key is expected in browser code; authorization remains enforced by authentication, owner filters, RLS, and private Storage policies.

### Supabase production configuration

- Apply migrations `0001` through `0006` in order and verify the migration history.
- Keep email confirmation enabled if confirmed accounts are desired.
- Configure custom SMTP for reliable production confirmation and password-recovery email.
- In Authentication password security, require at least eight characters containing a letter and a number so direct Auth API calls match the application rule.
- Review Supabase Auth rate limits before launch, with explicit limits for password sign-in, sign-up, password recovery, and token refresh; the browser cooldown is usability feedback, not a security control.
- Confirm the `company-assets` bucket is private and its owner-folder policies remain active.
- Test every application table and Storage policy with two separate users; one user's IDs and asset paths must remain unavailable to the other.

### Production checklist

- [ ] Desired email confirmation behavior is enabled.
- [ ] Custom SMTP is configured.
- [ ] Hosted Auth password policy and rate limits match the requirements above.
- [ ] All six database migrations are applied.
- [ ] RLS is tested with two users.
- [ ] Private Storage and owner-folder policies are verified.
- [ ] PDF preview and download work in production.
- [ ] Mobile sharing works over HTTPS.
- [ ] Reports and CSV export are tested.
- [ ] Global search returns only the signed-in user's records.
- [ ] Customer CSV import handles quoted commas and invalid rows.
- [ ] JSON backup excludes secrets, signed URLs, and binary assets.
- [ ] Error and not-found pages are tested.
- [ ] Light, dark, and system themes are readable.
- [ ] Keyboard-only navigation, 200% zoom, and reduced-motion mode are checked.
- [ ] `.env.local` is ignored and no environment secrets are committed.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass.

### Preview deployment verification

1. Push the repository and import it into Vercel.
2. Add the three documented `NEXT_PUBLIC_*` variables to Preview without adding a service-role key.
3. Deploy a preview and add its exact `/auth/callback` URL to Supabase Redirect URLs before testing authentication.
4. Verify login, refresh persistence, logout, email callback handling, and protected-route redirects.
5. Verify private logo/signature rendering, PDF download, and browser sharing over HTTPS.
6. Verify dashboard metrics, reports, CSV export, and JSON backup.
7. Set `E2E_BASE_URL` to the preview origin and run `npm run test:e2e` with both isolated users.
8. Confirm User B receives not-found behavior for User A customer, invoice, PDF, search, CSV, and backup data.
9. Check `/api/health` returns 200, `status: ok`, a version, a timestamp, and `Cache-Control: no-store`.
10. Inspect response headers for `nosniff`, referrer policy, permissions policy, frame denial/CSP, and HSTS on production HTTPS.
11. Promote only the deployment that passes these checks.

To roll back application code, redeploy a known-good Vercel deployment. Do not automatically reverse database migrations: prefer a reviewed forward-fix migration because dependent data and policies may already rely on the current schema.

### Database verification

Apply migrations in strict order: `0001`, `0002`, `0003`, `0004`, `0005`, then `0006`. Run the read-only checklist at `supabase/verification/phase-9-production-check.sql` to confirm the required tables, RLS flags, private Storage bucket, transactional/reporting functions, and authenticated grants. Review the returned object list against the migration files; the verification SQL performs no writes.

### Monitoring and hardening notes

- Monitor `/api/health` from an external HTTPS uptime check. It intentionally performs no database query and exposes no environment or Supabase details.
- Server failures use stable codes and explicitly selected metadata. Do not log credentials, cookies, tokens, keys, signed URLs, customer notes, bank details, or invoice snapshots.
- Global headers deny framing, MIME sniffing, sensitive browser capabilities, and unsafe referrer leakage. HSTS is emitted only in production.
- The CSP restricts scripts, styles, connections, fonts, images, forms, frames, base URLs, and object embeds. Preview-test authentication, signed images, and framework hydration after changing any allowed origin.
- Configure Vercel function-error and uptime alerts before launch, and retain only the minimum logs needed for diagnosis.

## Security model

- `@supabase/ssr` stores sessions in cookies.
- `src/proxy.ts` refreshes tokens and performs optimistic redirects.
- The protected route-group layout verifies the user against Supabase Auth.
- Every application table has Row Level Security enabled.
- Users can access only rows whose owner ID matches `auth.uid()`.
- Company assets are private and scoped to owner-specific folders.
- The service-role key is neither required nor used by the application.
