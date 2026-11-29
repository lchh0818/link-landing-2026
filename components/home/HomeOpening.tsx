'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function HomeOpening() {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const hero = marker.current?.closest<HTMLElement>('[data-motion-hero]');
    if (hero?.dataset.opening !== 'primed') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      delete hero.dataset.opening;
      return;
    }

    const find = (selector: string) => hero.querySelector<HTMLElement>(selector);
    const art = find('[data-video-status]');
    const stage = find('[data-opening-stage]');
    const logo = find('[data-opening-logo]');
    const reflection = find('[data-opening-reflection]');
    const tagline = find('[data-opening-tagline]');
    const eyebrow = find('[data-opening-reveal="eyebrow"]');
    const signature = find('[data-opening-reveal="signature"]');
    const first = find('[data-opening-reveal="title-first"]');
    const second = find('[data-opening-reveal="title-second"]');
    const cta = find('[data-opening-reveal="cta"]');
    const header = document.querySelector<HTMLElement>('body > header');

    if (!art || !stage || !logo || !reflection || !tagline || !eyebrow || !signature || !first || !second || !cta || !header) {
      delete hero.dataset.opening;
      return;
    }

    const context = gsap.context(() => {}, hero);
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      delete hero!.dataset.opening;
      context.revert();
    }
    const onMotionChange = () => { if (motion.matches) finish(); };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && (hero.contains(event.target) || header.contains(event.target))) finish();
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') finish(); };
    motion.addEventListener('change', onMotionChange);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('keydown', onKeyDown);

    try {
      context.add(() => {
        gsap.set([art, tagline, eyebrow, signature, first, second, cta, header], { opacity: 0 });
        gsap.set(stage, { opacity: 1 });
        gsap.set(logo, { opacity: 0, scale: 0.88 });
        gsap.set(reflection, { xPercent: -125 });
        gsap.set([tagline, eyebrow, signature], { y: 18 });
        gsap.set([first, second], { yPercent: 105 });
        gsap.set(cta, { y: 16, scale: 0.97 });
        gsap.set(header, { y: -9 });
        hero.dataset.opening = 'running';

        gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish })
          .to(logo, { opacity: 1, scale: 1, duration: 0.8 }, 0)
          .to(art, { opacity: 1, duration: 0.9, ease: 'power2.inOut' }, 0.8)
          .to(stage, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, 0.8)
          .to(reflection, { xPercent: 125, duration: 0.8, ease: 'power2.inOut' }, 0.8)
          .to(logo, { opacity: 0, scale: 1.025, duration: 0.55, ease: 'power2.in' }, 1.15)
          .to(tagline, { opacity: 1, y: 0, duration: 0.8 }, 1.7)
          .to(tagline, { opacity: 0, y: -8, duration: 0.34, ease: 'power2.in' }, 2.53)
          .to(eyebrow, { opacity: 1, y: 0, duration: 0.48 }, 2.69)
          .to(signature, { opacity: 1, y: 0, duration: 0.48 }, 2.8)
          .to(first, { opacity: 1, yPercent: 0, duration: 0.9 }, 2.3)
          .to(second, { opacity: 1, yPercent: 0, duration: 0.9 }, 2.9)
          .to(cta, { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 3.6)
          .to(header, { opacity: 1, y: 0, duration: 0.8 }, 3.8);
      });
    } catch {
      finish();
    }

    return () => {
      motion.removeEventListener('change', onMotionChange);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('keydown', onKeyDown);
      context.revert();
      // React's development effect replay can prime the same document mount again.
      if (!done) hero.dataset.opening = 'primed';
    };
  }, []);

  return <span hidden ref={marker} />;
}
