# Delia B. Portes - OJT Portfolio

Next.js frontend (Vercel) + PHP 8.2 REST API + MySQL. The frontend and backend are separate; all database access goes through the PHP API.

```
portfolio/
├── frontend/   Next.js 14, TypeScript, Tailwind, lucide-react
│   ├── app/            pages: / , /projects/[slug], /admin/login, /admin/dashboard
│   ├── components/     Nav, CertGallery, ContactForm, admin/*
│   ├── lib/            api.ts (fetch helpers), skills.ts (skills list from your resume)
│   └── public/seed/    your photos, resume and certificates (initial content)
├── backend/    PHP REST API
│   ├── index.php       router (/api/<resource>)
│   ├── api/            auth, profile, projects, certifications, education, experience, resume, messages, stats
│   ├── helpers/        response, validate, upload (local + S3), ratelimit
│   ├── middleware/     auth (session + CSRF guard)
│   ├── tools/create_admin.php
│   └── uploads/        local upload folder (blocked from executing code)
├── database/database.sql   schema + your starting content
└── README.md
```

## How it fits together

```
Browser -> Vercel (Next.js) --/backend/* proxy--> PHP API host --> MySQL
                                                    |
                                                    +--> file storage (disk or S3-compatible)
```

- The browser calls `/backend/api/...` on your Vercel domain. `next.config.mjs` forwards that to your PHP host. This is a plain proxy, so the admin login cookie stays first-party and works in Safari and Chrome. No API logic lives in Next.js.
- Public pages are rendered on the server from the PHP API and refresh every 60 seconds. After you edit something in the admin, allow up to a minute for the public page to update.

## Part 1: Run it on your computer

Requirements: Node.js 18+, PHP 8.2+ with `pdo_mysql` and `fileinfo`, MySQL (XAMPP works), VS Code, Git.

1. **Database.** Start MySQL in XAMPP. In phpMyAdmin create a database named `portfolio` (collation `utf8mb4_unicode_ci`), open it, choose Import, and select `database/database.sql`.
2. **Backend config.** In `backend/`, copy `.env.example` to `.env` and set:
   ```
   DB_HOST=127.0.0.1
   DB_NAME=portfolio
   DB_USER=root
   DB_PASS=
   ALLOWED_ORIGINS=http://localhost:3000
   PUBLIC_BASE_URL=http://localhost:8000
   STORAGE_DRIVER=local
   IP_SALT=any-long-random-text
   ```
3. **Create your admin account** (use a password of 12+ characters):
   ```
   cd backend
   php tools/create_admin.php you@example.com "your-long-password"
   ```
4. **Start the API:** `php -S localhost:8000 index.php` (keep this terminal open). Test it at http://localhost:8000/api/profile - you should see JSON.
5. **Frontend.**
   ```
   cd frontend
   cp .env.local.example .env.local
   npm install
   npm run dev
   ```
   Open http://localhost:3000. Admin is at http://localhost:3000/admin/login.

## Part 2: Test the API

With the API running (replace values as needed):

```
curl http://localhost:8000/api/projects
curl http://localhost:8000/api/certifications
curl -X POST http://localhost:8000/api/messages -H "Content-Type: application/json" \
  -d '{"full_name":"Test","email":"t@example.com","subject":"Hi","message":"Hello from curl test"}'
curl -i http://localhost:8000/api/stats        # expect 401 without login
```

| Resource | Public | Admin only |
|---|---|---|
| `/api/profile` | GET | PUT, POST `/profile/photo` |
| `/api/projects` (`/{id}` or `/{slug}`) | GET | POST, PUT, DELETE, POST `/projects/images`, DELETE `/projects/images?image_id=` |
| `/api/certifications` | GET | POST, PUT, DELETE, POST `/certifications/file` |
| `/api/education`, `/api/experience` | GET | POST, PUT, DELETE |
| `/api/resume` | GET | POST (upload or replace) |
| `/api/messages` | POST (contact form) | GET, PUT `/{id}` (mark read), DELETE |
| `/api/auth/login`, `/logout`, `/me` | login | - |
| `/api/stats` | - | GET |

All responses are JSON: `{ "success": true, "data": ... }` or `{ "success": false, "message": "...", "errors": {...} }`.

