import Image from 'next/image';
import { GroupPhotoCarousel } from '@/components/about/GroupPhotoCarousel';
import { groupPhotos } from '@/components/about/group-photos';
import { SponsorSection } from '@/components/events/SponsorSection';
import { RouteReady } from '@/components/layout/route-ready';
import { TransitionLink } from '@/components/layout/transition-link';
import { eventRepository } from '@/lib/events';
import { contactCommunityYear } from '@/lib/member-clubs';
import { DEMO_DAY_REGISTRATION_URL } from '@/lib/site';
import { introductionSections } from './introduction-content';
import styles from '@/components/about/about-v2.module.css';

export const metadata = { title: 'About' };

const [firstPhoto, ...remainingPhotos] = groupPhotos;
const photos = [
  { ...firstPhoto, available: true },
  ...remainingPhotos.map(photo => ({ ...photo, available: true })),
] as const;

const values = [
  { icon: 'connection', lines: ['가능성을', '연결하다.'] },
  { icon: 'mission', lines: ['기술과 아이디어로', '세상을 변화시키다.'] },
  { icon: 'vision', lines: ['새로운 창업 생태계를', '만들다.'] },
  { icon: 'growth', lines: ['함께 성장하며', '변화를 이끌다.'] },
];

const numbers = [
  { value: 6, label: '참여 학교' },
  { value: 10, label: '참여 동아리' },
  { value: 150, label: '2025년 참가 규모(내외)' },
  { value: 3, label: '행사 기록 연도' },
];

export default async function AboutPage() {
  const event = await eventRepository.getArchivedEvent(String(contactCommunityYear));

  return (
    <div className={styles.page} data-about-v2>
      <RouteReady path="/about" />
      <section className={styles.intro} aria-labelledby="about-link-title">
        <h1 id="about-link-title" lang="en">About Link</h1>
        <p className={styles.lead}>
          창업과 혁신을 꿈꾸는<br />
          청소년들을 연결하는<br />
          Link를 소개합니다
        </p>
        <a className={`${styles.cta} ${styles.register}`} href={DEMO_DAY_REGISTRATION_URL} target="_blank" rel="noopener noreferrer">
          Demo Day 신청하기
        </a>
        <GroupPhotoCarousel photos={photos} variant="about-v2" />
      </section>

      <section className={styles.prose} aria-label="Link 소개 본문">
        <div>
          <p>Link는 창업과 혁신을 꿈꾸는 청소년들을 연결하고, 지속 가능한 청소년 창업 생태계를 만들어가는 청소년 주도 단체입니다.</p>
          <p>학교와 분야의 경계를 넘어 아이디어와 경험을 공유하며, 개인의 작은 도전이 사회의 긍정적인 변화로 이어질 수 있는 환경을 만들어갑니다.</p>
          {introductionSections.slice(0, 3).map(({ id, body }) => <p key={id}>{body}</p>)}
        </div>
      </section>

      <section className={styles.values} aria-label="Link가 만들어가는 변화">
        {introductionSections.map(({ id, body }, index) => (
          <article className={styles.value} key={id} aria-labelledby={id}>
            <div className={styles.valueIcon}>
              <img src={`/assets/about/${values[index].icon}.svg`} alt="" />
            </div>
            <h2 id={id}>{values[index].lines[0]}<br />{values[index].lines[1]}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>

      <section className={styles.demo} aria-labelledby="about-demo-title">
        <div className={styles.demoCopy}>
          <h2 id="about-demo-title" lang="en">Link Demo Day</h2>
          <p>미래의 창업가를 연결하다</p>
          <TransitionLink className={`${styles.cta} ${styles.eventLink}`} href="/event">행사 자세히 보기</TransitionLink>
        </div>
        <div className={styles.demoPhoto}>
          <Image src="/images/past-events/link.png" alt="Link Demo Day 행사 참가자 단체 사진" fill sizes="(max-width: 767px) 100vw, 57vw" />
        </div>
      </section>

      <section className={styles.numbers} aria-labelledby="about-numbers-title">
        <h2 id="about-numbers-title" lang="en">Link in Numbers</h2>
        <dl>
          {numbers.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className={styles.partners}>
        <SponsorSection year={contactCommunityYear} sponsors={event?.sponsors} variant="about" />
      </div>
    </div>
  );
}
