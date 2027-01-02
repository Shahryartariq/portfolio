# Muhammad Shehryar Tariq: portfolio

**Live: [shehryartariq.me](https://shehryartariq.me)**

My portfolio as a full-stack engineer working across AI, blockchain and security, with a 3D object that changes with each area and a live status check for every project I've shipped.

![The home page: my name drawn in hex digits, a short introduction and a browser window made of points](docs/home.jpg)

## The pages

| Page | What it holds |
| --- | --- |
| `/` | The short version: who I am, three products on a 3D laptop, one open source fix, jobs and medals |
| `/projects` | Every product I shipped, with its live status |
| `/projects/<name>` | One product: its screens, what it does and how it is put together |
| `/open-source` | Pull requests, and my GitHub year as a 3D city |
| `/experience` | Every job, with the client work inside it, and my medals |
| `/about` | My photo, story, skills, education and the four areas I work in |
| `/contact` | A message form beside my photo, email and links |

This used to be one long page. Old links such as `/#opensource` go to the new page (`oldSections` in `src/data/pages.ts`).

## What makes it different

- **A name made of hashes.** The hero draws my name on a canvas, with hex digits cut into the letters that keep re-rolling. Under the cursor they settle to zeros. The real `<h1>` has the same size and line breaks, so nothing shifts when the canvas takes over.
- **A 3D object for the four areas I work in.** A cloud of points (three.js) changes shape for each area, slowly and by itself on the home page and by scrolling on the About page: a browser window (full-stack), a neural network (AI), linked blocks (blockchain) and a shield with a keyhole (security). The home page changes every six seconds, waits while you point at it, and stops for good once you pick an area. You can play with it: points scatter away from the cursor and light up, dragging spins it with momentum, and a click scatters it before it pulls back together. It renders in a Web Worker on an OffscreenCanvas, so the page stays responsive (falls back to the main thread where OffscreenCanvas isn't supported), loads when the browser is idle, pauses off screen, and holds still for reduced-motion users.
- **A laptop made from the same points.** Scrolling down the home page gathers the cloud into a 3D laptop that opens and shows Barabar, Satscope and Bitebox one at a time, turning once between them (`src/lib/story-engine.ts`, `src/components/Story.tsx`). Visitors who prefer less motion, and browsers without WebGL or JavaScript, get the three products as a plain list with pictures.
- **An ending made from the points too.** At the bottom of the home page they drift across the whole width and gather into the words "Let's talk". The pointer pushes them aside and a click scatters them (`src/components/Closing.tsx`, `src/lib/word-points.ts`). The real heading stays for screen readers, and is what shows with reduced motion, without WebGL and without JavaScript.
- **GitHub skyline.** My last year of GitHub contributions as a 3D city (three.js, instanced meshes, in a Web Worker): one building per day, height and colour by count. It rises in when you scroll to it, turns when you drag it, shows the day and count when you hover or tap a building, and can be downloaded as an STL file for 3D printing. The data is read from my public GitHub profile every 6 hours, with a saved snapshot as a fallback; a flat heatmap shows first and stays if WebGL isn't available.
- **Products shown by their real screens.** The projects page opens with every product in one 3D row: the one under the pointer turns to the reader, a click opens its page, and buttons narrow the row to AI, blockchain or security work. It goes through them by itself until someone takes over with the pointer, a tap, the arrows or the keyboard (`src/components/ProjectRow.tsx`), and on a phone the row is a pile. Below it, Barabar and three more products each have a wide band in their own colour, and the rest have a large picture, with screens and phones that stand up as you scroll to them (`src/components/Scenes.tsx`). Each opens a page about that product, with more screens and the decisions behind it. The home page has the rest as large screens standing in a half circle, which fan out as you scroll to them and turn by themselves until you use the arrows, a drag or swipe, or the keyboard (`src/components/ProjectDeck.tsx`). Every name, message and amount in the pictures is sample data. The open source page shares the same headline and panels (`src/components/Showcase.tsx`).
- **Live project status.** The server checks each of my live projects, and a slow or failed check is done once more before it counts. The page is saved between visits, so when its checks are more than five minutes old it asks `/api/status` for a new round. If a project stops answering, its band or picture says so and the headline changes.
- **Open source, for a reader in a hurry.** The page opens with the two best-known projects that merged my work, Material UI and Ant Design. Each has a large before and after of what the fix changed, which plays once when it comes on screen and can be switched by hand. The smaller merged fixes follow, and work still in review is listed apart and never counted as merged. The before and after results come from running each package, or from the documentation text itself.
- **My tools, with their logos.** The About page lists what I work with in one panel, a line for each group. Black logos have a white twin for the dark theme. A tool whose owner restricts its logo is shown by name only ([logo credits](src/logos/README.md)).
- **Every job open, newest first.** Each job is a large panel with what I built and what I used. Work for clients sits inside the job it was done for, with a picture of the client's public website. Where that website isn't what I built, the page says so.
- **A work history that shows edits.** Each entry is SHA-256 hashed with the one before it when the site is built. A small check at the end of the Experience page works the hashes out again in the visitor's browser with Web Crypto.
- **A simple contact form.** It opens the visitor's own email app with the message filled in; the site sends and stores nothing. A message too long for a mail link is copied instead.
- **Command palette** (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>), dark and light themes with no flash, responsive down to small phones, axe-checked in both themes.

## SEO

- Every page has its own title, description, canonical address, Open Graph and X cards with a generated image. Robots with `max-image-preview:large`.
- Structured data: `ProfilePage` with a `Person` (alternate spellings of my name, current job, education, profiles), `WebSite`, an `ItemList` of the live projects, and a `SoftwareApplication` with breadcrumbs on each project page.
- Every job and its details are in the HTML, before any script runs.
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `/llms.txt` (plain-text summary for AI assistants).
- The hero heading has the same size and line breaks as the canvas, so there's no layout shift (CLS 0).
- Optional: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `GA_MEASUREMENT_ID` (see `.env.example`).

## Security and upkeep

- Headers on every response: a content security policy that allows only this site (analytics hosts are added only when an ID is set), HSTS, `nosniff`, no framing, `Cross-Origin-Opener-Policy`, and a locked-down permissions policy.
- [`/.well-known/security.txt`](https://shehryartariq.me/.well-known/security.txt) says where to report a problem.
- CI runs lint, types, unit tests, a build, browser tests and `npm audit` on what ships. Actions are pinned to commit hashes, and Dependabot proposes updates once a month.

## Works without the extras

- **No JavaScript:** all text is shown, the menu is open, and controls that need scripts are hidden instead of left dead.
- **Keyboard:** the 3D city turns with the arrow keys; the command palette opens any page or project, and moves focus to the part of the page it jumps to.
- **Print / Save as PDF:** dark text on white, light screens, link addresses printed next to project links.

## Tech

Next.js 16 (App Router, static with 5-minute revalidation) · React 19 · TypeScript (strict) · three.js · hand-written CSS · Mona Sans and Geist Mono, both self-hosted · Vitest · Playwright · GitHub Actions.

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000
```

The live sites can't always be reached from a laptop or CI, so set `STATUS_SAMPLE_DATA=1` to use sample status data. See `.env.example` for all settings.

```bash
npm run lint && npm run typecheck && npm test
STATUS_SAMPLE_DATA=1 npm run build && npm run test:e2e
```

## Editing content

| What | Where |
| --- | --- |
| Name, intro, links, about, education, skills | `src/data/profile.ts` |
| Logos of the tools in the skills list | `src/data/logos.ts`, files and credits in `src/logos` |
| Portrait on the About and Contact pages (no background of its own) | `src/photos/portrait.webp` |
| Jobs and studies, with what I built in each | `src/data/chain.ts` |
| The four areas (text, proof points, tools) | `src/data/disciplines.ts` |
| Pages (menu, titles, descriptions, old links) | `src/data/pages.ts` |
| Live projects (every count on the site comes from this list) | `src/data/projects.ts` |
| The picture of each project | `src/screens`, listed in `src/data/screens.ts` |
| The screens, phones and cards of each project on the projects page | `src/data/project-scenes.ts` |
| Each project's own page (text and screens) | `src/data/project-pages.ts`, pictures in `src/screens/pages` |
| Open-source pull requests (dates merged, released versions, star counts) | `src/data/opensource.ts` |
| The two large before and after panels | `src/data/pull-demos.ts`, drawn in `src/components/OpenSource.tsx` |
| Client work, shown inside the AmeeqCode job | `src/data/clients.ts`, pictures of public websites in `src/screens/clients` |

To add a project, add it to the four project files above. A unit test fails until it has all of them.

To add a role, append it to the end of `src/data/chain.ts`. The page puts it first by its dates. An entry with `pending: true` stays off the site until its details are confirmed.

## License

MIT for the code. The written content and personal details are mine, and the logos in `src/logos` belong to their owners.
