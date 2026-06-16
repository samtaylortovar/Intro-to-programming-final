# Life CRM — Setup & Deployment

## Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth + RLS)
- Deploy: **Vercel** (recommended for Next.js)

---

## 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) → New Project
2. In **SQL Editor → New Query**, paste and run `supabase/migrations/001_initial.sql`
3. Go to **Authentication → Users → Add User** — create your account (email + password)
4. To load seed data: open `supabase/seed.sql`, replace `YOUR_USER_UUID_HERE` with your user ID
   (found in Authentication → Users), then run in SQL Editor

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase Dashboard → Project Settings → API.

---

## 3. Local Development

```bash
npm install
npm run dev
# opens at http://localhost:3000
```

---

## 4. Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Git Repository
3. Add environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy — Vercel auto-detects Next.js

**Why Vercel over Netlify:** Next.js App Router features (middleware, server components, server actions) are first-class on Vercel. Netlify requires a separate `@netlify/next` adapter and has had edge-middleware compatibility issues with `@supabase/ssr`. Use Vercel.

---

## 5. Supabase Auth Settings

In Supabase Dashboard → Authentication → URL Configuration:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/**`

---

## Mobile Access

Once deployed to Vercel, the URL works on any device. On iOS you can "Add to Home Screen" from Safari for an app-like experience.
