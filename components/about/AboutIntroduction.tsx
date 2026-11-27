import styles from './about-introduction.module.css';

export type IntroductionSection = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
};

export function AboutIntroduction({ sections }: { sections: readonly IntroductionSection[] }) {
  return (
    <div className={styles.grid}>
      {sections.map(({ id, eyebrow, title, body }, index) => (
        <section key={id} className={styles.section} aria-labelledby={id} data-about-block>
          <p className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
          <p className={styles.valueEyebrow} lang="en">{eyebrow}</p>
          <h3 id={id} className={styles.title}>{title}</h3>
          <p className={styles.body}>{body}</p>
        </section>
      ))}
    </div>
  );
}
