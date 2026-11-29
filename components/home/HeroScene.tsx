'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { gsap } from 'gsap';
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { MathUtils, type DirectionalLight, type Group, type ShaderMaterial } from 'three';
import { BackgroundMotion } from './BackgroundMotion';
import { CinematicSpace, stageCinematicFrame } from './CinematicCapture';
import { LinkLogo3D } from './LinkLogo3D';
import { heroMotion } from './hero-config';
import styles from './hero.module.css';

const introKey = 'link-3d-hero-intro';
let introSeen = false;

const compactQuery = '(max-width: 767px), (pointer: coarse), (prefers-reduced-data: reduce)';
const subscribeToCompactScene = (update: () => void) => {
  const media = matchMedia(compactQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
};
const isCompactScene = () => matchMedia(compactQuery).matches || navigator.hardwareConcurrency <= 4;
const isCompactServerScene = () => false;

type SceneProps = {
  section: RefObject<HTMLElement | null>;
  logoSlot: RefObject<HTMLDivElement | null>;
  active: boolean;
  onReady: (ready: boolean) => void;
  capture?: { time: RefObject<number>; register: (advance: (time: number) => void) => void; cinematic?: boolean; intro?: boolean };
};

type MotionSceneProps = SceneProps & { compact: boolean; contextLost: boolean; contextGeneration: number };

function MotionScene({ section, logoSlot, onReady, compact, contextLost, contextGeneration, capture }: MotionSceneProps) {
  const { camera, gl } = useThree();
  const logo = useRef<Group>(null);
  const wash = useRef<ShaderMaterial>(null);
  const blue = useRef<DirectionalLight>(null);
  const purple = useRef<DirectionalLight>(null);
  const key = useRef<DirectionalLight>(null);
  const input = useRef({ x: 0, y: 0, scroll: 0 });
  const framing = useRef({ x: 0, y: 0, scale: 1 });
  const state = useRef({ elapsed: 0, intro: 1, phase: 0, scroll: 0, started: false });
  const sequence = useRef<{ intro: gsap.core.Tween; loop: gsap.core.Tween } | null>(null);
  const presentedGeneration = useRef(-1);

  useLayoutEffect(() => {
    const hero = section.current;
    const slot = logoSlot.current;
    if (!hero || !slot) return;
    const placeLogo = () => {
      const bounds = hero.getBoundingClientRect();
      const art = slot.getBoundingClientRect();
      framing.current = {
        x: art.left + art.width / 2 - bounds.left - bounds.width / 2,
        y: bounds.height / 2 - (art.top - bounds.top + art.height / 2),
        scale: art.width / heroMotion.logoWidth,
      };
    };
    placeLogo();
    const observer = new ResizeObserver(placeLogo);
    observer.observe(hero);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [section, logoSlot]);

  useEffect(() => {
    const hero = section.current;
    if (!hero) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || compact) return;
      const bounds = hero.getBoundingClientRect();
      input.current.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      input.current.y = 1 - (event.clientY - bounds.top) / bounds.height * 2;
    };
    const scroll = () => {
      const bounds = hero.getBoundingClientRect();
      input.current.scroll = MathUtils.clamp(-bounds.top / bounds.height, 0, 1);
    };
    const leave = () => { input.current.x = 0; input.current.y = 0; };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    return () => {
      leave();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('scroll', scroll);
    };
  }, [section, compact]);

  useLayoutEffect(() => {
    const values = state.current;
    const intro = gsap.fromTo(values, { intro: 0 }, { intro: 1, paused: true, duration: heroMotion.introDuration, ease: 'power2.out' });
    const loop = gsap.fromTo(values, { phase: 0 }, { phase: Math.PI * 2, paused: true, duration: heroMotion.duration, ease: 'none' });
    sequence.current = { intro, loop };
    return () => {
      intro.kill();
      loop.kill();
      sequence.current = null;
    };
  }, []);

  useFrame((_, delta) => {
    if (document.hidden || gl.getContext().isContextLost()) return;
    const model = logo.current;
    const material = wash.current;
    const animations = sequence.current;
    if (!model || !material || !animations) return;
    const values = state.current;
    if (!values.started) {
      let visited = introSeen;
      try { visited ||= sessionStorage.getItem(introKey) === '1'; } catch { /* Storage can be disabled. */ }
      values.elapsed = visited ? heroMotion.introDuration : 0;
      introSeen = true;
      try { sessionStorage.setItem(introKey, '1'); } catch { /* Storage can be disabled. */ }
      values.started = true;
    } else {
      values.elapsed += delta;
    }
    const dt = Math.min(delta, 0.12);
    // Capture advances the same scene by fixed frame times and omits the one-time intro.
    const elapsed = capture?.time.current ?? values.elapsed;
    animations.intro.progress(capture ? 1 : Math.min(1, elapsed / heroMotion.introDuration), true);
    animations.loop.time(capture?.intro ? 0 : elapsed % heroMotion.duration, true);
    const { intro, phase } = values;
    const target = framing.current;
    const mouse = input.current;
    values.scroll = MathUtils.damp(values.scroll, mouse.scroll, 4, dt);

    const tilt = compact ? 0.67 : 1;
    const cameraX = mouse.x * heroMotion.pointerTravel.x + 3 * Math.sin(phase);
    const cameraY = mouse.y * heroMotion.pointerTravel.y + 3 * (1 - Math.cos(phase));
    camera.position.x = capture ? cameraX : MathUtils.damp(camera.position.x, cameraX, 3.8, dt);
    camera.position.y = capture ? cameraY : MathUtils.damp(camera.position.y, cameraY, 3.8, dt);
    model.position.set(target.x, target.y - (1 - intro) * 12 + heroMotion.scrollTravel * values.scroll + 4 * Math.sin(phase), 0);
    model.rotation.set(
      tilt * (heroMotion.tilt.x * Math.sin(phase) + 0.06 * mouse.y + 0.12 * values.scroll),
      tilt * (heroMotion.tilt.y * (1 - Math.cos(phase)) / 2 + 0.08 * mouse.x),
      tilt * heroMotion.tilt.z * Math.sin(phase),
    );
    model.scale.setScalar(target.scale * (0.87 + 0.13 * intro + 0.035 * Math.sin(phase - 1) - 0.08 * values.scroll));
    material.uniforms.phase.value = phase;
    material.uniforms.intensity.value = intro;
    if (key.current) key.current.intensity = heroMotion.lights.key * (0.28 + 0.72 * intro);
    if (blue.current) {
      blue.current.position.x = -105 + 46 * Math.sin(phase);
      blue.current.intensity = heroMotion.lights.blue * intro * (0.79 + 0.21 * Math.cos(phase));
    }
    if (purple.current) {
      purple.current.position.y = -46 + 35 * Math.cos(phase);
      purple.current.intensity = heroMotion.lights.purple * intro;
    }
    if (capture?.cinematic) {
      stageCinematicFrame(camera, model, material, capture.intro ? 0 : elapsed, compact, key.current, blue.current, purple.current, capture.intro ? elapsed : undefined);
    }
    if (presentedGeneration.current !== contextGeneration) {
      presentedGeneration.current = contextGeneration;
      onReady(true);
    }
  });

  return (
    <>
      <BackgroundMotion material={wash} compact={compact} />
      {capture?.cinematic && <CinematicSpace time={capture.time} compact={compact} intro={capture.intro} />}
      <ambientLight intensity={heroMotion.lights.ambient} />
      <directionalLight ref={key} position={[-60, 100, 170]} />
      <directionalLight ref={blue} color="#8ab5ff" position={[-105, 20, 90]} />
      {(!compact || capture?.cinematic) && <directionalLight ref={purple} color="#ae87ff" position={[100, -45, 85]} />}
      {!contextLost && (
        <Environment key={contextGeneration} resolution={compact ? 32 : 64} frames={1} environmentIntensity={heroMotion.lights.environment}>
          <Lightformer position={[-2, 3, 5]} rotation={[0, 0.2, 0.25]} scale={[8, 5, 1]} intensity={2.7} />
          <Lightformer position={[4, -1, 2]} rotation={[0, Math.PI / 3, 0]} color="#b7c5ff" scale={[2, 6, 1]} intensity={1.2} />
          {!compact && <Lightformer position={[-3, -4, -1]} color="#9675f7" scale={[5, 3, 1]} intensity={0.8} />}
        </Environment>
      )}
      <group ref={logo}>
        <LinkLogo3D compact={compact} motion={state} introTime={capture?.intro ? capture.time : undefined} />
      </group>
    </>
  );
}

