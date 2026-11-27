'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { usePathname } from 'next/navigation';
import { TransitionLink } from './transition-link';
import styles from './layout.module.css';

type NavigationItem = { href: string; label: string };

export function SiteNavigation({ items }: { items: readonly NavigationItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close();
    };
    desktop.addEventListener('change', close);
    window.addEventListener('popstate', close);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      desktop.removeEventListener('change', close);
      window.removeEventListener('popstate', close);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  function selectLink(event: MouseEvent<HTMLAnchorElement>) {
    if (!open || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
    setOpen(false);
    toggle.current?.focus();
  }

  useLayoutEffect(() => {
    const list = menu.current;
    const line = indicator.current;
    if (!list || !line) return;
    const active = list.querySelector<HTMLElement>('a[aria-current]');
    if (!active) {
      line.dataset.active = 'false';
      return;
    }

    const update = () => {
      const container = list.getBoundingClientRect();
      const link = active.getBoundingClientRect();
      line.style.setProperty('--underline-x', `${link.left - container.left}px`);
      line.style.setProperty('--underline-y', `${link.bottom - container.top}px`);
      line.style.setProperty('--underline-width', `${link.width}px`);
      line.dataset.active = 'true';
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(list);
    for (const link of list.querySelectorAll('a')) resize.observe(link);
    return () => resize.disconnect();
  }, [pathname]);

  return (
    <nav className={styles.navigation} ref={nav} aria-label="? ??" onKeyDown={(event) => {
      if (!open) return;
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      // Some WebKit keyboard settings skip anchors in the native Tab order.
      const stops = [toggle.current, ...(menu.current?.querySelectorAll('a') ?? [])];
      const current = stops.indexOf(document.activeElement as HTMLAnchorElement);
      const next = stops[current + (event.shiftKey ? -1 : 1)];
      if (current >= 0 && next) {
        event.preventDefault();
        next.focus();
      }
    }} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        ref={toggle}
        type="button"
        className={styles.menuToggle}
        aria-label={open ? '?? ??' : '?? ??'}
        aria-expanded={open}
        aria-controls="primary-navigation"
        onClick={() => setOpen(!open)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      <ul id="primary-navigation" className={styles.nav} ref={menu} data-open={open}>
        {items.map(({ href, label }) => {
          const current = pathname === href ? 'page' : pathname.startsWith(href + '/') ? 'location' : undefined;
          return (
            <li key={href}>
              <TransitionLink href={href} aria-current={current} onClick={selectLink}>{label}</TransitionLink>
            </li>
          );
        })}
        <li className={styles.navMarker} aria-hidden="true"><span ref={indicator} /></li>
      </ul>
    </nav>
  );
}
