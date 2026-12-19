import type { Challenge, Code, FileKind, Test } from '../types';
import { sandboxRuntime, type RuntimeConfig } from './runtime';
import { checkSyntax, explainRuntime, instrumentLoops, type CodeProblem } from './jsTools';
import { checkHtml, type HtmlWarning } from './htmlCheck';

/**
 * Learner code runs in an <iframe sandbox="allow-scripts allow-forms"> with no
 * allow-same-origin, so it gets an opaque origin: it cannot read this app's
 * storage, cookies or DOM. A Content-Security-Policy inside the frame blocks
 * network requests and form navigation. Loops are instrumented so infinite
 * loops are stopped, and a watchdog removes frames that never report back.
 */

export const BASE_CSS = `:root{color-scheme:dark}
body{margin:16px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#161616;color:#ececec}
a{color:#8ab4ff}img{max-width:100%}`;

const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src * data: blob:; font-src data:; media-src data: blob:; form-action 'none'";

export const DEFAULT_WIDTH = 640;

export const KINDS: FileKind[] = ['html', 'css', 'js'];

/** What actually runs: learner code for editable files, starter code for locked ones. */
export function effectiveCode(ch: Challenge, learner: Code): Code {
  const out: Code = {};
  for (const k of KINDS) {
    const f = ch.files[k];
    if (!f) continue;
    out[k] = f.editable === false ? f.starter : learner[k] ?? f.starter;
  }
  return out;
}

export function solutionCode(ch: Challenge): Code {
  const out: Code = {};
  for (const k of KINDS) {
    if (!ch.files[k] && ch.solution[k] === undefined) continue;
    out[k] = ch.solution[k] ?? ch.files[k]?.starter ?? '';
  }
  return out;
}

const safe = (s: string, tag: 'script' | 'style') => s.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);

