import { BrandDiamond } from './BrandMark';

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const base =
    'btn-ink inline-flex items-center justify-center gap-2 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.22em] disabled:cursor-not-allowed disabled:opacity-40';
  const styles = {
    primary:
      'btn-ink-light border border-[#1B1412] bg-[#1B1412] text-[#FAF7F2] hover:border-[#C59B5F] hover:text-[#1B1412]',
    secondary:
      'btn-ink-dark border border-[#C59B5F] bg-[#C59B5F] text-[#1B1412] hover:border-[#FAF7F2] hover:text-[#FAF7F2]',
    outline:
      'btn-ink-dark border border-[#1B1412] bg-transparent text-[#1B1412] hover:text-[#FAF7F2]',
    'outline-light':
      'btn-ink-light border border-[#C59B5F]/70 bg-transparent text-[#FAF7F2] hover:border-[#C59B5F] hover:text-[#1B1412]',
    ghost:
      'border border-transparent bg-transparent text-[#1B1412] hover:bg-[#1B1412]/5',
    danger:
      'btn-ink-dark border border-[#6B2330] bg-transparent text-[#6B2330] hover:bg-[#6B2330] hover:text-white',
  };
  return (
    <button
      className={`${base} ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#1B1412] placeholder:text-[#8E8277] transition-colors focus:border-[#C59B5F] focus:outline-none ${className}`}
      {...props}
    />
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`w-full border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#1B1412] transition-colors focus:border-[#C59B5F] focus:outline-none ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full border border-[#D8CEC0] bg-white px-3.5 py-2.5 text-sm text-[#1B1412] placeholder:text-[#8E8277] transition-colors focus:border-[#C59B5F] focus:outline-none ${className}`}
      {...props}
    />
  );
}

export function Badge({ children, tone = 'dark' }) {
  const tones = {
    sale: 'bg-[#0a0a0a] text-white',
    soft: 'border border-[#0a0a0a]/20 bg-white/95 text-[#0a0a0a] backdrop-blur-sm',
    dark: 'bg-[#0a0a0a] text-white',
    light: 'bg-white text-[#0a0a0a]',
    danger: 'bg-rose-900 text-white',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] ${tones[tone] || tones.dark}`}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  theme = 'light',
  index,
}) {
  const isDark = theme === 'dark';
  return (
    <div
      className={`mb-8 flex flex-wrap gap-6 md:mb-12 ${
        align === 'center'
          ? 'flex-col items-center text-center'
          : 'items-end justify-between border-b pb-6 ' + (isDark ? 'border-[#C59B5F]/20' : 'border-[#E6DDD0]')
      }`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p
            className={`eyebrow-label mb-3 ${
              isDark ? 'text-[#C59B5F]' : 'text-[#9E7438]'
            } ${align === 'center' ? 'justify-center' : ''}`}
          >
            {index && <span className="font-mono tracking-widest opacity-70">{index}</span>}
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>{eyebrow}</span>
          </p>
        )}
        <h2
          className={`font-display text-[2rem] font-normal leading-[1.06] sm:text-4xl md:text-[3.25rem] ${
            isDark ? 'text-[#FAF7F2]' : 'text-[#1B1412]'
          }`}
          data-lux="heading"
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-3.5 max-w-xl text-sm leading-relaxed md:text-[15px] ${
              isDark ? 'text-white/60' : 'text-[#666661]'
            } ${align === 'center' ? 'mx-auto' : ''}`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ light = false, label = 'Loading' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24">
      <div className="relative h-11 w-11">
        <span
          className={`absolute inset-0 rounded-full border ${
            light ? 'border-white/20 border-t-white' : 'border-[#0a0a0a]/15 border-t-[#0a0a0a]'
          } animate-spin`}
        />
        <span
          className={`absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 ${
            light ? 'bg-white' : 'bg-[#0a0a0a]'
          }`}
        />
      </div>
      <span
        className={`text-[10px] uppercase tracking-[0.28em] ${
          light ? 'text-white/60' : 'text-[#666661]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="border border-[#e3e3de] bg-[#f7f7f5] px-6 py-20 text-center">
      <BrandDiamond className="mx-auto mb-5 h-3 w-3 text-[#0a0a0a]/40" />
      <h3 className="font-display text-3xl text-[#0a0a0a]">{title}</h3>
      {children && <div className="mt-4 text-sm text-[#666661]">{children}</div>}
    </div>
  );
}
