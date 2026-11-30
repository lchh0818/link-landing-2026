'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import styles from './hero.module.css';

const motionQuery = '(prefers-reduced-motion: reduce)';
const playbackQuery = '(prefers-reduced-motion: no-preference)';
const mobileViewport = '(max-width: 767px)';
const mobileQuery = playbackQuery + ' and ' + mobileViewport;
const introPoster = '/videos/link-intro-remotion-poster.webp';
const ambientPoster = '/videos/link-hero-cinematic-poster.webp';

type Status = 'loading' | 'playing' | 'blocked' | 'failed';

function subscribeToMotion(notify: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

function usePlayback(
  ref: RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  pausedByUser: boolean,
) {
  const [status, setStatus] = useState<Status>('loading');
  const retry = useRef<(() => void) | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!enabled || pausedByUser || matchMedia(motionQuery).matches) {
      if (!video.paused) video.pause();
      return;
    }

    let active = true;
    let attempted = false;
    let pending = false;
    let failed = false;
    let retryUsed = false;
    let reachedLoopEnd = false;
    video.defaultMuted = true;
    video.muted = true;

    function onPlaying() {
      if (!active) return;
      failed = false;
      retry.current = null;
      document.removeEventListener('click', retryOnInteraction, true);
      setStatus('playing');
    }

    function fail(reason: unknown) {
      if (!video || !active || failed) return;
      failed = true;
      const error = reason instanceof Error || reason instanceof DOMException ? reason : null;
      console.warn('[Link Hero] Video playback failed', {
        role: video.dataset.videoRole,
        name: error?.name ?? 'MediaError',
        message: error?.message ?? String(reason),
        source: video.currentSrc,
        currentTime: video.currentTime,
        readyState: video.readyState,
        networkState: video.networkState,
        mediaError: video.error?.code ?? null,
      });
      const blocked = error?.name === 'NotAllowedError';
      setStatus(blocked ? 'blocked' : 'failed');
      if (blocked) {
        retry.current = retryPlayback;
        if (!matchMedia(mobileViewport).matches && !retryUsed) {
          document.addEventListener('click', retryOnInteraction, true);
        }
      }
    }

    function requestPlayback() {
      if (!video || !active || attempted || pending || failed || !video.paused || video.ended || document.hidden) return;
      attempted = true;
      pending = true;
      video.defaultMuted = true;
      video.muted = true;
      void video.play().then(() => {
        pending = false;
        onPlaying();
      }, error => {
        pending = false;
        if (!active || !video.paused) return;
        if (error?.name === 'AbortError') {
          attempted = false;
          return;
        }
        fail(error);
      });
    }

    function retryOnInteraction(event: MouseEvent) {
      if (event.isTrusted) retryPlayback();
    }

    function retryPlayback() {
      if (!video || !active || !failed || pending) return;
      document.removeEventListener('click', retryOnInteraction, true);
      retryUsed = true;
      failed = false;
      attempted = false;
      requestPlayback();
    }

    function onReady() {
      if (!video) return;
      // A mobile browser may wait for play() before buffering enough to emit canplay.
      if (!video.paused && video.currentTime > 0 && !video.ended) onPlaying();
      else requestPlayback();
    }

    function onError(event: Event) {
      if (!video) return;
      if (event.target === video || event.target === video.lastElementChild) {
        fail(video.error?.message || 'No playable video source');
      }
    }

    function onVisible() {
      if (document.hidden || failed) return;
      attempted = false;
      onReady();
    }

    function onLoop(event: Event) {
      if (!video || failed) return;
      if (event.type === 'timeupdate' && video.currentTime >= 0.5) {
        reachedLoopEnd = video.duration - video.currentTime < 0.75;
      }
      const rewound = reachedLoopEnd && video.currentTime < 0.5 && video.paused && !video.seeking;
      if (!video.ended && !rewound) return;
      reachedLoopEnd = false;
      if (video.ended) video.currentTime = 0;
      attempted = false;
      requestPlayback();
    }

    const loopEvents = ['timeupdate', 'pause', 'seeked', 'ended'];
    if (video.loop) loopEvents.forEach(event => video.addEventListener(event, onLoop));
    video.addEventListener('canplay', onReady);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', onError, true);
    document.addEventListener('visibilitychange', onVisible);

    if (video.error || (video.currentSrc && video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) {
      fail(video.error?.message || 'No playable video source');
    } else {
      onReady();
    }

    return () => {
      active = false;
      retry.current = null;
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', onError, true);
      loopEvents.forEach(event => video.removeEventListener(event, onLoop));
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('click', retryOnInteraction, true);
    };
  }, [ref, enabled, pausedByUser]);

  return { status, retry };
}

function MediaSources({ file }: { file: string }) {
  return (
    <>
      <source src={file + '-mobile.mp4'} type="video/mp4" media={mobileQuery} />
      <source src={file + '.mp4'} type="video/mp4" media={playbackQuery} />
      <source src={file + '.webm'} type="video/webm" media={playbackQuery} />
    </>
  );
}

