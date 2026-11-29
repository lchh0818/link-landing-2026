import Image from 'next/image';
import { versionEventImage } from '@/lib/event-image';
import { DEMO_DAY_REGISTRATION_URL } from '@/lib/site';
import type { EventRecord } from '@/lib/events';
import styles from './event-page.module.css';

export async function EventHero({ event, design }: { event: EventRecord; design?: 'v2' }) {
  const hero = event.hero;
  if (!hero) return null;

  return (
    <section className={styles.hero} aria-labelledby="event-hero-title">
      <div className={styles.heroPhoto} data-event-hero-photo>
        <Image
          src={await versionEventImage(hero.image)}
          alt={hero.imageAlt}
          fill
          preload
          sizes={design ? '(max-width: 767px) calc(100vw - 40px), (max-width: 1920px) 63vw, 1214px' : '(max-width: 767px) 100vw, (max-width: 1440px) 70vw, 910px'}
        />
      </div>
      <div className={styles.heroPanel} data-event-hero-panel>
        <h1 id="event-hero-title" data-event-hero-copy><span className={styles.heroTitle}>{hero.title}</span><br />{event.year}</h1>
        <p data-event-hero-copy>{hero.description}</p>
        <a className={styles.registration} href={DEMO_DAY_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" data-event-hero-copy>
          참가 신청하기
        </a>
      </div>
    </section>
  );
}
