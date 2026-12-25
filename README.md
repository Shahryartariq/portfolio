# Muhammad Shehryar Tariq: portfolio

**Live: [shehryartariq.me](https://shehryartariq.me)**

My portfolio as a full-stack engineer working across AI, blockchain and security, with a 3D object that changes with each area and a live status check for every project I've shipped.

![The home page: my name drawn in hex digits, a short introduction and a sphere of coloured points](docs/home.jpg)

## What makes it different

- **A name made of hashes.** The hero draws my name on a canvas, with hex digits cut into the letters that keep re-rolling. Under the cursor they settle to zeros. The real `<h1>` has the same size and line breaks, so nothing shifts when the canvas takes over.
- **A 3D object for the four areas I work in.** A cloud of points (three.js) morphs as you scroll: a sphere for the intro, then a browser window (full-stack), a neural network (AI), linked blocks (blockchain) and a shield with a keyhole (security). You can play with it: points scatter away from the cursor and light up, dragging spins it with momentum, and a click scatters it before it pulls back together. It renders in a Web Worker on an OffscreenCanvas, so the page stays responsive (falls back to the main thread where OffscreenCanvas isn't supported), loads when the browser is idle, pauses off screen, and holds still for reduced-motion users.
- **GitHub skyline.** My last year of GitHub contributions as a 3D city (three.js, instanced meshes, in a Web Worker): one building per day, height and colour by count. It rises in when you scroll to it, turns when you drag it, shows the day and count when you hover or tap a building, and can be downloaded as an STL file for 3D printing. The data is read from my public GitHub profile every 6 hours, with a saved snapshot as a fallback; a flat heatmap shows first and stays if WebGL isn't available.
- **Live project status.** The server checks each of my live projects, and a slow or failed check is done once more before it counts. The page is saved between visits, so when its checks are more than five minutes old it asks `/api/status` for a new round. Projects are tagged by area.
- **Open source you can throw.** Each of my pull requests to other projects is that project's name in thick 3D letters: solid when it is merged, hollow while it is in review. They fall into a pile, land on each other and can be grabbed and thrown. Picking one clears the stage and plays the bug, with a slider or an input to feel it, and then my fix, which floods the whole stage with the project's colour. The results were recorded by running each library before and after the change. The physics (matter-js) and the drawing (three.js) run in a Web Worker and stop when nothing moves.
- **A tamper-evident experience timeline.** Each step is SHA-256 hashed with the step before it, mined at build time. Visitors can recheck the whole timeline in their browser with Web Crypto.
- **Contact with proof of work.** Before the email opens, the browser does a second or two of Hashcash-style work on the message in a Web Worker. A message too long for a mail link is copied instead.
- **Command palette** (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>), dark and light themes with no flash, responsive down to small phones, axe-checked in both themes.

## SEO

- Title, description, canonical, Open Graph and X cards with generated images, robots with `max-image-preview:large`.
- Structured data: `ProfilePage` with a `Person` (alternate spellings of my name, current job, education, profiles), `WebSite`, and the live projects as `SoftwareSourceCode`.
- Every career block's details are in the HTML, even when its tab is closed.
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `/llms.txt` (plain-text summary for AI assistants).
- The hero heading has the same size and line breaks as the canvas, so there's no layout shift (CLS 0).
- Optional: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `GA_MEASUREMENT_ID` (see `.env.example`).

## Security and upkeep

- Headers on every response: a content security policy that allows only this site (analytics hosts are added only when an ID is set), HSTS, `nosniff`, no framing, `Cross-Origin-Opener-Policy`, and a locked-down permissions policy.
- [`/.well-known/security.txt`](https://shehryartariq.me/.well-known/security.txt) says where to report a problem.
- CI runs lint, types, unit tests, a build, browser tests and `npm audit` on what ships. Actions are pinned to commit hashes, and Dependabot proposes updates once a month.

## Works without the extras

- **No JavaScript:** every job in the experience section and every open-source project is shown, and controls that need scripts are hidden instead of left dead.
- **Keyboard:** the 3D city turns with the arrow keys; the command palette moves focus to the section it jumps to.
- **Print / Save as PDF:** dark text on white, all experience and open-source work expanded, link addresses printed next to project links.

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
| Experience timeline (jobs, studies, highlights) | `src/data/chain.ts` |
| The four areas (text, proof points, tools) | `src/data/disciplines.ts` |
| Live projects (every count on the page comes from this list) | `src/data/projects.ts` |
| Open-source pull requests | `src/data/opensource.ts` |
| The demo for each pull request (wording, recorded results) | `src/data/pull-demos.ts`; a new one also needs a scene in `src/components/PullPanel.tsx` |
| The 3D letters of the project names | `src/data/letters.json`; run `scripts/letters.py` when a name is added |
| Client work | `src/data/clients.ts` |

To add a role, append it to the end of `src/data/chain.ts`. An entry with `pending: true` is shown above the chain as unconfirmed and isn't mined.

## License

MIT for the code. The written content and personal details are mine.
