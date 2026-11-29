import { eventRepository } from './events';
import generated from './review-images.generated.json';

export type ReviewImage = { src: string; width: number; height: number };
export type ReviewPhoto = {
  id: string;
  alt: string;
  small: ReviewImage;
  thumbnail: ReviewImage;
  image: ReviewImage;
};
type Cover = Pick<ReviewPhoto, 'small' | 'thumbnail'>;
export type ReviewRecord = {
  slug: string;
  year: number;
  title: string;
  description: string;
  cardDescription: string;
  date?: string;
  venue?: string;
  coverImage?: Cover;
  photos: readonly ReviewPhoto[];
};
const images: Record<string, { cover?: Cover; photos: readonly ReviewPhoto[] }> = generated;
const details: Record<string, { date?: string; venue?: string; description: string }> = {
  '2025': {
    date: '2025.12.13',
    venue: 'FRONT1',
    description: '창업과 혁신을 꿈꾸는 청소년들이 한자리에 모였습니다. 프로젝트를 공유하고 서로의 경험을 나누었던 Link Demo Day 2025의 현장을 사진으로 만나보세요.',
  },
  '2024': {
    description: '다양한 학교와 동아리가 함께 만든 데모데이. 아이디어와 경험을 공유했던 Link Demo Day 2024의 순간을 사진으로 만나보세요.',
  },
  '2023': {
    description: 'Link Demo Day 2023의 순간을 사진으로 만나보세요.',
  },
};

export async function listReviews(): Promise<ReviewRecord[]> {
  return [...await eventRepository.listArchivedEvents()].sort((a, b) => b.year - a.year).map((event) => {
    const slug = String(event.year);
    const info = details[slug];
    return {
      slug, year: event.year, title: event.title,
      cardDescription: event.description,
      date: info?.date ?? event.date,
      venue: info?.venue ?? event.location,
      description: info?.description ?? event.description,
      coverImage: images[slug]?.cover ?? images[slug]?.photos[0],
      photos: images[slug]?.photos ?? [],
    };
  });
}
