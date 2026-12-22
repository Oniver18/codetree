import { useSyncExternalStore } from 'react';
import type { Code } from '../types';
import { normalize, store, type Progress } from './store';
import { pgStore, type Playground, type PgNode } from './playground';

/**
 * Saves progress and My code files to the viewer's Claude account when
 * Codetree runs as a Claude artifact (the "db" capability). The browser copy
 * stays as a fast local cache; the account copy follows it and is merged in
 * when the page opens, so another device picks up where you left off.
 *
 * Everything lives under data/users/<your id>/, which only you can read:
 *   progress                      badges, finished challenges, hints…
 *   progress/drafts/<challenge>   your code for each challenge
 *   workspace                     My code: deletions
 *   workspace/files/<id>          one document per My code file or folder
 *
 * Anywhere else (GitHub Pages, signed out) it stays off and the browser copy
 * is all there is.
 */

export type CloudStatus = 'off' | 'connecting' | 'saved' | 'saving' | 'error';
export interface CloudState {
  status: CloudStatus;
  name: string;
  avatar: string;
  /** Why it is off or failing, in plain words. */
  note: string;
}

let state: CloudState = { status: 'off', name: '', avatar: '', note: 'Saved in this browser.' };
const listeners = new Set<() => void>();
const setState = (patch: Partial<CloudState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const cloudStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
export const useCloud = () => useSyncExternalStore(cloudStore.subscribe, cloudStore.get, cloudStore.get);

// ---------- merging ----------

type Meta = Omit<Progress, 'drafts' | 'draftAt' | 'version'>;
const metaOf = (p: Progress): Meta => {
  const { drafts: _d, draftAt: _a, version: _v, ...meta } = p;
  return meta;
};

const unionMin = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? Math.min(out[k], v) : v;
  return out;
};
const unionMax = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
};

/** Progress only ever grows, so merging is a union: nothing earned is lost. */
function mergeProgress(local: Progress, remoteMeta: unknown, remoteDrafts: Map<string, { code: Code; at: number }>): Progress {
  const r = normalize(remoteMeta);
  const badges = { ...r.badges, ...local.badges };
  for (const [k, b] of Object.entries(r.badges)) if (local.badges[k] && b.at < local.badges[k].at) badges[k] = b;
  const drafts = { ...local.drafts };
  const draftAt = { ...local.draftAt };
  for (const [id, d] of remoteDrafts) {
    if (!(id in drafts) || d.at > (draftAt[id] ?? 0)) {
      drafts[id] = d.code;
      draftAt[id] = d.at;
    }
  }
  return {
    version: 1,
    challenges: unionMin(local.challenges, r.challenges),
    badges,
    testOuts: unionMin(local.testOuts, r.testOuts),
    seen: { ...r.seen, ...local.seen },
    attempts: unionMax(local.attempts, r.attempts),
    hints: unionMax(local.hints, r.hints),
    answers: { ...r.answers, ...local.answers },
    drafts,
    draftAt,
  };
}

/** Files merge one by one: the newer edit wins, and deletions stick. */
function mergePlayground(local: Playground, remote: Map<string, PgNode>, remoteDeleted: Record<string, number>): Playground {
  const deleted = unionMax(local.deleted, remoteDeleted);
  const nodes: Record<string, PgNode> = {};
  const remoteHasFiles = remote.size > 0;
  for (const n of Object.values(local.nodes)) {
    // The starter files are created on every new device: don't copy them into an account that already has files.
    if (n.seed && remoteHasFiles && !remote.has(n.id)) continue;
    nodes[n.id] = n;
  }
  for (const [id, n] of remote) if (!nodes[id] || n.updated > nodes[id].updated) nodes[id] = n;
  for (const [id, at] of Object.entries(deleted)) if (nodes[id] && nodes[id].updated <= at) delete nodes[id];
  for (const n of Object.values(nodes)) if (n.parent && !nodes[n.parent]) nodes[n.id] = { ...n, parent: null };
  const selected = local.selected && nodes[local.selected] ? local.selected : null;
  return { version: 1, nodes, selected, deleted };
}

