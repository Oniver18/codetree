import { useSyncExternalStore } from 'react';
import type { Code } from '../types';

/**
 * "My code": the learner's own files and folders, saved in this browser.
 * A folder is a project: its HTML, CSS and JS files run together.
 */
export type PgKind = 'html' | 'css' | 'js' | 'note';

export interface PgNode {
  id: string;
  type: 'folder' | 'file';
  name: string;
  /** Folder id, or null for the top level. */
  parent: string | null;
  content: string;
  updated: number;
  collapsed?: boolean;
  /** Starter file nobody has touched yet (not copied to a new device's account). */
  seed?: boolean;
}

export interface Playground {
  version: 1;
  nodes: Record<string, PgNode>;
  selected: string | null;
  /** id → when it was deleted, so a deletion reaches your other devices. */
  deleted: Record<string, number>;
}

const KEY = 'codetree.playground.v1';
const EXT: Record<string, PgKind> = { html: 'html', htm: 'html', css: 'css', js: 'js', md: 'note', txt: 'note' };

export const kindOf = (name: string): PgKind => EXT[(name.split('.').pop() || '').toLowerCase()] ?? 'note';
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

function seed(): Playground {
  const now = Date.now();
  const nodes: Record<string, PgNode> = {};
  const add = (type: PgNode['type'], name: string, parent: string | null, content = '') => {
    const id = newId();
    nodes[id] = { id, type, name, parent, content, updated: now, seed: true };
    return id;
  };
  add(
    'file',
    'How this works.md',
    null,
    [
      '### Your own code',
      '',
      'This is your space to practice anything you\'ve learned. Everything saves automatically in this browser.',
      '',
      '- **Folders are projects.** The HTML, CSS and JS files in the same folder run together in the preview.',
      '- If your HTML links files with `<link href="styles.css">` or `<script src="script.js">`, only those files are used — just like a real website. Otherwise every CSS and JS file in the folder is included.',
      '- **Notes** (`.md` files) are for writing things down. Use the Preview button to see them formatted.',
      '- Drag files onto a folder to move them. Use the ⋯ menu to rename, duplicate, move or delete.',
      '- In any challenge, **Copy to My code** saves your solution here so you can build on it.',
      '',
      '> Back up your files with the gear menu on the map: the progress export includes them.',
    ].join('\n'),
  );
  const f = add('folder', 'First project', null);
  add('file', 'index.html', f, '<h1>Hello!</h1>\n<p>This is my practice page.</p>\n<button id="btn">Click me</button>\n');
  add('file', 'styles.css', f, 'body {\n  font-family: system-ui, sans-serif;\n}\n\nh1 {\n  color: #d97a3a;\n}\n');
  const js = add('file', 'script.js', f, 'const btn = document.querySelector("#btn");\n\nbtn.addEventListener("click", () => {\n  console.log("Clicked!");\n});\n');
  return { version: 1, nodes, selected: js, deleted: {} };
}

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);

export function normalizePlayground(raw: unknown): Playground | null {
  if (!isObj(raw) || !isObj(raw.nodes)) return null;
  const nodes: Record<string, PgNode> = {};
  for (const [id, n] of Object.entries(raw.nodes)) {
    if (!isObj(n) || (n.type !== 'file' && n.type !== 'folder') || typeof n.name !== 'string') continue;
    nodes[id] = {
      id,
      type: n.type,
      name: n.name.slice(0, 120) || 'untitled',
      parent: typeof n.parent === 'string' ? n.parent : null,
      content: typeof n.content === 'string' ? n.content : '',
      updated: typeof n.updated === 'number' ? n.updated : Date.now(),
      collapsed: !!n.collapsed,
      ...(n.seed ? { seed: true } : {}),
    };
  }
  // Re-home anything whose folder is gone, or that isn't inside a folder.
  for (const n of Object.values(nodes)) if (n.parent && nodes[n.parent]?.type !== 'folder') n.parent = null;
  for (const n of Object.values(nodes)) {
    const seen = new Set<string>();
    let p = n.parent;
    while (p) {
      if (seen.has(p)) {
        n.parent = null;
        break;
      }
      seen.add(p);
      p = nodes[p]?.parent ?? null;
    }
  }
  const selected = typeof raw.selected === 'string' && nodes[raw.selected] ? raw.selected : null;
  const deleted: Record<string, number> = {};
  if (isObj(raw.deleted)) for (const [k, v] of Object.entries(raw.deleted)) if (typeof v === 'number' && !nodes[k]) deleted[k] = v;
  return { version: 1, nodes, selected, deleted };
}

function load(): Playground {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalizePlayground(JSON.parse(raw)) ?? seed();
  } catch {
    /* storage unavailable */
  }
  return seed();
}

let state: Playground = load();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;

