import { RouteReady } from '@/components/layout/route-ready';
import { Hero } from '@/components/ui/hero';
import { MemberClubs } from '@/components/events/MemberClubs';
import { SponsorSection } from '@/components/events/SponsorSection';
import { SectionHeading } from '@/components/ui/section-heading';
import { eventRepository } from '@/lib/events';
import { contactCommunityYear } from '@/lib/member-clubs';
import { ContactChannels } from './ContactChannels';
import styles from './contact.module.css';

export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const year = contactCommunityYear;
  const event = await eventRepository.getArchivedEvent(String(year));

  return (
    <>
      <RouteReady path="/contact" motion="contact" />
      <Hero
        eyebrow="CONTACT"
        title={<>함께 만드는<br />새로운 연결.</>}
        description="Link와 함께할 파트너를 찾습니다!"
      />
      <section className="section-group" aria-labelledby="get-in-touch-title">
        <SectionHeading id="get-in-touch-title" eyebrow="GET IN TOUCH">협업 및 문의</SectionHeading>
        <ContactChannels />
      </section>
      <div className={styles.community}>
        <MemberClubs year={year} />
        <SponsorSection year={year} sponsors={event?.sponsors} />
      </div>
    </>
  );
}
