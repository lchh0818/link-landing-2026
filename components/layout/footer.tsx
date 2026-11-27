import { MainLogo } from '@/components/brand/main-logo';
import { Container } from '@/components/ui/container';
import { contactInfo } from '@/lib/contact-info';
import { TransitionLink } from './transition-link';
import styles from './layout.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <Container className={styles.footerInner}>
        <MainLogo footer />
        <div className={styles.footerInfo}>
          <div className={styles.socialLinks}>
            <TransitionLink href={contactInfo.email ? `mailto:${contactInfo.email}` : '/contact'} aria-label="이메일 문의">
              <span className={styles.emailIcon} aria-hidden="true" />
            </TransitionLink>
            <TransitionLink href={contactInfo.instagram.url || '/contact'} aria-label="인스타그램 정보">
              <span className={styles.instagramIcon} aria-hidden="true" />
            </TransitionLink>
          </div>
          <p>Copyright © 2023–2026 Link All rights reserved.</p>
          <p>Developed by <a className={styles.developerLink} href="https://github.com/lchh0818">ChanHyeok Lee</a></p>
        </div>
      </Container>
    </footer>
  );
}
