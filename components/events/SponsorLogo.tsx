import type { CSSProperties } from 'react';
import type { Sponsor } from '@/lib/events';
import styles from './event-program.module.css';

export function SponsorLogo({ sponsor, club = false, card = false, website, instagram }: {
  sponsor: Sponsor;
  club?: boolean;
  card?: boolean;
  website?: string;
  instagram?: string;
}) {
  const { width, height, scale = 1, offsetX = 0, offsetY = 0 } = sponsor;
  const style = {
    '--logo-width-limit': width === undefined ? undefined : `${width}px`,
    '--logo-height': `${height}px`,
    '--logo-scale': scale,
    '--logo-offset-x': `${offsetX}px`,
    '--logo-offset-y': `${offsetY}px`,
  } as CSSProperties;
  const href = website || instagram;
  const logo = <img className={styles.logoImage} src={sponsor.darkLogo ?? sponsor.logo} alt={sponsor.name} style={style} />;

  return (
    <li className={[styles.logoTile, club && styles.clubTile, card && styles.sponsorLogoCard].filter(Boolean).join(' ')}>
      {href ? (
        <a className={styles.logoLink} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${sponsor.name} ${website ? '홈페이지' : 'Instagram'}`}>
          {logo}
        </a>
      ) : logo}
      {website && instagram && (
        <a className={styles.clubInstagram} href={instagram} target="_blank" rel="noopener noreferrer" aria-label={`${sponsor.name} Instagram`}>
          <img src="/assets/instagram.svg" alt="" width="20" height="20" />
        </a>
      )}
    </li>
  );
}
