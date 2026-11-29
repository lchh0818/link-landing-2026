'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import styles from './hero.module.css';

const poster = '/videos/link-hero-cinematic-poster.webp';
const motionQuery = '(prefers-reduced-motion: reduce)';
const mobileQuery = '(max-width: 767px)';
const playbackQuery = '(prefers-reduced-motion: no-preference)';
const startupTimeout = 10_000;
type Phase = 'INTRO' | 'TRANSITION' | 'AMBIENT';

function subscribeToMedia(update: () => void) {
  const queries = [matchMedia(motionQuery), matchMedia(mobileQuery)];
  queries.forEach(query => query.addEventListener('change', update));
  return () => queries.forEach(query => query.removeEventListener('change', update));
}

function getMedia() {
  if (matchMedia(motionQuery).matches) return 'reduced';
  return matchMedia(mobileQuery).matches ? 'mobile' : 'desktop';
}

const getServerMedia = () => 'desktop' as const;

export function HeroVideo() {
  const media = useSyncExternalStore(subscribeToMedia, getMedia, getServerMedia);
  const [phase, setPhase] = useState<Phase>('INTRO');
  const [introEnded, setIntroEnded] = useState(false);
  const [ambientReady, setAmbientReady] = useState(false);
  const introVideo = useRef<HTMLVideoElement>(null);
  const introFailed = useRef(false);

  useLayoutEffect(() => {
    if (matchMedia(motionQuery).matches) {
      introVideo.current?.pause();
      setPhase('AMBIENT');
    }
  }, []);

  const reportIntroFailure = useCallback((element: HTMLVideoElement, reason: unknown) => {
    if (introFailed.current || matchMedia(motionQuery).matches) return;
    introFailed.current = true;
    console.warn('[Link Hero] Intro video failed', {
      reason: reason instanceof Error || reason instanceof DOMException ? reason.message : String(reason),
      source: element.currentSrc,
      readyState: element.readyState,
      currentTime: element.currentTime,
      mediaError: element.error?.code ?? null,
    });
    element.pause();
    setPhase('AMBIENT');
  }, []);

  useEffect(() => {
    if (media === 'reduced') {
      introVideo.current?.pause();
      setPhase('AMBIENT');
      return;
    }
    const element = introVideo.current;
    if (!element || phase !== 'INTRO' || introEnded) return;
    // Native autoplay can exhaust the sources before React attaches the error handlers.
    if (element.error || (element.currentSrc && element.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) {
      reportIntroFailure(element, element.error?.message || 'No playable intro source');
      return;
    }
    let active = true;
    element.muted = true;
    void element.play().catch(error => {
      if (active && error?.name !== 'AbortError') reportIntroFailure(element, error);
    });
    return () => { active = false; };
  }, [media, phase, introEnded, reportIntroFailure]);

  const beginCrossfade = useCallback(() => {
    if (phase === 'TRANSITION') setAmbientReady(true);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'TRANSITION' || !ambientReady) return;
    // The CSS transition normally completes the handover. Also finish if its event is suppressed.
    const completion = window.setTimeout(() => setPhase('AMBIENT'), 450);
    return () => window.clearTimeout(completion);
  }, [ambientReady, phase]);

  return (
    <div className={styles.mediaStack} data-hero-phase={phase} data-intro-ended={introEnded} data-crossfade={ambientReady}>
      <VideoPlayback
        media={media}
        active={phase !== 'INTRO'}
        onFrame={beginCrossfade}
      />
      {phase !== 'AMBIENT' && media !== 'reduced' && (
        <div
          className={`${styles.art} ${styles.introLayer}`}
          aria-hidden="true"
          inert
          onTransitionEnd={event => {
            if (phase === 'TRANSITION' && event.target === event.currentTarget && event.propertyName === 'opacity') {
              setPhase('AMBIENT');
            }
          }}
        >
          <video
            ref={introVideo}
            className={styles.heroVideo}
            data-video-role="intro"
            autoPlay
            muted
            playsInline
            preload="auto"
            poster="/videos/link-intro-remotion-poster.webp"
            onEnded={() => {
              setIntroEnded(true);
              setPhase('TRANSITION');
            }}
            onError={event => {
              if (event.target === event.currentTarget) {
                reportIntroFailure(event.currentTarget, event.currentTarget.error?.message || 'Media error');
              }
            }}
          >
            <source src="/videos/link-intro-remotion-mobile.mp4" type="video/mp4" media={`${playbackQuery} and ${mobileQuery}`} />
            <source src="/videos/link-intro-remotion.mp4" type="video/mp4" media={playbackQuery} />
            <source src="/videos/link-intro-remotion.webm" type="video/webm" media={playbackQuery} onError={() => {
              if (introVideo.current) reportIntroFailure(introVideo.current, 'No playable intro source');
            }} />
          </video>
        </div>
      )}
    </div>
  );
}

function Poster() {
  return <img className={styles.heroPoster} src={poster} alt="" width={1920} height={1080} fetchPriority="high" />;
}

