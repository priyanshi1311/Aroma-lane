import { useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Enlarged 3D tilt perfume showcase card paired with a floating 3D zoomed macro detail card.
 * Shared across Home, Collection, and Brand hero sections.
 */
export default function HeroShowcaseMedia({
  image,
  alt = 'Signature Perfume',
  badge = 'Atelier Edition',
  edition = 'AROMA LANE',
  href,
  isDark = true,
  animKey = 'static',
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  if (!image) return null;

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 10 });
    setGlare({ x: (px + 0.5) * 100, y: (py + 0.5) * 100, opacity: 1 });
  }

  const DetailTag = href ? Link : 'div';
  const detailProps = href
    ? { to: href, 'aria-label': `Zoomed 3D view of ${alt}` }
    : {};

  return (
    <div
      className="relative mx-auto mb-6 w-full max-w-[290px] sm:mb-0 sm:max-w-[430px] lg:max-w-[500px]"
      style={{ perspective: '1200px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setTilt({ x: 0, y: 0 });
        setGlare((g) => ({ ...g, opacity: 0 }));
      }}
    >
      {/* Pulsing golden & amber ambient halos */}
      <div
        aria-hidden="true"
        className="float-subtle pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-[#D4AF6A]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="float-subtle pointer-events-none absolute -bottom-8 -left-6 h-44 w-44 rounded-full bg-[#8C4716]/20 blur-3xl"
        style={{ animationDelay: '1.8s' }}
      />
      <div
        aria-hidden="true"
        className="orbit-slow pointer-events-none absolute -inset-3 rounded-[28px] border border-dashed border-[#D4AF6A]/30"
      />

      <div
        className={`relative rounded-2xl border p-2.5 transition-transform duration-300 ease-out sm:p-3 ${
          isDark
            ? 'border-[#D4AF6A]/30 bg-[#191512]/75 shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-md'
            : 'border-[#E4DACB] bg-white/85 shadow-[0_24px_60px_rgba(25,21,18,0.12)] backdrop-blur-md'
        }`}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          key={`sheen-${animKey}`}
          className={`perfume-sheen perfume-sheen-active relative aspect-[4/4.2] w-full overflow-hidden rounded-xl ${
            isDark ? 'bg-[#12100E]' : 'bg-[#F7F2EA]'
          }`}
        >
          <img
            key={`img-${animKey}`}
            src={image}
            alt={alt}
            className={`hero-ken h-full w-full object-cover ${
              isDark ? 'brightness-[0.9] contrast-[1.06]' : ''
            }`}
            draggable={false}
          />
          {badge && (
            <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-[#D4AF6A]/40 bg-[#12100E]/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F5EFE6] backdrop-blur-md">
              {badge}
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: glare.opacity,
              background: `radial-gradient(circle 220px at ${glare.x}% ${glare.y}%, rgba(255, 240, 212, 0.26), transparent 70%)`,
            }}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${
              isDark
                ? 'bg-gradient-to-t from-[#12100E]/55 via-transparent to-[#12100E]/15 shadow-[inset_0_0_40px_rgba(18,16,14,0.45)]'
                : 'bg-gradient-to-t from-[#F7F2EA]/35 via-transparent to-[#F7F2EA]/10 shadow-[inset_0_0_28px_rgba(247,242,234,0.45)]'
            }`}
          />
        </div>

        <div
          className={`mt-2.5 flex items-center justify-end gap-3 pl-24 text-[10px] uppercase tracking-[0.2em] sm:pl-44 ${
            isDark ? 'text-[#D4AF6A]/85' : 'text-[#6E6357]'
          }`}
        >
          <span className="truncate">{edition}</span>
          <span className="hidden sm:inline">Authentic & Sealed</span>
        </div>
      </div>

      {/* Enlarged 3D Floating Macro Detail Card */}
      <DetailTag
        {...detailProps}
        className={`group absolute -bottom-5 -left-3 z-20 block h-24 w-24 overflow-hidden rounded-2xl border-2 p-1 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:scale-105 sm:-bottom-8 sm:-left-8 sm:h-44 sm:w-44 sm:p-1.5 md:-left-14 md:h-52 md:w-52 ${
          isDark
            ? 'border-[#D4AF6A]/75 bg-[#12100E]/90 shadow-[0_32px_70px_rgba(0,0,0,0.85)] ring-1 ring-inset ring-white/20'
            : 'border-[#D4AF6A]/85 bg-white/95 shadow-[0_28px_60px_rgba(25,21,18,0.28)] ring-1 ring-inset ring-white/60'
        }`}
        style={{
          transform: `perspective(900px) rotateX(${tilt.x * 1.35}deg) rotateY(${tilt.y * 1.35 - 6}deg) translateZ(42px)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-xl">
          <img
            key={`zoom-${animKey}`}
            src={image}
            alt=""
            className="h-full w-full scale-[2.25] object-cover transition-transform duration-700 group-hover:scale-[2.45]"
            draggable={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
          />
          <span className="absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-full border border-[#E0BC80]/45 bg-[#0E0C0A]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFF9F0] shadow-md backdrop-blur-sm">
            <span>Detail 3D</span>
            <span>↗</span>
          </span>
        </div>
      </DetailTag>
    </div>
  );
}
