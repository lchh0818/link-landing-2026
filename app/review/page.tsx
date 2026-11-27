import { EventCard } from '@/components/events/event-card';
import { RouteReady } from '@/components/layout/route-ready';
import { listReviews } from '@/lib/reviews';
import styles from './review.module.css';

export const metadata = { title: 'Review', alternates: { canonical: '/review' } };

export default async function ReviewPage() {
  const reviews = await listReviews();

  return (
    <div className={styles.page}>
      <RouteReady path="/review" motion="review" />
      <header className={styles.intro} data-review-intro>
        <p className={styles.eyebrow}>PHOTO REVIEW</p>
        <h1>우리가 함께한 순간들</h1>
        <p className={styles.copy}>Link와 함께한 도전과 성장의 순간을 만나보세요.</p>
      </header>
      <ul className={styles.cards} role="list" aria-label="연도별 행사 리뷰">
        {reviews.map(({ slug, event, coverImage }) => (
          <EventCard key={slug} event={event} variant="review" cover={coverImage} />
        ))}
      </ul>
    </div>
  );
}
