import type { ReactNode } from 'react';
import { SectionHeading } from '@/components/ui/section-heading';
import styles from './home.module.css';

type AboutSectionProps = {
  eyebrow?: string;
  title?: string;
  paragraphs: readonly string[];
  children?: ReactNode;
};

export function AboutSection({ eyebrow = 'ABOUT US', title = 'We are Link.', paragraphs, children }: AboutSectionProps) {
  return (
    <section className="section-group" aria-labelledby="about-title">
      <SectionHeading id="about-title" eyebrow={eyebrow}>{title}</SectionHeading>
      <div className={styles.aboutCopy}>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      {children}
    </section>
  );
}
