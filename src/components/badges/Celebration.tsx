import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { regionById, skillById } from '../../content';
import { Badge } from './Badge';

export interface CelebrationData {
  badges: string[];
  mastered: string[];
  /** Region names that became playable. */
  unlocked: string[];
}

const COLORS = ['#ffd27a', '#94adff', '#86d6a6', '#ec6a2c', '#ff8fb1', '#ffffff'];

export function Celebration({ data, onDone }: { data: CelebrationData; onDone: () => void }) {
  const first = skillById[data.badges[0]];
  const rest = data.badges.slice(1).map((id) => skillById[id]);
  const confetti = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        a: Math.random() * Math.PI * 2,
        d: 140 + Math.random() * 220,
        r: Math.random() * 720 - 360,
        c: COLORS[i % COLORS.length],
        delay: 0.35 + Math.random() * 0.2,
        s: 0.6 + Math.random() * 0.7,
      })),
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && onDone();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  if (!first) return null;

  return (
    <motion.div className="celebrate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Badge earned">
      <div className="celebrate-inner">
        <motion.svg
          className="celebrate-rays"
          viewBox="-100 -100 200 200"
          initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
          animate={{ opacity: 0.55, scale: 1, rotate: 40 }}
          transition={{ duration: 6, ease: 'linear', opacity: { duration: 0.6 }, scale: { duration: 0.8 } }}
        >
          <defs>
            <radialGradient id="rayfade">
              <stop offset="0" stopColor={first.region.colors[0]} stopOpacity="0.7" />
              <stop offset="1" stopColor={first.region.colors[0]} stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M0 0 L-7 -100 L7 -100 Z" fill="url(#rayfade)" transform={`rotate(${i * 22.5})`} />
          ))}
        </motion.svg>

        {confetti.map((c, i) => (
          <motion.span
            key={i}
            className="confetti"
            style={{ background: c.c }}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: c.s }}
            animate={{ x: Math.cos(c.a) * c.d, y: Math.sin(c.a) * c.d + 160, rotate: c.r, opacity: [0, 1, 1, 0] }}
            transition={{ delay: c.delay, duration: 1.8, ease: [0.15, 0.6, 0.4, 1] }}
          />
        ))}

        <motion.div
          initial={{ scale: 0, rotate: -25, y: 20 }}
          animate={{ scale: 1, rotate: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 170, damping: 11, delay: 0.15 }}
          style={{ position: 'relative' }}
        >
          <Badge skill={first.skill} region={first.region} earned size={190} />
          <motion.div
            style={{
              position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 20,
              background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%)',
              mixBlendMode: 'overlay',
            }}
            initial={{ x: -220, opacity: 0 }}
            animate={{ x: 220, opacity: [0, 1, 0] }}
            transition={{ delay: 0.75, duration: 0.9, ease: 'easeInOut' }}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h2>{data.badges.length > 1 ? `${data.badges.length} badges earned` : 'Badge earned'}</h2>
          <div className="kicker">{first.skill.badge.toUpperCase()}</div>
          <p>
            {data.badges.length > 1 ? `Including ${first.skill.name}.` : `You proved you can do ${first.skill.name}.`} Unlocked skills light up on the map.
          </p>
          {rest.length > 0 && (
            <div className="extra">
              {rest.map((r, i) => (
                <motion.div key={r.skill.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.07, type: 'spring' }} title={r.skill.name}>
                  <Badge skill={r.skill} region={r.region} earned size={52} />
                </motion.div>
              ))}
            </div>
          )}
          {data.mastered.map((id) => (
            <div key={id} className="mastery">
              {regionById[id].name} mastered!
              {data.unlocked.length > 0 && ` New on the map: ${data.unlocked.join(', ')}.`}
            </div>
          ))}
          <button className="btn btn-primary" style={{ marginTop: 24, minWidth: 180 }} onClick={onDone} autoFocus>
            See the map
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
