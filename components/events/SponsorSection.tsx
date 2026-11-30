import type { EventSponsorsData } from '@/lib/events';
import { EventSponsors } from './EventSponsors';
import styles from './event-program.module.css';

export function SponsorSection({ year, sponsors, homeReveal, variant, priorYearReference }: {
  year: number;
  sponsors?: EventSponsorsData;
  homeReveal?: boolean;
  variant?: 'about' | 'contact' | 'event';
  priorYearReference?: boolean;
}) {
  if (!sponsors || (!sponsors.event.length && !sponsors.venue.length)) return null;

  return (
    <section className={styles.communityBlock} aria-labelledby="sponsors-title" data-home-reveal={homeReveal ? "" : undefined} data-sponsor-section={variant}>
      <header className={styles.communityHeading}>
        {variant === 'about' ? (
          <h2 id="sponsors-title" lang="en">Link Partners</h2>
        ) : (
          <>
            <p className={homeReveal || variant === 'contact' || variant === 'event' ? 'sr-only' : styles.communityEyebrow} lang="en">SPONSORS</p>
            <h2 id="sponsors-title" data-home-title={homeReveal ? "" : undefined}>함께하는 후원사</h2>
            <p className={styles.sponsorDescription}>{year} Link Demo Day{priorYearReference ? ' 후원 안내 · 전년도 후원사' : '와 함께한 후원사'}</p>
          </>
        )}
      </header>
      <EventSponsors sponsors={sponsors} headingLevel="h3" logoCards={homeReveal || Boolean(variant)} />
    </section>
  );
}
