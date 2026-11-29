import type { EventSponsorsData } from '@/lib/events';
import { SponsorLogo } from './SponsorLogo';
import styles from './event-program.module.css';

type EventSponsorsProps = {
  sponsors: EventSponsorsData;
  headingLevel: 'h2' | 'h3';
  logoCards?: boolean;
};

export function EventSponsors({ sponsors, headingLevel: Heading, logoCards }: EventSponsorsProps) {
  const groups = [
    { id: 'event-sponsors-title', title: '행사 후원', logos: sponsors.event },
    { id: 'venue-sponsors-title', title: '공간 후원', logos: sponsors.venue },
  ];

  return (
    <div className={`${styles.sponsors} ${styles.logoPanel}`} data-sponsor-panel>
      {groups.filter(({ logos }) => logos.length).map(({ id, title, logos }) => (
        <section className={styles.sponsorGroup} key={id} aria-labelledby={id}>
          <Heading id={id}>{title}</Heading>
          <ul className={styles.logoGrid} role="list" data-sponsor-grid>
            {logos.map((sponsor) => <SponsorLogo key={sponsor.logo} sponsor={sponsor} card={logoCards} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
