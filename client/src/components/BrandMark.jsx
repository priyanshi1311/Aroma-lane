/**
 * Geometric brand marks derived directly from AROMA LANE's black-and-white logo:
 * - Angular A/L monogram silhouette
 * - Floating rotated diamond dot
 * - Minimal thin circular ring
 */

export function BrandDiamond({ className = 'h-2.5 w-2.5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="8" y="1.5" width="9.2" height="9.2" transform="rotate(45 8 1.5)" fill="currentColor" />
    </svg>
  );
}

export function BrandMark({ className = 'h-8 w-8', withRing = false }) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center ${className}`} aria-hidden="true">
      {withRing && (
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full opacity-30">
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="18 6 95 8"
          />
        </svg>
      )}
      <svg viewBox="0 0 64 64" className="h-[62%] w-[62%]" fill="currentColor">
        {/* Diagonal A right leg */}
        <polygon points="31,12 39,12 56,50 47,50" />
        {/* Lower L stroke */}
        <polygon points="22,29 29,29 18,43 32,43 36,50 8,50" />
        {/* Signature floating diamond */}
        <rect x="20.5" y="17.5" width="6.2" height="6.2" transform="rotate(45 23.6 20.6)" />
      </svg>
    </span>
  );
}

export function BrandDivider({ className = '', tone = 'dark' }) {
  const line = tone === 'light' ? 'bg-white/25' : 'bg-[#0a0a0a]/25';
  const dot = tone === 'light' ? 'text-white' : 'text-[#0a0a0a]';
  return (
    <div className={`flex items-center gap-3 ${dot} ${className}`} aria-hidden="true">
      <span className={`h-px w-10 ${line}`} />
      <BrandDiamond className="diamond-pulse h-2 w-2" />
      <span className={`h-px w-10 ${line}`} />
    </div>
  );
}

export function LogoBadge({ inverted = false, size = 'md' }) {
  const sizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-16 w-16',
    xl: 'h-24 w-24',
  };
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${sizes[size] || sizes.md}`}>
      <img
        src="/logo.png"
        alt="AROMA LANE"
        className={`h-full w-full rounded-full object-contain ${inverted ? 'invert' : ''}`}
      />
    </span>
  );
}
