import React from 'react'

/** Detailed, multi-gradient, specular-shaded 3D-style SVG artwork for each virtual gift */
export const GiftArtwork: React.FC<{
  giftId: string
  size?: number
  className?: string
}> = ({ giftId, size = 52, className = '' }) => {
  const s = { width: size, height: size }
  const wrapClass = `inline-flex items-center justify-center shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.32)] ${className}`

  switch (giftId) {
    case 'rose':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="rg-aura" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#ff4d7d" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ff4d7d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rg-petal-dark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff3b6b" />
              <stop offset="55%" stopColor="#d60f47" />
              <stop offset="100%" stopColor="#7a062a" />
            </linearGradient>
            <linearGradient id="rg-petal-hi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff9ebb" />
              <stop offset="100%" stopColor="#e61c54" />
            </linearGradient>
            <linearGradient id="rg-leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="rg-ribbon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="34" r="28" fill="url(#rg-aura)" />
          <path d="M39 45 C39 58 37 66 36 72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M38 56 C27 52 21 44 21 44 C26 42 34 46 39 53Z" fill="url(#rg-leaf)" />
          <path d="M39 59 C50 55 57 47 57 47 C52 45 44 49 39 56Z" fill="url(#rg-leaf)" />
          <ellipse cx="40" cy="30" rx="18" ry="15" fill="url(#rg-petal-dark)" />
          <path d="M24 27 C24 14 40 12 40 24 C40 12 56 14 56 27 C56 38 40 46 40 46 C40 46 24 38 24 27Z" fill="url(#rg-petal-dark)" />
          <path d="M29 25 C31 16 40 16 40 24 C40 16 49 16 51 25 C50 32 40 37 40 37 C40 37 30 32 29 25Z" fill="url(#rg-petal-hi)" />
          <path d="M34 25 C36 20 44 20 46 25 C44 29 36 30 34 25Z" fill="#7a062a" opacity="0.55" />
          <path d="M31 61 C36 58 42 58 46 61 L42 66 L35 66Z" fill="url(#rg-ribbon)" />
          <circle cx="24" cy="18" r="2" fill="#fff" opacity="0.9" />
          <circle cx="56" cy="20" r="1.6" fill="#fef08a" opacity="0.95" />
        </svg>
      )

    case 'ring':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="rng-glow" cx="50%" cy="28%" r="45%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rng-band" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="45%" stopColor="#cbd5e1" />
              <stop offset="75%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#f1f5f9" />
            </linearGradient>
            <linearGradient id="rng-gem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ecfeff" />
              <stop offset="40%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="24" r="22" fill="url(#rng-glow)" />
          <ellipse cx="40" cy="50" rx="19" ry="18" fill="none" stroke="url(#rng-band)" strokeWidth="7" />
          <ellipse cx="40" cy="50" rx="19" ry="18" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.65" />
          <path d="M29 24 L35 16 L45 16 L51 24 L40 37Z" fill="url(#rng-gem)" stroke="#e0f2fe" strokeWidth="1" />
          <path d="M35 16 L40 24 L45 16 M29 24 L51 24 M40 24 L40 37" stroke="#ffffff" strokeWidth="1" opacity="0.8" fill="none" />
          <path d="M56 14 L57.5 18.5 L62 20 L57.5 21.5 L56 26 L54.5 21.5 L50 20 L54.5 18.5Z" fill="#fff" />
          <circle cx="24" cy="20" r="1.8" fill="#a5f3fc" />
        </svg>
      )

    case 'crown':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="crn-glow" cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="crn-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="42%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="crn-band" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="40" r="32" fill="url(#crn-glow)" />
          <path d="M14 54 L10 26 L26 39 L40 16 L54 39 L70 26 L66 54Z" fill="url(#crn-gold)" stroke="#fef9c3" strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="13" y="51" width="54" height="9" rx="4.5" fill="url(#crn-band)" stroke="#fef08a" strokeWidth="0.9" />
          <circle cx="40" cy="16" r="4" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
          <circle cx="10" cy="26" r="3.4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.9" />
          <circle cx="70" cy="26" r="3.4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.9" />
          <circle cx="40" cy="44" r="4.2" fill="#e11d48" stroke="#fde68a" strokeWidth="1.2" />
          <circle cx="26" cy="55.5" r="2.2" fill="#38bdf8" />
          <circle cx="40" cy="55.5" r="2.4" fill="#fff" />
          <circle cx="54" cy="55.5" r="2.2" fill="#38bdf8" />
        </svg>
      )

    case 'car':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="car-glow" cx="50%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="car-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
            <linearGradient id="car-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="car-trim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="58" rx="33" ry="11" fill="url(#car-glow)" />
          <path d="M10 47 L16 37 L29 29 L51 29 L62 39 L72 44 L71 53 L10 53Z" fill="url(#car-body)" stroke="#fda4af" strokeWidth="1" strokeLinejoin="round" />
          <path d="M27 32 L49 32 L57 40 L21 40Z" fill="url(#car-glass)" />
          <path d="M11 49 L71 49" stroke="url(#car-trim)" strokeWidth="2" />
          <rect x="64" y="42" width="7" height="3.2" rx="1.5" fill="#fef08a" />
          <rect x="10" y="43" width="5" height="3" rx="1.2" fill="#fda4af" />
          <circle cx="23" cy="53" r="8" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="23" cy="53" r="3.6" fill="#fbbf24" />
          <circle cx="57" cy="53" r="8" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
          <circle cx="57" cy="53" r="3.6" fill="#fbbf24" />
        </svg>
      )

    case 'watch':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <linearGradient id="wt-strap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="wt-case" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <radialGradient id="wt-face" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <rect x="29" y="8" width="22" height="64" rx="5" fill="url(#wt-strap)" />
          <rect x="58" y="36" width="6" height="8" rx="2" fill="url(#wt-case)" />
          <circle cx="40" cy="40" r="21" fill="url(#wt-case)" stroke="#fef9c3" strokeWidth="1.2" />
          <circle cx="40" cy="40" r="16.5" fill="url(#wt-face)" />
          <circle cx="40" cy="40" r="13.5" fill="none" stroke="#fbbf24" strokeWidth="0.7" strokeDasharray="1.5 3.8" />
          <line x1="40" y1="40" x2="40" y2="29" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="40" y1="40" x2="49" y2="43" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.2" fill="#fbbf24" />
          <path d="M28 31 A14 14 0 0 1 46 27" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" fill="none" />
        </svg>
      )

    case 'rocket':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <linearGradient id="rk-hull" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="rk-nose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
            <linearGradient id="rk-flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path d="M33 56 C33 65 40 74 40 74 C40 74 47 65 47 56Z" fill="url(#rk-flame)" />
          <path d="M27 45 L18 56 L29 54Z" fill="url(#rk-nose)" />
          <path d="M53 45 L62 56 L51 54Z" fill="url(#rk-nose)" />
          <path d="M40 10 C51 22 53 38 52 55 L28 55 C27 38 29 22 40 10Z" fill="url(#rk-hull)" stroke="#cbd5e1" strokeWidth="1" />
          <path d="M40 10 C45 16 48 22 49 28 L31 28 C32 22 35 16 40 10Z" fill="url(#rk-nose)" />
          <circle cx="40" cy="39" r="7.5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
          <circle cx="38" cy="37" r="2.2" fill="#fff" opacity="0.85" />
          <circle cx="19" cy="22" r="2" fill="#fef08a" />
          <circle cx="62" cy="18" r="1.8" fill="#67e8f9" />
        </svg>
      )

    case 'blindbox':
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="bb-beam" cx="50%" cy="32%" r="50%">
              <stop offset="0%" stopColor="#e879f9" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bb-box" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
            <linearGradient id="bb-gold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="30" r="28" fill="url(#bb-beam)" />
          <rect x="19" y="36" width="42" height="30" rx="5" fill="url(#bb-box)" stroke="#e9d5ff" strokeWidth="1" />
          <rect x="36" y="36" width="8" height="30" fill="url(#bb-gold)" />
          <g transform="rotate(-12 40 32)">
            <rect x="16" y="23" width="48" height="11" rx="3.5" fill="url(#bb-box)" stroke="#fde047" strokeWidth="1.2" />
            <rect x="36" y="23" width="8" height="11" fill="url(#bb-gold)" />
          </g>
          <text x="40" y="57" textAnchor="middle" fill="#fef08a" fontSize="15" fontWeight="900">?</text>
          <path d="M40 10 L42 15 L47 17 L42 19 L40 24 L38 19 L33 17 L38 15Z" fill="#fef08a" />
        </svg>
      )

    case 'trophy':
    default:
      return (
        <svg viewBox="0 0 80 80" style={s} className={wrapClass} aria-hidden="true">
          <defs>
            <radialGradient id="tr-glow" cx="50%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tr-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="40%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="34" r="28" fill="url(#tr-glow)" />
          <path d="M22 24 C10 24 10 42 25 42" fill="none" stroke="url(#tr-gold)" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M58 24 C70 24 70 42 55 42" fill="none" stroke="url(#tr-gold)" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M22 18 H58 L53 40 C51 48 45 52 40 52 C35 52 29 48 27 40Z" fill="url(#tr-gold)" stroke="#fef9c3" strokeWidth="1.2" />
          <rect x="35" y="51" width="10" height="10" rx="2" fill="url(#tr-gold)" />
          <rect x="24" y="60" width="32" height="8" rx="4" fill="#92400e" stroke="#fde047" strokeWidth="1" />
          <path d="M40 24 L42.5 29.5 L48.5 30 L44 34 L45.5 40 L40 36.8 L34.5 40 L36 34 L31.5 30 L37.5 29.5Z" fill="#fffbeb" />
        </svg>
      )
  }
}
