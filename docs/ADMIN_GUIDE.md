# Sunaulo Jyoti Admin Dashboard — Setup & Owner Guide

Manage **https://jyotifoodproduct.com.np** from your phone or desktop without editing code or redeploying.

- **Admin Login URL:** `https://jyotifoodproduct.com.np/admin`
- **Public Storefront:** `https://jyotifoodproduct.com.np/` (no visitor login required)
- **Single Admin Account:** Configured strictly through server environment variables (`ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH`). No public registration, default password, or reset route exists.

---

## 1. Quick Owner Guide (From Your Phone)

### Add a New Spice
1. Open `/admin` and sign in.
2. Tap **Add Product** on the Dashboard (or **Products → Add Product**).
3. Enter the **Product Name** (English or नेपाली). The URL slug auto-fills.
4. Pick a **Category** and write a **Short Description** (plus optional longer details that expand under "Read more" on the product card).
5. Tap **Choose / Upload Photo** to snap a photo with your phone camera or pick from your gallery. Add descriptive alt text.
6. Choose **Where This Product Appears**:
   - New products default to **Products Catalogue** (`/` stays clean unless you also tick Home sections).
   - Add section-specific overrides (alternate packet photo or longer marketing copy) only where needed. Tap **Reset to default** anytime to fall back to the master product.
7. Scroll to **Live Phone Card Preview** to toggle between **Catalogue** and **Featured** cards.
8. Tap **Save Draft** to keep it private, or **Publish** to make it live immediately.

### Preview & Publish Pages
1. Go to **Pages** and tap any of the 8 routes (`Home`, `Products`, `About Us`, `Testimonials`, `Contact Us`, `Help & FAQ`, `Privacy Policy`, `Terms & Conditions`).
2. Edit text, Nepali lines, images, buttons, visibility switches, or reorder sections with ↑/↓ buttons.
3. Tap **Save Draft**, then **Preview Draft** to inspect the exact layout privately before customers see it.
4. Tap **Publish Section** or **Publish All** when ready.

> **Important notes:**
> - The Home hero image (`Heroproducts1.png`) is a flattened artwork image. Updating products in the catalogue does not change embedded packets inside that hero photo—upload an updated artwork there when needed.
> - Changing the **display email** in **Settings** updates all links and contact cards, but does **not** change which inbox receives Web3Forms submissions (controlled by `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`).
> - Footer copyright currently preserves `© 2026 Jyoti LLC. All rights reserved.` and is flagged in the Dashboard and Settings for legal review before changing it.

### Shared First-Order Offer
- Edit **Promotions → Shared First-Order Offer** once to update **both** the Home banner and the Products top offer banner (including the discount headline and WhatsApp claim wording).

### Archive & Restore
- Products, Testimonials, and FAQ items use **reversible archive** instead of instant deletion. Archived items disappear everywhere on the public site and can be restored as drafts anytime.
- Deleting a **Category** that still has products requires reassigning those products to another category first.
- Deleting an **Uploaded Media** file that is still used on any draft or published page/product is blocked until replaced.

---

## 2. Exact Windows PowerShell Local Setup Commands

```powershell
# 1. Install dependencies
npm install

# 2. Copy the environment template
Copy-Item .env.example .env.local

# 3. Generate your Argon2id password hash (prompts twice with hidden input)
npm run admin:hash
```

Copy the single `$argon2id$...` line printed by `npm run admin:hash` into `.env.local` and **escape every `$` as `\$`** (Next.js `@next/env` expands `$` variables even inside single quotes):

```dotenv
DATABASE_URL="pglite://./.data/local-pg"
ALLOW_LOCAL_PGLITE=true
ALLOW_LOCAL_MEDIA_STORAGE=true
ALLOW_INSECURE_LOCAL_COOKIE=true
ADMIN_USERNAME="owner"
ADMIN_PASSWORD_HASH=\$argon2id\$v=19\$m=65536,t=3,p=1\$...your-salt...\$...your-hash...
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY="your-web3forms-key"
```

> Quick PowerShell helper to format the hash line with `\$` escaping without saving your password:
> `(npm run -s admin:hash) -replace '\$', '\$'`

Then run migrations, seed the existing site content once, and start the app:

```powershell
# 4. Apply PostgreSQL/PGlite migrations
npm run db:migrate

# 5. Import existing website content (safe to run more than once — never overwrites edits)
npm run db:seed

# 6. Run development server
npm run dev

# Or run tests & production build locally:
npx tsc --noEmit
npm run lint
npm test
npm run build
npm start
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the admin dashboard.

> Never commit `.env.local`, real passwords, or `.data/` to Git.

---

## 3. Production Hosting Environment Variables (Vercel + Neon + Vercel Blob)

Configure these in your hosting dashboard (never prefix auth/DB/storage vars with `NEXT_PUBLIC_`):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Managed Neon PostgreSQL connection string (`postgresql://...?sslmode=verify-full`) |
| `ADMIN_USERNAME` | Single administrator username |
| `ADMIN_PASSWORD_HASH` | Raw `$argon2id$...` output from `npm run admin:hash` (no extra quotes needed in Vercel UI) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob read/write token for durable image/audio/video uploads |
| `APP_URL` | Canonical production URL: `https://jyotifoodproduct.com.np` |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Existing Web3Forms access key for `/contact` submissions |

**Do NOT set** `ALLOW_LOCAL_PGLITE`, `ALLOW_LOCAL_MEDIA_STORAGE`, or `ALLOW_INSECURE_LOCAL_COOKIE` in production.

### One-Time Production Database Bootstrap
From your local machine (pointing `DATABASE_URL` at your Neon database — never automatically on boot):

```powershell
$env:DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full"
npm run db:migrate
npm run db:seed
```

---

## 4. Credential Rotation, Backup, Rollback & Preview Deployments

### Rotate Admin Password or Username
1. Run `npm run admin:hash` locally and generate a new Argon2id hash.
2. Update `ADMIN_PASSWORD_HASH` (and/or `ADMIN_USERNAME`) in hosting environment settings.
3. Redeploy. Every existing session in `admin_sessions` has a stored `credential_fingerprint` and is **automatically invalidated** on the next request.

### Database Backup & Restore (Neon / PostgreSQL)
- **Backup:**
  ```powershell
  pg_dump "$env:DATABASE_URL" --format=custom --file="backup-sunaulo-jyoti.dump"
  ```
- **Restore (to a clean database):**
  ```powershell
  pg_restore --no-owner --dbname="$env:RESTORE_DATABASE_URL" "backup-sunaulo-jyoti.dump"
  ```
- **In-app Content Rollback:** Every save and publish writes a snapshot to `content_revisions`. Open any product, page section, or Settings → **History** → **Restore to draft**, review, then publish.

### Preview Deployment Workflow
1. Use a separate Neon branch/database and Blob token for Preview deployments so production data stays untouched.
2. Push to a feature branch (only when ready) or deploy a preview via Vercel CLI (`vercel`), verify `/admin` and all 8 public routes, then promote to production only after owner approval.
