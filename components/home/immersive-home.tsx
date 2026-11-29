'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { DEMO_DAY_REGISTRATION_URL } from '@/lib/site';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { ImmersiveLogo } from './immersive-logo';
import { createEditorialMotion, createHomeMotion, INTRO_SESSION_KEY } from './home-motion';
import { usePageTransition } from '@/components/layout/page-transition';
import styles from './immersive-home.module.css';

const particles = [[11,24],[17,59],[26,14],[33,40],[63,16],[72,52],[81,19],[87,40],[92,63],[8,81],[38,76],[70,79],[83,79],[56,9],[23,89],[94,12]];
let introSeen = false;

function hasSeenIntro() {
  try { return introSeen || sessionStorage.getItem(INTRO_SESSION_KEY) === '1'; }
  catch { return introSeen; }
}

function rememberIntro() {
  introSeen = true;
  try { sessionStorage.setItem(INTRO_SESSION_KEY, '1'); } catch { /* Storage may be disabled. */ }
}

export function ImmersiveHome({ children, hero }: { children: ReactNode; hero?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);

  const { afterReveal } = usePageTransition();

  useLayoutEffect(() => afterReveal(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);
    const nav = document.querySelector('body > header');
    const resize = new ResizeObserver(() => {
      if (nav) element.style.setProperty('--landing-nav-height', `${nav.getBoundingClientRect().height}px`);
    });
    if (nav) {
      element.style.setProperty('--landing-nav-height', `${nav.getBoundingClientRect().height}px`);
      resize.observe(nav);
    }

    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      if (!conditions?.motion) {
        setPlaying(false);
        return;
      }
      if (hero) return createEditorialMotion(element);
      return createHomeMotion(element, {
        shouldPlay: !hasSeenIntro(),
        onStart: rememberIntro,
        onPlaying: setPlaying,
        setSkip: (callback) => { skip.current = callback; },
      });
    }, element);

    return () => {
      resize.disconnect();
      media.revert();
      element.style.removeProperty('--landing-nav-height');
    };
  }), [afterReveal, hero]);

  return (
    <div className={styles.landing} ref={root}>
      {hero ?? <section className={styles.hero} aria-labelledby="home-brand-title" data-home-hero>
        <div className={styles.ambient} aria-hidden="true" data-home-lights />
        <div className={styles.particles} aria-hidden="true">
          {particles.map(([x, y], index) => (
            <i key={x} style={{ '--x': `${x}%`, '--y': `${y}%`, '--dot': `${index % 3 + 1}px` } as CSSProperties} />
          ))}
        </div>
        <div className={styles.heroInner}>
          <div className={styles.logoStage}>
            <div className={styles.tilt} data-home-tilt>
              <div className={styles.float} data-home-float>
                <div className={styles.glow} data-home-glow />
                <ImmersiveLogo />
              </div>
            </div>
          </div>
          <div className={styles.headline}>
            <p className={styles.eyebrow} data-intro="tag">CONNECT. CREATE. GROW.</p>
            <h1 id="home-brand-title" data-intro="title" tabIndex={-1}>미래의 창업가를 <span>연결하다</span></h1>
            <p className={styles.subtitle} data-intro="subtitle">새로운 가능성이 만나, 더 큰 변화를 만들어갑니다.</p>
            <a className={styles.primary} href={DEMO_DAY_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" data-intro="cta">Demo Day 신청하기</a>
          </div>
          <a className={styles.scrollCue} href="#explore-link" data-intro="scroll">더 알아보기<span aria-hidden="true">↓</span></a>
        </div>
        {playing && (
          <button className={styles.skip} type="button" onClick={() => {
            skip.current?.();
            root.current?.querySelector<HTMLElement>('#home-brand-title')?.focus({ preventScroll: true });
          }}>Skip Animation</button>
        )}
      </section>}
      {children}
    </div>
  );
}