// ---------- talking to the store ----------

/* eslint-disable @typescript-eslint/no-explicit-any */
type Ref = { onSnapshot(next: (s: any) => void, err: (e: any) => void): () => void };

/** Wait for an answer the store has confirmed (not a cached copy). */
function fresh(ref: Ref, ms = 15000): Promise<any> {
  return new Promise((resolve, reject) => {
    let done = false;
    let unsub: (() => void) | null = null;
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      fn();
      queueMicrotask(() => unsub?.());
    };
    const timer = setTimeout(() => finish(() => reject({ code: 'timeout' })), ms);
    unsub = ref.onSnapshot(
      (s) => !s.metadata?.fromCache && finish(() => resolve(s)),
      (e) => finish(() => reject(e)),
    );
    if (done) unsub();
  });
}

const fileBody = (n: PgNode) => {
  const { id: _id, ...body } = n;
  return body;
};
const asNode = (id: string, b: any): PgNode | null =>
  b && (b.type === 'file' || b.type === 'folder') && typeof b.name === 'string'
    ? {
        id,
        type: b.type,
        name: b.name,
        parent: typeof b.parent === 'string' ? b.parent : null,
        content: typeof b.content === 'string' ? b.content : '',
        updated: typeof b.updated === 'number' ? b.updated : 0,
        collapsed: !!b.collapsed,
      }
    : null;

let started = false;

