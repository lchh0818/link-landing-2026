import { EventHero } from '@/components/events/EventHero';
import { EventMotion } from '@/components/events/EventMotion';
import { MainEventSection } from '@/components/events/MainEventSection';
import { PastEventHighlights } from '@/components/events/PastEventHighlights';
import { RouteReady } from '@/components/layout/route-ready';
import { eventRepository } from '@/lib/events';
import { contactCommunityYear } from '@/lib/member-clubs';
import styles from '@/components/events/event-page.module.css';

export const metadata = { title: 'Event', alternates: { canonical: '/event' } };

export default async function EventPage() {
  const [event, archivedCommunity] = await Promise.all([
    eventRepository.getMainEvent(),
    eventRepository.getArchivedEvent(String(contactCommunityYear)),
  ]);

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
