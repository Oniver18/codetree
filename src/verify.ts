/**
 * Content self-test (dev only): open /verify.html with `npm run dev`.
 * Every reference solution must pass all of its checks, and every starter
 * must fail at least one — otherwise the challenge is broken or trivial.
 */
import { regions } from './content';
import { runChallenge, solutionCode } from './engine/sandbox';
import type { Code } from './types';

/** Other valid answers that must also pass (proves checks test results, not exact code). */
const alternates: Record<string, Code[]> = {
  'html-semantic-1': [{ html: '<header><h1>Copper Kettle Café</h1><nav><ul><li><a href="#home">Home</a></li><li><a href="#menu">Menu</a></li><li><a href="#visit">Visit</a></li></ul></nav></header>' }],
  'html-links-1': [{ html: '<h1>Copper Kettle Café</h1>\n<p><a href="./menu.html">See our menu</a></p>' }],
  'css-box-2': [{ css: '.card{width:248px;margin-left:auto;margin-right:auto;padding:24px;border:2px solid #d97a3a;border-radius:12px}' }],
  'css-box-3': [{ css: '.card + .card { margin-top: 16px; }' }, { css: 'body{display:flex;flex-direction:column;gap:16px}' }],
  'css-flexbox-1': [{ css: '.box { display: grid; place-items: center; }' }, { css: '.box{position:relative}.square{position:absolute;inset:0;margin:auto}' }],
  'css-flexbox-3': [{ css: '.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}' }],
  'css-grid-3': [{ css: '.page{display:grid;grid-template-columns:160px 1fr;grid-template-rows:auto 1fr auto;gap:12px}.top,.bottom{grid-column:1/-1}' }],
  'css-position-3': [{ css: 'header{position:fixed;top:0;left:16px;right:16px}' }],
  'css-responsive-1': [{ css: '.cards{display:flex;gap:16px}@media (max-width:599px){.cards{flex-direction:column}}' }, { css: '.cards{display:grid;gap:16px}@media (min-width:600px){.cards{grid-template-columns:repeat(3,1fr)}}' }],
  'css-responsive-2': [{ css: '.container{max-width:688px;margin:0 auto;padding:0 16px}' }],
  'css-responsive-3': [{ css: '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}' }],
  'js-strings-1': [{ js: 'const lattePrice = 4.5;\nconst muffinPrice = 3;\nconst total = 2 * lattePrice + 3 * muffinPrice;' }],
  'js-functions-1': [{ js: 'const withTax = (price) => price + price * 0.1;' }],
  'js-functions-3': [{ js: 'const formatTime = m => Math.floor(m / 60) + "h " + (m % 60) + "m";' }],
  'js-conditionals-1': [{ js: 'function isOpen(hour) { if (hour < 7) return false; if (hour >= 18) return false; return true; }' }],
  'js-loops-1': [{ js: 'let n = 5;\nwhile (n > 0) { console.log(n); n--; }\nconsole.log("Coffee’s ready!");' }],
  'js-loops-2': [{ js: 'function sumTo(n) { return n * (n + 1) / 2; }' }],
  'js-loops-3': [{ js: 'const countVowels = (t) => (t.match(/[aeiou]/gi) || []).length;' }],
  'js-arrays-2': [{ js: 'function cheapest(prices) { return Math.min(...prices); }' }],
  'js-methods-3': [{ js: 'function orderTotal(prices) { let s = 0; for (const p of prices) s += p; return s; }' }],
  'js-objects-3': [{ js: 'function veganNames(menu) { const out = []; for (const item of menu) { if (item.vegan) out.push(item.name); } return out; }' }],
  'js-dom-2': [{ js: 'document.querySelectorAll(".item").forEach((li) => { if (/pumpkin/i.test(li.textContent)) li.classList.add("highlight"); });' }],
  'js-dom-3': [{ js: 'const pastries = ["Croissant", "Cinnamon roll", "Banana bread"];\ndocument.querySelector("#pastry-list").innerHTML = pastries.map((p) => "<li>" + p + "</li>").join("");' }],
  'js-events-1': [{ js: 'let likes = 0;\ndocument.querySelector("#like").onclick = () => { likes += 1; document.querySelector("#count").textContent = String(likes); };' }],
};

