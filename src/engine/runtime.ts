/* eslint-disable */
/**
 * This function is serialized with .toString() and runs INSIDE the sandboxed
 * iframe. It must be fully self-contained: no imports, no outer variables.
 */
export interface RuntimeConfig {
  token: string;
  mode: 'preview' | 'test';
  jsStart: number;
  jsEnd: number;
  width: number;
  loopMs: number;
  code: Record<string, string>;
}

export function sandboxRuntime(cfg: RuntimeConfig) {
  const w = window as any;
  const post = (msg: any) => {
    try {
      parent.postMessage(Object.assign({ __codetree: cfg.token }, msg), '*');
    } catch (e) {}
  };

  // ---------- value formatting ----------
  const typeName = (v: any) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
  const fmt = (v: any, d = 0): string => {
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    const t = typeof v;
    if (t === 'string') return JSON.stringify(v);
    if (t === 'number') return Object.is(v, -0) ? '0' : String(v);
    if (t === 'boolean' || t === 'bigint') return String(v);
    if (t === 'function') return v.name ? 'function ' + v.name : 'function';
    if (t === 'symbol') return v.toString();
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof Element !== 'undefined' && v instanceof Element) {
      const cls = typeof v.className === 'string' && v.className.trim() ? '.' + v.className.trim().split(/\s+/).join('.') : '';
      return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + cls + '>';
    }
    if (Array.isArray(v)) return d > 2 ? '[…]' : '[' + v.map((x) => fmt(x, d + 1)).join(', ') + ']';
    if (t === 'object') {
      if (d > 2) return '{…}';
      const keys = Object.keys(v);
      if (!keys.length) return '{}';
      return '{ ' + keys.map((k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + fmt(v[k], d + 1)).join(', ') + ' }';
    }
    return String(v);
  };
  const show = (v: any) => (typeof v === 'string' ? v : fmt(v));

  // ---------- console capture ----------
  const logs: string[] = [];
  let sent = 0;
  ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach((level) => {
    const orig = (console as any)[level];
    (console as any)[level] = function (...args: any[]) {
      const text = args.map(show).join(' ');
      if (level === 'log' || level === 'info' || level === 'debug' || level === 'table') logs.push(text);
      if (sent++ < 300) post({ type: 'console', level: level === 'table' ? 'log' : level, text });
      try {
        orig && orig.apply(console, args);
      } catch (e) {}
    };
  });
  w.alert = (m: any) => console.log('[alert] ' + show(m));
  w.confirm = () => true;
  w.prompt = () => null;
  w.open = () => null;

  // ---------- errors ----------
  const toLearnerLine = (docLine: number) =>
    cfg.jsStart && docLine >= cfg.jsStart && docLine <= cfg.jsEnd ? docLine - cfg.jsStart + 1 : 0;
  const lineFromStack = (stack: string) => {
    const m = /about:srcdoc:(\d+):\d+/.exec(stack || '');
    return m ? +m[1] : 0;
  };
  const errors: { name: string; message: string; line: number }[] = [];
  const reportError = (err: any, docLine?: number) => {
    const name = (err && err.name) || 'Error';
    const message = (err && err.message) || String(err);
    const line = toLearnerLine(docLine || lineFromStack(err && err.stack));
    if (errors.length < 5) {
      errors.push({ name, message, line });
      post({ type: 'error', name, message, line });
    }
  };
  window.addEventListener('error', (e) => {
    reportError(e.error || { name: 'Error', message: e.message }, e.lineno);
  });
  window.addEventListener('unhandledrejection', (e: any) => reportError(e.reason));

  // ---------- infinite loop guard ----------
  // Loops call __lg() each iteration. If one task keeps looping longer than
  // loopMs, we throw, which stops the loop.
  let turn = 0;
  let seenTurn = -1;
  let pending = false;
  let start = 0;
  let count = 0;
  const ch = new MessageChannel();
  ch.port1.onmessage = () => {
    pending = false;
    turn++;
  };
  w.__lg = () => {
    if (seenTurn !== turn) {
      seenTurn = turn;
      start = performance.now();
      count = 0;
      if (!pending) {
        pending = true;
        ch.port2.postMessage(0);
      }
    }
    if ((++count & 1023) === 0 && performance.now() - start > cfg.loopMs) {
      const e = new Error('A loop ran for over ' + cfg.loopMs / 1000 + ' seconds and was stopped.');
      e.name = 'InfiniteLoop';
      throw e;
    }
  };

  // ---------- test kit ----------
  let exportsObj: Record<string, any> = {};
  const MISSING = { missing: true };
  const fail = (message: string): never => {
    const e: any = new Error(message);
    e.__fail = true;
    throw e;
  };
  const el = (x: any): Element => {
    if (typeof x !== 'string') return x;
    const found = document.querySelector(x);
    if (!found) fail('Could not find an element matching `' + x + '`.');
    return found as Element;
  };
  const deq = (a: any, b: any): boolean => {
    if (Object.is(a, b)) return true;
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deq(a[k], b[k]));
  };
  let probe: HTMLElement | null = null;
  const rgba = (c: string): number[] | null => {
    if (!probe) {
      probe = document.createElement('i');
      probe.style.display = 'none';
      document.documentElement.appendChild(probe);
    }
    probe.style.color = '';
    probe.style.color = c;
    if (!probe.style.color) return null;
    const v = getComputedStyle(probe).color;
    const m = v.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const kit = {
    width: cfg.width,
    code: cfg.code,
    logs,
    fmt,
    $: (s: string) => document.querySelector(s),
    $$: (s: string) => Array.from(document.querySelectorAll(s)),
    need(s: string, message?: string) {
      const found = document.querySelector(s);
      if (!found) fail(message || 'Could not find an element matching `' + s + '`.');
      return found;
    },
    css: (x: any, prop: string) => getComputedStyle(el(x)).getPropertyValue(prop).trim(),
    px: (x: any, prop: string) => parseFloat(getComputedStyle(el(x)).getPropertyValue(prop)) || 0,
    rect: (x: any) => el(x).getBoundingClientRect(),
    text: (x: any) => (el(x).textContent || '').replace(/\s+/g, ' ').trim(),
    sameColor(a: string, b: string) {
      const x = rgba(a);
      const y = rgba(b);
      if (!x || !y) return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
      return x.every((n, i) => Math.abs(n - y[i]) <= (i === 3 ? 0.02 : 1.5));
    },
    assert(cond: any, message: string) {
      if (!cond) fail(message);
    },
    equal(actual: any, expected: any, message?: string) {
      if (!deq(actual, expected)) fail((message ? message + ' ' : '') + 'Expected ' + fmt(expected) + ' but got ' + fmt(actual) + '.');
    },
    near(actual: number, expected: number, tol: number, message: string) {
      if (!(Math.abs(actual - expected) <= tol)) fail(message);
    },
    value(name: string) {
      const v = exportsObj[name];
      if (v === MISSING) fail('Could not find a variable named `' + name + '`. Check the spelling — capital letters matter.');
      return v;
    },
    fn(name: string) {
      const v = exportsObj[name];
      if (v === MISSING || v === undefined)
        fail('Could not find a function named `' + name + '`. Make sure you created it with exactly that name — capital letters matter.');
      if (typeof v !== 'function') fail('`' + name + '` exists, but it is a ' + typeName(v) + ', not a function.');
      return v;
    },
    check(name: string, args: any[], expected: any, hint?: string) {
      const f = kit.fn(name);
      const call = name + '(' + args.map((a) => fmt(a)).join(', ') + ')';
      let actual: any;
      try {
        actual = f.apply(null, args);
      } catch (e: any) {
        if (e && e.name === 'InfiniteLoop') fail(call + ' never finished — a loop inside it runs forever.');
        fail(call + ' crashed with "' + (e && e.message) + '".');
      }
      if (!deq(actual, expected)) {
        let msg = call + ' should return ' + fmt(expected) + ', but it returned ' + fmt(actual) + '.';
        if (actual === undefined) msg += ' Did you forget to `return` the result?';
        else if (typeName(actual) !== typeName(expected))
          msg += ' That is a ' + typeName(actual) + ', but a ' + typeName(expected) + ' was expected.';
        if (hint) msg += ' ' + hint;
        fail(msg);
      }
    },
    strip: (s: string) =>
      String(s || '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:\\])\/\/.*$/gm, '$1'),
    click(x: any) {
      (el(x) as HTMLElement).click();
    },
    type(x: any, value: string) {
      const input = el(x) as HTMLInputElement;
      input.focus();
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    submit(x: any) {
      const ev = new Event('submit', { bubbles: true, cancelable: true });
      el(x).dispatchEvent(ev);
      return ev;
    },
    key(x: any, key: string) {
      const target = el(x);
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, cancelable: true }));
    },
    wait: (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
  };

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const settled = () =>
    new Promise<void>((resolve) => {
      const go = () => {
        const loaded = new Promise((r) => (document.readyState === 'complete' ? r(0) : window.addEventListener('load', r)));
        Promise.race([loaded, sleep(1200)]).then(() => sleep(30)).then(() => resolve());
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
      else go();
    });

  w.__ct = {
    missing: MISSING,
    reportError,
    setExports(obj: Record<string, any>) {
      exportsObj = obj || {};
    },
    async runTests(tests: { name: string; data?: any; fn: (t: any, d: any) => any }[]) {
      await settled();
      const results: { name: string; pass: boolean; message?: string }[] = [];
      for (const test of tests) {
        try {
          await Promise.race([
            Promise.resolve().then(() => test.fn(kit, test.data)),
            sleep(3000).then(() => fail('This check timed out. Your code may be stuck waiting or looping.')),
          ]);
          results.push({ name: test.name, pass: true });
        } catch (e: any) {
          let message: string;
          if (e && e.__fail) message = e.message;
          else if (e && e.name === 'InfiniteLoop') message = 'A loop in your code never stopped while this was being checked.';
          else message = 'Your code threw an error while this was checked: ' + ((e && e.message) || String(e));
          results.push({ name: test.name, pass: false, message });
        }
      }
      post({ type: 'results', results, logs });
    },
  };
  post({ type: 'boot' });
}
