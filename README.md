# Shardagram Confessions

Anonymous student confession wall built for **Shardagram Agra (@shardagram.agra)** — the Instagram student community of Sharda University Agra.

## Features
- **Public wall & home**: warm cream-and-pastel editorial UI (`#FBF8F3` paper, `#17151F` ink, `#FF7A59` coral accent), dark mode toggle, live counters, Confession of the week, configurable sponsor banner, search, category chips, sort tabs, and pagination.
- **Instant anonymous confessions**: no login, no email, no IP stored. Drafts auto-save locally. On submit, the server runs local safety checks (phone numbers, emails, `@handles`, links, roll-number patterns, banned words), rate limiting, and honeypot/timing checks. Clean posts publish immediately as `'approved'`.
- **Crisis care**: possible self-harm or crisis messages are never saved or published; the author gently receives **Tele-MANAS (14416)** and **112** support info.
- **Community auto-hide & Admin studio (`/admin`)**: posts and replies reported 3 times automatically hide from the public wall. Google Sign-In admin studio (restricted to allowlisted admin emails in both `/api/admin/allowlist-status` and `firestore.rules`) opens directly to the **Published** list with one-click **Unpublish**, **Delete**, pinning, category edits, reports/replies moderation, analytics charts, settings, CSV export, and 1-click sample seeding/deletion.
- **Instagram export studio**: generate crisp `1080×1350` post PNGs, `1080×1920` story PNGs, up to 5-slide carousel ZIPs, and ready-to-paste captions.

## Environment Variables
Copy `.env.example` to `.env` (or configure in **Settings > Secrets** on AI Studio):
- `ADMIN_EMAILS`: Comma-separated list of Google emails allowed into `/admin` (default: `hello.bottlesup@gmail.com`).
- `RATE_LIMIT_SALT`: Random secret string used to hash IPs for short-lived rate limiting (raw IPs are never stored).
- `APP_URL`: Public URL of the deployed app.

## Admin Email Setup (Firebase Rules)
To add or change admin emails:
1. Update `ADMIN_EMAILS` in your environment variables / Secrets.
2. Update `isAllowlistedAdminEmail()` in `/firestore.rules` with the exact same verified Google email(s).
3. Redeploy Firestore rules: `firebase deploy --only firestore:rules`.

## Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Visit `/admin` to sign in with your allowlisted Google email and click **Seed 10 samples** under the **Published** tab to populate the wall with clean fictional confessions (you can delete all samples in one click later).

## Production Build & Deploy
```bash
npm run build
npm start
```

## Security Note
Review and harden `firestore.rules` before sharing the app broadly, especially the admin email allowlist and rate limits. Because the app runs on a client-side Firestore setup (no server-side Admin SDK), strict `firestore.rules` validate status, text length, category, allowed fields, server timestamps, and counter increments on every public write.
