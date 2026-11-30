'use client';

import type { ReactNode } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { usePageTransition } from '@/components/layout/page-transition';
import { createEditorialMotion } from './home-motion';
import styles from './immersive-home.module.css';

export function ImmersiveHome({ children, hero }: { children: ReactNode; hero: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { afterReveal } = usePageTransition();

  useLayoutEffect(() => afterReveal(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      createEditorialMotion(element);
    }, element);

    return () => media.revert();
  }), [afterReveal]);

  return (
    <div className={styles.landing} ref={root}>
      {hero}
      {children}
    </div>
  );
}
