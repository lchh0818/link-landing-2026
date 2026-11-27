import type { EventRecord } from '@/lib/events';
import styles from './event-program.module.css';

type EventOverviewProps = {
  event: EventRecord;
  headingLevel?: 'h2' | 'h3';
};

export function EventOverview({ event, headingLevel: Heading = 'h2' }: EventOverviewProps) {
  const rows = [
    { label: '행사명', value: event.overviewName ?? event.title },
    { label: '행사 인원', value: event.attendance },
    { label: '행사 장소', value: event.location },
    { label: '행사 일시', value: event.date },
  ];

  return (
    <section className={styles.block} aria-labelledby="event-overview-title">
      <Heading id="event-overview-title" className={styles.heading}>행사 소개</Heading>
      <table className={styles.overview} aria-labelledby="event-overview-title">
        <tbody>
          {rows.filter(({ value }) => value).map(({ label, value }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
