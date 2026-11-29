import { HERO_LOGO } from './hero-config';
import styles from './hero.module.css';

export function HeroFallback() {
  return (
    <>
      <div className={styles.staticLight} />
      <img className={styles.fallbackLogo} src={HERO_LOGO} alt="" width={278.4} height={240} fetchPriority="high" />
    </>
  );
}
