# Codetree

Learn web development by climbing a skill tree. Every node is a skill with a short lesson and hands-on coding challenges; prove a skill to earn its badge and unlock the branches below it.

**Play:** https://oniver18.github.io/codetree/ (after the first deploy, see below)

## What's inside

- **A zoomable, draggable skill tree** from HTML to full-stack: HTML, CSS, JavaScript, Git & GitHub, React, APIs, Hosting, Next.js, Databases and Full-Stack. 76 badges in total.
- **Playable now:** HTML (8 skills), CSS (8 skills) and JavaScript (12 skills). That's 81 challenges, including a two-part mini-project at the end of each region, plus a three-challenge test-out exam per region. The other regions show their planned skills and are marked *coming soon*.
- **Real code, real checks.** A Monaco editor (the editor inside VS Code) with live preview. Solutions are checked by running tests against what your code *does*, so any correct approach passes (flexbox or grid, a loop or `reduce`, and so on).
- **Feedback that teaches.** The results first show what already passes, then name the single most important fix. Syntax and runtime errors are explained in plain language, with the line highlighted. Hints are revealed one at a time; after two tries you can see an answer, which you're encouraged to retype rather than paste.
- **No pressure.** Unlimited attempts, no lives, no timers, no penalties.
- **My code.** A side tab, available on every screen, with your own files and folders to practice in: HTML, CSS, JS and notes. Files in the same folder run together as one project in a live preview with a console. Organize them with drag and drop, rename, duplicate and move. In any challenge, **Copy to My code** saves your solution there. A whole folder can be copied or downloaded as one HTML file you can host anywhere.
- **Test out.** If you already know a region, pass its exam to earn its beginner badges at once.
- **Your progress stays yours.** Progress and My code files save automatically in your browser. When Codetree runs inside Claude as an artifact, they also sync privately to the viewer's Claude account (`src/state/cloud.ts`), so any device picks up where you left off. Anywhere else, export to a file (or the clipboard) and import on another device.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Requires Node 20+.

## Deploy to GitHub Pages

The repo includes `.github/workflows/deploy.yml`, which builds and deploys on every push to `main`.

1. Push this project to a GitHub repository (public, for free Pages hosting).
2. In the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow from the **Actions** tab). The site appears at `https://<your-username>.github.io/<repo-name>/`.

The Vite config uses `base: './'`, so the build works under any repository name.

## How the sandbox works

Learner code never runs in the app's own page. Each preview and each test run happens in an `<iframe sandbox="allow-scripts allow-forms">` **without** `allow-same-origin`, which gives it an opaque origin: it can't read the app's storage, cookies or DOM. A Content-Security-Policy inside the frame blocks network requests and form navigation. Loops are instrumented (with [acorn](https://github.com/acornjs/acorn)) so an infinite loop is stopped after 1.5 seconds and explained, and a watchdog removes any frame that never reports back.

## Project structure

```
src/
  content/            ← all lessons and challenges (see CONTRIBUTING.md)
    html/ css/ js/    ← one .ts + one .md lesson per skill, plus testout.ts and index.ts
    future.ts         ← regions shown on the map as "coming soon"
    helpers.ts        ← d`` (dedent), md(), cases()
  engine/
    sandbox.ts        ← builds the sandboxed document and runs tests
    runtime.ts        ← code injected into the sandbox: console capture, loop guard, test kit
    jsTools.ts        ← syntax checks, loop instrumentation, error explanations
    htmlCheck.ts      ← warns about unclosed or mismatched tags
    monaco.ts         ← editor setup (bundled locally, no CDN)
  state/              ← progress store, My code files (both in localStorage), unlock and badge logic
  components/
    map/              ← pan/zoom canvas, nodes, edges, world and region views
    challenge/        ← lesson, challenge screen, live preview
    badges/           ← badge art, collection, celebration
    playground/       ← the My code drawer
  verify.ts           ← content self-test (open /verify.html in dev)
```

## Checking content

Every challenge's reference solution must pass all of its checks, every starter must fail at least one, and listed alternative answers and common mistakes must behave as expected:

```bash
npm run dev
# then open http://localhost:5173/verify.html
# or headless:  npm i -D playwright && npx playwright install chromium && npm run verify
```

## Tech

React 18, TypeScript, Vite, Monaco Editor, Framer Motion, lucide-react icons, acorn. No backend and no paid APIs.
