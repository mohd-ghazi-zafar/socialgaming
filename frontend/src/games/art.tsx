import React from 'react'
import type { ServerGame } from './gameSocket'

/* Own vector artwork for the game pages and waiting rooms (no third-party images). */

const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  3: [[0.24, 0.24], [0.5, 0.5], [0.76, 0.76]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.5], [0.72, 0.5], [0.28, 0.78], [0.72, 0.78]],
}

const Domino: React.FC<{ a: number; b: number; x: number; y: number; r: number; s?: number }> = ({ a, b, x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-29" y="-54" width="64" height="118" rx="13" fill="#5b2f18" />
    <rect x="-33" y="-59" width="64" height="118" rx="13" fill="url(#artIvory)" stroke="#fff" strokeWidth="1.5" />
    <line x1="-24" x2="22" y1="0" y2="0" stroke="#7a5236" strokeWidth="4" strokeLinecap="round" />
    {[a, b].map((n, h) =>
      (PIPS[n] || []).map(([px, py], i) => <circle key={`${h}${i}`} cx={-29 + px * 56} cy={-56 + h * 56 + py * 56} r="6.4" fill="url(#artPip)" />),
    )}
  </g>
)

const Leaf: React.FC<{ x: number; y: number; r: number; s?: number }> = ({ x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0C-22 -14 -22 -46 0 -62C22 -46 22 -14 0 0Z" fill="url(#artLeaf)" />
    <path d="M0 -2V-54M0 -16L-11 -26M0 -16L11 -26M0 -32L-9 -42M0 -32L9 -42" stroke="#d9f99d" strokeOpacity="0.55" strokeWidth="1.8" fill="none" />
  </g>
)

const Flower: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse key={r} cx="0" cy="-10" rx="7" ry="11" fill="#fffdf5" stroke="#f3e3c3" transform={`rotate(${r})`} />
    ))}
    <circle r="5" fill="#fbbf24" />
  </g>
)

const Marble: React.FC<{ x: number; y: number; r: number; c: [string, string] }> = ({ x, y, r, c }) => (
  <g>
    <ellipse cx={x + 2} cy={y + r * 0.9} rx={r * 0.9} ry={r * 0.3} fill="#000" opacity="0.3" />
    <circle cx={x} cy={y} r={r} fill={c[1]} />
    <circle cx={x - r * 0.12} cy={y - r * 0.12} r={r * 0.8} fill={c[0]} />
    <ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.28} ry={r * 0.18} fill="#fff" opacity="0.85" />
  </g>
)

const Pawn: React.FC<{ x: number; y: number; c: [string, string] }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="34" rx="24" ry="9" fill={c[1]} />
    <path d="M-22 32Q-17 6 -8 -8H8Q17 6 22 32Q0 41 -22 32Z" fill={c[0]} />
    <circle cx="0" cy="-19" r="16" fill={c[0]} />
    <ellipse cx="-6" cy="-25" rx="5" ry="3.5" fill="#fff" opacity="0.7" />
  </g>
)

