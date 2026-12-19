import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, BookOpen, GraduationCap, Play, RotateCcw, X } from 'lucide-react';
import type { Region, Skill } from '../../types';
import { skillById } from '../../content';
import {
  nextChallengeIndex, nextSkill, regionCounts, regionMastered, skillCounts, skillStatus, skillUnlocked,
} from '../../state/logic';
import { store, type Progress } from '../../state/store';
import { Badge } from '../badges/Badge';
import { Modal } from '../ui/Modal';
import { Canvas, type CanvasHandle } from './Canvas';
import { Edges, type EdgeSpec } from './Edges';
import { MapNode, type MapNodeHandle } from './MapNode';

const SIZE = 104;
const GAP_X = 250;
const GAP_Y = 210;

/** Arrange skills in rows by prerequisite depth, ordered to reduce crossings. */
export function layoutSkills(skills: Skill[]) {
  const level = new Map<string, number>();
  const byId = new Map(skills.map((s) => [s.id, s]));
  const depth = (s: Skill): number => {
    if (level.has(s.id)) return level.get(s.id)!;
    const d = s.requires.length ? 1 + Math.max(...s.requires.map((id) => (byId.has(id) ? depth(byId.get(id)!) : 0))) : 0;
    level.set(s.id, d);
    return d;
  };
  skills.forEach(depth);
  const rows: Skill[][] = [];
  for (const s of skills) (rows[level.get(s.id)!] ??= []).push(s);
  const pos: Record<string, { x: number; y: number }> = {};
  rows.forEach((row, li) => {
    if (li > 0) {
      const avg = (s: Skill) => {
        const xs = s.requires.map((id) => pos[id]?.x ?? 0);
        return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
      };
      row.sort((a, b) => avg(a) - avg(b));
    }
    row.forEach((s, i) => (pos[s.id] = { x: (i - (row.length - 1) / 2) * GAP_X, y: li * GAP_Y }));
  });
  return pos;
}

interface Props {
  region: Region;
  progress: Progress;
  focusSkill?: string;
  onLesson: (skillId: string) => void;
  onChallenge: (skillId: string, index: number) => void;
  onTestOut: (regionId: string) => void;
}

