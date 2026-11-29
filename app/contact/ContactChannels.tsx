import type { ReactNode } from 'react';
import { contactInfo } from '@/lib/contact-info';
import styles from './contact.module.css';

function Channel({ kind, label, children }: { kind: 'mail' | 'instagram'; label: string; children: ReactNode }) {
  return (
    <li className={styles.channel}>
      <span className={styles.channelIcon} data-icon={kind} aria-hidden="true" />
      <div className={styles.channelText}>
        <h3 lang="en">{label}</h3>
        {children}
      </div>
    </li>
  );
}

export function ContactChannels() {
  const { email, instagram } = contactInfo;

  return (
    <ul className={styles.channels} role="list">
      <Channel kind="mail" label="Email">
        {email ? <a href={`mailto:${email}`}>{email}</a> : <p>공식 이메일 주소 입력 예정</p>}
      </Channel>
      <Channel kind="instagram" label="Instagram">
        {instagram.url ? (
          <a href={instagram.url} target="_blank" rel="noopener noreferrer">@{instagram.username}</a>
        ) : <p>공식 인스타그램 계정 입력 예정</p>}
      </Channel>
    </ul>
  );
}
