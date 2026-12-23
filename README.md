# Lemuel Njoroge — Portfolio

Personal portfolio built with React, TypeScript, Vite, Tailwind CSS and Framer Motion.

## Live portfolio

- **Primary deployment (Vercel):** https://portfolio-lemuel.vercel.app/
- **GitHub Pages:** https://lemuelxd.github.io/

Both deployments are built from the `main` branch. Vercel remains the primary production host; GitHub Actions builds and publishes the GitHub Pages site on every push to `main` and supports manual workflow runs.

## Requirements

- Node.js 22+
- npm

## Local development

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Configure the environment variables in `.env.local` before using the contact form or weather service. The contact form sends a notification to the portfolio owner through Resend. A visitor acknowledgement is sent only after a verified sending domain is configured; Resend's shared onboarding sender is restricted to test delivery.

## Environment variables

| Variable | Where it runs | Purpose |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | Server only (Vercel Function) | Calls OpenWeatherMap without exposing the key in browser bundles |
| `RESEND_API_KEY` | Server only (Vercel Function) | Authenticates the portfolio's Resend email requests |
| `RESEND_FROM_EMAIL` | Server only (Vercel Function) | Sender address; defaults to Resend's test sender until a domain is verified |

Set these in Vercel Project Settings → Environment Variables for production deployments. Do not commit real credentials or `.env.local`. The shared `onboarding@resend.dev` sender can only deliver test emails to the email address associated with your Resend account. To send acknowledgements to visitors, verify a domain you control in Resend and set `RESEND_FROM_EMAIL` to an address on that domain.

## Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — TypeScript project build and production bundle
- `npm run lint` — run ESLint
- `npm run preview` — preview the production build locally

## Production source visibility

The production build is minified and source maps are disabled. This makes the delivered bundle less readable, but **no browser-based frontend can hide the JavaScript, HTML or CSS required to render it**. Never place private credentials, secret algorithms or privileged business logic in client-side code. Keep those on server endpoints such as `api/weather.js` and `api/contact.js`.

## Deployment

### Vercel

The primary site is deployed on Vercel. Configure the environment variables above in Vercel Project Settings → Environment Variables, then redeploy when needed.

### GitHub Pages

The `.github/workflows/deploy.yml` workflow runs on pushes to `main` and can also be started manually from the GitHub Actions tab. It installs dependencies, runs `npm run build`, adds a `404.html` fallback for client-side routes, and publishes the `dist/` directory to GitHub Pages.

GitHub Pages is a static host and does not run the `api/contact.js` serverless function. The contact form's Resend endpoint therefore requires the Vercel deployment.
