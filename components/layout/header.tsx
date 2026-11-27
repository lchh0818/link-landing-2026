import { SiteNavigation } from './site-navigation';
import { MainLogo } from '@/components/brand/main-logo';
import { Container } from '@/components/ui/container';
import { navigation } from '@/lib/site';
import styles from './layout.module.css';

export function Header() {
  return (
    <header className={styles.headerBar}>
      <Container className={styles.header}>
        <MainLogo />
        <SiteNavigation items={navigation} />
      </Container>
    </header>
  );
}
