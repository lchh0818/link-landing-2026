'use client';

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';

const REVEAL = 0.15;
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
type Cleanup = void | (() => void);
type Setup = () => Cleanup;
type Flight = {
  from: string;
  href: string;
  mode: 'push' | 'history';
  phase: 'waiting' | 'revealing';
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
    if (main.current) {
      gsap.set(main.current, { clearProps: 'opacity' });
      main.current.removeAttribute('aria-busy');
    }
    const work = [...pendingSetups.current];
    pendingSetups.current.clear();
    work.forEach((setup) => setup());
  }, [clearWatchdog]);

  const tryReveal = useCallback(() => {
    const current = flight.current;
    const content = main.current;
    if (!current || !content || current.phase !== 'waiting') return;
    if (mounted.current !== committed.current || committed.current === current.from) return;

    clearWatchdog();
    current.phase = 'revealing';
    if (current.mode === 'push') {
      const hash = new URL(current.href, window.location.href).hash;
      const anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      content.focus({ preventScroll: true });
    }
    if (window.matchMedia(MOTION_QUERY).matches) {
      finish();
      return;
    }
    timeline.current = gsap.timeline({ onComplete: finish })
      .fromTo(content, { opacity: 0.86 }, { opacity: 1, duration: REVEAL, ease: 'power1.out' });
  }, [clearWatchdog, finish]);

  const start = useCallback((href: string, mode: Flight['mode']) => {
    const content = main.current;
    if (!content) return false;
    const motionReduced = window.matchMedia(MOTION_QUERY).matches;
    if (motionReduced && mode === 'push') return false;

    clearWatchdog();
    timeline.current?.kill();
    const current: Flight = { from: committed.current, href, mode, phase: 'waiting' };
    flight.current = current;
    content.setAttribute('aria-busy', 'true');
    if (mode === 'push') router.push(current.href, { scroll: false });
    watchdog.current = setTimeout(() => {
      if (flight.current !== current) return;
      if (mode === 'history' || window.location.pathname !== current.from) window.location.reload();
      else window.location.assign(current.href);
    }, 12000);
    tryReveal();
    return true;
  }, [clearWatchdog, router, tryReveal]);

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
    const onPop = () => {
      const { pathname: next, search, hash } = window.location;
      if (next !== committed.current) start(next + search + hash, 'history');
    };
    const motion = window.matchMedia(MOTION_QUERY);
    const onMotion = () => {
      if (!motion.matches || !flight.current) return;
      if (flight.current.phase === 'revealing') finish();
    };

    window.addEventListener('popstate', onPop);
    motion.addEventListener('change', onMotion);
    return () => {
      window.removeEventListener('popstate', onPop);
      motion.removeEventListener('change', onMotion);
    };
  }, [finish, start]);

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
    </TransitionContext.Provider>
  );
}
