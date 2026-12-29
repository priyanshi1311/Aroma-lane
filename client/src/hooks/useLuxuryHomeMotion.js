import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Refined architectural scroll choreography using GSAP ScrollTrigger.
 * Targets data-lux attributes inside rootRef; respects prefers-reduced-motion.
 */
export default function useLuxuryHomeMotion(rootRef, ready) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const ease = 'power3.out';

      gsap.set(root.querySelectorAll('[data-lux="section"]'), { autoAlpha: 0, y: 48 });
      gsap.set(root.querySelectorAll('[data-lux="stagger"] > *'), { autoAlpha: 0, y: 40 });
      gsap.set(root.querySelectorAll('[data-lux="clip"]'), { clipPath: 'inset(10% 0% 10% 0%)' });
      gsap.set(root.querySelectorAll('[data-lux="stories"] > *'), { autoAlpha: 0, y: 20, scale: 0.92 });
      gsap.set(root.querySelectorAll('[data-lux="heading"]'), { autoAlpha: 0, y: 28 });
      gsap.set(root.querySelectorAll('[data-lux="rule"]'), { scaleX: 0, transformOrigin: 'left center', autoAlpha: 0 });
      gsap.set(root.querySelectorAll('[data-lux="promo-copy"]'), { autoAlpha: 0, y: 36 });

      // Sections
      root.querySelectorAll('[data-lux="section"]').forEach((section) => {
        gsap.to(section, {
          autoAlpha: 1,
          y: 0,
          duration: 1.05,
          ease,
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        });
      });

      // Headings
      root.querySelectorAll('[data-lux="heading"]').forEach((el) => {
        gsap.to(el, {
          autoAlpha: 1,
          y: 0,
          duration: 1.0,
          ease,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        });
      });

      // Staggered grids
      root.querySelectorAll('[data-lux="stagger"]').forEach((group) => {
        if (!group.children.length) return;
        gsap.to(group.children, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.08,
          ease,
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            toggleActions: 'play none none none',
          },
        });
      });

      // Clean curtain clip reveals
      root.querySelectorAll('[data-lux="clip"]').forEach((el) => {
        gsap.to(el, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        });
      });

      // Subtle parallax media
      root.querySelectorAll('[data-lux="parallax"]').forEach((el) => {
        const speed = Number(el.dataset.speed || 12);
        gsap.fromTo(
          el,
          { yPercent: -speed * 0.35 },
          {
            yPercent: speed * 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      });

      // Story rings cascade
      const stories = root.querySelector('[data-lux="stories"]');
      if (stories) {
        gsap.to(stories.children, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.07,
          ease,
          scrollTrigger: {
            trigger: stories,
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        });
      }

      // Promo band
      root.querySelectorAll('[data-lux="promo"]').forEach((promo) => {
        const img = promo.querySelector('[data-lux="promo-media"]');
        const copy = promo.querySelector('[data-lux="promo-copy"]');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.22 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: promo,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.4,
              },
            }
          );
        }
        if (copy) {
          gsap.to(copy, {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            ease,
            scrollTrigger: {
              trigger: promo,
              start: 'top 76%',
              toggleActions: 'play none none none',
            },
          });
        }
      });

      // Quote cards
      root.querySelectorAll('[data-lux="quotes"] > *').forEach((q, i) => {
        gsap.fromTo(
          q,
          { y: 36, autoAlpha: 0, rotateX: 6 },
          {
            y: 0,
            autoAlpha: 1,
            rotateX: 0,
            duration: 0.95,
            delay: i * 0.09,
            ease,
            scrollTrigger: {
              trigger: q.parentElement,
              start: 'top 84%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      // Hairline rules
      root.querySelectorAll('[data-lux="rule"]').forEach((rule) => {
        gsap.to(rule, {
          scaleX: 1,
          autoAlpha: 1,
          duration: 1.0,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: rule,
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        });
      });
    }, root);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [rootRef, ready]);
}
