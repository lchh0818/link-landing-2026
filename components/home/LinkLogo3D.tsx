import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import {
  BufferGeometry, Curve, ExtrudeGeometry, Float32BufferAttribute, Path, Shape,
  TubeGeometry, Vector2, Vector3, type Group,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { HERO_LOGO, heroMotion } from './hero-config';

const center = new Vector2(139.2, 120);
const upperPivot = [19.85, 45.33, 0] as const;
const lowerPivot = [-33.1, -31.9, 0] as const;

class LogoPathLoader extends SVGLoader {
  parse(text: string) {
    // The reference's shadow filters belong to the fallback artwork. Only its paths enter WebGL.
    return super.parse(text.replace(/\sfilter="[^"]*"/g, ''));
  }
}

function pointOnArtwork(point: Vector2) {
  return new Vector2(point.x - center.x, center.y - point.y);
}

/** Offset the original SVG centerline by its stroke radius, keeping the open ring's flat ends. */
function strokeProfile(path: Path, radius: number, closed: boolean, segments: number) {
  const offset = (side: number) => Array.from({ length: closed ? segments : segments + 1 }, (_, i) => {
    const position = i / segments;
    const point = pointOnArtwork(path.getPointAt(position));
    const tangent = path.getTangentAt(position);
    return point.add(new Vector2(tangent.y, tangent.x).multiplyScalar(radius * side));
  });
  const left = offset(1);
  const right = offset(-1).reverse();
  const area = (points: Vector2[]) => Math.abs(points.reduce((sum, point, i) => (
    sum + point.cross(points[(i + 1) % points.length])
  ), 0));
  if (!closed) return new Shape([...left, ...right]);
  const [outer, inner] = area(left) > area(right) ? [left, right] : [right, left];
  const shape = new Shape(outer);
  shape.holes.push(new Path(inner));
  return shape;
}

function ring(path: Path, width: number, offset: Vector2, closed: boolean, compact: boolean) {
  const depth = 19;
  const bevel = 2.35;
  const geometry = new ExtrudeGeometry(strokeProfile(path, width / 2 - bevel, closed, compact ? 56 : 100), {
    depth, bevelEnabled: true, bevelThickness: 2.8, bevelSize: bevel, bevelSegments: compact ? 2 : 4, steps: 1,
  });
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const back = 1 - vertices.getZ(i) / depth;
    vertices.setXYZ(i, vertices.getX(i) + offset.x * back, vertices.getY(i) + offset.y * back, vertices.getZ(i) - depth);
  }
  geometry.computeVertexNormals();
  // Extrusion separates the faces. Blend normals across coincident vertices for continuous bevel reflections.
  const normals = geometry.attributes.normal;
  const grouped = new Map<string, Vector3>();
  const keys: string[] = [];
  const normal = new Vector3();
  for (let i = 0; i < vertices.count; i++) {
    const key = [vertices.getX(i), vertices.getY(i), vertices.getZ(i)].map(value => Math.round(value * 1000)).join(',');
    keys.push(key);
    const combined = grouped.get(key) ?? new Vector3();
    grouped.set(key, combined.add(normal.fromBufferAttribute(normals, i)));
  }
  grouped.forEach(value => value.normalize());
  const smooth = keys.flatMap(key => grouped.get(key)!.toArray());
  geometry.setAttribute('normal', new Float32BufferAttribute(smooth, 3));
  return geometry;
}

class OrbitPath extends Curve<Vector3> {
  constructor(private readonly source: Path, private readonly narrow: boolean) { super(); }
  getPoint(t: number, target = new Vector3()) {
    const point = pointOnArtwork(this.source.getPointAt(t));
    const depth = this.narrow ? -6 : 8 + 21 * Math.cos(t * Math.PI * 2 + 0.75);
    return target.set(point.x, point.y, depth);
  }
}

export function LinkLogo3D({ compact, motion, introTime, source = HERO_LOGO }: { compact: boolean; motion: RefObject<{ phase: number }>; introTime?: RefObject<number>; source?: string }) {
  const { paths } = useLoader(LogoPathLoader, source);
  const upperGroup = useRef<Group>(null);
  const lowerGroup = useRef<Group>(null);
  const geometries = useMemo(() => {
    // The Figma export orders its paths as shadow, lower back/front, upper back/front, orbits, sphere.
    const lower = ring(paths[2].subPaths[0], 21.6, new Vector2(7.33, -6.78), false, compact);
    const upper = ring(paths[4].subPaths[0], 23.52, new Vector2(8.27, -6.58), true, compact);
    lower.translate(-lowerPivot[0], -lowerPivot[1], 0);
    upper.translate(-upperPivot[0], -upperPivot[1], 0);
    const orbits = [5, 6].map(index => new TubeGeometry(
      new OrbitPath(paths[index].subPaths[0], index === 5), compact ? 72 : 108, 0.48, 5, true,
    ));
    return [lower, upper, ...orbits] satisfies BufferGeometry[];
  }, [paths, compact]);

  useEffect(() => () => geometries.forEach(geometry => geometry.dispose()), [geometries]);
  useFrame(() => {
    const sway = Math.sin(motion.current.phase) * (compact ? 0.028 : 0.044);
    const time = introTime?.current ?? 10;
    const separation = time < 8.9 ? Math.cos(Math.PI * Math.min(1, time / 8.9) / 2) ** 2 : 0;
    if (upperGroup.current) {
      upperGroup.current.rotation.y = sway + separation * (0.63 - 0.74 * Math.sin(time * 0.56));
      upperGroup.current.position.set(upperPivot[0] + 38 * separation, upperPivot[1] + 43 * separation, 28 * separation);
    }
    if (lowerGroup.current) {
      lowerGroup.current.rotation.x = -sway * 1.25 - separation * (0.48 + 0.36 * Math.cos(time * 0.62));
      lowerGroup.current.position.set(lowerPivot[0] - 53 * separation, lowerPivot[1] - 22 * separation, -44 * separation);
    }
  });

  return (
    <>
      <group ref={lowerGroup} position={lowerPivot}>
        <mesh geometry={geometries[0]}><meshStandardMaterial {...heroMotion.materials.lower} /></mesh>
      </group>
      <group ref={upperGroup} position={upperPivot}>
        <mesh geometry={geometries[1]}><meshStandardMaterial {...heroMotion.materials.upper} /></mesh>
      </group>
      <mesh geometry={geometries[2]}><meshBasicMaterial color="#b3b9cd" transparent opacity={0.52} /></mesh>
      <mesh geometry={geometries[3]}><meshBasicMaterial color="#eeefff" transparent opacity={0.72} /></mesh>
      <mesh position={[73.92, -36.48, 12]}>
        <sphereGeometry args={[4.8, 16, 12]} />
        <meshStandardMaterial {...heroMotion.materials.orb} />
      </mesh>
    </>
  );
}
