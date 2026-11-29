import { memberClubYears } from '@/lib/member-clubs';
import { SponsorLogo } from './SponsorLogo';
import styles from './event-program.module.css';

export function MemberClubs({ year, logoCards, referenceForYear }: { year: number; logoCards?: boolean; referenceForYear?: number }) {
  const participation = memberClubYears[year];
  const clubs = (participation?.clubs ?? []).filter((club) => club.isActive)
    .sort((first, second) => first.displayOrder - second.displayOrder);
  if (!clubs.length) return null;

  const schools = [...new Set([
    ...(participation?.schools ?? []),
    ...clubs.flatMap((club) => club.school ? [club.school] : []),
  ])];

  return (
    <section className={styles.communityBlock} aria-labelledby="member-clubs-title">
      <header className={styles.communityHeading}>
        <p className={styles.communityEyebrow} lang="en">MEMBER CLUBS</p>
        <h2 id="member-clubs-title">함께하는 동아리</h2>
        <p>{referenceForYear ? `${referenceForYear}년 참가 안내 · 전년도 참여 ` : `${year}년 Link와 함께하는 `}{schools.length ? `${schools.length}개 학교, ` : ''}{clubs.length}개 동아리</p>
        {!!schools.length && <p className={styles.schools}>{schools.join(' · ')}</p>}
      </header>
      <ul className={`${styles.logoGrid} ${styles.logoPanel}`} role="list" data-club-grid>
        {clubs.map((club) => (
          <SponsorLogo key={club.id} sponsor={club} club card={logoCards} website={club.website} instagram={club.instagram} />
        ))}
      </ul>
    </section>
  );
}
