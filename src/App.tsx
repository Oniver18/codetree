import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, FolderCode, Info, Settings, Trophy } from 'lucide-react';
import type { Region } from './types';
import { regionById, regions, skillById, totalBadges } from './content';
import { completeChallenge, completeTestOut, earnedBadges, regionStatus, skillUnlocked, regionUnlocked } from './state/logic';
import { store, useProgress, type Progress } from './state/store';
import { WorldMap } from './components/map/WorldMap';
import { RegionView } from './components/map/RegionView';
import type { Step } from './components/challenge/ChallengeScreen';
import { Celebration, type CelebrationData } from './components/badges/Celebration';
import { BadgeCase } from './components/badges/BadgeCase';
import { SettingsDialog } from './components/ui/SettingsDialog';
import { Modal } from './components/ui/Modal';
import { AccountChip } from './components/ui/AccountChip';
import { startCloud } from './state/cloud';

// Lessons and challenges pull in the code editor, so they load on demand.
const LessonScreen = lazy(() => import('./components/challenge/LessonScreen').then((m) => ({ default: m.LessonScreen })));
const Playground = lazy(() => import('./components/playground/Playground'));
const ChallengeScreen = lazy(() => import('./components/challenge/ChallengeScreen').then((m) => ({ default: m.ChallengeScreen })));

type View =
  | { name: 'world' }
  | { name: 'region'; regionId: string; focusSkill?: string }
  | { name: 'lesson'; skillId: string }
  | { name: 'challenge'; skillId: string; index: number }
  | { name: 'testout'; regionId: string; index: number };

const VIEW_KEY = 'codetree.view';

function loadView(): View {
  try {
    const v = JSON.parse(localStorage.getItem(VIEW_KEY) || 'null');
    if (v?.name === 'region' && regionById[v.regionId]) return v;
    if ((v?.name === 'lesson' || v?.name === 'challenge') && skillById[v.skillId]) return { ...v, index: Math.max(0, v.index | 0) };
    if (v?.name === 'testout' && regionById[v.regionId]?.testOut) return { ...v, index: Math.max(0, v.index | 0) };
  } catch {
    /* ignore */
  }
  return { name: 'world' };
}

/** Make sure a restored or requested view is actually reachable. */
function guard(view: View, p: Progress): View {
  if (view.name === 'region') {
    const r = regionById[view.regionId];
    return r && !r.comingSoon && regionUnlocked(p, r) ? view : { name: 'world' };
  }
  if (view.name === 'lesson' || view.name === 'challenge') {
    const ref = skillById[view.skillId];
    if (!ref || !skillUnlocked(p, ref.region, ref.skill)) return ref ? guard({ name: 'region', regionId: ref.region.id }, p) : { name: 'world' };
    if (view.name === 'challenge' && view.index >= ref.skill.challenges.length) return { ...view, index: 0 };
    return view;
  }
  if (view.name === 'testout') {
    const r = regionById[view.regionId];
    if (!r?.testOut || !regionUnlocked(p, r)) return { name: 'world' };
    return view.index < r.testOut.challenges.length ? view : { ...view, index: 0 };
  }
  return view;
}

const unlockedRegionIds = (p: Progress) => regions.filter((r) => !['locked', 'soon'].includes(regionStatus(p, r))).map((r) => r.id);

