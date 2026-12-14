# Portfolio

Muhammad Shehryar Tariq's portfolio site. Live: https://shehryartariq.vercel.app

## Stack

Next.js 16 (App Router), React 19, TypeScript, three.js, Web Crypto, Web Workers, Vitest, Playwright.

Package manager: npm. Node.js: >=22 (see `package.json`).

## Commands

- `npm run dev`: start the dev server
- `npm run build`: production build
- `npm run lint`: lint
- `npm run typecheck`: type-check
- `npm test`: unit tests
- `npm run test:e2e`: browser tests (Playwright)

Other scripts are in `package.json`.

## Rules

- Never commit to `main`. Work on a branch and open a pull request.
- Before opening a pull request, run `npm run lint`, `npm run typecheck` and `npm test`. CI runs on every pull request.
- Write commit messages and pull request titles as one plain sentence that says what changed.
- Never commit secrets or `.env` files. A new environment variable also goes in `.env.example`, with no real value.
- This is Next.js 16. Read the matching guide in `node_modules/next/dist/docs/` before writing Next.js code; do not rely on older Next.js habits.
- Project and career content lives in `src/data`. Change content there, not inside components.
- Facts on the site (roles, dates, merged pull requests, project numbers) must be true. Do not invent or round them up.
- When behaviour or setup changes, update `README.md` in the same pull request.
