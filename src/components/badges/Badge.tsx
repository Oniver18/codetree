import { useId } from 'react';
import { Lock } from 'lucide-react';
import type { BadgeShape, Region, Skill } from '../../types';

const CX = 50;
const CY = 55;

function poly(n: number, r: number, rotDeg: number, cy = CY, inner?: number): string {
  const pts: string[] = [];
  const total = inner ? n * 2 : n;
  for (let i = 0; i < total; i++) {
    const rr = inner && i % 2 ? inner : r;
    const a = ((rotDeg + (360 / total) * i) * Math.PI) / 180;
    pts.push(`${(CX + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

const SHAPES: Record<BadgeShape, string> = {
  shield: 'M50 3 L93 17 V52 C93 79 74 97 50 107 C26 97 7 79 7 52 V17 Z',
  hex: poly(6, 51, -90),
  octagon: poly(8, 51, -67.5),
  circle: 'M50 4 A51 51 0 1 1 49.99 4 Z',
  diamond: 'M50 2 L97 55 L50 108 L3 55 Z',
  pentagon: poly(5, 53, -90, 58),
  star: poly(12, 53, -90, CY, 45),
};

const scaled = (s: number) => `translate(${CX} ${CY}) scale(${s}) translate(${-CX} ${-CY})`;

interface Props {
  skill: Skill;
  region: Region;
  earned: boolean;
  size?: number;
  /** Hide the lock on unearned badges. */
  plain?: boolean;
}

/** A unique badge per skill: region shape and colors, skill glyph. */
export function Badge({ skill, region, earned, size = 96, plain }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [c1, c2] = earned ? region.colors : ['#3b3b3b', '#262626'];
  const d = SHAPES[region.shape];
  const Icon = skill.icon;
  const project = !!skill.project;
  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="-6 -4 112 122"
      role="img"
      aria-label={`${skill.badge} badge${earned ? '' : ' (not earned yet)'}`}
      style={{ overflow: 'visible', flex: 'none' }}
    >
      <defs>
        <linearGradient id={`rim${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={earned ? '#ffffff' : '#555'} stopOpacity={earned ? 0.9 : 0.6} />
          <stop offset="0.35" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`face${uid}`} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor={c1} />
          <stop offset="0.7" stopColor={c2} />
          <stop offset="1" stopColor={earned ? shade(c2) : '#1d1d1d'} />
        </radialGradient>
        <linearGradient id={`shine${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={earned ? 0.4 : 0.08} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip${uid}`}>
          <path d={d} transform={scaled(0.8)} />
        </clipPath>
        <filter id={`sh${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>

      {project && (
        <g>
          <path d="M30 88 L22 116 L34 110 L40 120 L48 92 Z" fill={earned ? '#ec6a2c' : '#333'} />
          <path d="M70 88 L78 116 L66 110 L60 120 L52 92 Z" fill={earned ? '#c4501a' : '#2c2c2c'} />
        </g>
      )}

      {earned && <path d={d} fill={c1} opacity="0.25" transform={scaled(1.08)} style={{ filter: 'blur(4px)' }} />}
      <path d={d} fill={`url(#rim${uid})`} stroke={`url(#rim${uid})`} strokeWidth="4" strokeLinejoin="round" />
      <path d={d} fill={`url(#face${uid})`} transform={scaled(0.8)} />
      <path d={d} fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="1.5" transform={scaled(0.8)} />
      <g clipPath={`url(#clip${uid})`}>
        <ellipse cx="38" cy="22" rx="46" ry="26" fill={`url(#shine${uid})`} />
        {earned && <path d="M-10 70 L110 30 L110 44 L-10 84 Z" fill="#fff" opacity="0.07" />}
      </g>

      <g filter={earned ? `url(#sh${uid})` : undefined}>
        <Icon x={31} y={36} width={38} height={38} strokeWidth={2.2} color={earned ? '#ffffff' : '#5e5e5e'} />
      </g>

      {project && (
        <path
          d={poly(5, 7, -90, 14, 3)}
          fill={earned ? '#ffe08a' : '#444'}
          stroke={earned ? '#b26b00' : '#333'}
          strokeWidth="1"
          strokeLinejoin="round"
        />
      )}

      {!earned && !plain && (
        <g>
          <circle cx="82" cy="92" r="13" fill="#1c1c1c" stroke="#444" strokeWidth="2" />
          <Lock x={74.5} y={84.5} width={15} height={15} color="#9a9a9a" strokeWidth={2.4} />
        </g>
      )}
    </svg>
  );
}

function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.6));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}