function VideoPlayback({ media, active, onFrame }: {
  media: ReturnType<typeof getMedia>;
  active: boolean;
  onFrame: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const previousMedia = useRef<typeof media | null>(null);
  const lastFailure = useRef<string | null>(null);
  const reachedLoopEnd = useRef(false);
  const [status, setStatus] = useState<'loading' | 'playing' | 'blocked' | 'error'>('loading');
  const reduced = media === 'reduced';

  const reportFailure = useCallback((element: HTMLVideoElement, failure: unknown) => {
    if (matchMedia(motionQuery).matches) return;
    const exception = failure instanceof DOMException || failure instanceof Error ? failure : null;
    const message = exception ? `${exception.name}: ${exception.message}` : String(failure);
    if (lastFailure.current === message) return;
    lastFailure.current = message;
    console.warn('[Link Hero] Video playback failed', {
      message,
      source: element.currentSrc || null,
      mediaError: element.error?.code ?? null,
      readyState: element.readyState,
    });
    setStatus(exception?.name === 'NotAllowedError' ? 'blocked' : 'error');
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    // The server includes the video and responsive sources. Re-select on later media changes.
    const selection = getMedia();
    const changed = previousMedia.current !== null && previousMedia.current !== selection;
    previousMedia.current = selection;
    if (changed) {
      setStatus('loading');
      lastFailure.current = null;
      reachedLoopEnd.current = false;
      element.load();
    }
    if (selection === 'reduced' || !active) {
      element.pause();
      return;
    }
    let current = true;
    element.muted = true;
    if (!element.paused && element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) setStatus('playing');
    void element.play().catch(error => {
      if (current && error?.name !== 'AbortError') reportFailure(element, error);
    });
    return () => { current = false; };
  }, [active, media, reportFailure]);

  useEffect(() => {
    const element = video.current;
    if (!element || !active || status !== 'playing') return;
    if (typeof element.requestVideoFrameCallback === 'function') {
      const frame = element.requestVideoFrameCallback(onFrame);
      return () => element.cancelVideoFrameCallback(frame);
    }
    const frame = requestAnimationFrame(onFrame);
    return () => cancelAnimationFrame(frame);
  }, [active, onFrame, status]);

  useEffect(() => {
    if (reduced || !active || status !== 'loading') return;
    const timeout = window.setTimeout(() => {
      const element = video.current;
      if (element) reportFailure(element, 'Timed out waiting for video playback');
    }, startupTimeout);
    return () => window.clearTimeout(timeout);
  }, [active, reduced, status, reportFailure]);

  async function retry() {
    const element = video.current;
    if (!element) return;
    lastFailure.current = null;
    if (status === 'error') element.load();
    setStatus('loading');
    try {
      await element.play();
    } catch (error) {
      if (video.current === element && (error as Error)?.name !== 'AbortError') reportFailure(element, error);
    }
  }

  function noPlayableSource() {
    const element = video.current;
    if (element) reportFailure(element, 'No playable video source');
  }

  function resumeLoop(element: HTMLVideoElement) {
    if (matchMedia(motionQuery).matches) return;
    const rewound = reachedLoopEnd.current && element.currentTime < 0.5;
    // Some WebKit players seek to the beginning for a native loop but stay paused.
    if (!element.ended && (!rewound || !element.paused || element.seeking)) return;
    reachedLoopEnd.current = false;
    if (element.ended) element.currentTime = 0;
    void element.play().catch(error => {
      if (video.current === element && error?.name !== 'AbortError') reportFailure(element, error);
    });
  }

  return (
    <>
      <div className={styles.art} data-video-status={reduced ? 'reduced' : status} aria-hidden="true" inert>
        <Poster />
        <video
          ref={video}
          className={styles.heroVideo}
          data-video-role="ambient"
          autoPlay={active}
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          onPlaying={() => { lastFailure.current = null; setStatus('playing'); }}
          onTimeUpdate={({ currentTarget: element }) => {
            if (element.currentTime >= 0.5) reachedLoopEnd.current = element.duration - element.currentTime < 0.75;
            resumeLoop(element);
          }}
          onPause={({ currentTarget }) => resumeLoop(currentTarget)}
          onSeeked={({ currentTarget }) => resumeLoop(currentTarget)}
          onEnded={({ currentTarget }) => resumeLoop(currentTarget)}
          onError={event => {
            if (event.target === event.currentTarget) {
              reportFailure(event.currentTarget, event.currentTarget.error?.message || 'Media error');
            }
          }}
        >
          <source src="/videos/link-hero-cinematic-mobile.mp4" type="video/mp4" media={`${playbackQuery} and ${mobileQuery}`} onError={() => {
            if (matchMedia(mobileQuery).matches) noPlayableSource();
          }} />
          <source src="/videos/link-hero-cinematic.mp4" type="video/mp4" media={`${playbackQuery} and (width > 767px)`} />
          <source src="/videos/link-hero-cinematic.webm" type="video/webm" media={`${playbackQuery} and (width > 767px)`} onError={noPlayableSource} />
        </video>
      </div>
      {active && !reduced && (status === 'blocked' || status === 'error') && (
        <button type="button" className={styles.videoRetry} onClick={retry}>
          {status === 'blocked' ? '배경 영상 재생' : '배경 영상 다시 시도'}
        </button>
      )}
    </>
  );
}
