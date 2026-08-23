# 🚀 LifeOS — Netlify pe Deploy Kaise Karein

Yeh zip Netlify pe host karne ke liye ready hai. 2 tareeke hain:

---

## ✅ Tareeka 1: GitHub se (RECOMMENDED — best for Next.js)

Next.js full app (SSR + API routes + middleware + auth) ko **GitHub connect** karke deploy karna sabse aasaan aur reliable hai.

1. Is zip ko **extract** karo.
2. Folder ko ek **GitHub repo** mein push karo:
   ```bash
   cd lifeos
   git init
   git add .
   git commit -m "LifeOS phase 1"
   git branch -M main
   git remote add origin https://github.com/<tumhara-username>/lifeos.git
   git push -u origin main
   ```
3. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → GitHub repo select karo.
4. Build settings automatic detect ho jaayenge (`netlify.toml` se):
   - Build command: `npm run build`
   - Publish directory: `.next`
   - `@netlify/plugin-nextjs` plugin already configured hai.
5. **Environment variables** add karo (Site settings → Environment variables):
   ```
   NEXT_PUBLIC_SUPABASE_URL       = ...
   NEXT_PUBLIC_SUPABASE_ANON_KEY  = ...
   SUPABASE_SERVICE_ROLE_KEY      = ...
   GEMINI_API_KEY                 = ...
   NEXT_PUBLIC_APP_URL            = https://<tumhara-site>.netlify.app
   ```
6. **Deploy site** dabao. Done! 🎉

---

## ✅ Tareeka 2: Netlify CLI se (drag-drop ke bina, direct upload)

1. Extract karo, terminal kholo:
   ```bash
   cd lifeos
   npm install
   npm install -g netlify-cli
   netlify login
   netlify deploy --build --prod
   ```
2. CLI khud build karega aur deploy kar dega.
3. Environment variables Netlify dashboard se add karna mat bhoolna (upar wali list).

---

## ⚠️ Zaroori Baatein

- **Pehle Supabase setup karo**: `supabase/schema.sql` ko Supabase SQL Editor mein run karo (9 tables ban jaayengi). Warna login/signup kaam nahi karega.
- **Gemini key** AI features ke liye chahiye.
- Deploy ke baad **Supabase → Authentication → URL Configuration** mein apna Netlify URL (`https://<site>.netlify.app`) add karo (redirect URLs + site URL). Warna Google login / email verify redirect fail hoga.
- `NEXT_PUBLIC_APP_URL` ko production URL pe set karna zaroori hai (auth callbacks isi pe depend karte hain).

> ❌ Sirf static drag-and-drop zip se yeh app **nahi** chalega, kyunki ismein server-side auth, API routes aur middleware hain. GitHub ya CLI method use karo (dono upar diye hain) — `@netlify/plugin-nextjs` baaki sab handle kar leta hai.
