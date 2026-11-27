'use client';

import { useState, type ReactNode } from 'react';
import type { EventType } from '@/lib/events';
import styles from './events.module.css';

const categories = [
  { value: 'all', label: 'All Reviews' },
  { value: 'demo-day', label: 'Demo Day' },
  { value: 'other', label: 'Other Events' },
] as const;

type FilterCategory = EventType | 'all';

type FilterItem = {
  year: number;
  type: EventType;
  card: ReactNode;
};

export function EventFilter({ items }: { items: FilterItem[] }) {
  const [category, setCategory] = useState<FilterCategory>('all');
  const [year, setYear] = useState('all');
  const years = [...new Set(items.map((item) => item.year))].sort((a, b) => b - a);
  const results = items.filter(
    (item) => (category === 'all' || item.type === category)
      && (year === 'all' || String(item.year) === year),
  );

  return (
    <>
      <div className={styles.filters}>
        <div className={styles.filterTypes} role="group" aria-label="행사 유형">
          {categories.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
              {label}
            </button>
          ))}
        </div>
        <select value={year} onChange={(event) => setYear(event.target.value)} aria-label="행사 연도">
          <option value="all">All Years</option>
          {years.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <p className="sr-only" role="status">
        {results.length ? `${results.length}개의 행사` : '해당 조건에 맞는 행사가 없습니다.'}
      </p>
      {results.length ? (
        <ul className={styles.eventGrid} role="list">{results.map(({ card }) => card)}</ul>
      ) : (
        <p className={styles.empty}>해당 조건에 맞는 행사가 없습니다.</p>
      )}
    </>
  );
}
