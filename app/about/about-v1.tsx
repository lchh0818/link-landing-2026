import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { AboutIntroduction, type IntroductionSection } from '@/components/about/AboutIntroduction';
import { AboutMotion } from '@/components/about/AboutMotion';
import { GroupPhotoCarousel } from '@/components/about/GroupPhotoCarousel';
import { groupPhotos } from '@/components/about/group-photos';
import { RouteReady } from '@/components/layout/route-ready';
import { Button } from '@/components/ui/button';
import { DEMO_DAY_REGISTRATION_URL } from '@/lib/site';
import styles from '@/components/about/about-introduction.module.css';

export const metadata = { title: 'About' };

export const introductionSections = [
  {
    id: 'who-we-are',
    eyebrow: 'WHO WE ARE',
    title: '가능성을 연결하다.',
    body: 'Link는 창업과 혁신을 꿈꾸는 청소년들이 서로의 가능성을 발견하고 함께 성장하는 청소년 창업 네트워크입니다. 학교와 지역의 경계를 넘어 아이디어와 경험을 나누며 더 넓은 가능성을 만들어갑니다.',
  },
  {
    id: 'mission',
    eyebrow: 'OUR MISSION',
    title: '기술과 아이디어로 세상을 변화시키다.',
    body: '우리는 창업을 사회의 문제를 발견하고 더 나은 해결책을 제시하는 과정으로 바라봅니다. 기술과 창의성을 바탕으로 청소년들이 사회적 가치를 실현할 수 있는 환경을 만들어갑니다.',
  },
  {
    id: 'vision',
    eyebrow: 'OUR VISION',
    title: '새로운 창업 생태계를 만들다.',
    body: 'Link는 일회성 교류를 넘어 지속 가능한 청소년 창업 생태계를 지향합니다. 서로 다른 경험과 전문성을 가진 청소년들이 협력하고 새로운 도전을 이어갈 수 있는 문화를 만들어갑니다.',
  },
  {
    id: 'values',
    eyebrow: 'OUR VALUES',
    title: '함께 성장하며 변화를 이끌다.',
    body: 'Connect. Create. Grow. 서로의 가능성을 연결하고, 아이디어를 가치로 전환하며, 경험과 지식을 나눕니다. 개인의 작은 도전이 사회의 긍정적인 변화로 이어질 수 있다고 믿습니다.',
  },
] satisfies readonly IntroductionSection[];

export default async function AboutV1() {
  const [first, ...rest] = await Promise.all(groupPhotos.map(async (photo) => ({
    ...photo,
    available: await stat(join(process.cwd(), 'public', photo.src.slice(1)))
      .then((file) => file.isFile() && file.size > 0, () => false),
  })));

  return (
    <AboutMotion>
      <RouteReady path="/about" />
      <header className={styles.intro}>
        <p className={styles.eyebrow} lang="en" data-about-intro>ABOUT LINK</p>
        <h1 data-about-intro>가능성을 연결하는 사람들.</h1>
        <div className={styles.introCopy}>
          <p data-about-paragraph>Link는 창업과 혁신을 꿈꾸는 청소년들을 연결하고, 지속 가능한 청소년 창업 생태계를 만들어가는 청소년 주도 단체입니다.</p>
          <p data-about-paragraph>학교와 분야의 경계를 넘어 아이디어와 경험을 공유하며, 개인의 작은 도전이 사회의 긍정적인 변화로 이어질 수 있는 환경을 만들어갑니다.</p>
        </div>
      </header>
      <GroupPhotoCarousel photos={[first, ...rest]} />
      <section className={styles.direction} aria-labelledby="about-direction-title">
        <div className={styles.directionHeading} data-about-direction>
          <p className={styles.eyebrow} lang="en">OUR DIRECTION</p>
          <h2 id="about-direction-title">Link가 만들어가는 변화</h2>
        </div>
        <AboutIntroduction sections={introductionSections} />
      </section>
      <div className={styles.action}><Button href={DEMO_DAY_REGISTRATION_URL} newTab>Demo Day 신청하기</Button></div>
    </AboutMotion>
  );
}
