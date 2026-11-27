'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { usePageTransition } from './page-transition';

type RouteMotion = 'review' | 'review-detail' | 'contact';

const targets: Record<RouteMotion, readonly string[]> = {
  review: ['[data-review-intro] > *', 'main ul[role="list"] > li'],
  'review-detail': ['[data-review-intro] > *', '[data-review-gallery]'],
  contact: [
    '#page-title',
    'section[aria-labelledby="get-in-touch-title"]',
    '[data-club-grid] > li',
    'section[aria-labelledby="event-sponsors-title"] li',
    'section[aria-labelledby="venue-sponsors-title"] li',
  ],
};

function revealRoute(motion: RouteMotion) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    for (const selector of targets[motion]) {
      const elements = [...document.querySelectorAll<HTMLElement>(selector)];
      const first = elements[0];
      if (!first) continue;
      gsap.from(elements, {
        opacity: 0.45, y: 14, duration: 0.48, stagger: 0.09, ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: first, start: 'top 90%', once: true },
      });
    }
  });
  return () => media.revert();
}

export function RouteReady({ path, motion }: { path?: string; motion?: RouteMotion }) {
  const pathname = usePathname();
  const { ready, afterReveal } = usePageTransition();

  useLayoutEffect(() => {
    ready(path ?? pathname);
  }, [path, pathname, ready]);

  useLayoutEffect(() => {
    if (motion) return afterReveal(() => revealRoute(motion));
  }, [motion, afterReveal]);

  return null;
}
