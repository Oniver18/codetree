import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import Editor from '@monaco-editor/react';
import {
  Braces, Check, ChevronDown, ChevronRight, Code, Copy, CopyPlus, Download, Ellipsis, Eye, Folder, FolderCode, FolderInput,
  FolderOpen, FolderPlus, Hash, PanelLeft, Pencil, Plus, StickyNote, Terminal, Trash2, X,
} from 'lucide-react';
import '../../engine/monaco';
import type { Challenge } from '../../types';
import type { LogLine, RuntimeError } from '../../engine/sandbox';
import {
  buildProject, childrenOf, createNode, deleteNode, duplicateNode, folderFor, isInside, kindOf, moveNode, nameTaken, pathOf,
  pgStore, savePlayground, selectNode, standaloneHtml, updateNode, usePlayground, validName, whereIs,
  type PgKind, type PgNode, type Playground as PG,
} from '../../state/playground';
import { Preview } from '../challenge/Preview';
import { Markdown } from '../ui/Markdown';
import { AccountChip } from '../ui/AccountChip';

const LANG: Record<PgKind, string> = { html: 'html', css: 'css', js: 'javascript', note: 'markdown' };
const KIND_ICON: Record<PgKind, { icon: typeof Code; color: string }> = {
  html: { icon: Code, color: '#ff9d5c' },
  css: { icon: Hash, color: '#7cb2ff' },
  js: { icon: Braces, color: '#ffe066' },
  note: { icon: StickyNote, color: '#b9b0a8' },
};
const NEW_ITEMS: { label: string; type: PgNode['type']; name: string; content: string; kind?: PgKind }[] = [
  { label: 'HTML file', type: 'file', name: 'index.html', content: '<h1>New page</h1>\n', kind: 'html' },
  { label: 'CSS file', type: 'file', name: 'styles.css', content: '', kind: 'css' },
  { label: 'JavaScript file', type: 'file', name: 'script.js', content: '', kind: 'js' },
  { label: 'Note', type: 'file', name: 'notes.md', content: '', kind: 'note' },
  { label: 'Folder', type: 'folder', name: 'New folder', content: '' },
];
// The preview looks like a real browser tab (white page, default fonts), so it matches what you'd host.
const REAL_BROWSER = ':root,body,a,img{all:revert}';

function NodeIcon({ node, open }: { node: PgNode; open?: boolean }) {
  if (node.type === 'folder') {
    const I = open ? FolderOpen : Folder;
    return <I size={15} color="#d9b36c" style={{ flex: 'none' }} />;
  }
  const { icon: I, color } = KIND_ICON[kindOf(node.name)];
  return <I size={14} color={color} style={{ flex: 'none' }} />;
}

interface MenuState {
  id: string | null;
  kind: 'row' | 'new';
  x: number;
  y: number;
}

