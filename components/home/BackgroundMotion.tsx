import { useMemo, type RefObject } from 'react';
import type { ShaderMaterial } from 'three';

export function BackgroundMotion({ material, compact }: { material: RefObject<ShaderMaterial | null>; compact: boolean }) {
  const uniforms = useMemo(() => ({
    phase: { value: 0 }, intensity: { value: 0 }, compact: { value: compact ? 1 : 0 },
  }), [compact]);

  return (
    <mesh frustumCulled={false} renderOrder={-2}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        depthTest={false}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 screenUV;
          void main() {
            screenUV = uv;
            gl_Position = vec4(position.xy, 0.999, 1.);
          }
        `}
        fragmentShader={`
          varying vec2 screenUV;
          uniform float phase;
          uniform float intensity;
          uniform float compact;

          float wash(vec2 point, vec2 center, vec2 size) {
            vec2 offset = (point - center) / size;
            return exp(-dot(offset, offset));
          }

          void main() {
            vec2 p = screenUV;
            float wave = .54 + .18 * sin(4.2 * p.x + .25 * sin(phase))
                             + .065 * sin(7.2 * p.x - .6 + .35 * cos(phase));
            float ribbon = exp(-abs(p.y - wave) * 10.) * wash(p, vec2(.47, .65), vec2(.46, .31));
            float blue = wash(p, vec2(.25 + .11 * sin(phase), .73 + .09 * cos(phase)), vec2(.31, .24));
            float violet = wash(p, vec2(.76 + .10 * cos(phase), .63 + .11 * sin(phase)), vec2(.35, .28));
            vec3 tint = vec3(.20, .35, .63) * blue + vec3(.39, .23, .58) * violet
                      + vec3(.19, .26, .46) * ribbon * (1. - compact * .65);
            float alpha = intensity * (.26 - compact * .09) * clamp(blue + violet + ribbon, 0., 1.);
            gl_FragColor = vec4(mix(vec3(24., 26., 28.) / 255., tint, alpha), 1.);
          }
        `}
      />
    </mesh>
  );
}
