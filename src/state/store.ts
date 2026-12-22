import { useSyncExternalStore } from 'react';
import type { Code } from '../types';
import { normalizePlayground, pgStore } from './playground';

export interface Progress {
  version: 1;
  /** challenge id → time completed */
  challenges: Record<string, number>;
  /** challenge id → learner's latest code (auto-saved) */
  drafts: Record<string, Code>;
  /** skill id → badge info */
  badges: Record<string, { at: number; via: 'skill' | 'testout' }>;
  /** region id → time tested out */
  testOuts: Record<string, number>;
  /** unlock animations already played, e.g. "skill:css-flexbox" */
  seen: Record<string, true>;
  attempts: Record<string, number>;
  hints: Record<string, number>;
  answers: Record<string, true>;
  /** challenge id → when its draft last changed (for syncing between devices) */
  draftAt: Record<string, number>;
}

const KEY = 'codetree.progress.v1';

export const emptyProgress = (): Progress => ({
  version: 1,
  challenges: {},
  drafts: {},
  badges: {},
  testOuts: {},
  seen: {},
  attempts: {},
  hints: {},
  answers: {},
  draftAt: {},
});

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Accepts anything and returns a valid Progress, dropping malformed fields. */
export function normalize(raw: unknown): Progress {
  const p = emptyProgress();
  if (!isObj(raw)) return p;
  const num = (o: unknown) => (isObj(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'number')) : {});
  p.challenges = num(raw.challenges);
  p.testOuts = num(raw.testOuts);
  p.attempts = num(raw.attempts);
  p.hints = num(raw.hints);
  p.draftAt = num(raw.draftAt);
  if (isObj(raw.drafts))
    for (const [id, d] of Object.entries(raw.drafts))
      if (isObj(d)) p.drafts[id] = Object.fromEntries(Object.entries(d).filter(([k, v]) => ['html', 'css', 'js'].includes(k) && typeof v === 'string'));
  if (isObj(raw.badges))
    for (const [id, b] of Object.entries(raw.badges))
      if (isObj(b) && typeof b.at === 'number') p.badges[id] = { at: b.at, via: b.via === 'testout' ? 'testout' : 'skill' };
  if (isObj(raw.seen)) for (const k of Object.keys(raw.seen)) p.seen[k] = true;
  if (isObj(raw.answers)) for (const k of Object.keys(raw.answers)) p.answers[k] = true;
  return p;
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch {
    /* storage unavailable: progress lives in memory for this visit */
  }
  return emptyProgress();
}

let state: Progress = load();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;

function save() {
  clearTimeout(timer);
  dirty = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export const store = {
  get: () => state,
  set(fn: (p: Progress) => Progress) {
    state = fn(state);
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(save, 200);
    listeners.forEach((l) => l());
  },
  replace(p: Progress) {
    state = p;
    save();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

if (typeof window !== 'undefined') {
  // Flush only unsaved changes, so a stale tab never overwrites newer progress.
  const flush = () => dirty && save();
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  // Keep several open tabs in sync.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try {
      state = normalize(JSON.parse(e.newValue));
      dirty = false;
      listeners.forEach((l) => l());
    } catch {
      /* ignore */
    }
  });
}

export function useProgress(): Progress {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

export function exportProgress(): string {
  return JSON.stringify({ app: 'codetree', exportedAt: new Date().toISOString(), progress: state, playground: pgStore.get() }, null, 2);
}

export function importProgress(text: string): { ok: true } | { ok: false; error: string } {
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That is not valid JSON. Make sure you pasted the whole export.' };
  }
  const raw = isObj(data) && isObj(data.progress) ? data.progress : data;
  if (!isObj(raw) || (!('challenges' in raw) && !('badges' in raw)))
    return { ok: false, error: 'This file does not look like a Codetree progress export.' };
  store.replace(normalize(raw));
  // Exports from before "My code" existed have no playground: keep the current files then.
  const pg = isObj(data) ? normalizePlayground(data.playground) : null;
  if (pg) pgStore.replace(pg);
  return { ok: true };
}

export function resetProgress() {
  store.replace(emptyProgress());
}