/** Turn a test function into source text that can be inlined. */
export function serializeFn(fn: Function): string {
  const src = fn.toString().trim();
  if (/^(async\s*)?(\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/.test(src)) return src;
  if (/^(async\s+)?function\b/.test(src)) return src;
  return src.startsWith('async ') ? 'async function ' + src.slice(6) : 'function ' + src;
}

interface BuildOpts {
  mode: 'preview' | 'test';
  width: number;
  token: string;
  tests?: Test[];
  /** Skip running JS (used for previews while there is a syntax error). */
  noJs?: boolean;
}

export function buildDoc(ch: Challenge, code: Code, opts: BuildOpts): string {
  let doc = '';
  const add = (s: string) => {
    doc += s + '\n';
  };
  const lineCount = () => doc.split('\n').length; // next line number

  const cfg: RuntimeConfig = {
    token: opts.token,
    mode: opts.mode,
    jsStart: -1111111,
    jsEnd: -2222222,
    width: opts.width,
    loopMs: 1500,
    code: code as Record<string, string>,
  };

  add('<!DOCTYPE html>');
  add('<html lang="en">');
  add('<meta charset="utf-8">');
  add(`<meta http-equiv="Content-Security-Policy" content="${CSP}">`);
  add('<meta name="viewport" content="width=device-width, initial-scale=1">');
  add(`<style>${safe(BASE_CSS + (ch.baseCss ?? ''), 'style')}</style>`);
  add(`<script>(${serializeFn(sandboxRuntime)})(${JSON.stringify(cfg).replace(/</g, '\\u003c')})</script>`);
  if (code.css !== undefined) add(`<style>\n${safe(code.css, 'style')}\n</style>`);
  if (ch.runner === 'page' && code.html !== undefined) add(code.html);

  let jsStart = 0;
  let jsEnd = 0;
  const js = code.js;
  if (js !== undefined && js.trim() && !opts.noJs) {
    add('<script>');
    jsStart = lineCount();
    add(safe(instrumentLoops(js), 'script'));
    jsEnd = lineCount() - 1;
    add('</script>');
  }
  if (ch.exports?.length) {
    const pairs = ch.exports.map((n) => `${JSON.stringify(n)}:(function(){try{return ${n}}catch(e){return __ct.missing}})()`);
    add(`<script>__ct.setExports({${pairs.join(',')}})</script>`);
  }
  if (opts.mode === 'test' && opts.tests) {
    const list = opts.tests.map(
      (t) =>
        `{name:${JSON.stringify(t.name).replace(/</g, '\\u003c')},data:${JSON.stringify(t.data ?? null).replace(/</g, '\\u003c')},fn:(${safe(serializeFn(t.run), 'script')})}`,
    );
    add(`<script>__ct.runTests([${list.join(',\n')}])</script>`);
  }
  return doc.replace('-1111111', String(jsStart)).replace('-2222222', String(jsEnd));
}

export interface TestResult {
  name: string;
  pass: boolean;
  message?: string;
}
export interface RuntimeError {
  name: string;
  message: string;
  line: number;
  explain: string;
}
export interface LogLine {
  level: string;
  text: string;
}
export interface RunReport {
  results: TestResult[];
  syntax?: CodeProblem;
  errors: RuntimeError[];
  logs: LogLine[];
  warnings: HtmlWarning[];
  timedOut?: boolean;
}

export const newToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export function withExplain(e: { name: string; message: string; line: number }): RuntimeError {
  return { ...e, explain: explainRuntime(e.name, e.message) };
}

function runInFrame(ch: Challenge, code: Code, tests: Test[], width: number) {
  return new Promise<{ results: TestResult[]; errors: RuntimeError[]; logs: LogLine[]; timedOut: boolean }>((resolve) => {
    const token = newToken();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.tabIndex = -1;
    Object.assign(iframe.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: width + 'px',
      height: (ch.previewHeight ?? 320) + 'px',
      opacity: '0',
      pointerEvents: 'none',
      zIndex: '-1',
      border: '0',
    });
    const errors: RuntimeError[] = [];
    const logs: LogLine[] = [];
    let done = false;
    const finish = (results: TestResult[], timedOut: boolean) => {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMsg);
      clearTimeout(timer);
      iframe.remove();
      resolve({ results, errors, logs, timedOut });
    };
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.__codetree !== token || e.source !== iframe.contentWindow) return;
      if (d.type === 'error') errors.push(withExplain(d));
      else if (d.type === 'console') logs.push({ level: d.level, text: d.text });
      else if (d.type === 'results') finish(d.results, false);
    };
    window.addEventListener('message', onMsg);
    const timer = setTimeout(
      () =>
        finish(
          tests.map((t) => ({
            name: t.name,
            pass: false,
            message: 'Your code did not finish in time. Look for a loop that never ends.',
          })),
          true,
        ),
      8000,
    );
    iframe.srcdoc = buildDoc(ch, code, { mode: 'test', width, tests, token });
    document.body.appendChild(iframe);
  });
}

/** Run every test for a challenge against the learner's code. */
export async function runChallenge(ch: Challenge, learner: Code, tests: Test[] = ch.tests): Promise<RunReport> {
  const code = effectiveCode(ch, learner);
  const warnings = ch.files.html && ch.files.html.editable !== false && code.html ? checkHtml(code.html) : [];
  if (code.js !== undefined && ch.files.js && ch.files.js.editable !== false) {
    const syntax = checkSyntax(code.js);
    if (syntax) {
      return {
        results: tests.map((t) => ({ name: t.name, pass: false, message: 'Fix the syntax error first, then check again.' })),
        syntax,
        errors: [],
        logs: [],
        warnings,
      };
    }
  }
  const defaultWidth = ch.viewports?.[0] ?? DEFAULT_WIDTH;
  const groups = new Map<number, Test[]>();
  for (const t of tests) {
    const w = t.viewport ?? defaultWidth;
    if (!groups.has(w)) groups.set(w, []);
    groups.get(w)!.push(t);
  }
  const byName = new Map<Test, TestResult>();
  const errors: RuntimeError[] = [];
  const logs: LogLine[] = [];
  let timedOut = false;
  for (const [width, group] of groups) {
    const r = await runInFrame(ch, code, group, width);
    group.forEach((t, i) => byName.set(t, r.results[i] ?? { name: t.name, pass: false, message: 'This check did not run.' }));
    for (const e of r.errors) if (!errors.some((x) => x.message === e.message && x.line === e.line)) errors.push(e);
    if (!logs.length) logs.push(...r.logs);
    timedOut ||= r.timedOut;
  }
  return { results: tests.map((t) => byName.get(t)!), errors, logs, warnings, timedOut };
}