export function savePlayground() {
  clearTimeout(timer);
  dirty = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const pgStore = {
  get: () => state,
  set(fn: (p: Playground) => Playground) {
    state = fn(state);
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(savePlayground, 300);
    listeners.forEach((l) => l());
  },
  replace(p: Playground) {
    state = p;
    savePlayground();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

if (typeof window !== 'undefined') {
  const flush = () => dirty && savePlayground();
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try {
      const next = normalizePlayground(JSON.parse(e.newValue));
      if (!next) return;
      state = next;
      dirty = false;
      listeners.forEach((l) => l());
    } catch {
      /* ignore */
    }
  });
}

export const usePlayground = () => useSyncExternalStore(pgStore.subscribe, pgStore.get, pgStore.get);

// ---------- tree helpers ----------

export function childrenOf(pg: Playground, parent: string | null): PgNode[] {
  return Object.values(pg.nodes)
    .filter((n) => n.parent === parent)
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, undefined, { numeric: true }) : a.type === 'folder' ? -1 : 1));
}

/** The folder new things go into when this node is selected. */
export function folderFor(pg: Playground, id: string | null): string | null {
  const n = id ? pg.nodes[id] : undefined;
  if (!n) return null;
  return n.type === 'folder' ? n.id : n.parent;
}

export function pathOf(pg: Playground, id: string): string[] {
  const out: string[] = [];
  let n: PgNode | undefined = pg.nodes[id];
  while (n) {
    out.unshift(n.name);
    n = n.parent ? pg.nodes[n.parent] : undefined;
  }
  return out;
}

export function nameTaken(pg: Playground, parent: string | null, name: string, except?: string) {
  const lower = name.toLowerCase();
  return Object.values(pg.nodes).some((n) => n.parent === parent && n.id !== except && n.name.toLowerCase() === lower);
}

export function uniqueName(pg: Playground, parent: string | null, name: string) {
  if (!nameTaken(pg, parent, name)) return name;
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  for (let i = 2; ; i++) {
    const candidate = `${base}-${i}${ext}`;
    if (!nameTaken(pg, parent, candidate)) return candidate;
  }
}

export function validName(name: string): string | null {
  const n = name.trim();
  if (!n) return 'Give it a name.';
  if (/[/\\]/.test(n)) return 'Names can\'t contain / or \\.';
  if (n.length > 80) return 'That name is too long.';
  return null;
}

export function isInside(pg: Playground, id: string, folder: string | null): boolean {
  let p = folder;
  while (p) {
    if (p === id) return true;
    p = pg.nodes[p]?.parent ?? null;
  }
  return false;
}

export function createNode(type: PgNode['type'], name: string, parent: string | null, content = ''): string {
  const id = newId();
  pgStore.set((pg) => {
    const node: PgNode = { id, type, name: uniqueName(pg, parent, name), parent, content, updated: Date.now() };
    const nodes = { ...pg.nodes, [id]: node };
    if (parent && nodes[parent]?.collapsed) nodes[parent] = { ...nodes[parent], collapsed: false };
    return { ...pg, nodes, selected: id };
  });
  return id;
}

export function updateNode(id: string, patch: Partial<PgNode>) {
  pgStore.set((pg) => {
    const n = pg.nodes[id];
    if (!n) return pg;
    const { seed: _seed, ...rest } = { ...n, ...patch };
    return { ...pg, nodes: { ...pg.nodes, [id]: { ...rest, updated: Date.now() } } };
  });
}

export function moveNode(id: string, parent: string | null): boolean {
  const pg = pgStore.get();
  const n = pg.nodes[id];
  if (!n || n.parent === parent || isInside(pg, id, parent)) return false;
  updateNode(id, { parent, name: uniqueName(pg, parent, n.name) });
  return true;
}

export function deleteNode(id: string) {
  pgStore.set((pg) => {
    const doomed = new Set([id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const n of Object.values(pg.nodes))
        if (n.parent && doomed.has(n.parent) && !doomed.has(n.id)) {
          doomed.add(n.id);
          grew = true;
        }
    }
    const nodes = Object.fromEntries(Object.entries(pg.nodes).filter(([k]) => !doomed.has(k)));
    const deleted = { ...pg.deleted };
    for (const k of doomed) deleted[k] = Date.now();
    return { ...pg, nodes, deleted, selected: pg.selected && doomed.has(pg.selected) ? null : pg.selected };
  });
}

export function duplicateNode(id: string): string | null {
  const pg = pgStore.get();
  const src = pg.nodes[id];
  if (!src) return null;
  const nodes = { ...pg.nodes };
  const copy = (n: PgNode, parent: string | null, name: string): string => {
    const nid = newId();
    const { seed: _s, ...plain } = n;
    nodes[nid] = { ...plain, id: nid, parent, name, updated: Date.now() };
    for (const c of Object.values(pg.nodes).filter((x) => x.parent === n.id)) copy(c, nid, c.name);
    return nid;
  };
  const dot = src.type === 'file' ? src.name.lastIndexOf('.') : -1;
  const wanted = dot > 0 ? `${src.name.slice(0, dot)}-copy${src.name.slice(dot)}` : `${src.name} copy`;
  const nid = copy(src, src.parent, uniqueName({ ...pg, nodes }, src.parent, wanted));
  pgStore.set((p) => ({ ...p, nodes, selected: nid }));
  return nid;
}