export default function Playground({ onClose }: { onClose: () => void }) {
  const pg = usePlayground();
  const sel = pg.selected ? pg.nodes[pg.selected] : undefined;
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [filesOpen, setFilesOpen] = useState(!sel);
  const [saved, setSaved] = useState(false);
  const [exportText, setExportText] = useState<string | null>(null);
  const dragged = useRef<string | null>(null);
  const [dropOn, setDropOn] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (savePlayground()) {
          setSaved(true);
          setTimeout(() => setSaved(false), 1400);
        }
      } else if (e.key === 'Escape' && !menu && !renaming && !(e.target as HTMLElement)?.closest?.('.monaco-editor')) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, renaming, onClose]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !(e.target as HTMLElement).closest('.pg-menu') && setMenu(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menu]);

  const openMenu = (e: React.MouseEvent, id: string | null, kind: MenuState['kind']) => {
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setConfirmDelete(null);
    setMenu({ id, kind, x: Math.min(r.left, window.innerWidth - 230), y: r.bottom + 4 });
  };

  const addNew = (item: (typeof NEW_ITEMS)[number]) => {
    const parent = folderFor(pg, pg.selected);
    const id = createNode(item.type, item.name, parent, item.content);
    setMenu(null);
    setRenaming(id);
  };

  const pick = (id: string) => {
    selectNode(id);
    if (pgStore.get().nodes[id]?.type === 'file' && window.innerWidth < 760) setFilesOpen(false);
  };

  // ----- drag to move -----
  const dropTarget = (n: PgNode | null) => (n ? (n.type === 'folder' ? n.id : n.parent) : null);
  const dnd = (n: PgNode | null) => ({
    onDragOver: (e: DragEvent) => {
      const id = dragged.current;
      const target = dropTarget(n);
      if (!id || isInside(pg, id, target) || pg.nodes[id]?.parent === target) return;
      e.preventDefault();
      e.stopPropagation();
      setDropOn(target);
    },
    onDragLeave: () => setDropOn(undefined),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (dragged.current) moveNode(dragged.current, dropTarget(n));
      dragged.current = null;
      setDropOn(undefined);
    },
  });

  const copyHtml = async (folder: string | null) => {
    const text = standaloneHtml(pgStore.get(), folder);
    setMenu(null);
    try {
      await navigator.clipboard.writeText(text);
      setExportText('');
    } catch {
      setExportText(text);
    }
  };
  const downloadHtml = (folder: string | null) => {
    const text = standaloneHtml(pgStore.get(), folder);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' }));
    a.download = `${(folder ? pg.nodes[folder]?.name : 'project')?.replace(/[^\w-]+/g, '-') || 'project'}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setMenu(null);
  };

  const tree = (parent: string | null, depth: number): ReactNode =>
    childrenOf(pg, parent).map((n) => (
      <div key={n.id}>
        <Row
          node={n}
          depth={depth}
          pg={pg}
          selected={pg.selected === n.id}
          renaming={renaming === n.id}
          drop={dropOn !== undefined && dropOn === n.id && n.type === 'folder'}
          onPick={() => pick(n.id)}
          onToggle={() => updateNode(n.id, { collapsed: !n.collapsed })}
          onRenameDone={() => setRenaming(null)}
          onRename={() => setRenaming(n.id)}
          onMenu={(e) => openMenu(e, n.id, 'row')}
          onDragStart={() => (dragged.current = n.id)}
          dnd={dnd(n)}
        />
        {n.type === 'folder' && !n.collapsed && tree(n.id, depth + 1)}
      </div>
    ));

  const menuNode = menu?.id ? pg.nodes[menu.id] : undefined;
  const folders = Object.values(pg.nodes)
    .filter((f) => f.type === 'folder' && menuNode && !isInside(pg, menuNode.id, f.id) && f.id !== menuNode.parent)
    .sort((a, b) => pathOf(pg, a.id).join('/').localeCompare(pathOf(pg, b.id).join('/')));

  return (
    <>
      <motion.div className="scrim" style={{ zIndex: 44 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside
        className="pg-drawer"
        role="dialog"
        aria-label="My code"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="pg-head">
          <button className="icon-btn btn-ghost pg-files-btn" onClick={() => setFilesOpen((o) => !o)} aria-label="Show files" aria-pressed={filesOpen}>
            <PanelLeft size={18} />
          </button>
          <FolderCode size={20} color="var(--orange)" />
          <h2>My code</h2>
          {saved ? (
            <span className="pg-saved">
              <Check size={13} /> Saved
            </span>
          ) : (
            <AccountChip compact />
          )}
          <div className="spacer" />
          <button className="icon-btn btn-ghost" onClick={onClose} aria-label="Close My code">
            <X size={18} />
          </button>
        </header>

        <div className="pg-body">
          <nav className={`pg-tree${filesOpen ? ' open' : ''}`} aria-label="Files">
            <div className="pg-tree-head">
              <span>Files</span>
              <button className="btn btn-sm" onClick={(e) => openMenu(e, null, 'new')} aria-label="New file or folder">
                <Plus size={14} /> New
              </button>
            </div>
            <div className={`pg-tree-list${dropOn === null ? ' drop' : ''}`} {...dnd(null)}>
              {tree(null, 0)}
              {!Object.keys(pg.nodes).length && <p className="muted pg-empty">No files yet. Click New to start.</p>}
              <div className="pg-tree-fill" />
            </div>
            <p className="pg-tip">Drag a file onto a folder to move it. Files in one folder run together.</p>
          </nav>

          <main className="pg-main">
            {sel?.type === 'file' ? (
              kindOf(sel.name) === 'note' ? <NoteView node={sel} pg={pg} /> : <CodeView node={sel} pg={pg} />
            ) : sel?.type === 'folder' ? (
              <FolderView node={sel} pg={pg} onCopy={() => copyHtml(sel.id)} onDownload={() => downloadHtml(sel.id)} onNew={(e) => openMenu(e, null, 'new')} />
            ) : (
              <div className="pg-blank">
                <FolderCode size={40} color="#555" />
                <p>Pick a file on the left, or make a new one.</p>
                <button className="btn" onClick={(e) => openMenu(e, null, 'new')}>
                  <Plus size={16} /> New file
                </button>
              </div>
            )}
          </main>
        </div>

        {menu && (
          <div className="pg-menu" style={{ left: menu.x, top: Math.min(menu.y, window.innerHeight - 320) }} role="menu">
            {menu.kind === 'new' && (
              <div className="label">
                <Folder size={12} /> Adds to {folderFor(pg, pg.selected) ? pathOf(pg, folderFor(pg, pg.selected)!).join(' / ') : 'the top level'}
              </div>
            )}
            {menu.kind === 'new' && folderFor(pg, pg.selected) && (
              <button role="menuitem" onClick={() => (selectNode(null), setMenu(null))} style={{ color: 'var(--muted)', fontSize: 12.5 }}>
                Add at the top level instead
              </button>
            )}
            {menu.kind === 'new' &&
              NEW_ITEMS.map((it) => (
                <button key={it.label} role="menuitem" onClick={() => addNew(it)}>
                  {it.type === 'folder' ? <FolderPlus size={15} color="#d9b36c" /> : (() => {
                    const { icon: I, color } = KIND_ICON[it.kind!];
                    return <I size={15} color={color} />;
                  })()}
                  {it.label}
                </button>
              ))}
            {menu.kind === 'row' && menuNode && (
              <>
                <button role="menuitem" onClick={() => (setRenaming(menuNode.id), setMenu(null))}>
                  <Pencil size={15} /> Rename
                </button>
                <button role="menuitem" onClick={() => (duplicateNode(menuNode.id), setMenu(null))}>
                  <CopyPlus size={15} /> Duplicate
                </button>
                {menuNode.type === 'folder' && (
                  <button role="menuitem" onClick={() => copyHtml(menuNode.id)}>
                    <Copy size={15} /> Copy as one HTML file
                  </button>
                )}
                <div className="sep" />
                <div className="label">
                  <FolderInput size={12} /> Move to
                </div>
                {menuNode.parent !== null && (
                  <button role="menuitem" onClick={() => (moveNode(menuNode.id, null), setMenu(null))}>
                    <Folder size={15} color="#d9b36c" /> Top level
                  </button>
                )}
                {folders.map((f) => (
                  <button key={f.id} role="menuitem" onClick={() => (moveNode(menuNode.id, f.id), setMenu(null))}>
                    <Folder size={15} color="#d9b36c" /> {pathOf(pg, f.id).join(' / ')}
                  </button>
                ))}
                {menuNode.parent === null && !folders.length && <div className="label">No other folders yet</div>}
                <div className="sep" />
                {confirmDelete === menuNode.id ? (
                  <button
                    role="menuitem"
                    className="danger"
                    onClick={() => {
                      deleteNode(menuNode.id);
                      setMenu(null);
                      setConfirmDelete(null);
                    }}
                  >
                    <Trash2 size={15} /> {menuNode.type === 'folder' ? 'Delete folder and everything in it' : 'Yes, delete it'}
                  </button>
                ) : (
                  <button role="menuitem" className="danger" onClick={() => setConfirmDelete(menuNode.id)}>
                    <Trash2 size={15} /> Delete…
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {exportText !== null && (
          <div className="pg-toast" role="status">
            {exportText === '' ? (
              <>
                <Check size={15} /> Copied as one HTML file — paste it into a new <code>.html</code> file to open or host it.
              </>
            ) : (
              <div style={{ width: '100%' }}>
                Your browser blocked copying here. Select all of this and copy it:
                <textarea readOnly value={exportText} onFocus={(e) => e.currentTarget.select()} />
              </div>
            )}
            <button className="icon-btn btn-ghost" onClick={() => setExportText(null)} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}
      </motion.aside>
    </>
  );
}

// ---------- tree row ----------

interface RowProps {
  node: PgNode;
  depth: number;
  pg: PG;
  selected: boolean;
  renaming: boolean;
  drop: boolean;
  onPick: () => void;
  onToggle: () => void;
  onRenameDone: () => void;
  onRename: () => void;
  onMenu: (e: React.MouseEvent) => void;
  onDragStart: () => void;
  dnd: Record<string, (e: DragEvent) => void>;
}

function Row({ node, depth, pg, selected, renaming, drop, onPick, onToggle, onRenameDone, onRename, onMenu, onDragStart, dnd }: RowProps) {
  const [draft, setDraft] = useState(node.name);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (renaming) {
      setDraft(node.name);
      setError(null);
    }
  }, [renaming, node.name]);

  const commit = () => {
    const name = draft.trim();
    if (name === node.name) return onRenameDone();
    const problem = validName(name) ?? (nameTaken(pg, node.parent, name, node.id) ? 'Something here already has that name.' : null);
    if (problem) return setError(problem);
    updateNode(node.id, { name });
    onRenameDone();
  };

  const open = node.type === 'folder' && !node.collapsed;
  return (
    <>
      <div
        className={`pg-row${selected ? ' sel' : ''}${drop ? ' drop' : ''}`}
        style={{ paddingLeft: 6 + depth * 14 }}
        draggable={!renaming}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', node.name);
          e.dataTransfer.effectAllowed = 'move';
          onDragStart();
        }}
        {...dnd}
        onClick={() => {
          if (renaming) return;
          if (node.type === 'folder' && selected) onToggle();
          onPick();
        }}
        onDoubleClick={onRename}
        role="treeitem"
        aria-selected={selected}
        aria-expanded={node.type === 'folder' ? open : undefined}
        tabIndex={0}
        onKeyDown={(e) => {
          if (renaming || e.target !== e.currentTarget) return;
          if (e.key === 'Enter') onPick();
          if (node.type === 'folder' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) updateNode(node.id, { collapsed: e.key === 'ArrowLeft' });
        }}
      >
        <span
          className="pg-chev"
          onClick={(e) => {
            if (node.type !== 'folder') return;
            e.stopPropagation();
            onToggle();
          }}
        >
          {node.type === 'folder' ? open ? <ChevronDown size={14} /> : <ChevronRight size={14} /> : null}
        </span>
        <NodeIcon node={node} open={open} />
        {renaming ? (
          <input
            autoFocus
            value={draft}
            aria-label="New name"
            aria-invalid={!!error}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
            }}
            onFocus={(e) => {
              const dot = node.type === 'file' ? draft.lastIndexOf('.') : -1;
              e.currentTarget.setSelectionRange(0, dot > 0 ? dot : draft.length);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') onRenameDone();
            }}
            onBlur={commit}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="pg-name">{node.name}</span>
        )}
        {!renaming && (
          <button className="pg-more" onClick={onMenu} aria-label={`More actions for ${node.name}`}>
            <Ellipsis size={15} />
          </button>
        )}
      </div>
      {error && renaming && (
        <div className="pg-row-error" style={{ paddingLeft: 26 + depth * 14 }}>
          {error}
        </div>
      )}
    </>
  );
}

// ---------- views ----------

const editorOptions = {
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: "'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, Consolas, monospace",
  lineHeight: 22,
  tabSize: 2,
  wordWrap: 'on' as const,
  scrollBeyondLastLine: false,
  automaticLayout: true,
  padding: { top: 12, bottom: 12 },
  bracketPairColorization: { enabled: true },
  fixedOverflowWidgets: true,
  stickyScroll: { enabled: false },
  overviewRulerLanes: 0,
};

function FileEditor({ node }: { node: PgNode }) {
  return (
    <Editor
      path={`file:///my-code/${node.id}/${node.name}`}
      language={LANG[kindOf(node.name)]}
      theme="codetree"
      value={node.content}
      onChange={(v) => updateNode(node.id, { content: v ?? '' })}
      loading={<div className="muted" style={{ padding: 16 }}>Loading editor…</div>}
      options={editorOptions}
    />
  );
}

