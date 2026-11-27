import type { ReactNode } from 'react';
import styles from './ui.module.css';

type SectionHeadingProps = {
  eyebrow: string;
  children: ReactNode;
  id?: string;
  as?: 'h1' | 'h2';
};

export function SectionHeading({ eyebrow, children, id, as: Heading = 'h2' }: SectionHeadingProps) {
  return (
    <div className={styles.sectionHeading}>
      <p className="eyebrow">{eyebrow}</p>
      <Heading id={id}>{children}</Heading>
    </div>
  );
}
