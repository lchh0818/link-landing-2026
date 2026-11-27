import { TransitionLink } from '@/components/layout/transition-link';
import { RouteReady } from '@/components/layout/route-ready';
import { SponsorSection } from '@/components/events/SponsorSection';
import { contactCommunityYear } from '@/lib/member-clubs';
import { EventCard } from '@/components/events/event-card';
import { ImmersiveHome } from '@/components/home/immersive-home';
import styles from '@/components/home/immersive-home.module.css';
import { eventRepository } from '@/lib/events';
import { listReviews } from '@/lib/reviews';

const archivePreviews: Readonly<Record<number, string>> = {
  2025: '/images/past-events/link.png',
  2024: '/images/archive/link-2024.jpeg',
};

export default async function HomePage() {
  const [mainEvent, reviews, communityEvent] = await Promise.all([
    eventRepository.getMainEvent(),
    listReviews(),
    eventRepository.getArchivedEvent(String(contactCommunityYear)),
  ]);

  return (
    <ImmersiveHome>
      <RouteReady path="/" />
      <div className={styles.editorial}>
        <section id="explore-link" className={styles.upcoming} aria-labelledby="upcoming-title" data-home-reveal>
          <div className={styles.poster} aria-hidden="true">
            <div data-home-parallax className={styles.posterArt}>
              <span>LINK<br />DEMO DAY<br /><em>{mainEvent.year}</em></span>
            </div>
          </div>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>UPCOMING EVENT</p>
            <h2 id="upcoming-title" data-home-title>{mainEvent.title}</h2>
            <p>청소년 창업가들의 아이디어와 도전이 만나는 무대. 행사에 대한 자세한 정보는 Event에서 확인하세요.</p>
            <TransitionLink className={styles.primary} href="/event">Event <span aria-hidden="true">↗</span></TransitionLink>
          </div>
        </section>

        <section className={styles.copy} aria-labelledby="about-title" data-home-reveal>
          <p className={styles.eyebrow}>ABOUT LINK</p>
          <h2 id="about-title" className={styles.brandStatement} data-home-title>서로의 가능성을 발견하고,<br />함께 미래를 만들어갑니다.</h2>
          <p>Link는 창업과 혁신을 꿈꾸는 청소년들을 연결하고, 지속 가능한 청소년 창업 생태계를 만들어가는 청소년 주도 단체입니다.</p>
          <TransitionLink className={styles.textLink} href="/about">About Link <span aria-hidden="true">↗</span></TransitionLink>
        </section>

        <section className={styles.copy} aria-labelledby="archive-title" data-home-reveal>
          <p className={styles.eyebrow}>REVIEW</p>
          <h2 id="archive-title" data-home-title>우리가 함께한 순간들</h2>
          <ul className={styles.archive} role="list" data-home-cards>
            {reviews.map(({ event, coverImage }) => (
              <EventCard key={event.year} event={event} variant="home-review" previewImage={archivePreviews[event.year]} cover={archivePreviews[event.year] ? undefined : coverImage} />
            ))}
          </ul>
          <TransitionLink className={styles.textLink} href="/review">View all reviews <span aria-hidden="true">↗</span></TransitionLink>
        </section>

        <SponsorSection year={contactCommunityYear} sponsors={communityEvent?.sponsors} homeReveal />

        <section className={styles.copy} aria-labelledby="contact-title" data-home-reveal>
          <p className={styles.eyebrow}>CONTACT</p>
          <h2 id="contact-title" data-home-title>Link와 함께할 파트너를 찾습니다.</h2>
          <TransitionLink className={styles.textLink} href="/contact">Contact Us <span aria-hidden="true">↗</span></TransitionLink>
        </section>
      </div>
    </ImmersiveHome>
  );
}
