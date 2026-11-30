import { EventHero } from '@/components/events/EventHero';
import { EventMotion } from '@/components/events/EventMotion';
import { MainEventSection } from '@/components/events/MainEventSection';
import { PastEventHighlights } from '@/components/events/PastEventHighlights';
import { RouteReady } from '@/components/layout/route-ready';
import { eventRepository } from '@/lib/events';
import styles from '@/components/events/event-page.module.css';

export const metadata = { title: 'Event', alternates: { canonical: '/event' } };

export default async function EventPage() {
  const [event, archives] = await Promise.all([
    eventRepository.getMainEvent(),
    eventRepository.listArchivedEvents(),
  ]);
  const archivedCommunity = archives.find(({ sponsors }) => sponsors?.event.length || sponsors?.venue.length);

  return (
    <EventMotion design="v2">
      <RouteReady path="/event" />
      <EventHero event={event} design="v2" />
      <div className={styles.content}>
        <MainEventSection event={event} design="v2" archivedCommunity={archivedCommunity} />
        <PastEventHighlights />
      </div>
    </EventMotion>
  );
}
