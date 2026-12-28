import type { PassageCategory } from '../../types';
import { CATEGORY_THEMES } from '../../utils/libraryHelpers';

interface PassageIllustrationProps {
  category: PassageCategory;
  title: string;
}

function IllustrationArtwork({ category }: { category: PassageCategory }) {
  switch (category) {
    case 'Science':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="sci-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <circle cx="250" cy="90" r="64" fill="none" stroke="url(#sci-ring)" strokeWidth="2" />
          <ellipse cx="250" cy="90" rx="76" ry="26" fill="none" stroke="#E0E7FF" strokeOpacity="0.55" strokeWidth="1.8" transform="rotate(-22 250 90)" />
          <ellipse cx="250" cy="90" rx="76" ry="26" fill="none" stroke="#BAE6FD" strokeOpacity="0.5" strokeWidth="1.8" transform="rotate(28 250 90)" />
          <circle cx="250" cy="90" r="14" fill="#F59E0B" />
          <circle cx="204" cy="54" r="6" fill="#E0E7FF" />
          <circle cx="298" cy="118" r="5" fill="#7DD3FC" />
          <path d="M40 132 Q95 72 150 112 T230 92" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="5 5" />
          <rect x="44" y="42" width="68" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.22" />
          <rect x="44" y="60" width="44" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.16" />
          <rect x="44" y="76" width="56" height="6" rx="3" fill="#F59E0B" fillOpacity="0.55" />
        </svg>
      );

    case 'Technology':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <g stroke="#67E8F9" strokeOpacity="0.35" strokeWidth="1.5" fill="none">
            <path d="M40 50 H110 L140 80 H210" />
            <path d="M40 130 H120 L150 100 H240" />
            <path d="M210 80 L250 45 H315" />
            <path d="M240 100 L275 135 H320" />
            <path d="M180 30 V150" strokeDasharray="4 6" />
          </g>
          <rect x="198" y="64" width="52" height="52" rx="14" fill="#0F172A" fillOpacity="0.5" stroke="#38BDF8" strokeWidth="2" />
          <rect x="212" y="78" width="24" height="24" rx="6" fill="#F59E0B" fillOpacity="0.9" />
          <circle cx="110" cy="50" r="5" fill="#67E8F9" />
          <circle cx="120" cy="130" r="5" fill="#BAE6FD" />
          <circle cx="315" cy="45" r="6" fill="#FFFFFF" fillOpacity="0.85" />
          <circle cx="320" cy="135" r="5" fill="#F59E0B" />
        </svg>
      );

    case 'History':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <path d="M170 46 L265 28 L315 46 V60 H170 Z" fill="#FEF3C7" fillOpacity="0.22" />
          <rect x="184" y="64" width="16" height="72" rx="3" fill="#FEF3C7" fillOpacity="0.72" />
          <rect x="216" y="64" width="16" height="72" rx="3" fill="#FEF3C7" fillOpacity="0.55" />
          <rect x="248" y="64" width="16" height="72" rx="3" fill="#FEF3C7" fillOpacity="0.72" />
          <rect x="280" y="64" width="16" height="72" rx="3" fill="#FEF3C7" fillOpacity="0.55" />
          <rect x="168" y="138" width="144" height="10" rx="5" fill="#FDE68A" fillOpacity="0.8" />
          <circle cx="88" cy="96" r="36" fill="none" stroke="#FDE68A" strokeOpacity="0.5" strokeWidth="2" />
          <path d="M88 72 V96 L104 108" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'Literature':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <path d="M150 56 C150 48 164 42 182 42 H242 V134 H182 C164 134 150 140 150 148 Z" fill="#FAF8F5" fillOpacity="0.9" />
          <path d="M334 56 C334 48 320 42 302 42 H242 V134 H302 C320 134 334 140 334 148 Z" fill="#DDD6FE" fillOpacity="0.92" />
          <path d="M168 68 H222 M168 84 H222 M168 100 H208" stroke="#5B21B6" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M262 68 H314 M262 84 H314 M262 100 H298" stroke="#5B21B6" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
          <path d="M56 128 C78 96 102 62 118 42 C106 78 94 114 70 136 Z" fill="#FDE68A" fillOpacity="0.88" />
          <circle cx="88" cy="54" r="4" fill="#FFFFFF" fillOpacity="0.7" />
        </svg>
      );

    case 'Environment':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <circle cx="268" cy="92" r="56" fill="none" stroke="#A7F3D0" strokeOpacity="0.25" strokeWidth="2" />
          <circle cx="268" cy="92" r="40" fill="none" stroke="#A7F3D0" strokeOpacity="0.4" strokeWidth="2" />
          <circle cx="268" cy="92" r="24" fill="none" stroke="#D1FAE5" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="268" cy="92" r="10" fill="#F59E0B" fillOpacity="0.9" />
          <path d="M48 136 C56 84 96 46 150 42 C142 98 104 134 48 136 Z" fill="#D1FAE5" fillOpacity="0.82" />
          <path d="M52 132 C84 106 112 78 146 46" fill="none" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'Culture':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <path d="M168 144 V82 A44 44 0 0 1 256 82 V144" fill="none" stroke="#FFE4E6" strokeWidth="3" strokeOpacity="0.75" />
          <path d="M188 144 V88 A24 24 0 0 1 236 88 V144" fill="#FFE4E6" fillOpacity="0.22" />
          <circle cx="288" cy="68" r="24" fill="#F59E0B" fillOpacity="0.78" />
          <circle cx="88" cy="94" r="36" fill="none" stroke="#FECDD3" strokeOpacity="0.45" strokeWidth="2" />
          <path d="M52 94 H124 M88 58 V130" stroke="#FECDD3" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      );

    case 'Health':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <path d="M24 98 H94 L112 64 L134 128 L156 80 L176 98 H238" fill="none" stroke="#CCFBF1" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="282" cy="90" r="46" fill="#FFFFFF" fillOpacity="0.14" stroke="#99F6E4" strokeOpacity="0.55" strokeWidth="2" />
          <rect x="275" y="66" width="14" height="48" rx="4" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="258" y="83" width="48" height="14" rx="4" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="238" cy="98" r="5" fill="#F59E0B" />
        </svg>
      );

    case 'General Knowledge':
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <circle cx="256" cy="90" r="52" fill="none" stroke="#FEF3C7" strokeOpacity="0.65" strokeWidth="2.2" />
          <ellipse cx="256" cy="90" rx="22" ry="52" fill="none" stroke="#FEF3C7" strokeOpacity="0.45" strokeWidth="1.8" />
          <path d="M204 90 H308 M212 64 H300 M212 116 H300" stroke="#FEF3C7" strokeOpacity="0.45" strokeWidth="1.6" />
          <circle cx="96" cy="90" r="30" fill="#FDE68A" fillOpacity="0.88" />
          <circle cx="96" cy="90" r="14" fill="#92400E" fillOpacity="0.28" />
          <path d="M96 42 V52 M96 128 V138 M48 90 H58 M134 90 H144" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <rect x="200" y="34" width="110" height="114" rx="14" fill="#FFFFFF" fillOpacity="0.14" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2" />
          <path d="M220 62 H290 M220 82 H290 M220 102 H270 M220 122 H260" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
          <circle cx="92" cy="92" r="34" fill="#F59E0B" fillOpacity="0.7" />
        </svg>
      );
  }
}

export function PassageIllustration({ category, title }: PassageIllustrationProps) {
  const theme = CATEGORY_THEMES[category];

  return (
    <div
      className={`relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br text-white shadow-inner ${theme.gradient}`}
      role="img"
      aria-label={`Editorial illustration for ${title} (${category})`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_55%)]" />
      <div className="relative h-40 w-full sm:h-44">
        <IllustrationArtwork category={category} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/35 via-black/10 to-transparent px-5 py-3">
          <span className="rounded-full bg-white/18 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-white backdrop-blur-xs">
            {category}
          </span>
          <span className="text-[11px] font-medium text-white/85">
            Illustrated Editorial Reading
          </span>
        </div>
      </div>
    </div>
  );
}
