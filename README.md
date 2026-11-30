# Delia B. Portes — OJT Portfolio

A frontend-only portfolio built with Next.js, TypeScript, Tailwind CSS, and lucide-react. The site is exported as static files and deployed on Render.

## Run locally

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000.

## Build

```sh
cd frontend
npm run build
```

The static site is generated in `frontend/out`.

## Deploy on Render

The Render Blueprint configuration is in `render.yaml`. It builds the `frontend` directory and publishes the generated `out` directory.

## Update portfolio content

- Profile, projects, experience, education, certifications, and resume: `frontend/lib/portfolio.ts`
- Skills: `frontend/lib/skills.ts`
- Photos, certificates, and resume file: `frontend/public/seed/`

The contact form opens the visitor's email application; this static site does not store messages.
