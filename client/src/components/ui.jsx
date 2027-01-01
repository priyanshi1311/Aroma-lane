import { BrandDiamond } from './BrandMark';
import { useTheme } from '../lib/theme';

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
      'btn-ink-light border border-[#191512] bg-[#191512] !text-[#F5EFE6] hover:border-[#D4AF6A] hover:!text-[#191512]',
    secondary:
      'btn-ink-dark border border-[#D4AF6A] bg-[#D4AF6A] !text-[#0B0A09] hover:border-[#F5EFE6] hover:!text-[#F5EFE6]',
    outline:
      'btn-ink-dark border border-[#191512] bg-transparent text-[#191512] hover:!text-[#F5EFE6]',
    'outline-light':
      'btn-ink-light border border-[#D4AF6A]/65 bg-transparent !text-[#F5EFE6] hover:border-[#D4AF6A] hover:!text-[#191512]',
    ghost:
      'border border-transparent bg-transparent text-[#191512] hover:bg-[#191512]/5',
    danger:
      'btn-ink-dark border border-[#8C4716] bg-transparent text-[#8C4716] hover:bg-[#8C4716] hover:text-white',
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
      className={`w-full border border-[#d6d6d0] bg-white px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-[#8f8f89] transition-colors focus:border-[#0a0a0a] focus:outline-none ${className}`}
      {...props}
    />
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`w-full border border-[#d6d6d0] bg-white px-3.5 py-2.5 text-sm text-[#0a0a0a] transition-colors focus:border-[#0a0a0a] focus:outline-none ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full border border-[#d6d6d0] bg-white px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-[#8f8f89] transition-colors focus:border-[#0a0a0a] focus:outline-none ${className}`}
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
  theme,
  index,
}) {
  const { theme: activeTheme } = useTheme();
  const isDark = (theme || activeTheme) === 'dark';
  return (
    <div
      className={`mb-8 flex flex-wrap gap-6 md:mb-12 ${
        align === 'center'
          ? 'flex-col items-center text-center'
          : 'items-end justify-between border-b pb-6 ' + (isDark ? 'border-[#D4AF6A]/20' : 'border-[#E4DACB]')
      }`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p
            className={`eyebrow-label mb-3 ${
              isDark ? 'text-[#D4AF6A]' : 'text-[#8C4716]'
            } ${align === 'center' ? 'justify-center' : ''}`}
          >
            {index && <span className="font-mono tracking-widest opacity-60">{index}</span>}
            <BrandDiamond className="h-1.5 w-1.5" />
            <span>{eyebrow}</span>
          </p>
        )}
        <h2
          className={`font-display text-[2rem] font-normal leading-[1.06] sm:text-4xl md:text-[3.25rem] ${
            isDark ? 'text-[#F5EFE6]' : 'text-[#191512]'
          }`}
          data-lux="heading"
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-3.5 max-w-xl text-sm leading-relaxed md:text-[15px] ${
              isDark ? 'text-[#D6CEC3]' : 'text-[#514940]'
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
