'use client';

import type { ReactNode } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { usePageTransition } from '@/components/layout/page-transition';
import styles from './event-page.module.css';

export function EventMotion({ children, design }: { children: ReactNode; design?: 'v2' }) {
  const root = useRef<HTMLDivElement>(null);
  const { afterReveal } = usePageTransition();

  useLayoutEffect(() => afterReveal(() => {
    const page = root.current;
    if (!page) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(page);
    media.add('(prefers-reduced-motion: no-preference)', (context) => {
      const find = (selector: string) => page.querySelectorAll<HTMLElement>(selector);
      gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'opacity,transform' } })
        .from(find('[data-event-hero-photo]'), { opacity: 0.35, y: 16, duration: 0.68 }, 0)
        .from(find('[data-event-hero-panel]'), { opacity: 0.4, x: -24, duration: 0.65 }, 0.12)
        .from(find('[data-event-hero-copy]'), { opacity: 0.4, y: 12, duration: 0.46, stagger: 0.11 }, 0.32);

      const groups = [
        { container: 'section[aria-labelledby="event-overview-title"]', items: '' },
        { container: 'section[aria-labelledby="event-schedule-title"]', items: 'ol > li' },
        { container: 'section[aria-labelledby="event-speakers-title"]', items: '[data-event-speaker]' },
        { container: 'section[aria-labelledby="member-clubs-title"]', items: 'ul > li' },
        { container: 'section[aria-labelledby$="sponsors-title"]', items: 'ul > li' },
      ];
      for (const { container, items } of groups) {
        for (const group of find(container)) {
          const targets = items ? [...group.querySelectorAll<HTMLElement>(items)] : [group];
          // A long list reveals items as they approach the viewport; nearby items are staggered.
          if (targets.length > 1) {
            const revealBatch = (batch: Element[]) => context.add(() => gsap.from(batch, {
              opacity: 0.5, y: 14, duration: 0.58, stagger: 0.11,
              ease: 'power2.out', clearProps: 'opacity,transform',
            }));
            ScrollTrigger.batch(targets, {
              start: 'top 92%', once: true, interval: 0.1,
              onEnter: revealBatch,
            });
          } else if (targets.length) {
            gsap.from(targets, {
              opacity: 0.5, y: 14, duration: 0.58, ease: 'power2.out', clearProps: 'opacity,transform',
              scrollTrigger: { trigger: group, start: 'top 90%', once: true },
            });
          }
        }
      }

      for (const image of find('#past-event-highlights img')) {
        gsap.fromTo(image, { y: -5, scale: 1.04 }, {
          y: 5, scale: 1.04, ease: 'none',
          scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        });
      }
    });
    return () => media.revert();
  }), [afterReveal]);

  return <div className={`main-event-page ${styles.page}`} data-event-v2={design ? '' : undefined} ref={root}>{children}</div>;
}
