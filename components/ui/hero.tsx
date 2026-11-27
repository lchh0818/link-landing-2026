import type { ReactNode } from 'react';
import { Logo3D } from '@/components/brand/logo-3d';
import styles from './ui.module.css';

type HeroProps = {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
  home?: boolean;
};

export function Hero({ eyebrow, title, description, children, home }: HeroProps) {
  return (
    <section className={home ? `${styles.hero} ${styles.homeHero}` : styles.hero} aria-labelledby="page-title">
      <div className={styles.heroCopy}>
        <p className={`eyebrow ${styles.heroEyebrow}`}>{eyebrow}</p>
        <h1 id="page-title" className={home ? styles.homeTitle : undefined}>{title}</h1>
        <p className={styles.heroDescription}>{description}</p>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
      <div className={styles.heroVisual}><Logo3D /></div>
    </section>
  );
}
