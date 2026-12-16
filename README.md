# מתחזקים עם ערן פלג

Workout and nutrition coaching app for trainer Eran Peleg. Hebrew, right-to-left, works as a web app that installs on the phone's home screen.

- **Frontend:** Vite, plain JavaScript (`src/app.js`), styles in `src/style.css`
- **Backend:** Supabase (sign-in, Postgres database, photo and video storage, live updates)
- **Hosting:** Vercel

## One-time setup

### 1. Supabase
1. Create a project at supabase.com. Region: **Frankfurt (eu-central-1)**.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` → **Run**.
3. New query: paste `supabase/seed.sql` → **Run**. This loads starter exercises and foods. Eran can replace them later by importing his sheet.
4. **Authentication → Sign In / Providers → Email**: turn **off** "Confirm email". Clients then join straight from the invite link without a confirmation email.
5. **Authentication → URL Configuration**: set **Site URL** to the app's address (for example `https://eran-app.vercel.app`). Password-reset links go there.
6. **Project Settings → API**: copy the **Project URL** and the **anon public** key for step 2.

### 2. Vercel
1. At vercel.com, **Add New → Project** → import the `eran-app` repo from GitHub. Vercel detects Vite by itself.
2. **Deploy**. Every push to `main` redeploys automatically.

The project URL and the **publishable** key live in `src/config.js`. That key is designed to be public: what each user can see or change is enforced in the database by row-level security. To point the app at another project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel. Never put a **secret** (or service_role) key in the app or in Vercel.

### 3. Eran's trainer account
1. Supabase → **Authentication → Users → Add user → Create new user**: Eran's email and a password, with **Auto Confirm User** checked.
2. SQL Editor, with his email:
   ```sql
   update public.profiles set role = 'trainer', name = 'ערן פלג'
   where id = (select id from auth.users where email = 'ERAN@EMAIL.COM');
   ```
3. Eran opens the app and signs in. Clients only ever join through his invite links.

## How it works

- **Invites:** Eran creates a one-time link. The client fills in the questionnaire, picks a password, and their account is created.
- **Automatic drafts:** when Eran opens the app, every new client gets a draft workout plan and menu built from the questionnaire and his tagged banks. Nothing reaches the client until he approves it.
- **Client data:** workouts, meals (with photo) and weekly check-ins (weight plus 4 photos) are saved to the database. Photos sit in a private storage bucket that only the client and the trainer can read.
- **Weak connection:** finished workouts and meal and check-in records queue on the phone and are sent when the connection returns. Photos need a connection at the moment of sending.
- **Live updates:** Eran's screen shows a toast and refreshes when a client reports something.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the two Supabase values
npm run dev
```

`test/` holds a stand-in for Supabase that runs in the browser, used for automated end-to-end tests without a real project:

```bash
npx vite build --config test/vite.mock.config.js && npx vite preview --config test/vite.mock.config.js
```

## Not built yet
- Push notifications to Eran's phone (in-app updates only for now)
- Body measurements in the weekly check-in
- Chat between Eran and clients
- Privacy policy and consent screen before launch to real clients
