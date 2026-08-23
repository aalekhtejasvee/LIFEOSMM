# 🧠 LifeOS — AI-Powered Personal Life Operating System

> Ek AI-powered personal life operating system jo aapki poori life ko ek jagah manage kare — goals, habits, finances, decisions, aur mental clarity.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres + Auth) · Google Gemini · Vercel

---


## ⚡ Works instantly — no backend needed (Demo Mode)

Yeh build **bina Supabase/Gemini ke bhi fully functional** hai:

| Feature | Demo Mode (no env) | Real Mode (env configured) |
|---|---|---|
| Auth | Browser localStorage sessions | Supabase Auth (email + Google OAuth) |
| Data (goals/habits/money/check-ins) | Browser localStorage | Supabase (schema.sql ready) |
| AI (chat, blueprint, breakdown, focus, decisions) | Built-in offline AI engine | Google Gemini (`GEMINI_API_KEY`) |

- Login page pe **"Sample data ke saath explore karo"** button — 1 click me fully-populated demo account (4 habits, 3 goals, 45 din ka money data, check-ins, decision).
- Naya account: Signup → 5-step onboarding → AI **Life Blueprint** (pillars + 90-day plan) → pehla goal + 2 starter habits auto-create.
- Saare env vars `NEXT_PUBLIC_*` hain, isliye mode build-time pe decide hota hai. `.env.local` me Supabase daaloge toh agle build se real mode active.

> Demo mode = local-first prototype. Passwords plain localStorage me hain (sirf demo ke liye) — production me hamesha Supabase use karo.

## ✅ Phase 1 (Foundation) — DONE

| Area | Status |
|------|--------|
| Next.js 14 + TypeScript + Tailwind setup | ✅ |
| Supabase clients (browser / server / middleware) | ✅ |
| Gemini AI client + JSON helpers | ✅ |
| Auth: Email/Password Signup + Login | ✅ |
| Auth: Google OAuth | ✅ |
| Auth: Forgot password + email verify callback | ✅ |
| Protected routes (middleware) | ✅ |
| Landing page (glassmorphism, dark mode) | ✅ |
| Full SQL schema — 9 tables + RLS + indexes | ✅ |
| Shared TypeScript types | ✅ |
| Production build passing | ✅ |

Dashboard + Onboarding abhi placeholder hain (Phase 2 me banenge).

---

## 🚀 Setup (5 minutes)

### 1. Install dependencies
```bash
cd lifeos
npm install
```

### 2. Supabase project banao
1. [supabase.com](https://supabase.com) pe ek free project banao.
2. **SQL Editor** kholo → `supabase/schema.sql` ka pura content paste karke **Run** karo.
   - Yeh saari 9 tables, RLS policies, auto-profile trigger aur indexes bana dega.
3. **Project Settings → API** se ye 3 cheezein copy karo:
   - Project URL
   - `anon` public key
   - `service_role` key (secret)

### 3. Google OAuth (optional, abhi skip kar sakte ho)
Supabase Dashboard → **Authentication → Providers → Google** enable karke
Google Cloud Console se Client ID/Secret daalo. Redirect URL:
`https://<your-project>.supabase.co/auth/v1/callback`

### 4. Gemini API key
[Google AI Studio](https://aistudio.google.com/app/apikey) se free API key banao.

### 5. Environment variables
`.env.example` ko copy karke `.env.local` banao aur values bharo:
```bash
cp .env.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
GEMINI_API_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 6. Run
```bash
npm run dev
```
Open http://localhost:3000

> Check config wiring: visit `http://localhost:3000/api/health`

---

## 📁 Structure (current)
```
lifeos/
├── app/
│   ├── (auth)/         # login, signup, forgot-password, actions.ts
│   ├── auth/callback/  # OAuth + email verify handler
│   ├── api/health/     # config check endpoint
│   ├── dashboard/      # protected (placeholder)
│   ├── onboarding/     # placeholder
│   ├── layout.tsx
│   ├── page.tsx        # landing page
│   └── globals.css
├── components/auth/    # LoginForm, SignupForm, AuthButton
├── lib/
│   ├── supabase/       # client.ts, server.ts, middleware.ts
│   ├── gemini/         # client.ts
│   └── utils.ts
├── types/index.ts
├── supabase/schema.sql # ← run this in Supabase
├── middleware.ts
└── .env.example
```

---

## 🗺️ Roadmap (next phases)
- **Phase 1.5** — ✅ AI Onboarding (Life Interview → Blueprint → first goal/habit) — done (demo mode)
- **Phase 2** — ✅ Goals + Habits modules (AI breakdown, streaks, heatmap) — done (demo mode)
- **Phase 3** — ✅ Daily Check-in, Finance tracker, Decision AI — done (demo mode)
- **Phase 4** — ✅ AI Chat, Insights, Profile/Settings — done (demo mode)
- **Phase 5** — Polish + cloud-sync of demo-mode data to Supabase (in progress)

---

## 🚢 Deploy on Vercel
1. Code ko GitHub pe push karo.
2. [vercel.com](https://vercel.com) pe import karo.
3. Saare env variables add karo (production `NEXT_PUBLIC_APP_URL` = aapka domain).
4. Deploy. Supabase Auth → URL Configuration me production URL add karna mat bhoolna.
