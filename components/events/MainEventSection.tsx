import type { EventRecord } from '@/lib/events';
import { EventOverview } from './EventOverview';
import { EventSchedule } from './EventSchedule';
import { EventSponsors } from './EventSponsors';
import { MemberClubs } from './MemberClubs';
import { SpeakerSection } from './SpeakerSection';
import styles from './event-program.module.css';

export function MainEventSection({ event }: { event: EventRecord }) {
  const { schedule, sponsors } = event;

  return (
    <section id="event-info" className={`${styles.eventProgram} ${styles.eventDetails}`} aria-labelledby="event-overview-title">
      <EventOverview event={event} />
      {!!schedule?.length && <EventSchedule sessions={schedule} />}
      <SpeakerSection sessions={schedule} />
      <MemberClubs year={event.year} />
      {sponsors && (sponsors.event.length > 0 || sponsors.venue.length > 0) && <EventSponsors sponsors={sponsors} headingLevel="h2" />}
    </section>
  );
}
