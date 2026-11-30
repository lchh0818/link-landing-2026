import { RouteReady } from '@/components/layout/route-ready';
import { brandAssets } from '@/lib/brand-assets';
import { MemberClubs } from '@/components/events/MemberClubs';
import { SponsorSection } from '@/components/events/SponsorSection';
import { eventRepository } from '@/lib/events';
import { contactCommunityYear, memberClubYears } from '@/lib/member-clubs';
import { ContactChannels } from './ContactChannels';
import styles from './contact.module.css';

export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const [event, archives] = await Promise.all([
    eventRepository.getMainEvent(),
    eventRepository.listArchivedEvents(),
  ]);
  const { year, sponsors } = event;
  const hasClubs = memberClubYears[year]?.clubs.some(club => club.isActive);
  const hasSponsors = Boolean(sponsors?.event.length || sponsors?.venue.length);
  const previous = archives.find(entry => entry.year < year && (entry.sponsors?.event.length || entry.sponsors?.venue.length));

  return (
    <div className={styles.page} data-contact-v2>
      <RouteReady path="/contact" motion="contact" />
      <section className={styles.hero} aria-labelledby="page-title">
        <div className={styles.heroCopy}>
          <h1 id="page-title">함께 만드는<br />새로운 연결.</h1>
          <p>Link와 함께할 파트너를 찾습니다!</p>
        </div>
        <img className={styles.heroLogo} src={brandAssets.dimensional} width={493} height={425} alt="" fetchPriority="high" />
      </section>
      <section className={styles.inquiries} aria-labelledby="get-in-touch-title">
        <h2 id="get-in-touch-title">협업 및 문의</h2>
        <ContactChannels />
      </section>
      <MemberClubs year={hasClubs ? year : contactCommunityYear} referenceForYear={hasClubs ? undefined : year} logoCards />
      <SponsorSection year={year} sponsors={hasSponsors ? sponsors : previous?.sponsors} priorYearReference={!hasSponsors} variant="contact" />
    </div>
  );
}