export default function HeroScene(props: SceneProps) {
  const compact = useSyncExternalStore(subscribeToCompactScene, isCompactScene, isCompactServerScene);
  const [contextLost, setContextLost] = useState(false);
  const [contextGeneration, setContextGeneration] = useState(0);
  const { onReady } = props;

  const watchContext = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;

    const lost = (event: Event) => {
      // Keeping the original canvas mounted lets the browser restore its WebGL context.
      event.preventDefault();
      setContextLost(true);
      onReady(false);
    };
    const restored = () => {
      // Rebuild the environment map, whose contents were held only on the GPU.
      setContextGeneration(generation => generation + 1);
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [onReady]);

  return (
    <div className={styles.scene} data-context={contextLost ? 'lost' : 'available'}>
      <Canvas
        ref={watchContext}
        orthographic={!props.capture?.cinematic}
        camera={{ position: [0, 0, 900], near: 0.1, far: 1500, ...props.capture?.cinematic && { fov: 39 } }}
        dpr={props.capture || compact ? heroMotion.mobileDpr : [1, heroMotion.desktopDpr]}
        frameloop={!props.capture && props.active && !contextLost ? 'always' : 'never'}
        gl={{ alpha: true, antialias: true, powerPreference: compact ? 'low-power' : 'default', preserveDrawingBuffer: Boolean(props.capture) }}
        onCreated={props.capture ? ({ advance }) => props.capture?.register(advance) : undefined}
        style={{ pointerEvents: 'none' }}
      >
        <Suspense fallback={null}>
          <MotionScene {...props} compact={compact} contextLost={contextLost} contextGeneration={contextGeneration} />
        </Suspense>
      </Canvas>
    </div>
  );
}
