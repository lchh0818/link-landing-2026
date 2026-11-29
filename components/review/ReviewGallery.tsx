'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { ReviewPhoto } from '@/lib/reviews';
import styles from '@/app/review/review.module.css';

const thumbnailSizes = '(max-width: 767px) calc((100vw - 56px) / 2), (max-width: 1199px) calc((100vw - 100px) / 3), 260px';
const thumbnailLimit = 20;

export function ReviewGallery({ photos, title }: { photos: readonly ReviewPhoto[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const active = index === null ? null : photos[index];
  const open = active !== null;

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!open || !modal) return;
    const trigger = opener.current;
    const body = document.body;
    const scroll = { x: window.scrollX, y: window.scrollY };
    const original = { position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right };
    Object.assign(body.style, { position: 'fixed', top: `-${scroll.y}px`, left: `-${scroll.x}px`, right: '0' });
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
      modal.close();
      Object.assign(body.style, original);
      window.scrollTo({ left: scroll.x, top: scroll.y, behavior: 'instant' });
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (index === null || photos.length < 2 || closing) return;
    const adjacent = new Set([photos[(index + 1) % photos.length], photos[(index + photos.length - 1) % photos.length]]);
    for (const photo of adjacent) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = photo.image.src;
    }
  }, [index, photos, closing]);

  function move(step: number) {
    if (!closing && photos.length > 1) setIndex(current => current === null ? null : (current + step + photos.length) % photos.length);
  }

  function close() {
    if (closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIndex(null);
      return;
    }
    setClosing(true);
    timer.current = setTimeout(() => {
      setIndex(null);
      setClosing(false);
    }, 180);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key !== 'Tab') return;
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (!buttons.length) return;
    event.preventDefault();
    buttons[(index + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length]?.focus();
  }

  return (
    <section className={styles.gallery} aria-labelledby="review-gallery-title" data-review-gallery>
      <div className={styles.galleryHeader}>
        <h2 id="review-gallery-title">Photo Gallery</h2>
        <p>{photos.length > thumbnailLimit ? `${thumbnailLimit} / ${photos.length}` : photos.length} {photos.length === 1 ? 'Photo' : 'Photos'}</p>
      </div>
      {photos.length ? (
        <ul className={styles.photos} role="list">
          {photos.slice(0, thumbnailLimit).map((photo, position) => (
            <li key={photo.id}>
              <button type="button" className={styles.thumbnail} aria-label={`${photo.alt} 확대 보기`} onClick={(event) => {
                opener.current = event.currentTarget;
                setIndex(position);
              }}>
                <img src={photo.small.src} srcSet={photo.small.src === photo.thumbnail.src ? undefined : `${photo.small.src} ${photo.small.width}w, ${photo.thumbnail.src} ${photo.thumbnail.width}w`}
                  sizes={thumbnailSizes} width={photo.thumbnail.width} height={photo.thumbnail.height} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className={styles.empty}>행사 사진을 준비 중입니다.</p>}
      {active && (
        <dialog className={styles.dialog} ref={dialog} aria-labelledby="review-lightbox-title" data-closing={closing}
          onKeyDown={onKeyDown} onCancel={(event) => { event.preventDefault(); close(); }}
          onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
          <div className={styles.dialogHeader}>
            <h2 id="review-lightbox-title">{title}</h2>
            <button ref={closeButton} type="button" onClick={close} aria-label="사진 확대 닫기">×</button>
          </div>
          <div className={styles.fullImage}
            onPointerDown={(event) => {
              if (event.pointerType !== 'touch' || !event.isPrimary) return;
              gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerCancel={() => { gesture.current = null; }}
            onPointerUp={(event) => {
              const start = gesture.current;
              gesture.current = null;
              if (start?.id !== event.pointerId) return;
              const x = event.clientX - start.x;
              const y = event.clientY - start.y;
              if (Math.abs(x) >= 45 && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1);
            }}>
            <img key={active.id} src={active.image.src} width={active.image.width} height={active.image.height} alt={active.alt} draggable={false} />
          </div>
          <div className={styles.dialogNav}>
            <button type="button" disabled={photos.length < 2} onClick={() => move(-1)} aria-label="이전 사진">←</button>
            <p aria-live="polite">{(index ?? 0) + 1} / {photos.length}</p>
            <button type="button" disabled={photos.length < 2} onClick={() => move(1)} aria-label="다음 사진">→</button>
          </div>
        </dialog>
      )}
    </section>
  );
}
