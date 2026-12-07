'use client';

import { useEffect } from 'react';

export function ScrollMotion() {
  useEffect(() => {
    const site = document.querySelector('.bixol-site');
    const header = site?.querySelector('.bx-header');
    const main = site?.querySelector('main');
    if (!header || !main) return;

    let disposed = false;
    let media;

    async function setup() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia(site);
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = main.querySelector('.bx-hero');
        gsap.fromTo(hero.querySelector('.bx-slide-copy'), { y: 0 }, {
          y: -72,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 0,
            end: () => `bottom top+=${header.offsetHeight}`,
            scrub: true,
          },
        });

        for (const trigger of site.querySelectorAll('.bx-scroll-heading, .bx-scroll-copy')) {
          const lines = trigger.querySelectorAll('[data-scroll-line]');
          gsap.fromTo(lines.length ? lines : trigger, { y: 72, opacity: 0.12 }, {
            y: 0,
            opacity: 1,
            ease: 'power1.inOut',
            stagger: 0.22,
            scrollTrigger: { trigger, start: 'clamp(top 88%)', end: 'clamp(top 45%)', scrub: true },
          });
        }

        for (const trigger of site.querySelectorAll('.bx-scroll-motion')) {
          gsap.fromTo(trigger, { y: 48 }, {
            y: -34,
            ease: 'none',
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: () => `bottom top+=${header.offsetHeight}`,
              scrub: true,
            },
          });
        }

        // Expanding a services, FAQ or blog panel can move the sections below it.
        let refreshFrame = 0;
        const observer = new ResizeObserver(() => {
          cancelAnimationFrame(refreshFrame);
          refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
        });
        observer.observe(main);
        observer.observe(header);
        return () => {
          observer.disconnect();
          cancelAnimationFrame(refreshFrame);
        };
      });
    }

    setup().catch(error => {
      media?.revert();
      console.error('Could not initialize scroll animations.', error);
    });
    return () => {
      disposed = true;
      media?.revert();
    };
  }, []);

  return null;
}
