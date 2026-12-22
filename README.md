# Namandip Raj · Developer portfolio

[Résumé (PDF)](public/NamandipRaj_Resume.pdf) · [GitHub](https://github.com/Namanraj-0007) · [Run locally](#run-locally) · [Deployment](#deploy-to-vercel)

I build generative AI and full-stack applications. This portfolio walks through six projects, from parsing a résumé to forecasting weather along a truck route. Each case study explains how the application works and a technical challenge behind it.

## Selected work

| Project | Inside the case study | Walkthrough |
| --- | --- | --- |
| [NamAI Career Copilot](https://github.com/Namanraj-0007/NamAI-Carrer-CoPilot) | How required and optional skills affect job rankings, and how analysis continues when the language model is unavailable | [Watch NamAI](public/work/namai.mp4) |
| [Designify AI](https://github.com/Namanraj-0007/Desinify_AI) | How a nested Figma frame becomes editable React and TypeScript code | [Watch Designify](public/work/designify.mp4) |
| [RouteGuard](https://github.com/Namanraj-0007/Route-Guard) | How estimated arrival times at checkpoints determine which forecasts to use when comparing truck routes | [Watch RouteGuard](public/work/routeguard.mp4) |

The [full project catalog](src/data/projects.ts) also covers crop yield prediction, a personal finance dashboard, and an income tax calculator.

**Try the portfolio console.** Type `help` to see the commands, `projects` to browse the catalog, or `open namai` to jump straight to a case study. Use `spin`, `stop`, and `burst` to control the 3D model.

## Run locally

Use **Node.js 24.x** and npm. No environment file is required to browse the portfolio.

~~~sh
git clone https://github.com/Namanraj-0007/Portfolio_07.git
cd Portfolio_07
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Append `/#case/namai` to the site origin to open a case study directly.

### Preview a production build

~~~sh
npm run build
npm run preview
~~~

The build runs `tsc --noEmit` before Vite writes the site to `dist/`. The preview server serves that build. Rebuild after making changes.

## How the site fits together

[HTML](index.html) defines the page sections. [The React entry point](src/main.tsx) mounts navigation, About, and project cards into the page. GSAP and ScrollTrigger handle scroll animations, while [JavaScript modules](assets/js/) power the console, GitHub activity, theme controls, and contact form.

| To change | Start here |
| --- | --- |
| Bio and experience | [AboutSection.tsx](components/AboutSection.tsx) and the Journey section in [index.html](index.html) |
| Project copy, links, and artwork | [projects.ts](src/data/projects.ts) and [FeaturedProjects.tsx](components/FeaturedProjects.tsx) |
| Walkthrough steps and videos | [studies.js](assets/js/studies.js) and [public/work/](public/work/) |
| Layout and themes | [style.css](style.css), [studio.css](studio.css), and [component styles](components/) |
| Résumé | Replace [NamandipRaj_Resume.pdf](public/NamandipRaj_Resume.pdf) to keep the download URL unchanged. |

Keep each project’s `art` value stable. It identifies the case study in `#case/<art>` and selects the reduced-motion image at `public/work/<art>-still.webp`. If a project has a `screen` poster, add matching steps in `studies.js` and a video at `public/work/<art>.mp4`.

## Configure the contact form

The form uses the public EmailJS settings in [contact.js](assets/js/contact.js). **Submitting locally can send real email.** To use your own account, copy [.env.example](.env.example) to `.env.local`, uncomment the relevant settings, and restart Vite. Every `VITE_*` value is visible to visitors. Keep private keys, passwords, and deployment tokens out of these variables.

Follow [CONTACT.md](CONTACT.md) to configure the inbox and visitor templates, choose how confirmations are sent, and verify delivery.

## Deploy to Vercel

Import the repository into Vercel and use the repository root as the project directory. [vercel.json](vercel.json) configures `npm ci`, `npm run build`, and the `dist/` output directory. Keep `package-lock.json` and `public/` in version control. Add any EmailJS overrides to the Vercel project’s environment variables before deploying.

With `main` configured as the production branch, pushing a reviewed commit to `main` triggers deployment. Case study URLs use fragments, so they need no server rewrites.

### Check the deployment

- Open `/#case/namai` directly, refresh, and play the walkthrough.
- On a narrow screen, open the section navigation and download the résumé.
- Enable reduced motion and check that the project cards show still images.
- Submit the form using an address you control. Verify one inbox message and one visitor confirmation, then check that Reply addresses the visitor.
