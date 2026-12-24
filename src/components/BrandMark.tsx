interface BrandMarkProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Flat geometric vector emblem for Credence Bright Labs (parent brand).
 * Master SVG files live in /public/assets/brand/.
 */
export function BrandMark({ tone = 'dark', className = '' }: BrandMarkProps) {
  const isLight = tone === 'light';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-[30px] w-[30px] shrink-0"
      >
        <path
          d="M46.5 16.5C42.6 12.9 37.3 10.7 31.4 10.7C19.4 10.7 10 20.1 10 32C10 43.9 19.4 53.3 31.4 53.3C37.3 53.3 42.6 51.1 46.5 47.5L40.4 41.2C38.1 43.4 34.9 44.7 31.4 44.7C24.2 44.7 18.7 39.1 18.7 32C18.7 24.9 24.2 19.3 31.4 19.3C34.9 19.3 38.1 20.6 40.4 22.8L46.5 16.5Z"
          fill={isLight ? '#FFFFFF' : '#0A1932'}
        />
        <path
          d="M36.5 27.6L54 27.6L48.6 36.4L36.5 36.4L41.9 32L36.5 27.6Z"
          fill={isLight ? '#4C86FF' : '#1857E0'}
        />
      </svg>
      <span
        className={`font-display text-[13px] sm:text-sm font-bold tracking-[0.06em] whitespace-nowrap ${
          isLight ? 'text-white' : 'text-navy-900'
        }`}
      >
        CREDENCE BRIGHT LABS
      </span>
    </span>
  );
}
