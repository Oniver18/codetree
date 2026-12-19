import { motion, useAnimationControls } from 'framer-motion';
import { Check, Lock, Star, type LucideIcon } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import type { NodeStatus } from '../../state/logic';
import { useWasDrag } from './Canvas';

export interface MapNodeHandle {
  shake(): void;
}

interface Props {
  x: number;
  y: number;
  size: number;
  status: NodeStatus;
  label: string;
  sub: string;
  /** 0..1 progress, drawn as an arc on the ring. */
  progress: number;
  /** Glyph shown when done (skills show their own icon; regions show a check). */
  doneIcon?: LucideIcon;
  isNext?: boolean;
  /** Play the unlock animation after this many ms. */
  unlockDelay?: number | null;
  onUnlocked?: () => void;
  onClick: () => void;
  labelSize?: number;
}

const RING: Record<NodeStatus, string> = {
  done: 'var(--green-ring)',
  available: 'var(--blue-ring)',
  progress: 'var(--blue-ring)',
  locked: 'var(--gray-ring)',
  soon: '#5a5a5a',
};

export const MapNode = forwardRef<MapNodeHandle, Props>(function MapNode(props, ref) {
  const { x, y, size, status, label, sub, progress, doneIcon, isNext, unlockDelay, onUnlocked, onClick, labelSize = 20 } = props;
  const wasDrag = useWasDrag();
  const shakeCtl = useAnimationControls();
  const [unlocking, setUnlocking] = useState(unlockDelay != null);
  const [burst, setBurst] = useState(false);

  useImperativeHandle(ref, () => ({
    shake: () => {
      shakeCtl.start({ x: [0, -9, 9, -6, 6, -3, 0], transition: { duration: 0.45 } });
    },
  }));

  useEffect(() => {
    if (unlockDelay == null) return;
    setUnlocking(true);
    const t1 = setTimeout(() => setBurst(true), unlockDelay + 650);
    const t2 = setTimeout(() => {
      setUnlocking(false);
      onUnlocked?.();
    }, unlockDelay + 1500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlockDelay]);

  const r = size / 2;
  const stroke = Math.max(3.5, size * 0.035);
  const rr = r - stroke / 2;
  const circ = 2 * Math.PI * rr;
  const iconSize = Math.round(size * 0.4);
  const DoneIcon = doneIcon ?? Check;
  // While unlocking, render as locked first, then reveal the real state.
  const shown: NodeStatus = unlocking && !burst ? 'locked' : status;

  return (
    <motion.button
      className={`node node-${shown}`}
      style={{ left: x - Math.max(r, 90), top: y - r, width: Math.max(size, 180) }}
      animate={shakeCtl}
      onClick={() => {
        if (!wasDrag()) onClick();
      }}
      aria-label={`${label}, ${statusText(status)}, ${sub}`}
    >
      <motion.div
        className="node-disc"
        style={{ width: size, height: size }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        animate={burst ? { scale: [1, 1.14, 1] } : undefined}
        transition={{ duration: 0.5 }}
      >
        {isNext && !unlocking && (shown === 'available' || shown === 'progress') && <span className="node-halo" />}
        <svg className="node-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={r}
            cy={r}
            r={rr}
            fill="none"
            stroke={RING[shown]}
            strokeWidth={stroke}
            strokeDasharray={shown === 'soon' ? `${stroke * 1.6} ${stroke * 1.4}` : undefined}
            opacity={shown === 'progress' ? 0.38 : 1}
          />
          {shown === 'progress' && (
            <motion.circle
              cx={r}
              cy={r}
              r={rr}
              fill="none"
              stroke="var(--blue-ring)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circ}
              initial={{ strokeDashoffset: circ }}
              animate={{ strokeDashoffset: circ * (1 - Math.max(0.04, progress)) }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              transform={`rotate(-90 ${r} ${r})`}
            />
          )}
        </svg>

        <div className="node-icon">
          {unlocking && !burst ? (
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, -14, 14, -10, 10, -6, 0], scale: [1, 1, 1, 1, 1, 1.15, 1.3] }}
              transition={{ delay: (unlockDelay ?? 0) / 1000, duration: 0.65 }}
            >
              <Lock size={iconSize} strokeWidth={2.2} />
            </motion.div>
          ) : (
            <motion.div
              key={shown}
              initial={burst ? { scale: 0, rotate: -90 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            >
              {shown === 'done' ? (
                <DoneIcon size={doneIcon ? Math.round(iconSize * 0.9) : iconSize} strokeWidth={doneIcon ? 2 : 2.6} />
              ) : shown === 'locked' || shown === 'soon' ? (
                <Lock size={iconSize} strokeWidth={2.2} />
              ) : (
                <Star size={iconSize} strokeWidth={2.2} />
              )}
            </motion.div>
          )}
        </div>

        {shown === 'done' && doneIcon && (
          <span className="node-check">
            <Check size={Math.round(size * 0.16)} strokeWidth={3.5} />
          </span>
        )}
        {status === 'soon' && <span className="node-tag">SOON</span>}

        {burst && (
          <>
            <motion.span
              style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid var(--blue-ring)' }}
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const d = size * 0.95;
              return (
                <motion.span
                  key={i}
                  className="spark"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0, scale: 0.3 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  style={{ background: i % 2 ? 'var(--blue-ring)' : '#ffd27a' }}
                />
              );
            })}
          </>
        )}
      </motion.div>
      <div className="node-label" style={{ fontSize: labelSize }}>
        {label}
      </div>
      <div className="node-sub" style={{ fontSize: Math.round(labelSize * 0.8) }}>
        {sub}
      </div>
    </motion.button>
  );
});

function statusText(s: NodeStatus) {
  return { done: 'completed', available: 'unlocked', progress: 'in progress', locked: 'locked', soon: 'coming soon' }[s];
}
