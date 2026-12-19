import { useMemo, useRef, useState, useEffect } from 'react';
import { regions, regionById } from '../../content';
import { regionCounts, regionStatus, earnedBadges } from '../../state/logic';
import { store, type Progress } from '../../state/store';
import { Canvas, type CanvasHandle, type Camera } from './Canvas';
import { Edges, type EdgeSpec } from './Edges';
import { MapNode, type MapNodeHandle } from './MapNode';
import type { Region } from '../../types';
import { totalBadges } from '../../content';

const SIZE = 120;
let savedCenter: { x: number; y: number; k: number } | null = null;

interface Props {
  progress: Progress;
  onOpenRegion: (id: string) => void;
  onSoon: (region: Region) => void;
  toast: (msg: string) => void;
}

export function WorldMap({ progress, onOpenRegion, onSoon, toast }: Props) {
  const canvas = useRef<CanvasHandle>(null);
  const nodes = useRef<Record<string, MapNodeHandle | null>>({});
  const [fresh] = useState(() =>
    regions
      .filter((r) => ['available', 'progress', 'done'].includes(regionStatus(progress, r)) && !progress.seen['region:' + r.id])
      .map((r) => r.id),
  );

  const bounds = useMemo(() => {
    const xs = regions.map((r) => r.pos.x);
    const ys = regions.map((r) => r.pos.y);
    return { minX: Math.min(...xs) - 110, maxX: Math.max(...xs) + 110, minY: Math.min(...ys) - 70, maxY: Math.max(...ys) + 130 };
  }, []);

  const edges: EdgeSpec[] = [];
  for (const r of regions) {
    for (const req of r.requires) {
      const from = regionById[req];
      const st = regionStatus(progress, r);
      edges.push({
        id: `${req}-${r.id}`,
        from: from.pos,
        to: r.pos,
        done: regionStatus(progress, from) === 'done' && st !== 'locked' && st !== 'soon',
        animateIn: fresh.includes(r.id) ? 300 : null,
      });
    }
  }

  // Remember where the camera was when leaving, and pan to fresh unlocks.
  useEffect(() => {
    if (fresh.length) {
      // Center between everything that just unlocked.
      const pts = fresh.map((id) => regionById[id].pos);
      const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
      const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      const t = setTimeout(() => canvas.current?.focus(cx, cy + 40, Math.max(canvas.current.camera().k, 0.8)), 250);
      return () => clearTimeout(t);
    }
  }, [fresh]);

  const markSeen = (id: string) =>
    store.set((p) => (p.seen['region:' + id] ? p : { ...p, seen: { ...p.seen, ['region:' + id]: true } }));

  const click = (r: Region) => {
    const st = regionStatus(progress, r);
    if (st === 'soon') return onSoon(r);
    if (st === 'locked') {
      nodes.current[r.id]?.shake();
      const names = r.requires.map((id) => regionById[id].name);
      return toast(`Master ${names.join(' and ')} to unlock ${r.name}.`);
    }
    savedCenter = canvas.current?.center() ?? null;
    canvas.current?.focus(r.pos.x, r.pos.y, 1.9).then(() => onOpenRegion(r.id));
  };

  const earned = earnedBadges(progress);
  // On phones, start zoomed in on where the learner is rather than a tiny overview.
  const [initial] = useState(() => {
    if (savedCenter) return savedCenter;
    if (typeof window === 'undefined' || window.innerWidth >= 700) return undefined;
    const here = regions.find((r) => ['progress', 'available'].includes(regionStatus(progress, r))) ?? regions[0];
    return { x: here.pos.x, y: here.pos.y + 90, k: 0.62 };
  });

  return (
    <>
      <Canvas ref={canvas} bounds={bounds} initial={initial}>
        <Edges edges={edges} r={SIZE / 2} labelGap={64} />
        {regions.map((r, i) => {
          const st = regionStatus(progress, r);
          const { done, total } = regionCounts(progress, r);
          const isFresh = fresh.includes(r.id);
          return (
            <MapNode
              key={r.id}
              ref={(h) => void (nodes.current[r.id] = h)}
              x={r.pos.x}
              y={r.pos.y}
              size={SIZE}
              status={st}
              label={r.name}
              sub={st === 'soon' ? `${total} skills` : `${done}/${total}`}
              progress={total ? done / total : 0}
              isNext={st === 'available' || st === 'progress'}
              unlockDelay={isFresh ? 700 + i * 120 : null}
              onUnlocked={() => markSeen(r.id)}
              onClick={() => click(r)}
              labelSize={22}
            />
          );
        })}
      </Canvas>
      <div className="region-bar" style={{ maxWidth: 330 }}>
        <p>Master a technology to unlock the branches below it. Every skill you prove earns a badge.</p>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(earned / totalBadges) * 100}%` }} />
        </div>
      </div>
    </>
  );
}

export type { Camera };
