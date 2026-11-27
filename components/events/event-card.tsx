import Image from 'next/image';
import { versionEventImage } from '@/lib/event-image';
import { TransitionLink } from '@/components/layout/transition-link';
import type { EventRecord } from '@/lib/events';
import type { ReviewPhoto } from '@/lib/reviews';
import styles from './events.module.css';

type EventCardProps = {
  event: EventRecord;
  variant?: 'home-review' | 'review';
  previewImage?: string;
  cover?: Pick<ReviewPhoto, 'small' | 'thumbnail'>;
};

const coverSizes = '(max-width: 767px) calc(100vw - 40px), (max-width: 1199px) min(532px, calc((100vw - 92px) / 2)), 340px';

export async function EventCard({ event, variant, previewImage, cover }: EventCardProps) {
  const image = event.image ?? previewImage;
  const photoReview = variant === 'home-review' || variant === 'review';
  const alt = event.image ? `${event.title} 행사 사진` : '';
  return (
    <li data-archive-preview={variant === 'home-review' ? '' : undefined}>
      <TransitionLink href={`/review/${event.year}`} className={photoReview ? styles.eventCard + ' ' + styles.homeReviewCard : styles.eventCard}>
        <div className={styles.eventVisual}>
          {cover ? (
            <div className={styles.homeReviewPhoto}>
              <img src={cover.small.src} srcSet={cover.small.src === cover.thumbnail.src ? undefined : `${cover.small.src} ${cover.small.width}w, ${cover.thumbnail.src} ${cover.thumbnail.width}w`} sizes={coverSizes} width={cover.thumbnail.width} height={cover.thumbnail.height} alt="" loading="lazy" decoding="async" />
            </div>
          ) : image ? (
            photoReview ? (
              <div className={styles.homeReviewPhoto}>
                <Image src={await versionEventImage(image)} alt={alt} fill sizes={coverSizes} />
              </div>
            ) : <img src={image} alt={alt} loading="lazy" />
          ) : (
            <div className={styles.placeholder}>
              <strong>LINK DEMO DAY</strong>
              <p lang="en">Official event photography to be supplied</p>
            </div>
          )}
        </div>
        <div className={styles.eventDetails}>
          {!photoReview && <p className={styles.eventLabel}>
            {event.year} · {event.type === 'demo-day' ? 'DEMO DAY' : 'OTHER EVENT'}
          </p>}
          <h3>{event.title}</h3>
          <p className={styles.eventDescription}>{event.description}</p>
        </div>
      </TransitionLink>
    </li>
  );
}
