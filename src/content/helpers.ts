import type { Test } from '../types';

/**
 * Dedent a template literal so code can be indented naturally in this file.
 * Removes the first/last blank line and the common leading indentation.
 */
export function d(strings: TemplateStringsArray, ...values: unknown[]): string {
  let s = strings.reduce((acc, str, i) => acc + str + (i < values.length ? String(values[i]) : ''), '');
  s = s.replace(/^[ \t]*\n/, '').replace(/\n[ \t]*$/, '');
  const lines = s.split('\n');
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join('\n') + '\n';
}

/** Join lines of mini-markdown. */
export const md = (...lines: string[]) => lines.join('\n');

const show = (v: unknown): string =>
  typeof v === 'string'
    ? JSON.stringify(v)
    : Array.isArray(v)
      ? `[${v.map(show).join(', ')}]`
      : v && typeof v === 'object'
        ? JSON.stringify(v)
        : String(v);

/** One test per [args, expected, hint?] case for a function the learner writes. */
export function cases(fn: string, list: [unknown[], unknown, string?][]): Test[] {
  return list.map(([args, expected, hint]) => ({
    name: `${fn}(${args.map(show).join(', ')}) returns ${show(expected)}`,
    data: { fn, args, expected, hint },
    run: (t, x) => t.check(x.fn, x.args, x.expected, x.hint),
  }));
}
