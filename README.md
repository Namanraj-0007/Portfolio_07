# Namandip Raj Portfolio

A responsive portfolio built with the existing HTML/CSS design and React components for the About section and featured project cards. GSAP and ScrollTrigger power section reveals and pointer-driven 3D tilt; `@gsap/react` scopes animations and cleans them up with each component.

## Run locally

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

Vite writes the production site to `dist/`.

## Deploy to Vercel

Deployment settings are preconfigured in `vercel.json`.

- **Recommended (no tokens required):** Import `Namanraj-0007/Portfolio_07` in the Vercel dashboard and deploy. Vercel detects Vite, runs `npm run build`, and serves `dist/`.
- **Optional environment overrides:** If you need to override the default public EmailJS settings, add any `VITE_EMAILJS_*` variables listed in `.env.example` under **Project Settings → Environment Variables** (see `CONTACT.md`).
- **CLI / CI deploys:** Run `npx vercel login` and `npx vercel --prod` locally, or configure `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` in your CI provider's encrypted secrets. Never commit tokens or `.env.local` files.
