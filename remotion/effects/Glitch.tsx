import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export function Glitch() {
  const frame = useCurrentFrame();
  const energy = interpolate(frame, [0,2,5,7], [0,0.55,0.32,0], {extrapolateRight:'clamp'});
  return <AbsoluteFill style={{pointerEvents:'none', opacity:energy, mixBlendMode:'screen'}}>
    <div style={{position:'absolute', top:'27%', left:0, width:'100%', height:'5%', background:'linear-gradient(90deg,#007dff,transparent 75%)', translate: (frame % 2 ? 9 : -9) + '% 0'}} />
    <div style={{position:'absolute', top:'72%', right:0, width:'82%', height:'2%', background:'linear-gradient(90deg,transparent,#d946ef)', translate: (frame % 2 ? -6 : 6) + '% 0'}} />
  </AbsoluteFill>;
}
