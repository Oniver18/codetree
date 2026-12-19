import { motion } from 'framer-motion';

export interface EdgeSpec {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** done = traveled path (green). */
  done: boolean;
  /** Draw the green line in with an animation after this many ms. */
  animateIn?: number | null;
}

/**
 * Curved connectors. Diagonal edges leave from the side of the parent circle
 * (like a talent tree); vertical ones start below the label so text stays clear.
 */
function pathFor(e: EdgeSpec, r: number, labelGap: number) {
  const { x: x1, y: y1 } = e.from;
  const { x: x2, y: y2 } = e.to;
  const ex = x2;
  const ey = y2 - r + 1;
  let sx: number, sy: number, c1x: number, c1y: number;
  if (Math.abs(x2 - x1) < r * 1.2) {
    sx = x1;
    sy = y1 + r + labelGap;
    c1x = sx;
    c1y = sy + (ey - sy) * 0.5;
  } else {
    const a = Math.min(Math.PI - 0.5, Math.max(0.5, Math.atan2(y2 - y1, x2 - x1)));
    sx = x1 + (r - 1) * Math.cos(a);
    sy = y1 + (r - 1) * Math.sin(a);
    const reach = Math.max(50, Math.hypot(x2 - x1, y2 - y1) * 0.28);
    c1x = sx + Math.cos(a) * reach;
    c1y = sy + Math.sin(a) * reach;
  }
  const c2y = ey - Math.max(45, (ey - sy) * 0.45);
  return `M${sx.toFixed(1)} ${sy.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${ex} ${c2y.toFixed(1)}, ${ex} ${ey}`;
}

export function Edges({ edges, r, labelGap = 58 }: { edges: EdgeSpec[]; r: number; labelGap?: number }) {
  return (
    <svg className="edges" width="1" height="1" aria-hidden="true">
      {edges.map((e) => {
        const d = pathFor(e, r, labelGap);
        return (
          <g key={e.id}>
            <path d={d} fill="none" stroke="#3a3a3a" strokeWidth={4} strokeLinecap="round" />
            {e.done &&
              (e.animateIn != null ? (
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--green-line)"
                  strokeWidth={4}
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: e.animateIn / 1000, duration: 0.7, ease: 'easeInOut' }}
                />
              ) : (
                <path d={d} fill="none" stroke="var(--green-line)" strokeWidth={4} strokeLinecap="round" />
              ))}
          </g>
        );
      })}
    </svg>
  );
}
