import type { EventSponsorsData } from '@/lib/events';
import { EventSponsors } from './EventSponsors';
import styles from './event-program.module.css';

export function SponsorSection({ year, sponsors, homeReveal }: { year: number; sponsors?: EventSponsorsData; homeReveal?: boolean }) {
  if (!sponsors || (!sponsors.event.length && !sponsors.venue.length)) return null;

  return (
    <section className={styles.communityBlock} aria-labelledby="sponsors-title" data-home-reveal={homeReveal ? "" : undefined}>
      <header className={styles.communityHeading}>
        <p className={styles.communityEyebrow} lang="en">SPONSORS</p>
        <h2 id="sponsors-title" data-home-title={homeReveal ? "" : undefined}>함께하는 후원사</h2>
        <p className={styles.sponsorDescription}>{year} Link Demo Day와 함께한 후원사</p>
      </header>
      <EventSponsors sponsors={sponsors} headingLevel="h3" />
    </section>
  );
}