## Part 3: Push to GitHub

```
cd portfolio
git init
git add .
git commit -m "Portfolio: Next.js frontend, PHP API, MySQL schema"
git branch -M main
git remote add origin https://github.com/DeliaPortes/portfolio.git
git push -u origin main
```
`.gitignore` keeps `.env` files, `node_modules` and uploads out of GitHub.

## Part 4: Deploy

### 4a. Online MySQL
Use the MySQL that comes with your PHP host, or a hosted MySQL such as Aiven (free plan). Create a database, import `database/database.sql` with the provider's SQL console or phpMyAdmin, and note the host, port, name, user and password. If the provider requires SSL, set `DB_SSL=1`.

### 4b. PHP API host
Pick a host that runs real PHP 8.2 with Apache and lets your Vercel site call it from the server side.

**Important:** free hosts such as InfinityFree put a JavaScript bot check in front of every request. It returns an HTML page instead of JSON to Vercel's proxy, so the API will not work there. Use a paid shared host (for example Hostinger), a small VPS, or deploy the included `backend/Dockerfile` on Render or Railway.

1. Upload the contents of `backend/` so that `index.php` and `.htaccess` are in the web root of a subdomain such as `api.yourdomain.com` (Docker platforms: point to the `backend` folder).
2. Create `.env` on the server (or set the same names as environment variables) using `.env.example`. Set `ALLOWED_ORIGINS` to your Vercel URL(s), `PUBLIC_BASE_URL` to the API URL, and the database values.
3. Run `php tools/create_admin.php ...` once (SSH or the platform's shell), or insert an admin row from phpMyAdmin using a hash from `php -r "echo password_hash('your-password', PASSWORD_DEFAULT);"`.
4. Open `https://api.yourdomain.com/api/profile` and check that you get JSON.

### 4c. Persistent file storage
Uploads (photos, screenshots, certificates, resume) must survive restarts.
- **Shared hosting or VPS:** the disk is permanent, so `STORAGE_DRIVER=local` is fine. Files go in `backend/uploads/` and are served from `PUBLIC_BASE_URL/uploads/...`. Include that folder in your host's backups.
- **Render, Railway, Fly.io (temporary disks):** use `STORAGE_DRIVER=s3` with an S3-compatible bucket. Cloudflare R2 is a good fit: create a bucket, enable its public URL, create an API token, then set `S3_ENDPOINT`, `S3_BUCKET`, `S3_KEY`, `S3_SECRET`, `S3_REGION=auto`, and `S3_PUBLIC_URL`. Backblaze B2 and AWS S3 also work.

### 4d. Frontend on Vercel
1. In Vercel choose Add New, Project, import your GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add environment variables: `API_URL=https://api.yourdomain.com` and `NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app`.
4. Deploy. Then go back to the API host and make sure `ALLOWED_ORIGINS` contains your final Vercel URL (and custom domain, if any).

### 4e. Test production
- Home page shows your photo, projects, certificates and resume.
- Open a certificate: the preview opens. Open each project page.
- Send a contact message; sign in at `/admin/login` and confirm it appears under Messages.
- In admin, change something small (for example your headline), wait up to 60 seconds, refresh the public page.
- Upload a project screenshot and a new resume PDF, then restart the API host and confirm the files are still there (this verifies persistent storage).

## Editing content

Everything except your skills list is edited in the admin dashboard. Skills are in `frontend/lib/skills.ts`.

## Security notes

- Passwords use `password_hash()` and `password_verify()`; login is limited to 5 failures per 15 minutes per visitor.
- Every query uses PDO prepared statements. Output is escaped by React.
- Admin routes need a session. Changing requests also need the `X-Requested-With` header and an allowed `Origin`.
- Uploads: MIME type checked with `finfo`, extension allow-list (jpg, png, webp, pdf), 4 MB limit, random file names, and script execution is disabled in `uploads/`.
- Contact form: server-side validation, hidden honeypot field, 3 messages per hour per visitor, and a link limit.
- Secrets live in `.env` / environment variables and are never sent to the browser.
- Your phone number is not shown on the site. Note that the resume PDF you uploaded contains it; replace the PDF in admin if you want it removed.
- The 4 MB upload limit keeps uploads working through Vercel's proxy.
