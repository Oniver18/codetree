import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Check, CircleCheck, FileCode, FolderPlus, Lightbulb, ListChecks, Lock, Monitor, Play,
  RotateCcw, Smartphone, Terminal, Trophy, X, Loader2,
} from 'lucide-react';
import type { Challenge, Code, FileKind } from '../../types';
import { KINDS, effectiveCode, runChallenge, solutionCode, type LogLine, type RunReport, type RuntimeError } from '../../engine/sandbox';
import { checkSyntax } from '../../engine/jsTools';
import { checkHtml } from '../../engine/htmlCheck';
import { monaco } from '../../engine/monaco';
import { store, type Progress } from '../../state/store';
import { addFromChallenge } from '../../state/playground';
import { Markdown, CodeBlock } from '../ui/Markdown';
import { Preview } from './Preview';

const FILE_LABEL: Record<FileKind, string> = { html: 'index.html', css: 'styles.css', js: 'script.js' };
const LANG: Record<FileKind, string> = { html: 'html', css: 'css', js: 'javascript' };
const KIND_LABEL: Record<Challenge['kind'], string> = {
  build: 'Build it',
  recreate: 'Visual recreation',
  debug: 'Debugging',
  function: 'Write a function',
  component: 'Build a component',
  project: 'Mini-project',
  console: 'Console',
};

export interface Step {
  id: string;
  label: string;
  done: boolean;
  open: boolean;
}

interface Props {
  challenge: Challenge;
  progress: Progress;
  crumb: { region: string; skill: string };
  steps: Step[];
  current: number;
  hasLesson: boolean;
  isLast: boolean;
  earned: number;
  total: number;
  onStep: (i: number) => void;
  onLesson?: () => void;
  onBack: () => void;
  onPass: (id: string) => void;
  onNext: () => void;
}

const modelPath = (id: string, k: FileKind) => `file:///${id}/${FILE_LABEL[k]}`;

