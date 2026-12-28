interface ReadoraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  darkText?: boolean;
}

const SIZE_MAP = {
  sm: { box: 'h-8 w-8', title: 'text-lg', tag: 'text-[10px]' },
  md: { box: 'h-10 w-10', title: 'text-xl', tag: 'text-[11px]' },
  lg: { box: 'h-11 w-11', title: 'text-2xl', tag: 'text-xs' },
};

export function ReadoraLogo({
  size = 'md',
  showTagline = false,
  darkText = true,
}: ReadoraLogoProps) {
  const styles = SIZE_MAP[size];

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${styles.box} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#3730A3" />
        <path
          d="M17 20.5C17 18.567 18.567 17 20.5 17H30.5C31.328 17 32 17.672 32 18.5V46.5C32 45.672 31.328 45 30.5 45H20.5C18.567 45 17 46.567 17 48.5V20.5Z"
          fill="#FAF8F5"
          fillOpacity="0.96"
        />
        <path
          d="M47 20.5C47 18.567 45.433 17 43.5 17H33.5C32.672 17 32 17.672 32 18.5V46.5C32 45.672 32.672 45 33.5 45H43.5C45.433 45 47 46.567 47 48.5V20.5Z"
          fill="#E0E7FF"
        />
        <circle cx="40" cy="27" r="3.2" fill="#F59E0B" />
        <path
          d="M21 25H28M21 31H28M21 37H26"
          stroke="#3730A3"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M36 35H43M36 40H41"
          stroke="#3730A3"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col text-left leading-none">
        <span
          className={`font-editorial font-bold tracking-tight ${styles.title} ${
            darkText ? 'text-zinc-900' : 'text-white'
          }`}
        >
          Readora
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-medium tracking-wider uppercase ${styles.tag} ${
              darkText ? 'text-zinc-500' : 'text-indigo-200'
            }`}
          >
            Reading Studio
          </span>
        )}
      </span>
    </span>
  );
}
