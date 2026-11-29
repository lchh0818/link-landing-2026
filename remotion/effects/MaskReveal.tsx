import {interpolate, useCurrentFrame} from 'remotion';
import type {ReactNode} from 'react';

export function MaskReveal({children, offset=0}: {children:ReactNode; offset?:number}) {
  const f=useCurrentFrame()-offset;
  const edge=interpolate(f,[0,16],[100,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'absolute', inset:0, clipPath:'inset(0 ' + edge + '% 0 0)'}}>{children}</div>;
}
