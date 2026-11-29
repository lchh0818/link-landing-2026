import { notFound } from 'next/navigation';
import { RouteReady } from '@/components/layout/route-ready';
import { TransitionLink } from '@/components/layout/transition-link';
import { ReviewGallery } from '@/components/review/ReviewGallery';
import { listReviews } from '@/lib/reviews';
import styles from '../review.module.css';

type ReviewDetailProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listReviews()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ReviewDetailProps) {
  const { slug } = await params;
  const review = (await listReviews()).find((item) => item.slug === slug);
  return review
    ? { title: review.title, alternates: { canonical: `/review/${slug}` } }
    : { title: 'Review' };
}

export default async function ReviewDetail({ params }: ReviewDetailProps) {
  const { slug } = await params;
  const review = (await listReviews()).find((item) => item.slug === slug);
  if (!review) notFound();

  return (
    <div className={`${styles.page} ${styles.detail}`} data-review-v2>
      <RouteReady path={`/review/${slug}`} motion="review-detail" />
      <header className={styles.intro} data-review-intro>
        <TransitionLink className={styles.back} href="/review">← Back to Review</TransitionLink>
        <p className={styles.eyebrow}>{review.year} · PHOTO REVIEW</p>
        <h1>{review.title}</h1>
        {(review.date || review.venue) && <p className={styles.meta}>{[review.date, review.venue].filter(Boolean).join(' · ')}</p>}
        <p className={styles.copy}>{review.description}</p>
      </header>
      <ReviewGallery photos={review.photos} title={review.title} />
      <TransitionLink className={`${styles.back} ${styles.returnLink}`} href="/review"><span aria-hidden="true">←</span> Review 목록으로 돌아가기</TransitionLink>
    </div>
  );
}