export function RegionView({ region, progress, focusSkill, onLesson, onChallenge, onTestOut }: Props) {
  const canvas = useRef<CanvasHandle>(null);
  const nodes = useRef<Record<string, MapNodeHandle | null>>({});
  const pos = useMemo(() => layoutSkills(region.skills), [region]);
  const [selected, setSelected] = useState<string | null>(null);
  const [testOutOpen, setTestOutOpen] = useState(false);
  const [fresh] = useState(() =>
    region.skills
      .filter((s) => ['available', 'progress', 'done'].includes(skillStatus(progress, region, s)) && !progress.seen['skill:' + s.id])
      .map((s) => s.id),
  );

  const bounds = useMemo(() => {
    const xs = Object.values(pos).map((p) => p.x);
    const ys = Object.values(pos).map((p) => p.y);
    return { minX: Math.min(...xs) - 120, maxX: Math.max(...xs) + 120, minY: Math.min(...ys) - 70, maxY: Math.max(...ys) + 120 };
  }, [pos]);

  useEffect(() => {
    const target = fresh.length ? fresh[0] : focusSkill;
    if (!target || !pos[target]) return;
    const t = setTimeout(() => {
      const k = canvas.current?.camera().k ?? 1;
      if (k < 0.75 || fresh.length) canvas.current?.focus(pos[target].x, pos[target].y + 40, Math.max(k, 0.85));
    }, 200);
    return () => clearTimeout(t);
  }, [fresh, focusSkill, pos]);

  const markSeen = (id: string) => store.set((p) => (p.seen['skill:' + id] ? p : { ...p, seen: { ...p.seen, ['skill:' + id]: true } }));

  const edges: EdgeSpec[] = [];
  for (const s of region.skills)
    for (const req of s.requires) {
      const st = skillStatus(progress, region, s);
      edges.push({
        id: `${req}-${s.id}`,
        from: pos[req],
        to: pos[s.id],
        done: !!progress.badges[req] && st !== 'locked' && st !== 'soon',
        animateIn: fresh.includes(s.id) ? 250 : null,
      });
    }

  const next = nextSkill(progress, region);
  const { done, total } = regionCounts(progress, region);
  const sel = selected ? region.skills.find((s) => s.id === selected) : undefined;
  const mastered = regionMastered(progress, region);

  return (
    <>
      <Canvas ref={canvas} bounds={bounds}>
        <Edges edges={edges} r={SIZE / 2} labelGap={56} />
        {region.skills.map((s, i) => {
          const st = skillStatus(progress, region, s);
          const c = skillCounts(progress, s);
          return (
            <MapNode
              key={s.id}
              ref={(h) => void (nodes.current[s.id] = h)}
              x={pos[s.id].x}
              y={pos[s.id].y}
              size={SIZE}
              status={st}
              label={s.name}
              sub={region.comingSoon ? 'Coming soon' : `${c.done}/${c.total}`}
              progress={c.total ? c.done / c.total : 0}
              doneIcon={s.icon}
              isNext={next?.id === s.id}
              unlockDelay={fresh.includes(s.id) ? 650 + fresh.indexOf(s.id) * 160 : null}
              onUnlocked={() => markSeen(s.id)}
              onClick={() => {
                if (st === 'locked') nodes.current[s.id]?.shake();
                setSelected(s.id);
              }}
              labelSize={18}
            />
          );
        })}
      </Canvas>

      <div className="region-bar">
        <p>{region.tagline}</p>
        <div className="row" style={{ gap: 10 }}>
          <div className="progress-track" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="muted" style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
            {done}/{total}
          </span>
        </div>
        {region.testOut && !mastered && (
          <button className="btn btn-sm" style={{ marginTop: 12 }} onClick={() => setTestOutOpen(true)}>
            <GraduationCap size={15} /> Already know {region.name}? Test out
          </button>
        )}
        {mastered && (
          <div className="pill pill-green" style={{ marginTop: 12 }}>
            <Award size={13} /> {region.name} mastered
          </div>
        )}
      </div>

      <AnimatePresence>
        {sel && (
          <SkillPanel
            key={sel.id}
            region={region}
            skill={sel}
            progress={progress}
            onClose={() => setSelected(null)}
            onLesson={() => onLesson(sel.id)}
            onChallenge={(i) => onChallenge(sel.id, i)}
            onFocus={(id) => {
              setSelected(id);
              canvas.current?.focus(pos[id].x, pos[id].y + 40);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {testOutOpen && region.testOut && (
          <Modal onClose={() => setTestOutOpen(false)} label={`Test out of ${region.name}`}>
            <h2>Test out of {region.name}</h2>
            <p className="muted">{region.testOut.intro}</p>
            <p className="muted" style={{ fontSize: 14 }}>
              Pass all {region.testOut.challenges.length} challenges to earn these badges at once. Unlimited attempts, and you can stop any time
              and learn skill by skill instead.
            </p>
            <div className="row" style={{ gap: 4, margin: '14px 0 20px' }}>
              {region.testOut.grants.map((id) => {
                const ref = skillById[id];
                return (
                  <div key={id} title={ref.skill.name}>
                    <Badge skill={ref.skill} region={region} earned={!!progress.badges[id]} size={46} plain />
                  </div>
                );
              })}
            </div>
            <div className="row">
              <button className="btn btn-blue" onClick={() => onTestOut(region.id)}>
                <Play size={16} /> Start the test-out
              </button>
              <button className="btn btn-ghost" onClick={() => setTestOutOpen(false)}>
                Not now
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}

interface PanelProps {
  region: Region;
  skill: Skill;
  progress: Progress;
  onClose: () => void;
  onLesson: () => void;
  onChallenge: (i: number) => void;
  onFocus: (id: string) => void;
}

function SkillPanel({ region, skill, progress, onClose, onLesson, onChallenge, onFocus }: PanelProps) {
  const st = skillStatus(progress, region, skill);
  const unlocked = skillUnlocked(progress, region, skill);
  const c = skillCounts(progress, skill);
  const badge = progress.badges[skill.id];
  const firstOpen = nextChallengeIndex(progress, skill);
  const missing = skill.requires.filter((id) => !progress.badges[id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.aside
      className="sheet"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`${skill.name} details`}
    >
      <button className="icon-btn btn-ghost sheet-close" onClick={onClose} aria-label="Close">
        <X size={18} />
      </button>
      <div className="sheet-body">
        <motion.div initial={{ scale: 0.8, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          <Badge skill={skill} region={region} earned={st === 'done'} size={88} />
        </motion.div>
        <h2>{skill.name}</h2>
        <div className="badge-name">
          <Award size={14} /> {skill.badge} badge{badge?.via === 'testout' ? ' · earned by testing out' : ''}
        </div>
        <p className="muted" style={{ marginTop: 10 }}>
          {skill.summary}
        </p>

        {st === 'soon' && <p className="pill">Coming in a future update</p>}

        {st === 'locked' && !region.comingSoon && (
          <div style={{ marginTop: 16 }}>
            <div className="muted" style={{ fontSize: 13 }}>
              {missing.length ? 'Earn these badges first:' : `Master the regions before ${region.name} first.`}
            </div>
            <div className="req-list">
              {missing.map((id) => (
                <button key={id} className="btn btn-sm" onClick={() => onFocus(id)}>
                  {skillById[id].skill.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {skill.challenges.length > 0 && (
          <ul className="ch-list">
            {skill.challenges.map((ch, i) => {
              const isDone = !!progress.challenges[ch.id] || !!badge;
              const open = unlocked && (isDone || i <= firstOpen);
              return (
                <li key={ch.id} className={open ? 'clickable' : ''} onClick={() => open && onChallenge(i)}>
                  <span className={`dot${isDone ? ' done' : ''}`}>{isDone ? '✓' : i + 1}</span>
                  <span>{ch.title}</span>
                  <span className="kind">{ch.kind}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {unlocked && skill.challenges.length > 0 && (
        <div className="sheet-foot">
          {st === 'available' && (
            <button className="btn btn-blue" onClick={onLesson}>
              <BookOpen size={16} /> Start lesson
            </button>
          )}
          {st === 'progress' && (
            <>
              <button className="btn btn-blue" onClick={() => onChallenge(firstOpen)}>
                <Play size={16} /> Continue · challenge {firstOpen + 1} of {c.total}
              </button>
              <button className="btn btn-ghost" onClick={onLesson}>
                <BookOpen size={16} /> Review lesson
              </button>
            </>
          )}
          {st === 'done' && (
            <>
              <button className="btn" onClick={() => onChallenge(0)}>
                <RotateCcw size={16} /> Practice again
              </button>
              <button className="btn btn-ghost" onClick={onLesson}>
                <BookOpen size={16} /> Review lesson
              </button>
            </>
          )}
        </div>
      )}
    </motion.aside>
  );
}