const art: Record<ServerGame, React.ReactNode> = {
  domino: (
    <>
      <Leaf x={62} y={160} r={-62} s={1.1} />
      <Leaf x={66} y={178} r={-105} />
      <Leaf x={70} y={128} r={-28} s={0.9} />
      <Leaf x={182} y={168} r={62} />
      <Leaf x={178} y={188} r={108} s={0.9} />
      <Domino a={3} b={1} x={156} y={118} r={24} s={0.86} />
      <Domino a={6} b={3} x={104} y={104} r={-16} s={1.12} />
      <Flower x={62} y={164} />
      <Flower x={180} y={160} s={0.85} />
      <Flower x={194} y={178} s={0.7} />
    </>
  ),
  ludo: (
    <>
      <g transform="translate(120 150) scale(1 0.55) rotate(45)">
        <rect x="-74" y="-66" width="148" height="148" rx="20" fill="#1e3a8a" />
        <rect x="-74" y="-78" width="148" height="148" rx="20" fill="#f8fafc" />
        {[['#ef4444', -70, -74], ['#22c55e', 10, -74], ['#facc15', 10, 6], ['#3b82f6', -70, 6]].map(([c, x, y]) => (
          <rect key={c as string} x={x as number} y={y as number} width="60" height="60" rx="12" fill={c as string} />
        ))}
      </g>
      <Pawn x={52} y={104} c={['#4ade80', '#15803d']} />
      <Pawn x={190} y={104} c={['#60a5fa', '#1d4ed8']} />
      <Pawn x={86} y={146} c={['#f87171', '#b91c1c']} />
      <Pawn x={162} y={150} c={['#fde047', '#ca8a04']} />
      <g transform="translate(121 84) rotate(-10)">
        <rect x="-32" y="-26" width="66" height="66" rx="15" fill="#b9bfd0" />
        <rect x="-34" y="-34" width="66" height="66" rx="15" fill="url(#artIvory)" stroke="#fff" />
        {PIPS[5].map(([x, y], i) => (
          <circle key={i} cx={-34 + x * 66} cy={-34 + y * 66} r="6.5" fill={i === 2 ? '#dc2626' : '#1f2937'} />
        ))}
      </g>
    </>
  ),
  jakaro: (
    <>
      <polygon points="70,66 176,66 216,106 216,162 176,202 70,202 30,162 30,106" fill="#7c3f12" />
      <polygon points="70,54 176,54 216,94 216,150 176,190 70,190 30,150 30,94" fill="#c98540" stroke="#7c3f12" strokeWidth="4" />
      <polygon points="74,64 172,64 206,98 206,146 172,180 74,180 40,146 40,98" fill="#e9b872" />
      {Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2
        const k = 1 + 0.16 * Math.cos(4 * a + Math.PI)
        return <circle key={i} cx={123 + Math.cos(a) * 58 * k} cy={122 + Math.sin(a) * 42 * k} r="3.4" fill="#6b2d12" />
      })}
      {['#ef4444', '#3b82f6', '#facc15', '#22c55e'].map((c, s) =>
        [0, 1, 2].map((i) => {
          const a = Math.PI / 4 + (s * Math.PI) / 2
          return <circle key={`${s}${i}`} cx={123 + Math.cos(a) * (18 + i * 11)} cy={122 + Math.sin(a) * (15 + i * 9)} r="3.6" fill={c} />
        }),
      )}
      <g transform="translate(176 58) rotate(18)">
        <rect x="-21" y="-31" width="46" height="64" rx="7" fill="#0b0b0f" />
        <rect x="-24" y="-34" width="46" height="64" rx="7" fill="#1f2230" stroke="#f5c74f" strokeWidth="2.5" />
        <text x="-1" y="8" textAnchor="middle" fontSize="28" fontWeight="900" fill="#f5c74f">J</text>
      </g>
      <Marble x={62} y={68} r={20} c={['#4ade80', '#15803d']} />
      <Marble x={160} y={164} r={18} c={['#f87171', '#b91c1c']} />
    </>
  ),
  chess: (
    <>
      <g transform="translate(120 156) scale(1 0.55) rotate(45)">
        <rect x="-78" y="-64" width="156" height="156" rx="12" fill="#3b2110" />
        <rect x="-78" y="-78" width="156" height="156" rx="12" fill="#7a4a24" />
        {Array.from({ length: 36 }, (_, i) => (
          <rect key={i} x={-66 + (i % 6) * 22} y={-66 + Math.floor(i / 6) * 22} width="22" height="22" fill={(i + Math.floor(i / 6)) % 2 ? '#b98352' : '#f6e3c3'} />
        ))}
      </g>
      <text x="92" y="152" textAnchor="middle" fontSize="124" fill="#fffaf0" stroke="#6b4423" strokeWidth="2.5">♚</text>
      <text x="158" y="170" textAnchor="middle" fontSize="104" fill="#20242e" stroke="#8d99ae" strokeWidth="1.5">♞</text>
    </>
  ),
}

export const GameArt: React.FC<{ game: ServerGame; className?: string }> = ({ game, className }) => (
  <svg viewBox="0 0 240 220" className={className} aria-hidden style={{ filter: 'drop-shadow(0 12px 14px rgba(0,0,0,.35))' }}>
    <defs>
      <linearGradient id="artIvory" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffdf7" />
        <stop offset="100%" stopColor="#e6d9c3" />
      </linearGradient>
      <radialGradient id="artPip" cx="40%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#8a5a3c" />
        <stop offset="100%" stopColor="#2f170b" />
      </radialGradient>
      <linearGradient id="artLeaf" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#3f7d1f" />
        <stop offset="100%" stopColor="#9ccc4a" />
      </linearGradient>
    </defs>
    {art[game]}
  </svg>
)
