import { TransitionLink } from '@/components/layout/transition-link';
import type { ReactNode } from 'react';
import styles from './ui.module.css';

export function Button({ href, children, newTab }: { href: string; children: ReactNode; newTab?: boolean }) {
  const Element = newTab ? 'a' : TransitionLink;
  return (
    <Element className={styles.button} href={href} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>
      {children}
      <img src="/assets/arrow.svg" width={20} height={20} alt="" />
    </Element>
  );
}
