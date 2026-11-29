import Image from 'next/image';
import { versionEventImage } from '@/lib/event-image';
import type { EventSession, EventSpeaker } from '@/lib/events';
import styles from './event-page.module.css';

async function SpeakerCard({ speaker, session, design }: { speaker: EventSpeaker; session: string; design?: 'v2' }) {
  return (
    <li className={styles.speakerCard} data-event-speaker>
      <article className={styles.speakerFront}>
        <div className={styles.portrait}>
          {speaker.image ? (
            <Image src={await versionEventImage(speaker.image)} alt={speaker.name} fill sizes="(max-width: 767px) 90vw, 268px" />
          ) : (
            <div className={styles.portraitPlaceholder}>
              {design ? <img src="/assets/event/speaker-placeholder.svg" alt="" /> : (
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="4" y="5" width="28" height="26" rx="2" />
                <circle cx="13" cy="13" r="3" />
                <path d="m5 27 8-8 5 5 6-7 7 8" />
              </svg>
              )}
              <p>연사 사진 삽입 예정</p>
            </div>
          )}
        </div>
        <div className={styles.speakerInfo}>
          <p className={styles.speakerSession}>{session}</p>
          <h3>{speaker.name}</h3>
          {speaker.affiliation && <p className={styles.affiliation}>{speaker.affiliation}</p>}
          <div className={styles.topic}>
            <p lang="en">SESSION TOPIC</p>
            <p className={styles.topicTitle}>{speaker.topic ?? '발표 주제 추후 공개'}</p>
            {speaker.description && <p className={styles.topicDescription}>{speaker.description}</p>}
          </div>
        </div>
      </article>
    </li>
  );
}

export function SpeakerSection({ sessions, design }: {
  sessions?: readonly EventSession[];
  design?: 'v2';
}) {
  const speakers = (sessions ?? []).flatMap(({ title, speakers }) => (speakers ?? []).map((speaker) => ({ speaker, session: title })));
  if (!speakers.length) return null;

  return (
    <section className={styles.speakers} aria-labelledby="event-speakers-title">
      <div className={styles.speakerHeading}>
        <p lang="en">SPEAKERS</p>
        <h2 id="event-speakers-title">연사 소개</h2>
      </div>
      <ul className={styles.speakerList} role="list">
        {speakers.map(({ speaker, session }) => <SpeakerCard key={`${session}-${speaker.name}`} speaker={speaker} session={session} design={design} />)}
      </ul>
    </section>
  );
}
