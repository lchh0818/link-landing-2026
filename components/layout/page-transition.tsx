'use client';

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import styles from './page-transition.module.css';

const COVER = 0.3;
const REVEAL = 0.35;
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
type Cleanup = void | (() => void);
type Setup = () => Cleanup;
type Flight = {
  from: string;
  href: string;
  mode: 'push' | 'history';
  phase: 'covering' | 'waiting' | 'revealing';
};

const TransitionContext = createContext<{
  navigate: (href: string) => boolean;
  ready: (path: string) => void;
  afterReveal: (setup: Setup) => () => void;
} | null>(null);

export function usePageTransition() {
  const context = useContext(TransitionContext);
  if (!context) throw new Error('Page transition components require PageTransition.');
  return context;
}

export function PageTransition({ header, children, footer }: {
  header: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const main = useRef<HTMLElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const wipeViewport = useRef<HTMLDivElement>(null);
  const committed = useRef(pathname);
  const mounted = useRef('');
  const flight = useRef<Flight | null>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSetups = useRef(new Set<() => void>());

  const clearWatchdog = useCallback(() => {
    if (watchdog.current !== null) clearTimeout(watchdog.current);
    watchdog.current = null;
  }, []);

  const finish = useCallback(() => {
    clearWatchdog();
    timeline.current?.kill();
    timeline.current = null;
    flight.current = null;
    if (wipe.current) {
      wipe.current.dataset.phase = 'idle';
      gsap.set(wipe.current, { clearProps: 'transform,visibility' });
    }
    if (main.current) {
      gsap.set(main.current, { clearProps: 'opacity,transform' });
      main.current.removeAttribute('aria-busy');
    }
    const work = [...pendingSetups.current];
    pendingSetups.current.clear();
    work.forEach((setup) => setup());
  }, [clearWatchdog]);

  const positionWipe = useCallback(() => {
    const header = document.querySelector('body > header');
    wipeViewport.current?.style.setProperty('--wipe-top', `${Math.max(0, header?.getBoundingClientRect().bottom ?? 0)}px`);
  }, []);

  const tryReveal = useCallback(() => {
    const current = flight.current;
    const layer = wipe.current;
    const content = main.current;
    if (!current || !layer || !content || current.phase !== 'waiting') return;
    if (mounted.current !== committed.current || committed.current === current.from) return;

    clearWatchdog();
    current.phase = 'revealing';
    layer.dataset.phase = current.phase;
    if (current.mode === 'push') {
      const hash = new URL(current.href, window.location.href).hash;
      const anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      content.focus({ preventScroll: true });
    }
    positionWipe();
    if (window.matchMedia(MOTION_QUERY).matches) {
      finish();
      return;
    }
    timeline.current = gsap.timeline({ onComplete: finish })
      .to(layer, { xPercent: 100, duration: REVEAL, ease: 'power2.inOut' }, 0)
      .fromTo(content, { opacity: 0.55, y: 12 }, { opacity: 1, y: 0, duration: REVEAL, ease: 'power2.out' }, 0);
  }, [clearWatchdog, finish, positionWipe]);

  const start = useCallback((href: string, mode: Flight['mode']) => {
    const layer = wipe.current;
    const content = main.current;
    if (!layer || !content) return false;
    const motionReduced = window.matchMedia(MOTION_QUERY).matches;
    if (motionReduced && mode === 'push') return false;

    clearWatchdog();
    timeline.current?.kill();
    const current: Flight = { from: committed.current, href, mode, phase: 'covering' };
    flight.current = current;
    content.setAttribute('aria-busy', 'true');
    positionWipe();
    layer.dataset.phase = current.phase;

    const covered = () => {
      if (flight.current !== current) return;
      current.phase = 'waiting';
      layer.dataset.phase = current.phase;
      if (mode === 'push') router.push(current.href, { scroll: false });
      watchdog.current = setTimeout(() => {
        if (flight.current !== current) return;
        if (mode === 'history' || window.location.pathname !== current.from) window.location.reload();
        else window.location.assign(current.href);
      }, 12000);
      tryReveal();
    };

    if (motionReduced) {
      covered();
      return true;
    }
    timeline.current = gsap.timeline({ onComplete: covered })
      .fromTo(layer, { xPercent: -100, visibility: 'visible' }, { xPercent: 0, duration: COVER, ease: 'power2.inOut' }, 0)
      .to(content, { opacity: 0.4, duration: COVER, ease: 'power2.in' }, 0);
    return true;
  }, [clearWatchdog, positionWipe, router, tryReveal]);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return false;
    if (url.pathname === window.location.pathname) return Boolean(flight.current && !url.hash);
    if (flight.current) return true;
    return start(url.pathname + url.search + url.hash, 'push');
  }, [start]);

  const ready = useCallback((path: string) => {
    mounted.current = path;
    tryReveal();
  }, [tryReveal]);

  const afterReveal = useCallback((setup: Setup) => {
    let cleanup: Cleanup;
    const run = () => { cleanup = setup(); };
    if (flight.current) pendingSetups.current.add(run);
    else run();
    return () => {
      pendingSetups.current.delete(run);
      cleanup?.();
    };
  }, []);

  useLayoutEffect(() => {
    committed.current = pathname;
    tryReveal();
  }, [pathname, tryReveal]);

  useLayoutEffect(() => {
    const header = document.querySelector('body > header');
    const resize = new ResizeObserver(positionWipe);
    if (header) resize.observe(header);
    const onScroll = () => { if (flight.current) positionWipe(); };
    const onPop = () => {
      const { pathname: next, search, hash } = window.location;
      if (next !== committed.current) start(next + search + hash, 'history');
    };
    const motion = window.matchMedia(MOTION_QUERY);
    const onMotion = () => {
      if (!motion.matches || !flight.current) return;
      if (flight.current.phase === 'covering') timeline.current?.progress(1);
      else if (flight.current.phase === 'revealing') finish();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    motion.addEventListener('change', onMotion);
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
      motion.removeEventListener('change', onMotion);
    };
  }, [finish, positionWipe, start]);

  useLayoutEffect(() => () => {
    clearWatchdog();
    timeline.current?.kill();
    pendingSetups.current.clear();
  }, [clearWatchdog]);

  const value = useMemo(() => ({ navigate, ready, afterReveal }), [navigate, ready, afterReveal]);
  return (
    <TransitionContext.Provider value={value}>
      {header}
      <main id="main" ref={main} className="container page-content" tabIndex={-1}>{children}</main>
      {footer}
      <div className={styles.wipeViewport} ref={wipeViewport} aria-hidden="true">
        <div className={styles.wipe} data-page-wipe data-phase="idle" ref={wipe} />
      </div>
    </TransitionContext.Provider>
  );
}