function Crumbs({ pg, id }: { pg: PG; id: string }) {
  const parts = pathOf(pg, id);
  return (
    <div className="pg-crumbs">
      {parts.map((p, i) => (
        <span key={i} className={i === parts.length - 1 ? 'last' : ''}>
          {p}
          {i < parts.length - 1 && <ChevronRight size={12} />}
        </span>
      ))}
    </div>
  );
}

function useRun(pg: PG, folder: string | null, focus?: string) {
  const project = useMemo(() => buildProject(pg, folder, focus), [pg, folder, focus]);
  const pseudo = useMemo<Challenge>(
    () => ({ id: 'my-code', title: '', kind: 'build', runner: project.runner, prompt: '', files: {}, solution: {}, tests: [], hints: [], baseCss: REAL_BROWSER }),
    [project.runner],
  );
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [errors, setErrors] = useState<RuntimeError[]>([]);
  return { project, pseudo, logs, errors, setLogs, setErrors };
}

function Output({ run, title }: { run: ReturnType<typeof useRun>; title: string }) {
  const { project, pseudo, logs, errors, setLogs, setErrors } = run;
  const hasCode = !!project.code.html || !!project.code.js?.trim();
  const preview = (
    <Preview
      challenge={pseudo}
      code={project.code}
      raw
      fill
      height={300}
      hidden={project.runner === 'script'}
      title={title}
      onReload={() => {
        setLogs([]);
        setErrors([]);
      }}
      onLog={(l) => setLogs((x) => (x.length > 300 ? x : [...x, l]))}
      onError={(e) => setErrors((x) => (x.some((y) => y.message === e.message) ? x : [...x, e]))}
    />
  );
  return (
    <div className="pg-out">
      {project.runner === 'page' ? <div className="pg-preview">{preview}</div> : preview}
      <div className={`console pg-console${project.runner === 'script' ? ' grow' : ''}`} aria-live="polite">
        <div className="console-head">
          <Terminal size={14} /> Console
        </div>
        <div className="console-body">
          {errors.map((e, i) => (
            <div key={'e' + i} className="console-line error" title={e.explain}>
              {e.name}: {e.message}
              {e.line ? ` (${whereIs(project, e.line)})` : ''}
              <div style={{ color: '#c9a0a0', fontFamily: 'var(--font)', fontSize: 12.5 }}>{e.explain}</div>
            </div>
          ))}
          {logs.map((l, i) => (
            <div key={i} className={`console-line ${l.level}`}>
              {l.text}
            </div>
          ))}
          {!logs.length && !errors.length && (
            <div className="console-empty">
              {hasCode ? 'Nothing logged yet. Use console.log() in a .js file.' : 'Add an HTML or JS file to this folder to run it.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RunsWith({ run, node }: { run: ReturnType<typeof useRun>; node?: PgNode }) {
  const { project } = run;
  const used = [project.html, ...project.css, ...project.js].filter(Boolean) as PgNode[];
  const left = node && node.type === 'file' && !used.some((u) => u.id === node.id);
  return (
    <div className="pg-runs">
      <Eye size={13} />
      {used.length ? (
        <>
          Preview runs: {used.map((u) => (
            <span key={u.id} className="pg-chip">
              {u.name}
            </span>
          ))}
        </>
      ) : (
        'Nothing to run in this folder yet'
      )}
      {left && <span className="pg-warn">This file isn't linked from {project.html?.name ?? 'the page'}, so it's not in the preview.</span>}
    </div>
  );
}

function CodeView({ node, pg }: { node: PgNode; pg: PG }) {
  const run = useRun(pg, node.parent, kindOf(node.name) === 'html' ? node.id : undefined);
  return (
    <>
      <div className="pg-bar">
        <Crumbs pg={pg} id={node.id} />
        <RunsWith run={run} node={node} />
      </div>
      <div className="pg-split">
        <div className="pg-editor">
          <FileEditor node={node} />
        </div>
        <Output run={run} title={`Preview of ${node.name}`} />
      </div>
    </>
  );
}

function NoteView({ node, pg }: { node: PgNode; pg: PG }) {
  const [mode, setMode] = useState<'edit' | 'read'>(node.content.trim() ? 'read' : 'edit');
  return (
    <>
      <div className="pg-bar">
        <Crumbs pg={pg} id={node.id} />
        <div className="vp-toggle" role="group" aria-label="Note view">
          <button className={mode === 'edit' ? 'on' : ''} onClick={() => setMode('edit')} aria-pressed={mode === 'edit'}>
            <Pencil size={12} /> Write
          </button>
          <button className={mode === 'read' ? 'on' : ''} onClick={() => setMode('read')} aria-pressed={mode === 'read'}>
            <Eye size={12} /> Preview
          </button>
        </div>
      </div>
      {mode === 'edit' ? (
        <div className="pg-note-edit">
          <FileEditor node={node} />
        </div>
      ) : (
        <div className="pg-note-read" onDoubleClick={() => setMode('edit')}>
          {node.content.trim() ? (
            <Markdown text={node.content} />
          ) : (
            <p className="muted">This note is empty. Click Write to start.</p>
          )}
          <p className="pg-tip" style={{ marginTop: 24 }}>
            Notes use simple formatting: <code>### Heading</code>, <code>- list item</code>, <code>**bold**</code>, <code>`code`</code>, and code blocks
            between <code>```</code> lines.
          </p>
        </div>
      )}
    </>
  );
}

function FolderView({
  node, pg, onCopy, onDownload, onNew,
}: {
  node: PgNode;
  pg: PG;
  onCopy: () => void;
  onDownload: () => void;
  onNew: (e: React.MouseEvent) => void;
}) {
  const run = useRun(pg, node.id);
  const kids = childrenOf(pg, node.id);
  const runnable = !!run.project.html || run.project.js.length > 0;
  return (
    <>
      <div className="pg-bar">
        <Crumbs pg={pg} id={node.id} />
        <RunsWith run={run} />
      </div>
      <div className={runnable ? 'pg-split' : 'pg-folder-only'}>
        <div className="pg-folder">
          <h3>
            <FolderOpen size={18} color="#d9b36c" /> {node.name}
          </h3>
          <p className="muted" style={{ fontSize: 14 }}>
            {kids.length ? `${kids.length} item${kids.length === 1 ? '' : 's'}. Everything here runs together as one project.` : 'This folder is empty.'}
          </p>
          <ul className="pg-folder-list">
            {kids.map((k) => (
              <li key={k.id} onClick={() => selectNode(k.id)}>
                <NodeIcon node={k} /> {k.name}
              </li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn btn-sm" onClick={onNew}>
              <Plus size={14} /> New file here
            </button>
            {runnable && (
              <>
                <button className="btn btn-sm" onClick={onCopy}>
                  <Copy size={14} /> Copy as one HTML file
                </button>
                <button className="btn btn-sm btn-ghost" onClick={onDownload}>
                  <Download size={14} /> Download
                </button>
              </>
            )}
          </div>
          {runnable && (
            <p className="pg-tip" style={{ marginTop: 10 }}>
              One HTML file holds the whole project, styles and scripts included, so you can open it in any browser or upload it to a host.
            </p>
          )}
        </div>
        {runnable && <Output run={run} title={`Preview of ${node.name}`} />}
      </div>
    </>
  );
}