export async function startCloud() {
  if (started) return;
  started = true;
  const claude = (window as any).claude;
  if (!claude?.use) return; // not inside Claude: the browser copy is the only copy

  setState({ status: 'connecting', note: 'Connecting to your Claude account…' });
  const giveUp = setTimeout(() => {
    if (state.status === 'connecting') setState({ status: 'off', note: 'Couldn\'t reach your Claude account, so progress is saved in this browser.' });
  }, 25000);

  let db: any;
  let user: any;
  try {
    [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  } catch {
    db = null;
  }
  const me = user ? await user.me() : null;
  clearTimeout(giveUp);
  if (!db || !me?.id) {
    setState({ status: 'off', note: 'Sign in to Claude to save to your account. For now, progress is saved in this browser.' });
    return;
  }
  setState({ name: me.name || '', avatar: me.avatarUrl || '' });

  const base = `data/users/${me.id}`;
  const progressRef = db.doc(`${base}/progress`);
  const draftsCol = progressRef.collection('drafts');
  const workspaceRef = db.doc(`${base}/workspace`);
  const filesCol = workspaceRef.collection('files');

  // 1. Read what's in the account. Never write before this has answered.
  let snaps: any[];
  try {
    snaps = await Promise.all([fresh(progressRef), fresh(draftsCol), fresh(workspaceRef), fresh(filesCol)]);
  } catch (e: any) {
    setState({
      status: 'error',
      note:
        e?.code === 'timeout'
          ? 'Your Claude account isn\'t answering right now. Progress is saved in this browser; reopen the page to try again.'
          : 'Couldn\'t load your saved progress. Progress is saved in this browser for now.',
    });
    return;
  }
  const [progSnap, draftsSnap, wsSnap, filesSnap] = snaps;
  const remoteDrafts = new Map<string, { code: Code; at: number }>();
  for (const d of draftsSnap.docs) {
    const b = d.data() || {};
    const code: Code = {};
    for (const k of ['html', 'css', 'js'] as const) if (typeof b[k] === 'string') code[k] = b[k];
    remoteDrafts.set(d.id, { code, at: typeof b.at === 'number' ? b.at : 0 });
  }
  const remoteFiles = new Map<string, PgNode>();
  for (const d of filesSnap.docs) {
    const n = asNode(d.id, d.data());
    if (n) remoteFiles.set(d.id, n);
  }
  const ws = wsSnap.exists ? wsSnap.data() || {} : {};
  const remoteDeleted: Record<string, number> = {};
  if (ws.deleted && typeof ws.deleted === 'object') for (const [k, v] of Object.entries(ws.deleted)) if (typeof v === 'number') remoteDeleted[k] = v;

  // 2. Merge into this browser.
  store.replace(mergeProgress(store.get(), progSnap.exists ? progSnap.data() : {}, remoteDrafts));
  pgStore.replace(mergePlayground(pgStore.get(), remoteFiles, remoteDeleted));

  // 3. Remember exactly what the account holds, then keep it in step.
  const pushed = {
    meta: progSnap.exists ? JSON.stringify(metaOf(normalize(progSnap.data()))) : '',
    drafts: new Map([...remoteDrafts].map(([id, d]) => [id, JSON.stringify({ ...d.code, at: d.at })])),
    files: new Map([...remoteFiles].map(([id, n]) => [id, JSON.stringify(fileBody(n))])),
    deleted: JSON.stringify(remoteDeleted),
  };

  let running = false;
  let again = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const push = async () => {
    if (stopped) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    try {
      const p = store.get();
      const pg = pgStore.get();
      const jobs: [string, () => Promise<void>, () => void][] = [];

      const meta = JSON.stringify(metaOf(p));
      if (meta !== pushed.meta) jobs.push(['progress', () => progressRef.set(JSON.parse(meta)), () => (pushed.meta = meta)]);

      for (const [id, code] of Object.entries(p.drafts)) {
        const body = JSON.stringify({ ...code, at: p.draftAt[id] ?? 0 });
        if (pushed.drafts.get(id) !== body) jobs.push([`draft ${id}`, () => draftsCol.doc(id).set(JSON.parse(body)), () => pushed.drafts.set(id, body)]);
      }

      for (const n of Object.values(pg.nodes)) {
        if (n.seed && !pushed.files.has(n.id)) continue; // untouched starter files stay local
        const body = JSON.stringify(fileBody(n));
        if (pushed.files.get(n.id) !== body) jobs.push([`file ${n.name}`, () => filesCol.doc(n.id).set(JSON.parse(body)), () => pushed.files.set(n.id, body)]);
      }
      for (const id of [...pushed.files.keys()])
        if (!pg.nodes[id]) jobs.push([`delete ${id}`, () => filesCol.doc(id).delete(), () => pushed.files.delete(id)]);
      const deleted = JSON.stringify(pg.deleted);
      if (deleted !== pushed.deleted) jobs.push(['workspace', () => workspaceRef.set({ deleted: pg.deleted }), () => (pushed.deleted = deleted)]);

      if (!jobs.length) return;
      setState({ status: 'saving' });
      for (const [, run, ok] of jobs) {
        try {
          await run();
        } catch (e: any) {
          if (e?.code === 'unavailable') {
            await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
            await run();
          } else throw e;
        }
        ok();
      }
      setState({ status: 'saved', note: 'Saved to your Claude account.' });
    } catch (e: any) {
      const code = e?.code;
      if (code === 'invalid_argument' || code === 'revoked' || code === 'not_granted') {
        stopped = true;
        setState({ status: 'error', note: 'This copy of Codetree can\'t save to your account, so progress is saved in this browser.' });
      } else if (code === 'quota_exceeded') {
        setState({ status: 'error', note: 'Your account storage for Codetree is full. Delete some files in My code, and progress keeps saving in this browser.' });
      } else {
        setState({ status: 'error', note: 'Couldn\'t save to your account just now. It will try again on your next change.' });
      }
    } finally {
      running = false;
      if (again) {
        again = false;
        schedule();
      }
    }
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(push, 1200);
  };

  store.subscribe(schedule);
  pgStore.subscribe(schedule);
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    push();
  });
  setState({ status: 'saved', note: 'Saved to your Claude account.' });
  push();
}
