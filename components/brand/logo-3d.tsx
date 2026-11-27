import { brandAssets } from '@/lib/brand-assets';
import styles from './brand.module.css';

export function Logo3D() {
  return (
    <img
      className={styles.logo3D}
      src={brandAssets.dimensional}
      width={493}
      height={425}
      alt=""
      fetchPriority="high"
    />
  );
}
