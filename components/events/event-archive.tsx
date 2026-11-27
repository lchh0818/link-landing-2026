import { SectionHeading } from '@/components/ui/section-heading';
import type { EventRecord } from '@/lib/events';
import { EventCard } from './event-card';
import { EventFilter } from './event-filter';
import styles from './events.module.css';

type EventArchiveProps = {
  events: readonly EventRecord[];
  showFilters?: boolean;
};

export function EventArchive({ events, showFilters }: EventArchiveProps) {
  return (
    <section className="section-group section-group-spacious" aria-labelledby="archive-title">
      {showFilters ? (
        <h2 id="archive-title" className="sr-only">지난 행사들</h2>
      ) : (
        <SectionHeading id="archive-title" eyebrow="REVIEW">지난 행사들</SectionHeading>
      )}
      {showFilters ? (
        <EventFilter
          items={events.map((event) => ({
            year: event.year,
            type: event.type,
            card: <EventCard key={event.year} event={event} />,
          }))}
        />
      ) : (
        <ul className={styles.eventGrid} role="list">
          {events.map((event) => <EventCard key={event.year} event={event} />)}
        </ul>
      )}
    </section>
  );
}
