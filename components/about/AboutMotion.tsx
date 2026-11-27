'use client';

import type { ReactNode } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { usePageTransition } from '@/components/layout/page-transition';
import styles from './about-introduction.module.css';

export function AboutMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  const { afterReveal } = usePageTransition();

  useLayoutEffect(() => afterReveal(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia(element);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const target = (selector: string) => element.querySelectorAll(selector);
      gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'opacity,transform' } })
        .from(target('[data-about-intro]'), { opacity: 0.35, y: 14, duration: 0.5, stagger: 0.07 })
        .from(target('[data-about-paragraph]'), { opacity: 0.35, y: 12, duration: 0.45, stagger: 0.1 }, 0.22);

      const heading = target('[data-about-direction]');
      gsap.from(heading, {
        opacity: 0.4, y: 16, duration: 0.5, ease: 'power2.out', clearProps: 'opacity,transform',
        scrollTrigger: { trigger: heading[0], start: 'top 88%', once: true },
      });

      const blocks = target('[data-about-block]');
      gsap.from(blocks, {
        opacity: 0.25, y: 12, duration: 0.5, stagger: 0.1, ease: 'power2.out', clearProps: 'opacity,transform',
        scrollTrigger: { trigger: blocks[0]?.parentElement, start: 'top 86%', once: true },
      });
    });

    return () => media.revert();
  }), [afterReveal]);

  return <div className={styles.aboutPage} ref={root}>{children}</div>;
}
