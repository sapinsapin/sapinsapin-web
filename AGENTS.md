# AGENTS.md

The public landing page for SapinSapin AI. It is a static React + Vite + Tailwind build with no backend and no database: every figure on the page is synced from the Hugging Face Hub at build time. The only runtime calls are the `sapinsapin/halohalo-dashboard` Gradio Space (the live demo) and the `sappy-ai` Cloudflare Worker in `worker/` (the "Ask Sappy" chat).

This is the one guide for every AI agent here: `CLAUDE.md` imports it, so edit this file, not that one. The full guide (pipeline, live demo, 404 page, theming, motion, mobile, hero map, Worker) is in **`docs/agent-reference.md`**. Read the section for the area you are changing before you change it.

## Commands

```bash
npm install
npm run dev             # Vite dev server (port 5173)
npm run sync && npm run build   # always sync before a deploy build
npm run preview
npm run check:csp       # every inline script hashed, both runtime origins in connect-src
npm run check:space     # the demo's assumptions, checked against the live Space
node --test scripts/rag/test/*.test.mjs   # knowledge pipeline tests (CI runs them)
node --test worker/test/*.test.mjs        # sappy-ai Worker tests (CI runs them)
```

There is no lint script. Other scripts (`sync:catalog`, `sync:space`, `check:catalog`, `check:chips`, `prepare:map`, `prepare:icons`, `prepare:brand`) are in `package.json` and explained in the reference.

## Rules that are easy to break

- Run `npm run sync` before every deploy build. It rewrites `src/data/hubSnapshot.js`, the single source for every count, download figure, task label and date on the page. Pushing to `main` deploys on Vercel.
- Never hand-edit `src/data/hubSnapshot.js` or `src/data/philippinesMapPaths.js`; regenerate them with `npm run sync` or `npm run prepare:map`. The Hub is fetched at build time because its CORS policy blocks a browser fetch from this site.
- Fields the Hub doesn't state stay `{{VERIFY}}` or "Not stated on the Hub". Never fill them in from a repo name, tag or sibling model, because the page must show only what the Hub says.
- `downloads` is the Hub's 30-day figure. Keep the "30d" wording wherever the number appears.
- Never use `AbortSignal.timeout` in browser code: it is throttled in hidden tabs, so a request can hold the cross-tab lock. Use `deadline()` in `spaceClient.js`.
- Every queue slot must end through `watchdog()`, and the default ceiling must stay above any budget that doesn't declare its own. One stuck request otherwise closes the demo in every tab.
- A recording must finalise itself at the cap. `recorder.stop()` alone leaves the microphone live.
- Keep `vercel.json` free of a catch-all rewrite, so unknown paths still answer `404`. After a deploy, `curl -I` a nonsense path to check.
- The Worker's six secrets stay Cloudflare secrets (`npx wrangler secret put NAME`). Never move one into `wrangler.toml`. Its error logs never include keys, prompts, user text or upstream bodies; keep it that way.
- Web search in the Worker is off by default. Adding `WEB_SEARCH_ENABLED` to `wrangler.toml` turns on Tavily for every general question in one deploy, so do it only with the `TAVILY_API_KEY` secret set, and expect the tests that pin the default to change.
- Before deploying a changed `wrangler.toml`, run `wrangler deploy --dry-run` and compare its bindings with the reference, because a binding missing from the toml is silently detached.
- Safari and iOS have never been tested for the demo's audio paths. Say so when you report a change there.
