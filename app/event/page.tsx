import { EventHero } from '@/components/events/EventHero';
import { EventMotion } from '@/components/events/EventMotion';
import { MainEventSection } from '@/components/events/MainEventSection';
import { PastEventHighlights } from '@/components/events/PastEventHighlights';
import { RouteReady } from '@/components/layout/route-ready';
import { eventRepository } from '@/lib/events';
import styles from '@/components/events/event-page.module.css';

export const metadata = { title: 'Event', alternates: { canonical: '/event' } };

export default async function EventPage() {
  const event = await eventRepository.getMainEvent();

  return (
    <EventMotion>
      <RouteReady path="/event" />
      <EventHero event={event} />
      <div className={styles.content}>
        <MainEventSection event={event} />
        <PastEventHighlights />
      </div>
    </EventMotion>
  );
}