export function ChallengeScreen(props: Props) {
  const { challenge: ch, progress, crumb, steps, current, hasLesson, isLast, earned, total, onStep, onLesson, onBack, onPass, onNext } = props;
  const kinds = KINDS.filter((k) => ch.files[k]);
  const editable = kinds.filter((k) => ch.files[k]!.editable !== false);
  const initialCode = useMemo<Code>(() => {
    const draft = progress.drafts[ch.id] ?? (ch.carry ? progress.drafts[ch.carry] : undefined) ?? {};
    const out: Code = {};
    for (const k of kinds) out[k] = draft[k] ?? ch.files[k]!.starter;
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch.id]);
  const [code, setCode] = useState<Code>(initialCode);
  const [tab, setTab] = useState<FileKind>(editable[0] ?? kinds[0]);
  const [report, setReport] = useState<RunReport | null>(null);
  const [running, setRunning] = useState(false);
  const [justPassed, setJustPassed] = useState(false);
  const [vp, setVp] = useState(ch.viewports?.[0]);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [liveErrors, setLiveErrors] = useState<RuntimeError[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const done = !!progress.challenges[ch.id];
  const attempts = progress.attempts[ch.id] ?? 0;

  // Debounced draft save.
  useEffect(() => {
    const t = setTimeout(() => {
      store.set((p) =>
        JSON.stringify(p.drafts[ch.id]) === JSON.stringify(code)
          ? p
          : { ...p, drafts: { ...p.drafts, [ch.id]: code }, draftAt: { ...p.draftAt, [ch.id]: Date.now() } },
      );
    }, 500);
    return () => clearTimeout(t);
  }, [code, ch.id]);

  // Live syntax + HTML markers in the editor.
  const syntax = useMemo(() => (code.js !== undefined && ch.files.js?.editable !== false ? checkSyntax(code.js) : null), [code.js, ch]);
  useEffect(() => {
    const t = setTimeout(() => {
      for (const k of kinds) {
        const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(ch.id, k)));
        if (!model) continue;
        const markers: Parameters<typeof monaco.editor.setModelMarkers>[2] = [];
        if (k === 'js') {
          if (syntax)
            markers.push({
              severity: monaco.MarkerSeverity.Error, message: `${syntax.message}. ${syntax.explain}`,
              startLineNumber: syntax.line, endLineNumber: syntax.line, startColumn: syntax.column, endColumn: syntax.column + 1,
            });
          for (const e of liveErrors)
            if (e.line)
              markers.push({
                severity: monaco.MarkerSeverity.Error, message: `${e.name}: ${e.message}\n${e.explain}`,
                startLineNumber: e.line, endLineNumber: e.line, startColumn: 1, endColumn: model.getLineMaxColumn(e.line),
              });
        }
        if (k === 'html' && ch.files.html?.editable !== false)
          for (const w of checkHtml(code.html ?? ''))
            markers.push({
              severity: monaco.MarkerSeverity.Warning, message: w.message,
              startLineNumber: w.line, endLineNumber: w.line, startColumn: 1, endColumn: model.getLineMaxColumn(w.line),
            });
        monaco.editor.setModelMarkers(model, 'codetree', markers);
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syntax, liveErrors, code.html, ch.id]);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    store.set((p) => ({ ...p, attempts: { ...p.attempts, [ch.id]: (p.attempts[ch.id] ?? 0) + 1 } }));
    const r = await runChallenge(ch, code);
    setReport(r);
    setRunning(false);
    if (r.results.every((x) => x.pass)) {
      setJustPassed(true);
      onPass(ch.id);
    }
  }, [ch, code, running, onPass]);
  const runRef = useRef(run);
  runRef.current = run;

  const onMount: OnMount = (editor) => {
    editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        runRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const goToLine = (line: number) => {
    setTab('js');
    setTimeout(() => {
      editorRef.current?.revealLineInCenter(line);
      editorRef.current?.setPosition({ lineNumber: line, column: 1 });
      editorRef.current?.focus();
    }, 50);
  };

  const resetCode = () => {
    const fresh: Code = {};
    for (const k of kinds) fresh[k] = ch.files[k]!.starter;
    setCode(fresh);
    setReport(null);
    setConfirmReset(false);
  };

  const isPage = ch.runner === 'page';
  const previewH = ch.previewHeight ?? 240;
  const sol = useMemo(() => solutionCode(ch), [ch]);
  const showConsole = ch.runner === 'script' || !!ch.files.js;
  const consoleLines = logs;

  return (
    <div className="ch">
      <header className="ch-top">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Map
        </button>
        <div className="ch-crumb">
          <span>{crumb.region} ›</span> {crumb.skill}
        </div>
        <nav className="steps" aria-label="Challenges in this skill">
          {hasLesson && (
            <button className="step" onClick={onLesson} title="Lesson" aria-label="Lesson">
              <BookOpen size={15} />
            </button>
          )}
          {steps.map((s, i) => (
            <button
              key={s.id}
              className={`step${i === current ? ' current' : s.done ? ' done' : ''}`}
              disabled={!s.open}
              onClick={() => onStep(i)}
              title={s.label}
              aria-label={`Challenge ${i + 1}: ${s.label}${s.done ? ' (done)' : ''}`}
              aria-current={i === current}
            >
              {s.done && i !== current ? <Check size={15} strokeWidth={3} /> : !s.open ? <Lock size={13} /> : i + 1}
            </button>
          ))}
        </nav>
        <div className="spacer" />
        <span className="trophy-btn" style={{ cursor: 'default' }}>
          <Trophy size={17} /> <span>{earned} / {total}</span>
          <span className="trophy-label">badges</span>
        </span>
      </header>

      <div className="ch-body">
        <aside className="ch-left">
          <div>
            <div className="ch-head">
              <Award className="award" size={26} />
              <div>
                <h1>{ch.title}</h1>
                <p>
                  {KIND_LABEL[ch.kind]} · {current + 1} of {steps.length}
                  {done && !justPassed && (
                    <span className="pill pill-green" style={{ marginLeft: 8 }}>
                      <Check size={12} /> Completed
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <Markdown text={ch.prompt} compact />
            </div>
          </div>

          <AnimatePresence>
            {justPassed && (
              <motion.div className="success" initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>
                <SuccessSparks />
                <h2>
                  <CircleCheck size={20} /> Challenge complete
                </h2>
                {ch.explain && <Markdown text={ch.explain} compact />}
                <details className="sol">
                  <summary>Compare with an example solution</summary>
                  {editable.map((k) => (
                    <div key={k}>
                      <div className="sol-label">{FILE_LABEL[k]}</div>
                      <CodeBlock code={sol[k] ?? ''} lang={LANG[k]} />
                    </div>
                  ))}
                </details>
                <div className="row">
                  <button className="btn btn-green" onClick={onNext} autoFocus>
                    {isLast ? 'Back to the map' : 'Next challenge'} <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {done && !justPassed && (
            <div className="row">
              <button className="btn btn-sm" onClick={onNext}>
                {isLast ? 'Back to the map' : 'Next challenge'} <ArrowRight size={15} />
              </button>
            </div>
          )}

          <Checks challenge={ch} report={report} running={running} syntax={syntax} onGoToLine={goToLine} />

          <Hints challenge={ch} progress={progress} attempts={attempts} passed={done} editable={editable} />
        </aside>

        <main className="ch-right">
          {isPage && (
            <div>
              <div className={`previews${ch.target ? '' : ' single'}`}>
                {ch.target && (
                  <div>
                    <div className="preview-label">Target</div>
                    <Preview challenge={ch} code={sol} raw width={vp} height={previewH} title="Target result" />
                  </div>
                )}
                <div>
                  <div className="preview-label">
                    {ch.target ? 'Your result' : 'Preview'}
                    {ch.viewports && ch.viewports.length > 1 && (
                      <div className="vp-toggle" role="group" aria-label="Preview width">
                        {ch.viewports.map((w) => (
                          <button key={w} className={vp === w ? 'on' : ''} onClick={() => setVp(w)} aria-pressed={vp === w}>
                            {w < 600 ? <Smartphone size={13} /> : <Monitor size={13} />} {w}px
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <Preview
                    challenge={ch}
                    code={code}
                    width={vp}
                    height={previewH}
                    title="Your result"
                    onReload={() => {
                      setLogs([]);
                      setLiveErrors([]);
                    }}
                    onLog={(l) => setLogs((x) => (x.length > 200 ? x : [...x, l]))}
                    onError={(e) => setLiveErrors((x) => (x.some((y) => y.message === e.message) ? x : [...x, e]))}
                  />
                </div>
              </div>
            </div>
          )}
          {!isPage && (
            <Preview
              challenge={ch}
              code={code}
              height={0}
              hidden
              title="Script runner"
              onReload={() => {
                setLogs([]);
                setLiveErrors([]);
              }}
              onLog={(l) => setLogs((x) => (x.length > 200 ? x : [...x, l]))}
              onError={(e) => setLiveErrors((x) => (x.some((y) => y.message === e.message) ? x : [...x, e]))}
            />
          )}

          <div className="editor-box" style={{ minHeight: isPage ? 280 : 360 }}>
            <div className="tabs" role="tablist">
              {kinds.map((k) => {
                const locked = ch.files[k]!.editable === false;
                return (
                  <button key={k} role="tab" aria-selected={tab === k} className={`tab${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>
                    <FileCode size={13} /> {FILE_LABEL[k]} {locked && <Lock size={11} className="lock" aria-label="read-only" />}
                  </button>
                );
              })}
            </div>
            <div className="editor-host">
              <Editor
                path={modelPath(ch.id, tab)}
                language={LANG[tab]}
                theme="codetree"
                value={ch.files[tab]!.editable === false ? ch.files[tab]!.starter : code[tab] ?? ''}
                onChange={(v) => {
                  if (ch.files[tab]!.editable === false) return;
                  setCode((c) => ({ ...c, [tab]: v ?? '' }));
                }}
                onMount={onMount}
                loading={<div className="muted" style={{ padding: 16 }}>Loading editor…</div>}
                options={{
                  readOnly: ch.files[tab]!.editable === false,
                  readOnlyMessage: { value: 'This file is part of the challenge setup. Edit the other tab.' },
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, Consolas, monospace",
                  lineHeight: 22,
                  tabSize: 2,
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: 'line',
                  bracketPairColorization: { enabled: true },
                  fixedOverflowWidgets: true,
                  stickyScroll: { enabled: false },
                  overviewRulerLanes: 0,
                  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
                }}
              />
            </div>
            <div className="editor-foot">
              <button className="btn btn-blue" onClick={run} disabled={running}>
                {running ? <Loader2 size={16} className="spin" /> : <Play size={16} />} {running ? 'Checking…' : 'Check my code'}
              </button>
              <span className="kbd">⌘/Ctrl + Enter</span>
              <span className="muted">Unlimited attempts. Your preview updates as you type.</span>
              <div className="spacer" />
              <button
                className="btn btn-ghost btn-sm"
                title="Save a copy of this code in My code, to keep practicing or build on it"
                onClick={() => {
                  addFromChallenge(ch.title, effectiveCode(ch, code));
                  window.dispatchEvent(new CustomEvent('codetree:open-playground'));
                }}
              >
                <FolderPlus size={14} /> Copy to My code
              </button>
              {!confirmReset ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>
                  <RotateCcw size={14} /> Reset
                </button>
              ) : (
                <>
                  <button className="btn btn-sm btn-danger" onClick={resetCode}>
                    Reset to starter code
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)} aria-label="Cancel reset">
                    <X size={14} />
                  </button>
                </>
              )}
            </div>
          </div>

          {showConsole && (
            <div className="console" aria-live="polite">
              <div className="console-head">
                <Terminal size={14} /> Console
                <span style={{ fontWeight: 400, color: 'var(--faint)' }}>output from console.log() · updates as you type</span>
              </div>
              <div className="console-body">
                {liveErrors.map((e, i) => (
                  <div key={'e' + i} className="console-line error">
                    {e.name}: {e.message}
                    {e.line ? ` (line ${e.line})` : ''}
                  </div>
                ))}
                {syntax && <div className="console-line error">SyntaxError on line {syntax.line}: {syntax.message}</div>}
                {consoleLines.map((l, i) => (
                  <div key={i} className={`console-line ${l.level}`}>
                    {l.text}
                  </div>
                ))}
                {!consoleLines.length && !liveErrors.length && !syntax && <div className="console-empty">Nothing logged yet.</div>}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function SuccessSparks() {
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <motion.span
          key={i}
          style={{
            position: 'absolute', left: '85%', top: 26, width: 6, height: 6, borderRadius: 3,
            background: ['#86d6a6', '#ffd27a', '#94adff'][i % 3], pointerEvents: 'none',
          }}
          initial={{ x: 0, y: 0, opacity: 1 }}
          animate={{ x: Math.cos(i * 0.52) * 70, y: Math.sin(i * 0.52) * 50, opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

function Checks({
  challenge, report, running, syntax, onGoToLine,
}: {
  challenge: Challenge;
  report: RunReport | null;
  running: boolean;
  syntax: ReturnType<typeof checkSyntax>;
  onGoToLine: (line: number) => void;
}) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const passed = report?.results.filter((r) => r.pass).length ?? 0;
  const firstFail = report ? report.results.findIndex((r) => !r.pass) : -1;
  const total = challenge.tests.length;
  const shownSyntax = report?.syntax ?? null;
  return (
    <section className="box box-pad" aria-live="polite">
      <h2 className="box-title">
        <ListChecks size={15} /> {report ? 'Results' : 'Your code needs to'}
      </h2>
      {shownSyntax && (
        <div className="errbox" style={{ marginBottom: 10 }}>
          <strong>SYNTAX ERROR · LINE {shownSyntax.line}</strong>
          {shownSyntax.message}. {shownSyntax.explain}
          <div style={{ marginTop: 8 }}>
            <button className="btn btn-sm" onClick={() => onGoToLine(shownSyntax.line)}>
              Go to line {shownSyntax.line}
            </button>
          </div>
        </div>
      )}
      {!shownSyntax && syntax && !report && (
        <div className="warnbox" style={{ marginBottom: 10 }}>
          <strong>HEADS UP · LINE {syntax.line}</strong>
          {syntax.explain}
        </div>
      )}
      {report && !shownSyntax && (
        <div className="summary">
          <span>
            {passed === total ? 'All checks pass!' : passed ? `${passed} of ${total} checks pass — nice progress.` : `0 of ${total} checks pass yet.`}
          </span>
          <span className="bar">
            <i style={{ width: `${(passed / total) * 100}%` }} />
          </span>
        </div>
      )}
      <ul className="checks">
        {challenge.tests.map((t, i) => {
          const r = report?.results[i];
          const state = running ? 'idle' : !r ? 'idle' : r.pass ? 'pass' : 'fail';
          const isFirst = i === firstFail && !shownSyntax;
          return (
            <li key={i}>
              <div
                className={`check${state === 'fail' && !isFirst ? ' dim' : ''}`}
                onClick={() => state === 'fail' && !isFirst && setOpen((o) => ({ ...o, [i]: !o[i] }))}
                style={{ cursor: state === 'fail' && !isFirst ? 'pointer' : undefined }}
              >
                <span className={`ico ${state}`}>{state === 'pass' ? <Check size={13} strokeWidth={3.2} /> : state === 'fail' ? <X size={12} strokeWidth={3.2} /> : null}</span>
                <span>{t.name}</span>
              </div>
              {r && !r.pass && (isFirst || open[i]) && r.message && (
                <div className="fix">
                  {isFirst && <strong>NEXT FIX</strong>}
                  <Markdown text={r.message} compact />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {report?.errors.map((e, i) => (
        <div key={i} className="errbox" style={{ marginTop: 10 }}>
          <strong>
            {e.name.toUpperCase()}
            {e.line ? ` · LINE ${e.line}` : ''}
          </strong>
          <code>{e.message}</code>
          <div style={{ marginTop: 6 }}>{e.explain}</div>
          {e.line > 0 && (
            <div style={{ marginTop: 8 }}>
              <button className="btn btn-sm" onClick={() => onGoToLine(e.line)}>
                Go to line {e.line}
              </button>
            </div>
          )}
        </div>
      ))}
      {report && report.warnings.length > 0 && (
        <div className="warnbox" style={{ marginTop: 10 }}>
          <strong>HTML WARNINGS</strong>
          Browsers quietly fix these, but they can cause surprises:
          <ul>
            {report.warnings.map((w, i) => (
              <li key={i}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Hints({
  challenge, progress, attempts, passed, editable,
}: {
  challenge: Challenge;
  progress: Progress;
  attempts: number;
  passed: boolean;
  editable: FileKind[];
}) {
  const shown = Math.min(progress.hints[challenge.id] ?? 0, challenge.hints.length);
  const answer = !!progress.answers[challenge.id];
  const sol = solutionCode(challenge);
  const reveal = () => store.set((p) => ({ ...p, hints: { ...p.hints, [challenge.id]: shown + 1 } }));
  const allShown = shown >= challenge.hints.length;
  return (
    <section className="hints">
      {challenge.hints.slice(0, shown).map((h, i) => (
        <motion.div key={i} className="hint" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <div className="hint-n">
            <Lightbulb size={13} /> Hint {i + 1} of {challenge.hints.length}
          </div>
          <Markdown text={h} compact />
        </motion.div>
      ))}
      {!allShown && (
        <div>
          <button className="link-btn" onClick={reveal}>
            {shown === 0 ? 'Need a hint?' : `Show another hint (${shown + 1} of ${challenge.hints.length})`}
          </button>
        </div>
      )}
      {allShown && !answer && !passed && (
        <div className="muted" style={{ fontSize: 14 }}>
          {attempts >= 2 ? (
            <button className="link-btn" onClick={() => store.set((p) => ({ ...p, answers: { ...p.answers, [challenge.id]: true } }))}>
              Still stuck? Show me an answer
            </button>
          ) : (
            'Give it a go with these hints. After two tries you can see an answer if you still need it.'
          )}
        </div>
      )}
      {answer && !passed && (
        <div className="hint">
          <div className="hint-n">
            <Lightbulb size={13} /> One possible answer
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 14 }}>
            Read it line by line and make sure each part makes sense. Then <strong>type it yourself</strong> instead of pasting — typing it is what makes
            it stick.
          </p>
          {editable.map((k) => (
            <div key={k}>
              <div className="sol-label">{FILE_LABEL[k]}</div>
              <CodeBlock code={sol[k] ?? ''} lang={LANG[k]} />
            </div>
          ))}
          {challenge.explain && <Markdown text={challenge.explain} compact />}
        </div>
      )}
    </section>
  );
}
