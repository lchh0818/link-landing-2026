import { gsap } from 'gsap';

export const INTRO_SESSION_KEY = 'link-home-intro-v1';
export const INTRO_DURATION = 4;
const GLOW_CYCLE = 4;
const ORBIT_CYCLE = 12;

type MotionOptions = {
  shouldPlay: boolean;
  onStart: () => void;
  onPlaying: (playing: boolean) => void;
  setSkip: (callback: (() => void) | null) => void;
};

export function createHomeMotion(root: HTMLElement, options: MotionOptions) {
  const select = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const hero = select('[data-home-hero]');
  const lights = select('[data-home-lights]');
  const lightMotion = window.matchMedia('(max-width: 767px), (prefers-reduced-data: reduce)').matches
    || navigator.hardwareConcurrency <= 4;
  if (lightMotion) hero.dataset.motionDensity = 'lite';
  const dots = [...hero.querySelectorAll('i')].slice(0, lightMotion ? 6 : undefined);
  const tilt = select('[data-home-tilt]');
  const floating = select('[data-home-float]');
  const glow = select('[data-home-glow]');
  const upper = select('[data-logo-upper]');
  const lower = select('[data-logo-lower]');
  const orbit = select<SVGPathElement>('[data-logo-orbit]');
  const outerRing = select('[data-logo-outer]');
  const orb = select<SVGGElement>('[data-logo-orb]');
  const sheen = select('[data-logo-sheen]');
  const content = [...hero.querySelectorAll<HTMLElement>('[data-intro]')];
  const orbitLength = orbit.getTotalLength();
  const orbitSetX = gsap.quickSetter(orb, 'x');
  const orbitSetY = gsap.quickSetter(orb, 'y');
  const position = { phase: 0 };
  const ambientOrbit = { phase: 0 };
  let heroVisible = true;
  let intro: gsap.core.Timeline | undefined;
  let startFrame = 0;
  let finished = !options.shouldPlay;

  const drawOrb = (extraPhase = 0) => {
    const phase = (position.phase + extraPhase + 0.19) % 1;
    const point = orbit.getPointAtLength(phase * orbitLength);
    orbitSetX(point.x - 444);
    orbitSetY(point.y - 326);
  };

  const ambient = gsap.timeline({ paused: true })
    .to(floating, { y: lightMotion ? -4 : -9, duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(glow, { opacity: lightMotion ? 0.46 : 0.7, duration: GLOW_CYCLE / 2, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(lights, { xPercent: lightMotion ? 1 : 4, yPercent: lightMotion ? -1 : -3, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(ambientOrbit, { phase: 1, duration: ORBIT_CYCLE, repeat: -1, ease: 'none', onUpdate: () => drawOrb(ambientOrbit.phase) }, 0);

  if (!lightMotion) ambient.to(sheen, { attr: { x1: 208, x2: 445 }, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0);

  function updateAmbient() {
    ambient.paused(!finished || !heroVisible || document.hidden);
  }

  function complete() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(startFrame);
    options.onStart();
    options.onPlaying(false);
    options.setSkip(null);
    updateAmbient();
  }

  function skipIntro() {
    if (finished) return;
    intro?.progress(1);
    complete();
  }

  function onHeroFocus(event: FocusEvent) {
    if ((event.target as Element).closest('[data-intro]')) skipIntro();
  }

  if (options.shouldPlay) {
    options.onPlaying(true);
    options.setSkip(skipIntro);
    const flash = select('[data-logo-flash]');
    const orbitLines = [orbit, outerRing];
    gsap.set(lights, { opacity: 0.12 });
    gsap.set(dots, { opacity: 0 });
    gsap.set(orbitLines, { opacity: 0, strokeDasharray: orbitLength, strokeDashoffset: orbitLength });
    gsap.set(orb, { opacity: 0 });
    gsap.set(content, { opacity: 0, y: 12 });
    gsap.set(lower, { opacity: 0, x: -122, y: 94, rotation: -14, svgOrigin: '290 250' });
    gsap.set(upper, { opacity: 0, x: 122, y: -94, rotation: 14, svgOrigin: '290 250' });
    drawOrb();

    intro = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onComplete: complete })
      .to(lights, { opacity: 1, duration: 0.5 }, 0)
      .to(dots, { opacity: 0.65, duration: 0.29, stagger: { amount: 0.21 } }, 0)
      .to(upper, { opacity: 1, x: 0, y: 0, rotation: 0, duration: 1.12 }, 0.5)
      .to(lower, { opacity: 1, x: 0, y: 0, rotation: 0, duration: 1.12 }, 0.5)
      .to(flash, { opacity: 0.55, duration: 0.24 }, 1.48)
      .to(orbitLines, { opacity: (index) => index === 0 ? 0.7 : 0.8, strokeDashoffset: 0, duration: 0.94 }, 1.56)
      .to(orb, { opacity: 1, duration: 0.34 }, 1.7)
      .to(position, { phase: 0.085, duration: 0.7, ease: 'none', onUpdate: drawOrb }, 1.8)
      .to(flash, { opacity: 0, duration: 0.64 }, 1.82)
      .to(content[0], { opacity: 1, y: 0, duration: 0.7 }, 2.5)
      .to(content[1], { opacity: 1, y: 0, duration: 0.42 }, 3.2)
      .to(content[2], { opacity: 1, y: 0, duration: 0.35 }, 3.38)
      .to(content[3], { opacity: 1, y: 0, duration: 0.32 }, 3.54)
      .to(content[4], { opacity: 1, y: 0, duration: 0.32 }, INTRO_DURATION - 0.32);
    startFrame = requestAnimationFrame(() => {
      options.onStart();
      intro?.play();
    });
  } else {
    drawOrb();
    updateAmbient();
  }

  const observer = new IntersectionObserver(([entry]) => {
    heroVisible = entry.intersectionRatio >= 0.08;
    if (!heroVisible && entry.boundingClientRect.bottom <= 0) skipIntro();
    updateAmbient();
  }, { threshold: 0.08 });
  observer.observe(hero);
  document.addEventListener('visibilitychange', updateAmbient);
  hero.addEventListener('focusin', onHeroFocus);

  const finePointer = !lightMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const moveX = gsap.quickTo(tilt, 'rotationY', { duration: 0.55, ease: 'power2.out' });
  const moveY = gsap.quickTo(tilt, 'rotationX', { duration: 0.55, ease: 'power2.out' });
  function onPointer(event: PointerEvent) {
    if (!finished || event.pointerType === 'touch') return;
    const { left, top, width, height } = hero.getBoundingClientRect();
    moveX(((event.clientX - left) / width - 0.5) * 8);
    moveY((0.5 - (event.clientY - top) / height) * 6);
  }
  function resetTilt() { moveX(0); moveY(0); }
  if (finePointer) {
    hero.addEventListener('pointermove', onPointer);
    hero.addEventListener('pointerleave', resetTilt);
  }

  createEditorialMotion(root);

  return () => {
    cancelAnimationFrame(startFrame);
    observer.disconnect();
    delete hero.dataset.motionDensity;
    document.removeEventListener('visibilitychange', updateAmbient);
    hero.removeEventListener('focusin', onHeroFocus);
    hero.removeEventListener('pointermove', onPointer);
    hero.removeEventListener('pointerleave', resetTilt);
    options.setSkip(null);
  };
}

export function createEditorialMotion(root: HTMLElement) {
  for (const section of root.querySelectorAll<HTMLElement>('[data-home-reveal]')) {
    const title = section.querySelector('[data-home-title]');
    const cards = [...section.querySelectorAll('[data-home-cards] > li, [data-sponsor-grid] > li')];
    const reveal = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 88%', once: true } })
      .from(section, { y: 14, opacity: 0.72, duration: 0.55, ease: 'power2.out', clearProps: 'transform,opacity' })
      .from(title, { y: 12, duration: 0.55, ease: 'power2.out', clearProps: 'transform' }, 0.05);
    if (cards.length) reveal.from(cards, { opacity: 0.65, y: 14, duration: 0.4, stagger: 0.11, clearProps: 'transform,opacity' }, 0.14);
  }
  for (const art of root.querySelectorAll('[data-home-parallax]')) {
    gsap.fromTo(art, { y: -4 }, { y: 4, ease: 'none', scrollTrigger: { trigger: art.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  }
}
