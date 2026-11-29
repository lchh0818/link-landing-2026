import { TransitionLink } from '@/components/layout/transition-link';
import type { EventRecord } from '@/lib/events';
import styles from './events.module.css';

export function EventCard({ event }: { event: EventRecord }) {
  return (
    <li>
      <TransitionLink href={`/review/${event.year}`} className={styles.eventCard}>
        <div className={styles.eventVisual}>
          {event.image ? (
            <img src={event.image} alt={`${event.title} 행사 사진`} loading="lazy" />
          ) : (
            <div className={styles.placeholder}>
              <strong>LINK DEMO DAY</strong>
              <p lang="en">Official event photography to be supplied</p>
            </div>
          )}
        </div>
        <div className={styles.eventDetails}>
          <p className={styles.eventLabel}>
            {event.year} · {event.type === 'demo-day' ? 'DEMO DAY' : 'OTHER EVENT'}
          </p>
          <h3>{event.title}</h3>
          <p className={styles.eventDescription}>{event.description}</p>
        </div>
      </TransitionLink>
    </li>
  );
}
