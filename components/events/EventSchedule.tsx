import type { EventSession } from '@/lib/events';
import styles from './event-program.module.css';

type EventScheduleProps = {
  sessions: readonly EventSession[];
  headingLevel?: 'h2' | 'h3';
};

export function EventSchedule({ sessions, headingLevel: Heading = 'h2' }: EventScheduleProps) {
  const SessionHeading = Heading === 'h2' ? 'h3' : 'h4';
  const ordered = [...sessions].sort((first, second) => first.start.localeCompare(second.start));

  return (
    <section className={styles.block} aria-labelledby="event-schedule-title">
      <Heading id="event-schedule-title" className={styles.heading}>행사 일정</Heading>
      <ol className={styles.schedule} role="list">
        {ordered.map(({ start, end, title, description, mobileDescription, details, speakers }) => (
          <li className={styles.slot} key={`${start}-${title}`}>
            <p className={styles.time}><time dateTime={start}>{start}</time> ~ <time dateTime={end}>{end}</time></p>
            <div className={styles.session}>
              <SessionHeading>{title}</SessionHeading>
              {description && <p className={mobileDescription ? styles.desktopDescription : undefined}>{description}</p>}
              {mobileDescription && <p className={styles.mobileDescription}>{mobileDescription}</p>}
              {details && <p>{details}</p>}
              {!!speakers?.length && (
                <p aria-label="연사">
                  {speakers.map(({ name, affiliation }, index) => (
                    <span key={name}>{index > 0 && ', '}{name}{affiliation && ` (${affiliation})`}</span>
                  ))}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
