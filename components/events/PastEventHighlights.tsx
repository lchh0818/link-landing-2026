import Image from 'next/image';
import { versionEventImage } from '@/lib/event-image';
import { SectionHeading } from '@/components/ui/section-heading';
import styles from './past-event-highlights.module.css';

type Highlight = {
  title: string;
  accent: string;
  description: string;
  image: string;
  imageAlt: string;
};

const highlights: readonly Highlight[] = [
  {
    title: '미래의 창업가를 연결하다',
    accent: '연결',
    description: '약 150명가량의 미래의 창업가들이 모여, 다양한 경험과 비전을 공유하고, 서로 네트워킹하는 시간을 보낼 수 있었습니다.',
    image: '/images/past-events/link.png',
    imageAlt: 'Link Demo Day 참가자',
  },
  {
    title: '다양한 동아리의 만남',
    accent: '만남',
    description: '한국디지털미디어고등학교를 중심으로 6개의 학교에서 총 10곳의 동아리가 참가하여, 서로의 활동을 공유하였습니다.',
    image: '/images/past-events/club.jpg',
    imageAlt: 'Link Demo Day에 참여한 동아리',
  },
  {
    title: '창업가 졸업생을 만나다',
    accent: '만나다',
    description: '현업에 종사하시는 졸업생 연사를 초청하여 생생한 창업 경험 이야기를 나누었습니다.',
    image: '/images/past-events/speaker.jpg',
    imageAlt: 'Link Demo Day에서 발표하는 졸업생 연사',
  },
];

export async function PastEventHighlights() {
  const photos = await Promise.all(highlights.map(async (highlight) => ({
    ...highlight,
    image: await versionEventImage(highlight.image),
  })));
  return (
    <section id="past-event-highlights" className={styles.highlights} aria-labelledby="past-event-title">
      <SectionHeading id="past-event-title" eyebrow="Link Demo Day">지난 행사</SectionHeading>
      <div className={styles.rows}>
        {photos.map(({ title, accent, description, image, imageAlt }) => {
          const [start, end] = title.split(accent);
          return (
            <article className={styles.row} key={image}>
              <div className={styles.copy}>
                <h3>{start}<span className="accent">{accent}</span>{end}</h3>
                <p>{description}</p>
              </div>
              <div className={styles.photo}>
                <Image src={image} alt={imageAlt} fill sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1256px) 50vw, 524px" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
