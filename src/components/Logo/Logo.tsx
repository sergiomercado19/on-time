import { useId } from 'react';
import './Logo.css';

/**
 * The OnTime mark (public/favicon.svg), inlined so its colours follow the active palette and
 * light/dark mode through the --logo-* tokens in variables.css.
 */
export function Logo({ size = 28 }: { size?: number }) {
  // useId output can contain characters that break url(#…) references.
  const gradientId = `logo-ring-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg className="logo" viewBox="0 0 512 512" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="logo__ring-start" />
          <stop offset="1" className="logo__ring-end" />
        </linearGradient>
      </defs>
      <rect className="logo__tile" width="512" height="512" rx="112" />
      <circle cx="256" cy="256" r="150" fill="none" stroke={`url(#${gradientId})`} strokeWidth="34" />
      <g strokeLinecap="round" strokeWidth="14">
        <path className="logo__tick" d="M256 138v26" />
        <path className="logo__tick-muted" d="M374 256h-22M256 374v-22M138 256h22" />
      </g>
      <path
        className="logo__hands"
        d="M188 218 L242 274 L326 176"
        fill="none"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="logo__pivot" cx="242" cy="274" r="17" strokeWidth="7" />
    </svg>
  );
}
