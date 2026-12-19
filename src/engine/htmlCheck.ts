/**
 * Browsers silently repair broken HTML, which hides mistakes from beginners.
 * This light checker flags unclosed and mismatched tags as warnings.
 */
export interface HtmlWarning {
  line: number;
  message: string;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Closing tags the HTML spec allows you to leave out.
const OPTIONAL = new Set(['li', 'p', 'td', 'th', 'tr', 'thead', 'tbody', 'tfoot', 'option', 'dt', 'dd', 'html', 'head', 'body', 'colgroup', 'caption']);

export function checkHtml(src: string): HtmlWarning[] {
  const warnings: HtmlWarning[] = [];
  const stack: { name: string; line: number }[] = [];
  const lineAt = (pos: number) => src.slice(0, pos).split('\n').length;
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (!m[2]) continue;
    const closing = m[1] === '/';
    const name = m[2].toLowerCase();
    const line = lineAt(m.index);
    if (!closing) {
      const attrs = m[3] || '';
      if (/=\s*"[^"]*$/.test(attrs) || /=\s*'[^']*$/.test(attrs)) {
        warnings.push({ line, message: `An attribute in <${name}> has an opening quote but no closing quote.` });
      }
      if (VOID.has(name) || /\/\s*$/.test(attrs)) continue;
      stack.push({ name, line });
      if (name === 'script' || name === 'style') {
        const end = src.toLowerCase().indexOf(`</${name}`, re.lastIndex);
        if (end === -1) break;
        re.lastIndex = end;
      }
      continue;
    }
    if (VOID.has(name)) {
      warnings.push({ line, message: `<${name}> is a void element and never needs a closing </${name}> tag.` });
      continue;
    }
    const idx = stack.map((s) => s.name).lastIndexOf(name);
    if (idx === -1) {
      warnings.push({ line, message: `</${name}> closes a <${name}> that was never opened.` });
      continue;
    }
    for (let i = stack.length - 1; i > idx; i--) {
      const open = stack[i];
      if (!OPTIONAL.has(open.name))
        warnings.push({ line: open.line, message: `<${open.name}> (line ${open.line}) should be closed before </${name}> on line ${line}.` });
    }
    stack.length = idx;
  }
  for (const open of stack) {
    if (!OPTIONAL.has(open.name)) warnings.push({ line: open.line, message: `<${open.name}> on line ${open.line} is never closed. Add </${open.name}>.` });
  }
  return warnings.slice(0, 6);
}
