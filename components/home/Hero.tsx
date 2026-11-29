import { DEMO_DAY_REGISTRATION_URL } from '@/lib/site';
import { HeroVideo } from './HeroVideo';
import styles from './hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} data-motion-hero aria-labelledby="home-brand-title">
      <HeroVideo />
      <div className={styles.content}>
        <div className={styles.logoSlot} aria-hidden="true" />
        <p className={styles.eyebrow} lang="en">미래의 창업가를 연결하다.</p>
        <h1 id="home-brand-title" className={styles.title} lang="en">
          <span>Future Innovators</span>
          <span>Linked Together</span>
        </h1>
        <a className={styles.cta} href={DEMO_DAY_REGISTRATION_URL} target="_blank" rel="noopener noreferrer">
          Demo Day 신청하기
        </a>
      </div>
    </section>
  );
}