export const selectNode = (id: string | null) => pgStore.set((pg) => ({ ...pg, selected: id }));

/** Save a challenge's code as a new project folder. Returns the folder id. */
export function addFromChallenge(title: string, code: Code): string {
  const pg = pgStore.get();
  let root = Object.values(pg.nodes).find((n) => n.type === 'folder' && n.parent === null && n.name === 'From challenges')?.id ?? null;
  if (!root) root = createNode('folder', 'From challenges', null);
  const folder = createNode('folder', title.replace(/[/\\]/g, '-'), root);
  let first: string | null = null;
  if (code.html !== undefined) first = createNode('file', 'index.html', folder, code.html);
  if (code.css !== undefined) createNode('file', 'styles.css', folder, code.css);
  if (code.js !== undefined) {
    const js = createNode('file', 'script.js', folder, code.js);
    first = first ?? js;
  }
  selectNode(first ?? folder);
  return folder;
}

// ---------- running a folder as a project ----------

export interface Segment {
  name: string;
  start: number;
  lines: number;
}
export interface Project {
  runner: 'page' | 'script';
  code: Code;
  html?: PgNode;
  css: PgNode[];
  js: PgNode[];
  segments: Segment[];
}

const refName = (src: string) => src.trim().replace(/^\.\//, '').split(/[?#]/)[0];

/** Combine a folder's files. `focus` picks which HTML page to show if there are several. */
export function buildProject(pg: Playground, folder: string | null, focus?: string): Project {
  const files = childrenOf(pg, folder).filter((n) => n.type === 'file');
  const htmls = files.filter((f) => kindOf(f.name) === 'html');
  const html =
    (focus && htmls.find((f) => f.id === focus)) || htmls.find((f) => f.name.toLowerCase() === 'index.html') || htmls[0];
  let css = files.filter((f) => kindOf(f.name) === 'css');
  let js = files.filter((f) => kindOf(f.name) === 'js');
  let htmlText = html?.content;

  if (html && htmlText !== undefined) {
    const byName = (name: string) => files.find((f) => f.name.toLowerCase() === name.toLowerCase());
    const linkedCss: PgNode[] = [];
    const linkedJs: PgNode[] = [];
    let linked = false;
    htmlText = htmlText.replace(/<link\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>/gi, (tag, href) => {
      const f = byName(refName(href));
      if (f && kindOf(f.name) === 'css' && /stylesheet/i.test(tag)) {
        linked = true;
        linkedCss.push(f);
        return '';
      }
      return tag;
    });
    htmlText = htmlText.replace(/<script\b[^>]*?src\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, src) => {
      const f = byName(refName(src));
      if (f && kindOf(f.name) === 'js') {
        linked = true;
        linkedJs.push(f);
        return '';
      }
      return tag;
    });
    if (linked) {
      css = linkedCss;
      js = linkedJs;
    }
  }

  const segments: Segment[] = [];
  let line = 1;
  const jsText = js
    .map((f) => {
      const text = f.content.endsWith('\n') ? f.content : f.content + '\n';
      const lines = text.split('\n').length - 1;
      segments.push({ name: f.name, start: line, lines });
      line += lines;
      return text;
    })
    .join('');

  const code: Code = {};
  if (html) {
    code.html = htmlText;
    code.css = css.map((f) => f.content).join('\n');
  }
  if (js.length) code.js = jsText;
  return { runner: html ? 'page' : 'script', code, html, css, js, segments };
}

/** Turn a line in the combined JS back into "file.js:line". */
export function whereIs(project: Project, line: number): string {
  const s = project.segments.find((x) => line >= x.start && line < x.start + x.lines);
  return s ? `${s.name}, line ${line - s.start + 1}` : `line ${line}`;
}

/** A single self-contained HTML file for the folder, ready to host anywhere. */
export function standaloneHtml(pg: Playground, folder: string | null): string {
  const p = buildProject(pg, folder);
  const title = folder ? pg.nodes[folder]?.name ?? 'My project' : 'My project';
  const css = p.code.css?.trim() ? `<style>\n${p.code.css.trim()}\n</style>` : '';
  const js = p.code.js?.trim() ? `<script>\n${p.code.js.trim()}\n</script>` : '';
  const body = p.code.html ?? '';
  if (/<html[\s>]/i.test(body)) {
    let out = body;
    out = /<\/head>/i.test(out) ? out.replace(/<\/head>/i, `${css}\n</head>`) : css + out;
    out = /<\/body>/i.test(out) ? out.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${js}\n</body>`) : out + js;
    return out;
  }
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${title.replace(/</g, '&lt;')}</title>`,
    css,
    '</head>',
    '<body>',
    body.trim(),
    js,
    '</body>',
    '</html>',
    '',
  ]
    .filter((l) => l !== '')
    .join('\n');
}
