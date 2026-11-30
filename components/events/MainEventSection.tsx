import type { EventRecord } from '@/lib/events';
import { memberClubYears } from '@/lib/member-clubs';
import { EventOverview } from './EventOverview';
import { EventSchedule } from './EventSchedule';
import { EventSponsors } from './EventSponsors';
import { MemberClubs } from './MemberClubs';
import { SpeakerSection } from './SpeakerSection';
import { SponsorSection } from './SponsorSection';
import styles from './event-program.module.css';

export function MainEventSection({ event, design, archivedCommunity }: {
  event: EventRecord;
  design?: 'v2';
  archivedCommunity?: EventRecord;
}) {
  const { schedule, sponsors } = event;
  const hasSponsors = sponsors && (sponsors.event.length > 0 || sponsors.venue.length > 0);
  const hasClubs = memberClubYears[event.year]?.clubs.some(club => club.isActive);
  const clubYear = hasClubs ? event.year : archivedCommunity?.year ?? event.year;
  const archivedSponsors = archivedCommunity?.sponsors;

  return (
    <section id="event-info" className={`${styles.eventProgram} ${styles.eventDetails}`} aria-labelledby="event-overview-title">
      <EventOverview event={event} />
      {!!schedule?.length && <EventSchedule sessions={schedule} />}
      <SpeakerSection sessions={schedule} design={design} />
      <MemberClubs year={clubYear} logoCards={Boolean(design)} />
      {design ? (
        <SponsorSection
          year={hasSponsors ? event.year : archivedCommunity?.year ?? event.year}
          sponsors={hasSponsors ? sponsors : archivedSponsors}
          variant="event"
        />
      ) : hasSponsors && <EventSponsors sponsors={sponsors} headingLevel="h2" />}
    </section>
  );
}
