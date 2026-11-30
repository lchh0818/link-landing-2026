'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from 'react';
import type { GroupPhoto } from './group-photos';
import styles from './group-photo-carousel.module.css';

const AUTOPLAY_INTERVAL = 2000;
const LOOP_RESET_FALLBACK = 550;
const SWIPE_DISTANCE = 40;
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeToMotion(notify: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

function subscribeToVisibility(notify: () => void) {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
}

type Photo = GroupPhoto & { available: boolean };

export function GroupPhotoCarousel({ photos, variant }: {
  photos: readonly [Photo, ...Photo[]];
  variant?: 'about-v2';
}) {
  const count = photos.length;
  const [track, setTrack] = useState({ index: 1, instant: true });
  const [playOverride, setPlayOverride] = useState<boolean | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set());
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
  const visible = useSyncExternalStore(subscribeToVisibility, () => !document.hidden, () => false);
  const playing = playOverride ?? !reducedMotion;
  const isAutoplaying = playing && visible && count > 1 && !dragging && !hovered && !focused;
  const looping = track.index === 0 || track.index === count + 1;
  const activeIndex = (track.index - 1 + count) % count;

  const move = useCallback((getIndex: (current: number) => number) => {
    setTrack((current) => {
      if (current.index === 0 || current.index === count + 1 || count < 2) return current;

      const index = getIndex(current.index);
      if (index === current.index) return current;

      return {
        index: reducedMotion ? ((index - 1 + count) % count) + 1 : index,
        instant: reducedMotion,
      };
    });
  }, [count, reducedMotion]);

  const resetLoop = useCallback(() => {
    // Move from the duplicate to the identical real slide with the transition disabled.
    setTrack((current) => {
      if (current.index === 0) return { index: count, instant: true };
      if (current.index === count + 1) return { index: 1, instant: true };
      return current;
    });
  }, [count]);

  useEffect(() => {
    if (!isAutoplaying) return;

    const timer = window.setTimeout(() => move((current) => current + 1), AUTOPLAY_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [isAutoplaying, move, activeIndex]);

  useEffect(() => {
    if (!looping) return;

    const timer = window.setTimeout(resetLoop, reducedMotion ? 0 : LOOP_RESET_FALLBACK);
    return () => window.clearTimeout(timer);
  }, [looping, reducedMotion, resetLoop]);

  function selectPhoto(index: number) {
    const destination = index + 1;
    move((current) => {
      if (current === count && destination === 1) return count + 1;
      if (current === 1 && destination === count) return 0;
      return destination;
    });
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || looping || count < 2) return;

    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function dragSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId || reducedMotion) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const limit = event.currentTarget.clientWidth;
    setDragOffset(Math.abs(dx) > Math.abs(dy) ? Math.max(-limit, Math.min(limit, dx)) : 0);
  }

  function cancelSwipe() {
    gesture.current = null;
    setDragging(false);
    setDragOffset(0);
    if (!reducedMotion) setTrack((current) => current.instant ? { ...current, instant: false } : current);
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;

    cancelSwipe();
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      move((current) => current + (dx < 0 ? 1 : -1));
    }
  }

  const slides = [
    { photo: photos[count - 1], index: count - 1, duplicate: 'before' },
    ...photos.map((photo, index) => ({ photo, index, duplicate: null })),
    { photo: photos[0], index: 0, duplicate: 'after' },
  ];

  return (
    <section
      className={styles.carousel}
      data-carousel-variant={variant}
      aria-label="Link 단체 사진"
      aria-roledescription="캐러셀"
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      <div
        className={styles.viewport}
        data-dragging={dragging}
        onPointerDown={startSwipe}
        onPointerMove={dragSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={cancelSwipe}
        onLostPointerCapture={() => { if (gesture.current) cancelSwipe(); }}
      >
        <div
          className={styles.track}
          data-instant={track.instant}
          style={{ transform: `translateX(calc(-${track.index * 100}% + ${dragOffset}px))` }}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === 'transform' && looping) {
              resetLoop();
            }
          }}
        >
          {slides.map(({ photo, index, duplicate }) => (
            <div
              key={duplicate ?? photo.src}
              className={styles.slide}
              role="group"
              aria-roledescription="슬라이드"
              aria-label={`${index + 1} / ${count}`}
              aria-hidden={Boolean(duplicate) || index !== activeIndex}
              style={{ backgroundColor: photo.placeholderColor }}
            >
              {photo.available && !failedImages.has(photo.src) ? (
                <Image
                  src={photo.src}
                  unoptimized
                  alt={duplicate ? '' : photo.alt}
                  fill
                  className={styles.photo}
                  style={{ objectPosition: photo.objectPosition }}
                  loading="eager"
                  fetchPriority={index === 0 && !duplicate ? 'high' : undefined}
                  draggable={false}
                  onError={() => setFailedImages((current) => new Set(current).add(photo.src))}
                />
              ) : (
                <div className={styles.placeholder}>
                  <svg viewBox="0 0 44 44" width={44} height={44} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round">
                    <rect x={5.5} y={5.5} width={33} height={33} rx={3.67} />
                    <circle cx={15.6} cy={15.6} r={2.75} />
                    <path d="m7.3 37 21-21 10.2 10.2" />
                  </svg>
                  <p className={styles.placeholderName} lang="en">{photo.label}</p>
                  <p>단체 사진 삽입 예정</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <div className={styles.dots} role="group" aria-label="사진 선택">
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              aria-label={`단체 사진 ${index + 1} 보기`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={styles.dot}
              onClick={() => selectPhoto(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className={styles.playback}
          aria-label={playing ? '자동 재생 일시 정지' : '자동 재생 시작'}
          onClick={() => setPlayOverride(!playing)}
        >
          {playing && variant === 'about-v2' ? <img src="/assets/about/pause.svg" alt="" /> : <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            {playing ? (
              <path d="M9 5h2v14H9zm4 0h2v14h-2z" fill="currentColor" />
            ) : (
              <path d="m9 5 10 7-10 7z" fill="currentColor" />
            )}
          </svg>}
        </button>
      </div>
      <p className="sr-only" aria-live={isAutoplaying ? 'off' : 'polite'}>
        {count}장 중 {activeIndex + 1}번째 단체 사진
      </p>
    </section>
  );
}
