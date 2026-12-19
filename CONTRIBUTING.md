# Adding content

All learning content lives in `src/content/` as plain TypeScript data plus one Markdown lesson per skill. You never need to touch the engine or UI to add skills, challenges or whole regions.

## The shape of things

```
Region  (e.g. CSS)          src/content/css/index.ts
 └─ Skill  (e.g. Flexbox)    src/content/css/flexbox.ts  + flexbox.md (the lesson)
     └─ Challenge            an entry in the skill's `challenges` array
         └─ Test             an entry in the challenge's `tests` array
```

A **badge** is earned when every challenge in a skill passes. A **region** is mastered when every badge in it is earned, which unlocks the regions that list it in `requires`.

## Add a challenge

Open a skill file and add an object to `challenges`:

```ts
{
  id: 'css-flexbox-4',               // unique, never change it once published
  title: 'Wrap the tags',
  kind: 'build',                     // build | recreate | debug | function | component | project | console
  runner: 'page',                    // 'page' = HTML/CSS/JS with a preview; 'script' = JS + console only
  target: true,                      // show the solution as a "Target" preview (visual recreation)
  prompt: md('Let the tags wrap onto new lines with **8px** gaps.'),
  files: {
    html: { starter: d`<div class="tags">…</div>`, editable: false },  // locked tab
    css:  { starter: d`.tags { display: flex; }` },
  },
  solution: { css: d`.tags { display: flex; flex-wrap: wrap; gap: 8px; }` },
  tests: [
    {
      name: 'Tags wrap onto a second line',
      run: (t) => {
        const r = t.$$('.tag').map((el) => el.getBoundingClientRect());
        t.assert(r.some((x) => x.top > r[0].top), 'All tags are on one line. Add `flex-wrap: wrap;`.');
      },
    },
  ],
  hints: ['Flex items stay on one line unless you allow wrapping.', 'The property is `flex-wrap`.'],
  explain: 'Shown after passing: why it works and other valid approaches.',
}
```

### Writing good tests

- **Test the result, not the code.** Check positions, computed styles, return values and DOM changes, so every correct approach passes. Use source checks (`t.code`, `t.strip`) only when the skill is *about* a specific syntax, such as template literals.
- **Every failure message is a lesson.** Say what you saw and what to change, in plain language: *"The gap is 4px. Make `.links` a flex container and add `gap: 20px;`."* Messages are Markdown.
- **Order tests from basic to advanced.** The first failing test is shown as the "Next fix".
- **Tests run inside the sandbox**, so a `run` function must be self-contained. It can use `t` and browser globals only, not variables from the file. Pass values in with `data`:

```ts
{ name: '3 columns at 1000px', viewport: 1000, data: { cols: 3 }, run: (t, d) => { /* use d.cols */ } }
```

- For functions, `cases()` writes one test per input:

```ts
tests: cases('isOpen', [
  [[7], true],
  [[18], false, 'At 18:00 the café has just closed. Use `<` rather than `<=`.'],   // optional hint
]),
```

- `viewport: 375` runs a test at that preview width. Add `viewports: [375, 900]` to the challenge to give learners matching width buttons.

### The test kit (`t`)

| Helper | Does |
| --- | --- |
| `t.$(sel)`, `t.$$(sel)`, `t.need(sel, msg)` | Query elements; `need` fails with `msg` if missing |
| `t.css(el, prop)`, `t.px(el, prop)`, `t.rect(el)`, `t.text(el)` | Computed style, as a number, bounding box, text |
| `t.sameColor(a, b)` | Compare any two CSS colors |
| `t.assert(cond, msg)`, `t.equal(a, b, msg)`, `t.near(a, b, tol, msg)` | Fail with a message |
| `t.fn(name)`, `t.value(name)`, `t.check(name, args, expected)` | Learner functions and variables (list them in `exports`) |
| `t.click(el)`, `t.type(el, text)`, `t.submit(form)`, `t.key(el, key)`, `t.wait(ms)` | Simulate interaction |
| `t.logs`, `t.code`, `t.strip(src)`, `t.width` | Console output, raw code, code without comments, viewport width |

## Add a skill

1. Create `my-skill.md` (the lesson) and `my-skill.ts` exporting a `Skill`.
2. Add it to the region's `skills` array in `index.ts`.
3. Set `requires` to the skill ids that must be earned first. The map lays out skills automatically by these prerequisites.

## Make a "coming soon" region playable

Move it out of `future.ts` into its own folder like `css/`, write lessons and challenges for each skill, and remove `comingSoon: true`. Its position (`pos`) and prerequisites (`requires`) already place it on the map.

## Before you commit

Run the content check (see the README). It fails if any solution doesn't pass its own tests, or if any starter already passes. To prove a test accepts other approaches, add an entry to `alternates` in `src/verify.ts`. To pin down a failure message, add one to `mistakes`.
