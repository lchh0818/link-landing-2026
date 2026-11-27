import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';

export function ContactSection() {
  return (
    <section className="section-group section-group-spacious" aria-labelledby="contact-title">
      <SectionHeading id="contact-title" eyebrow="CONTACT">
        <span className="accent">Link</span>와 함께 할 파트너를 찾습니다!
      </SectionHeading>
      <div><Button href="/contact">Contact Us</Button></div>
    </section>
  );
}
