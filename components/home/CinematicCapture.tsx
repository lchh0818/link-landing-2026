import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  CatmullRomCurve3, MathUtils, Vector3, type Camera, type DirectionalLight, type Group, type Points, type ShaderMaterial,
} from 'three';

const track = (poses: number[][]) => new CatmullRomCurve3(
  poses.map(([x, y, z]) => new Vector3(x, y, z)), true, 'catmullrom', 0.5,
);

// Each knot is three seconds apart. Closed splines carry position and tangent across the edit.
const cameraTrack = track([[-58, 68, 315], [99, 68, 192], [58, -54, 300], [-31, 5, 535]]);
const focusTrack = track([[33, 49, 0], [32, 30, 8], [-24, -18, 0], [0, -3, 0]]);
const cameraPoint = new Vector3();
const focusPoint = new Vector3();
const introCamera = new CatmullRomCurve3([
  new Vector3(-255, -105, 640), new Vector3(-92, 61, 194), new Vector3(117, 53, 148),
  new Vector3(123, -45, 245), new Vector3(-58, 68, 315),
], false, 'catmullrom');
const introFocus = new CatmullRomCurve3([
  new Vector3(-96, 24, -70), new Vector3(53, 35, 6), new Vector3(-25, 4, 21),
  new Vector3(-13, -18, 0), new Vector3(33, 49, 0),
], false, 'catmullrom');
const shotPoint = new Vector3();

export function introBlend(time: number) {
  return 1 - MathUtils.smoothstep(time, 9, 12);
}

export function stageCinematicFrame(
  camera: Camera, model: Group, wash: ShaderMaterial, time: number, compact: boolean,
  key: DirectionalLight | null, blue: DirectionalLight | null, purple: DirectionalLight | null, introTime?: number,
) {
  const position = time % 12 / 12;
  const phase = position * Math.PI * 2;
  cameraTrack.getPoint(position, cameraPoint);
  focusTrack.getPoint(position, focusPoint);
  // Keep the portrait edit wide enough for both rings, even in the closest shot.
  const scale = compact ? 0.38 + 0.065 * (1 - Math.sin(phase)) / 2 : 1;
  camera.position.copy(cameraPoint);
  if (compact) {
    camera.position.x *= scale;
    camera.position.y *= scale;
    focusPoint.multiplyScalar(scale);
  }
  camera.lookAt(focusPoint);
  model.position.set(0, 0, 0);
  model.scale.setScalar(scale);
  model.rotation.set(-0.04 + 0.15 * Math.sin(phase), -0.03 + 0.22 * Math.sin(phase + 0.45), 0.07 * Math.sin(phase - 0.5));
  wash.uniforms.phase.value = phase;
  wash.uniforms.intensity.value = 0.7 - 0.23 * Math.cos(phase);
  if (key) {
    key.position.set(-45 + 175 * Math.sin(phase - 0.35), 52 + 55 * Math.cos(phase), 68 + 65 * Math.sin(phase + 1.2));
    key.intensity = 0.82 + 1.15 * (1 - Math.cos(phase)) / 2;
  }
  if (blue) {
    blue.position.set(-125 + 95 * Math.sin(phase + 0.3), 45 * Math.cos(phase), 74);
    blue.intensity = 1.07 + 0.55 * Math.sin(phase - 0.65);
  }
  if (purple) {
    purple.position.set(100, -18 + 85 * Math.sin(phase + 1.2), 60 + 35 * Math.cos(phase));
    purple.intensity = 0.72 + 0.42 * Math.sin(phase + 0.3);
  }
  if (introTime !== undefined) {
    const strength = introBlend(introTime);
    const progress = introTime / 12;
    const lightSweep = introTime * 2.3;
    const sweepIn = MathUtils.smoothstep(introTime, 0, 3);
    camera.position.lerp(introCamera.getPoint(progress, shotPoint), strength);
    focusPoint.lerp(introFocus.getPoint(progress, shotPoint), strength);
    // Open out to the complete mark before settling into the ambient clip's opening composition.
    const reveal = Math.sin(Math.PI * MathUtils.clamp((introTime - 9) / 3, 0, 1)) ** 2;
    camera.position.z += 245 * reveal;
    focusPoint.y -= 35 * reveal;
    camera.lookAt(focusPoint);
    model.rotation.x += strength * (0.28 * Math.sin(introTime * 0.66) - 0.13);
    model.rotation.y += strength * (0.57 * Math.sin(introTime * 0.52 - 0.44));
    model.rotation.z += strength * 0.13 * Math.sin(introTime * 0.82);
    wash.uniforms.phase.value += strength * lightSweep;
    wash.uniforms.intensity.value += strength * (0.35 + 0.17 * Math.sin(lightSweep));
    if (key) {
      key.position.lerp(shotPoint.set(170 * Math.sin(lightSweep), 80 * Math.cos(lightSweep), 76), strength);
      key.intensity = MathUtils.lerp(key.intensity, 0.18 + sweepIn * (1.25 + 0.7 * Math.sin(lightSweep)), strength);
    }
    if (blue) {
      blue.position.lerp(shotPoint.set(-150 + 145 * Math.sin(lightSweep), 88, 45), strength);
      blue.intensity += strength * (0.45 + 0.43 * Math.sin(lightSweep));
    }
    if (purple) {
      purple.position.lerp(shotPoint.set(125, 110 * Math.cos(lightSweep + 0.6), 45), strength);
      purple.intensity += strength * 0.7;
    }
  }
}

export function CinematicSpace({ time, compact, intro }: { time: RefObject<number>; compact: boolean; intro?: boolean }) {
  const beams = useRef<Group>(null);
  const dust = useRef<Points>(null);
  const { paths, particles } = useMemo(() => {
    const paths = Array.from({ length: 3 }, (_, row) => new CatmullRomCurve3(
      Array.from({ length: 8 }, (_, i) => {
        const x = (i - 3.5) * 153;
        return new Vector3(x, Math.sin(i * 0.73 + row * 0.6) * 79 + (row - 1) * 59, -80 - row * 54 - Math.cos(i * 0.8) * 40);
      }),
    ));
    const particles = new Float32Array(Array.from({ length: compact ? 20 : 42 }, (_, i) => [
      (Math.sin(i * 75.21) * 360), (Math.cos(i * 12.2) * 220), -90 + Math.sin(i * 9.5) * 195,
    ]).flat());
    return { paths, particles };
  }, [compact]);

  useFrame(() => {
    const phase = intro ? time.current * 1.65 * introBlend(time.current) : time.current * Math.PI * 2 / 12;
    if (beams.current) {
      beams.current.rotation.z = 0.1 * Math.sin(phase - 0.6);
      beams.current.position.y = 21 * Math.sin(phase);
    }
    if (dust.current) {
      dust.current.rotation.y = 0.27 * Math.sin(phase);
      dust.current.position.y = 15 * Math.cos(phase);
    }
  });

  return (
    <group scale={compact ? 0.6 : 1}>
      <group ref={beams}>
        {paths.map((curve, i) => (
          <mesh key={i}>
            <tubeGeometry args={[curve, 76, 0.45 + i * 0.21, 5]} />
            <meshBasicMaterial color={i === 1 ? '#8275b5' : '#6a90c0'} transparent opacity={i === 1 ? 0.22 : 0.16} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <points ref={dust}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[particles, 3]} /></bufferGeometry>
        <pointsMaterial color="#afb9e5" transparent opacity={0.25} size={1.35} depthWrite={false} />
      </points>
    </group>
  );
}
