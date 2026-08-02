# InvoiceFlow

InvoiceFlow is a Next.js 16 App Router application for creating invoices, managing customers, and tracking payment status. Phase 2 provides Supabase SSR authentication and the secured PostgreSQL foundation; invoice CRUD is not connected yet.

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
```

## Security model

- `@supabase/ssr` stores sessions in cookies.
- `src/proxy.ts` refreshes tokens and performs optimistic redirects.
- The protected route-group layout verifies the user against Supabase Auth.
- Every application table has Row Level Security enabled.
- Users can access only rows whose owner ID matches `auth.uid()`.
- Company assets are private and scoped to owner-specific folders.
- The service-role key is neither required nor used by the application.
