/**
 * A tiny, safe markdown renderer for lesson and prompt text.
 * Supports: paragraphs, ### headings, ```code blocks```, `inline code`,
 * **bold**, *italic*, [links](url), - lists, 1. lists, > tips.
 * All text is HTML-escaped before formatting is applied.
 */

export interface MdBlock {
  type: 'p' | 'h' | 'code' | 'ul' | 'ol' | 'tip';
  html?: string;
  items?: string[];
  code?: string;
  lang?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inline(src: string): string {
  // Pull out inline code first so its contents are not formatted.
  const codes: string[] = [];
  let s = src.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\uE000${codes.length - 1}\uE000`;
  });
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  return s.replace(/\uE000(\d+)\uE000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

export function parseMarkdown(src: string): MdBlock[] {
  const lines = src.replace(/\r/g, '').split('\n');
  const blocks: MdBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^(?:```|~~~)(\w*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^(```|~~~)/.test(lines[i])) body.push(lines[i++]);
      i++;
      blocks.push({ type: 'code', code: body.join('\n'), lang: fence[1] || 'html' });
      continue;
    }
    const h = line.match(/^#{1,4}\s+(.*)/);
    if (h) {
      blocks.push({ type: 'h', html: inline(h[1]) });
      i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(inline(lines[i++].replace(/^\s*[-*]\s+/, '')));
      blocks.push({ type: 'ul', items });
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(inline(lines[i++].replace(/^\s*\d+\.\s+/, '')));
      blocks.push({ type: 'ol', items });
      continue;
    }
    if (line.startsWith('>')) {
      const body: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) body.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push({ type: 'tip', html: inline(body.join(' ')) });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(```|~~~|#{1,4}\s|>|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])
    )
      para.push(lines[i++]);
    blocks.push({ type: 'p', html: inline(para.join(' ')) });
  }
  return blocks;
}
