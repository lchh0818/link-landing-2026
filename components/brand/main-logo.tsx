import { TransitionLink } from '@/components/layout/transition-link';
import { brandAssets } from '@/lib/brand-assets';
import styles from './brand.module.css';

export function MainLogo({ footer = false }: { footer?: boolean }) {
  return (
    <TransitionLink href="/" className={footer ? styles.footerLogo : styles.logo} aria-label="Link 홈">
      <img src={footer ? brandAssets.darkMark : brandAssets.mark} width={40} height={40} alt="" />
      <span>Link</span>
    </TransitionLink>
  );
}
