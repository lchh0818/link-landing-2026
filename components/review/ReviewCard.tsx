import Image from 'next/image';
import { TransitionLink } from '@/components/layout/transition-link';
import { versionEventImage } from '@/lib/event-image';
import type { ReviewRecord } from '@/lib/reviews';
import styles from './review-card.module.css';

const sizes = '(max-width: 767px) calc(100vw - 42px), (max-width: 1199px) min(530px, calc((100vw - 96px) / 2)), 338px';

export async function ReviewCard({ review, previewImage, headingLevel: Heading = 'h2' }: {
  review: ReviewRecord;
  previewImage?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const { coverImage, slug, title, cardDescription } = review;
  return (
    <li className={styles.item}>
      <TransitionLink className={styles.card} href={`/review/${slug}`}>
        <div className={styles.photo}>
          {previewImage ? (
            <Image src={await versionEventImage(previewImage)} alt="" fill sizes={sizes} />
          ) : coverImage ? (
            <img
              src={coverImage.small.src}
              srcSet={coverImage.small.src === coverImage.thumbnail.src ? undefined : `${coverImage.small.src} ${coverImage.small.width}w, ${coverImage.thumbnail.src} ${coverImage.thumbnail.width}w`}
              sizes={sizes}
              width={coverImage.thumbnail.width}
              height={coverImage.thumbnail.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span className={styles.empty}>행사 사진을 준비 중입니다.</span>
          )}
        </div>
        <div className={styles.details}>
          <Heading>{title}</Heading>
          <p>{cardDescription}</p>
        </div>
      </TransitionLink>
    </li>
  );
}
