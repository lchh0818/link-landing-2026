import type { ReactNode } from 'react';
import { contactInfo } from '@/lib/contact-info';
import styles from './contact.module.css';

function Channel({ kind, label, children }: { kind: 'mail' | 'instagram' | 'phone'; label: string; children: ReactNode }) {
  return (
    <li className={styles.channel}>
      {kind === 'phone' ? (
        <svg className={styles.channelIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3a1 1 0 0 0-.7-.95l-4-1.3a1 1 0 0 0-1 .24l-1.5 1.5a13 13 0 0 1-6.3-6.3L9 8.7a1 1 0 0 0 .24-1l-1.3-4A1 1 0 0 0 7 3Z" />
        </svg>
      ) : <span className={styles.channelIcon} data-icon={kind} aria-hidden="true" />}
      <div className={styles.channelText}>
        <h3 lang="en">{label}</h3>
        {children}
      </div>
    </li>
  );
}

export function ContactChannels() {
  const { email, instagram, phones } = contactInfo;
  const verifiedPhones = phones.flatMap(({ name, role, number }) => {
    const dial = number.replace(/[\s().-]/g, '');
    return name.trim() && /^\+?\d{7,15}$/.test(dial) ? [{ name, role, number, dial }] : [];
  });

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