export function App() {
  const progress = useProgress();
  const [rawView, setView] = useState<View>(loadView);
  const view = guard(rawView, progress);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);
  const returnTo = useRef<View | null>(null);
  const [caseOpen, setCaseOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [soon, setSoon] = useState<Region | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pgOpen, setPgOpen] = useState(false);

  useEffect(() => {
    startCloud();
  }, []);

  // Challenges ask to open "My code" after copying a solution into it.
  useEffect(() => {
    const open = () => setPgOpen(true);
    window.addEventListener('codetree:open-playground', open);
    return () => window.removeEventListener('codetree:open-playground', open);
  }, []);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, JSON.stringify(view));
    } catch {
      /* ignore */
    }
  }, [view]);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3400);
  }, []);

  const celebrate = (before: Progress, after: Progress, badges: string[], mastered: string[]) => {
    const was = new Set(unlockedRegionIds(before));
    const unlocked = unlockedRegionIds(after)
      .filter((id) => !was.has(id))
      .map((id) => regionById[id].name);
    setTimeout(() => setCelebration({ badges, mastered, unlocked }), 650);
  };

  const onPassSkillChallenge = (skillId: string) => (challengeId: string) => {
    const before = store.get();
    const out = completeChallenge(before, challengeId);
    store.set(() => out.next);
    if (out.newBadges.length) {
      returnTo.current = { name: 'region', regionId: skillById[skillId].region.id, focusSkill: skillId };
      celebrate(before, out.next, out.newBadges, out.mastered);
    }
  };

  const onPassTestOut = (regionId: string) => (challengeId: string) => {
    store.set((p) => ({ ...p, challenges: { ...p.challenges, [challengeId]: p.challenges[challengeId] ?? Date.now() } }));
    const region = regionById[regionId];
    const p = store.get();
    if (region.testOut!.challenges.every((c) => p.challenges[c.id])) {
      const out = completeTestOut(p, region);
      store.set(() => out.next);
      returnTo.current = { name: 'region', regionId };
      if (out.newBadges.length) celebrate(p, out.next, out.newBadges, out.mastered);
    }
  };

  const earned = earnedBadges(progress);
  const isMap = view.name === 'world' || view.name === 'region';

  let screen: JSX.Element | null = null;
  if (view.name === 'world') {
    screen = (
      <WorldMap
        progress={progress}
        onOpenRegion={(id) => setView({ name: 'region', regionId: id })}
        onSoon={setSoon}
        toast={toast}
      />
    );
  } else if (view.name === 'region') {
    screen = (
      <RegionView
        region={regionById[view.regionId]}
        progress={progress}
        focusSkill={view.focusSkill}
        onLesson={(skillId) => setView({ name: 'lesson', skillId })}
        onChallenge={(skillId, index) => setView({ name: 'challenge', skillId, index })}
        onTestOut={(regionId) => setView({ name: 'testout', regionId, index: 0 })}
      />
    );
  } else if (view.name === 'lesson') {
    const { region } = skillById[view.skillId];
    screen = (
      <LessonScreen
        skillId={view.skillId}
        progress={progress}
        onBack={() => setView({ name: 'region', regionId: region.id, focusSkill: view.skillId })}
        onStart={(index) => setView({ name: 'challenge', skillId: view.skillId, index })}
      />
    );
  } else if (view.name === 'challenge') {
    const { skill, region } = skillById[view.skillId];
    const all = !!progress.badges[skill.id];
    const steps: Step[] = skill.challenges.map((c, i) => {
      const done = all || !!progress.challenges[c.id];
      const prevDone = i === 0 || all || !!progress.challenges[skill.challenges[i - 1].id];
      return { id: c.id, label: c.title, done, open: done || prevDone };
    });
    const index = steps[view.index]?.open ? view.index : Math.max(0, steps.findIndex((s) => !s.done));
    const ch = skill.challenges[index];
    const isLast = index === skill.challenges.length - 1;
    const back = () => setView({ name: 'region', regionId: region.id, focusSkill: skill.id });
    screen = (
      <ChallengeScreen
        key={ch.id}
        challenge={ch}
        progress={progress}
        crumb={{ region: region.name, skill: skill.name }}
        steps={steps}
        current={index}
        hasLesson
        isLast={isLast}
        earned={earned}
        total={totalBadges}
        onStep={(i) => setView({ name: 'challenge', skillId: skill.id, index: i })}
        onLesson={() => setView({ name: 'lesson', skillId: skill.id })}
        onBack={back}
        onPass={onPassSkillChallenge(skill.id)}
        onNext={() => (isLast ? back() : setView({ name: 'challenge', skillId: skill.id, index: index + 1 }))}
      />
    );
  } else if (view.name === 'testout') {
    const region = regionById[view.regionId];
    const list = region.testOut!.challenges;
    const steps: Step[] = list.map((c, i) => ({
      id: c.id,
      label: c.title,
      done: !!progress.challenges[c.id],
      open: !!progress.challenges[c.id] || i === 0 || !!progress.challenges[list[i - 1].id],
    }));
    const index = steps[view.index]?.open ? view.index : 0;
    const ch = list[index];
    const isLast = index === list.length - 1;
    const back = () => setView({ name: 'region', regionId: region.id });
    screen = (
      <ChallengeScreen
        key={ch.id}
        challenge={ch}
        progress={progress}
        crumb={{ region: region.name, skill: 'Test-out' }}
        steps={steps}
        current={index}
        hasLesson={false}
        isLast={isLast}
        earned={earned}
        total={totalBadges}
        onStep={(i) => setView({ name: 'testout', regionId: region.id, index: i })}
        onBack={back}
        onPass={onPassTestOut(region.id)}
        onNext={() => (isLast ? back() : setView({ name: 'testout', regionId: region.id, index: index + 1 }))}
      />
    );
  }

  const viewKey =
    view.name === 'world' ? 'world' : view.name === 'region' ? `region-${view.regionId}` : view.name === 'lesson' ? `lesson-${view.skillId}` : 'work';

  return (
    <div className="shell">
      <div className="frame">
        {isMap && (
          <div className="frame-head">
            <div className="frame-title">
              {view.name === 'world' ? (
                'Skill tree'
              ) : (
                <>
                  <button className="crumb" onClick={() => setView({ name: 'world' })} aria-label="Back to the skill tree">
                    <ArrowLeft size={18} className="crumb-icon" />
                    <span className="crumb-text">Skill tree</span>
                  </button>
                  <ChevronRight size={18} color="var(--faint)" className="crumb-text" />
                  <span>{regionById[view.regionId].name}</span>
                </>
              )}
            </div>
            <div className="spacer" />
            <AccountChip onClick={() => setSettingsOpen(true)} />
            <button className="trophy-btn" onClick={() => setCaseOpen(true)} aria-label={`${earned} of ${totalBadges} badges. Open badge collection`}>
              <Trophy size={18} />
              <span>
                {earned} / {totalBadges}
              </span>
              <span className="trophy-label">badges</span>
            </button>
            <button className="icon-btn btn-ghost" onClick={() => setSettingsOpen(true)} aria-label="Progress settings" title="Save, export, import">
              <Settings size={18} />
            </button>
          </div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={viewKey}
            style={{ position: 'absolute', inset: 0 }}
            initial={{ opacity: 0, scale: viewKey.startsWith('region') ? 0.94 : 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: viewKey === 'world' ? 1.06 : 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense fallback={<div className="boot">Loading the editor…</div>}>{screen}</Suspense>
          </motion.div>
        </AnimatePresence>
      </div>

      <button className="side-tab" onClick={() => setPgOpen(true)} aria-label="Open My code" title="Your own files to practice in">
        <FolderCode size={16} />
        <span>My code</span>
      </button>
      <AnimatePresence>
        {pgOpen && (
          <Suspense fallback={null}>
            <Playground onClose={() => setPgOpen(false)} />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>{caseOpen && <BadgeCase progress={progress} onClose={() => setCaseOpen(false)} />}</AnimatePresence>
      <AnimatePresence>{settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}</AnimatePresence>
      <AnimatePresence>
        {soon && (
          <Modal onClose={() => setSoon(null)} label={`${soon.name}: coming soon`}>
            <div className="pill" style={{ marginBottom: 10 }}>
              Coming soon
            </div>
            <h2>{soon.name}</h2>
            <p className="muted">{soon.tagline} This region is on the map so you can see where the path leads; its challenges arrive in a future update.</p>
            <ul className="ch-list">
              {soon.skills.map((s, i) => (
                <li key={s.id}>
                  <span className="dot">{i + 1}</span>
                  <span>{s.name}</span>
                  <span className="kind" style={{ textTransform: 'none' }}>
                    {s.summary}
                  </span>
                </li>
              ))}
            </ul>
            <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>
              Unlocks after: {soon.requires.map((id) => regionById[id].name).join(', ')}
            </p>
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {celebration && (
          <Celebration
            data={celebration}
            onDone={() => {
              setCelebration(null);
              if (returnTo.current) setView(returnTo.current);
              returnTo.current = null;
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toastMsg && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 16, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 10, x: '-50%' }}>
            <Info size={16} /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
