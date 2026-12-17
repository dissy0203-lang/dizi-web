# Dizi Keychain

A responsive storefront for Dizi digital keychains. It includes an interactive Three.js preview, a local-first cart, product browsing and reviews, Supabase email/Google authentication, Supabase-backed checkout, and role-protected admin pages.

## Requirements

- Node.js 20.9 or newer
- A Supabase project
- Google OAuth credentials if Google sign-in is required

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon/publishable key.
3. In the Supabase SQL Editor, run `supabase/schema.sql`, then run `supabase/seed.sql`.
4. Start the app with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Without Supabase environment values, the storefront uses demo catalog data. Sign-in and checkout stay disabled until Supabase is configured.

## Supabase setup

### Database and sample catalog

Run `supabase/schema.sql` once in the Supabase SQL Editor. It creates the catalog, account, order, review and image storage policies, plus the atomic `create_order` function. Run `supabase/seed.sql` to add eight example designs, each listed at ₹450. The seed is safe to rerun by product slug.

The order function verifies product prices and stock on the server, reserves stock in a transaction, and stores the customer, order and line items together. The browser never sends a trusted price.

### Email and Google authentication

Email/password sign-in is available after configuring the public project values. To enable Google:

1. In Supabase, open **Authentication → Sign In / Providers → Google** and enable the provider.
2. Create OAuth credentials in Google Cloud. Add the Supabase callback URL shown in the provider settings to Google’s authorized redirect URIs.
3. In Supabase **Authentication → URL Configuration**, set your site URL and add `http://localhost:3000/auth/callback` plus your deployed site’s `/auth/callback` URL to the allowed redirect URLs.

### Make the first admin

1. Sign up through `/signup` using the account that should manage the store.
2. In the Supabase SQL Editor, promote that account by email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@example.com';
   ```

3. Sign out and back in, then open `/admin`. The admin role is checked on the server and reinforced by table and storage RLS policies.

## Deploy to Vercel

Import `dissy0203-lang/dizi-web` into Vercel with the **Next.js** framework preset and the repository root as the project root. Add these environment variables for Production, Preview and Development:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Deploy after the schema and seed data are in place. Add the Vercel deployment URL to Supabase’s allowed auth redirect URLs. The project uses Next.js output under `.next`; do not set Vercel’s Output Directory to `public`.

## Payments

Checkout offers mock, UPI and card choices, but this build does not collect money: each order remains `payment_status = 'pending'`. Connect and verify a payment provider on the server before treating an order as paid or fulfilling it. Never mark payment as paid from a browser request.

## Product images

The three supplied Dizi renders are in `public/products/`. The SQL creates a public `product-images` Supabase Storage bucket for catalog uploads; only an authenticated admin can upload or delete objects. Existing sample products reference the optimized local renders.

## Useful commands

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — production server
- `npm run lint` — ESLint
