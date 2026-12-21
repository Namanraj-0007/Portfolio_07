# Portfolio refinement

Reviewed on 22 December 2026 in the existing Vite, HTML, CSS, JavaScript and React application. The local site runs at [localhost:5173](http://localhost:5173/). No deployment was attempted. The package manifest and lockfile are unchanged.

## Release status

The production build passes. **Live contact delivery is blocked.** The authorized submission reached EmailJS. Its first send returned HTTP 412 with “Gmail_API: Invalid grant. Please reconnect your Gmail account”. The application retained the draft and skipped the visitor confirmation. No successful delivery was observed.

The mailbox owner needs to reconnect Gmail for `service_at3kuip` in [EmailJS](https://dashboard.emailjs.com/). After reconnection, check the template destinations described in [CONTACT.md](CONTACT.md) and repeat one authorized submission. Confirm both mailboxes and the inbox Reply-To. No credentials belong in this repository.

GitHub returned data on one run, then HTTP 403 on later public API requests. Refresh and the profile link remain available. A saved snapshot can only appear after an earlier successful load.

## Scope and design

- Kept the illustrated portrait, landscape pair, celestial theme switch, portrait navigation, soundtrack, projects, globe, terminal model, GitHub activity and contact interaction. Added a responsive header, engineering role, specialization, Noida clock, selected work and direct PDF download.
- Set the midnight, charcoal, ivory and glacier colors in `studio.css`. Local fonts use General Sans from Fontshare, Manrope and IBM Plex Mono. Simplified section headings and removed decorative treatments from labels.
- Reused the React project gallery and its alternate list layout. The first two stories reverse the screenshot and text positions. RouteGuard uses a wide map. Secondary work remains accessible in compact rows.
- Kept the animated logo GIFs and provided still WebP alternatives for reduced motion. Optimized the four static project logos. The original PNG files remain in the repository.
- Added a persistent recruiter mode with shorter profile content, project summaries, quieter navigation and paused automatic globe and voxel motion. The existing Ctrl/Cmd+K palette now searches sections, actions, project names and technologies. Native dialogs handle modal focus and Escape.
- Linked skills to case studies, added project-specific FAQ answers and links, and extended terminal commands such as `open routeguard`. Ask Naman uses portfolio data and pattern matching. It does not call an external AI service.
- Used the selected December 8 PDF instead of the failed Drive download. The public build includes the complete PDF.
- Added GitHub loading, empty, cached and failure messages. Automatic checks are ten minutes apart. The language chart uses up to six recently pushed repositories for byte counts and falls back to primary languages when byte counts are unavailable.
- Replaced the external EmailJS script with browser requests to EmailJS using the existing configuration and template order. Added request timeouts, progress feedback and draft retention on error.

## Project evidence

| Case study | Media and source | Technical focus |
| --- | --- | --- |
| [NamAI Career Copilot](http://localhost:5173/#case/namai) | Dashboard capture and 14-second excerpt of the local project recording. Browser chrome, file picker and taskbar excluded from the published dashboard media. [Repository](https://github.com/Namanraj-0007/NamAI-Carrer-CoPilot) | PDF extraction, structured analysis, weighted ranking and fallback replies |
| [Designify AI](http://localhost:5173/#case/designify) | Landing screenshot and approximately 15-second walkthrough from the local project documentation. [Repository](https://github.com/Namanraj-0007/Desinify_AI) | Recursive Figma parsing, generation, version history and export |
| [RouteGuard](http://localhost:5173/#case/routeguard) | Screenshot and 5.5-second capture from the [public app](https://route-guard-iota.vercel.app/), showing checkpoint selection and map controls. [Repository](https://github.com/Namanraj-0007/Route-Guard) | ETA-based forecast matching, exclusions and route ranking |

Each flagship includes a selectable architecture flow, implementation constraints, a user-controlled video and a copyable URL. The architecture explanations follow existing project data. The clips demonstrate interface interactions and do not establish backend availability, ranking accuracy or production usage. Shared URLs use the current origin, so local links require a running local site.

## Verification

Used Chromium via temporary Playwright tooling outside the repository against Vite development and production preview. Before edits, inspected the source and exercised the hero, theme, command palette and NamAI dialog. The initial session also encountered connection resets and a failed sound module request. Baseline coverage was partial. The existing Drive download endpoint returned 404.

| Area | Result |
| --- | --- |
| Build | `npm run build` passed TypeScript and Vite. Production preview served the built site on port 4173. `git diff --check` passed. |
| Responsive layout | Inspected desktop, tablet and mobile screenshots. Corrected About overflow at 320 and 768 px. Document width matched viewport at 320, 375, 390, 600, 701, 768, 820, 1024, 1280 and 1440 px. Rechecked representative widths in production preview. |
| Projects | Opened and closed all six dialogs. Tested Stories/List, direct hash entry, Ctrl+K search by MapLibre, keyboard selection, a forecast step, Escape, Back, Forward and copying a case URL to the clipboard. All three videos started in Chromium. |
| External links | HTTP 200 for all three flagship repositories, RouteGuard’s app and the tax calculator repository. Removed five HTTP 404 destinations covering Crop Yield and Smart Finance source/demo links plus the Income Tax demo. No substitute deployments were inferred. |
| Resume | Browser download produced `NamandipRaj_Resume.pdf`. SHA-256 hashes matched across the selected original, public copy and production output. |
| Contact | Required fields, whitespace, invalid email and short message were rejected. One live request failed with the Gmail grant error above. Intercepted success produced two requests and the success message. Simulation does not verify mailbox delivery. |
| GitHub | Live response and subsequent 403 observed. Controlled responses exercised loading, repository and language rendering, empty data, failed refresh with retained data and failure without a snapshot. |
| Theme and navigation | Verified day/night switch, stored theme and recruiter mode after reload, portrait menu, section jump, Tab into Stories, Ctrl+K, empty results, arrows, Enter, Escape and back to top. Sound playback entered the playing state and was toggled off. |
| Skills and terminal | Changed the globe category by keyboard, drag and controls. Opened a linked case study. Checked a RouteGuard FAQ response, terminal project opening, history and clear. |
| Motion and console | No uncaught application exceptions in final smoke tests. No accumulating ScrollTriggers during repeated dialog cycles. Zero remaining triggers after switching to reduced motion in the final smoke test. Observed expected provider and deliberate network-failure logs. Chromium canceled an MP4 metadata range request, then served HTTP 206 and advanced playback without a media error. |

## Remaining limits

Testing used headless Chromium at simulated viewport sizes. Physical touch devices, Safari, Firefox, screen-reader behavior and low-end GPU performance remain unverified. The motion checks cover lifecycle and interactions, without a measured frame-rate or Core Web Vitals benchmark. The two animated GIFs, original portrait and optional soundtrack remain relatively large or network-dependent. The external projects were checked for URL responses and available media, without end-to-end testing of their separate services.