/** Common mistakes: the first failure (or error) must explain the right thing. */
const mistakes: Record<string, { code: Code; expect: RegExp }[]> = {
  'css-box-2': [{ code: { css: '.card{width:300px;margin:0 auto;padding:24px;border:2px solid #d97a3a}' }, expect: /box-sizing/ }],
  'css-flexbox-1': [{ code: { css: '.box{display:flex;justify-content:center}' }, expect: /align-items/ }],
  'css-position-1': [{ code: { css: '.tag{position:absolute;top:10px;right:10px}' }, expect: /position: relative/ }],
  'js-variables-3': [{ code: {}, expect: /joins them as text/ }],
  'js-conditionals-1': [{ code: { js: 'function isOpen(hour) { return hour >= 7 && hour <= 18; }' }, expect: /<=/ }],
  'js-functions-1': [{ code: { js: 'function withTax(price) { console.log(price * 1.1); }' }, expect: /forget to `return`/ }],
  'js-loops-2': [{ code: { js: 'function sumTo(n) { let t = 0; for (let i = 1; i <= n; i--) t += i; return t; }' }, expect: /never finished|loop/i }],
  'js-loops-3': [{ code: { js: 'function countVowels(text) { let c = 0; while (true) { c++; } }' }, expect: /never finished|loop/i }],
  'js-functions-2': [{ code: { js: 'function greet(name) {\n  return "Welcome back, " + name + "!"\n' }, expect: /syntax/i }],
  'js-debugging-3': [{ code: {}, expect: /not defined/ }, { code: { js: 'const prices = [4.5, 3, 2.25];\nlet total = 0;\nfor (const price of prices) total += price;\ndocument.querySelector("#total").textContent = "$" + total.toFixed(2);' }, expect: /null|querySelector/ }],
  'js-dom-1': [{ code: { js: 'document.querySelector("title").textContent = "x";' }, expect: /null|querySelector|selector/i }],
  'html-forms-1': [{ code: { html: '<form><label for="mail">Email</label><input type="email" id="email" required><button>Subscribe</button></form>' }, expect: /doesn't match/ }],
  'html-lists-3': [{ code: { html: '<ul><li>Hot drinks</li><ul><li>Latte</li><li>Mocha</li></ul><li>Cold drinks</li><ul><li>Cold brew</li><li>Tea</li></ul></ul>' }, expect: /inside/ }],
};

interface Row {
  id: string;
  ok: boolean;
  problems: string[];
}

(async () => {
  const rows: Row[] = [];
  const ids = new Set<string>();
  const out = document.getElementById('out')!;
  for (const r of regions) {
    const all = [...r.skills.flatMap((s) => s.challenges), ...(r.testOut?.challenges ?? [])];
    for (const ch of all) {
      const problems: string[] = [];
      if (ids.has(ch.id)) problems.push('duplicate id');
      ids.add(ch.id);
      if (!ch.tests.length) problems.push('no tests');
      if (!ch.hints.length) problems.push('no hints');
      const sol = await runChallenge(ch, solutionCode(ch));
      if (sol.syntax) problems.push('solution syntax: ' + sol.syntax.message + ' line ' + sol.syntax.line);
      for (const f of sol.results.filter((x) => !x.pass)) problems.push('SOLUTION FAILS "' + f.name + '": ' + f.message);
      for (const e of sol.errors) problems.push('solution runtime error: ' + e.name + ': ' + e.message + ' (line ' + e.line + ')');
      for (const [i, alt] of (alternates[ch.id] ?? []).entries()) {
        const r = await runChallenge(ch, alt);
        for (const f of r.results.filter((x) => !x.pass)) problems.push('ALTERNATE ' + (i + 1) + ' FAILS "' + f.name + '": ' + f.message);
        for (const e of r.errors) problems.push('alternate ' + (i + 1) + ' error: ' + e.message);
      }
      for (const m of mistakes[ch.id] ?? []) {
        const r = await runChallenge(ch, m.code);
        const firstFail = r.results.find((x) => !x.pass);
        const said = [r.syntax ? 'SyntaxError ' + r.syntax.message + ' ' + r.syntax.explain : '', ...r.errors.map((e) => e.message + ' ' + e.explain), firstFail?.message ?? ''].join(' | ');
        if (!firstFail && !r.syntax) problems.push('MISTAKE PASSED: ' + JSON.stringify(m.code));
        else if (!m.expect.test(said)) problems.push('MISTAKE MESSAGE "' + said + '" does not match ' + m.expect);
      }
      const start = await runChallenge(ch, {});
      if (start.results.every((x) => x.pass)) problems.push('starter already passes every check');
      rows.push({ id: ch.id, ok: problems.length === 0, problems });
      out.textContent = `${rows.length} checked…`;
    }
  }
  (window as any).__verify = rows;
  const bad = rows.filter((r) => !r.ok);
  out.textContent = `${rows.length} challenges, ${bad.length} with problems\n\n` + bad.map((r) => r.id + '\n  ' + r.problems.join('\n  ')).join('\n');
})();
