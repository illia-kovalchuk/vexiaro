import { SITE_NAME } from '../config/site';

interface LogoProps {
  showWordmark?: boolean;
  size?: number;
}

export function Logo({ showWordmark = true, size = 34 }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="inline-flex items-center justify-center rounded-xl transition-colors duration-200"
        style={{
          width: size,
          height: size,
          backgroundColor: 'var(--primary-container)',
          color: 'var(--primary)',
        }}
        aria-hidden="true"
      >
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 6.5H10.6L16 21.4L21.4 6.5H27.5L19.1 27.5H12.9L4.5 6.5Z"
            fill="currentColor"
          />
          <circle cx="16" cy="7.2" r="2.4" fill="currentColor" opacity="0.55" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className="text-[15px] font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {SITE_NAME}
          </span>
          <span
            className="text-[11px] font-medium tracking-wide"
            style={{ color: 'var(--text-secondary)' }}
          >
            AI Agent Config Builder
          </span>
        </span>
      )}
    </span>
  );
}