export function HeroVideo() {
  const reduced = useSyncExternalStore(subscribeToMotion, () => matchMedia(motionQuery).matches, () => false);
  const intro = useRef<HTMLVideoElement>(null);
  const ambient = useRef<HTMLVideoElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [introEnded, setIntroEnded] = useState(false);
  const [handoverComplete, setHandoverComplete] = useState(false);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [activity, setActivity] = useState(0);
  const { status: introStatus, retry: retryIntro } = usePlayback(intro, !reduced && !introEnded, pausedByUser);
  const { status: ambientStatus, retry: retryAmbient } = usePlayback(ambient, !reduced && introEnded, pausedByUser);
  const status = introEnded ? ambientStatus : introStatus;
  const blocked = status === 'blocked';
  const hasStarted = introStatus === 'playing' || ambientStatus === 'playing';
  const crossfade = !reduced && introEnded && ambientStatus === 'playing';
  const phase = reduced || blocked || status === 'failed'
    ? 'FALLBACK'
    : handoverComplete
      ? 'AMBIENT_PLAYING'
      : introEnded
        ? 'TRANSITION'
        : introStatus === 'playing'
          ? 'INTRO_PLAYING'
          : 'INTRO_LOADING';

  useEffect(() => {
    if (!crossfade || handoverComplete) return;
    const finish = window.setTimeout(() => setHandoverComplete(true), 450);
    return () => window.clearTimeout(finish);
  }, [crossfade, handoverComplete]);

  function showControls() {
    setControlsVisible(true);
    setActivity(count => count + 1);
  }

  useEffect(() => {
    const hero = stack.current?.closest('[data-motion-hero]');
    if (!(hero instanceof HTMLElement)) return;
    function onTouch(event: PointerEvent) {
      if (event.pointerType !== 'touch' || !matchMedia(mobileViewport).matches || !(event.target instanceof Element)) return;
      if (!event.target.closest('a, button')) showControls();
    }
    hero.addEventListener('pointerdown', onTouch);
    return () => hero.removeEventListener('pointerdown', onTouch);
  }, []);

  useEffect(() => {
    if (reduced || !controlsVisible || pausedByUser || blocked) return;
    const timer = window.setTimeout(() => setControlsVisible(false), 1000);
    return () => window.clearTimeout(timer);
  }, [activity, blocked, controlsVisible, pausedByUser, reduced]);

  const ambientVisible = !reduced && ambientStatus === 'playing';
  const introVisible = !reduced && introStatus !== 'failed' && introStatus !== 'blocked';
  const mobileOnly = phase === 'TRANSITION' && !crossfade;
  const canControl = !reduced && (blocked || (hasStarted && status !== 'failed'));
  const resume = pausedByUser || blocked;

  return (
    <div ref={stack} className={styles.mediaStack} data-hero-phase={phase} data-intro-ended={introEnded} data-crossfade={crossfade}>
      <div className={styles.art} data-video-status={ambientVisible ? 'playing' : 'poster'} aria-hidden="true">
        <img className={styles.heroPoster} src={ambientPoster} alt="" width={1920} height={1080} />
        <video
          ref={ambient}
          className={styles.heroVideo}
          data-video-role="ambient"
          autoPlay={!reduced && introEnded && !pausedByUser}
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          loop
          preload={reduced || !hasStarted ? 'none' : introEnded ? 'auto' : 'metadata'}
          poster={ambientPoster}
          tabIndex={-1}
        >
          <MediaSources file="/videos/link-hero-cinematic" />
        </video>
      </div>
      {!handoverComplete && (
        <div className={`${styles.art} ${styles.introLayer}`} aria-hidden="true" data-playback={introVisible ? introStatus : 'poster'}>
          <img className={styles.heroPoster} src={introPoster} alt="" width={1920} height={1080} fetchPriority="high" />
          <video
            ref={intro}
            className={styles.heroVideo}
            data-video-role="intro"
            autoPlay={!reduced && !pausedByUser}
            muted
            playsInline
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            loop={false}
            preload={reduced ? 'none' : 'auto'}
            poster={introPoster}
            tabIndex={-1}
            onEnded={() => setIntroEnded(true)}
          >
            <MediaSources file="/videos/link-intro-remotion" />
          </video>
        </div>
      )}
      {canControl && (
        <button
          type="button"
          className={styles.motionPause}
          data-visible={controlsVisible || resume}
          data-mobile-only={mobileOnly || blocked}
          aria-label={resume ? '배경 영상 재생' : '배경 모션 일시 정지'}
          onClick={() => {
            showControls();
            if (blocked) (introEnded ? retryAmbient : retryIntro).current?.();
            else setPausedByUser(value => !value);
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={resume ? 'M8 5v14l11-7z' : 'M8 5h3v14H8zm5 0h3v14h-3z'} />
          </svg>
        </button>
      )}
    </div>
  );
}
