import type {ReactNode} from 'react';

export function MotionBlur({children, distance}: {children:ReactNode; distance:number}) {
  return <div style={{position:'relative'}}>
    <div aria-hidden="true" style={{position:'absolute', inset:0, translate: -distance + 'px 0', opacity:Math.min(0.26,distance/95), filter:'blur(6px)'}}>{children}</div>
    <div style={{position:'relative'}}>{children}</div>
  </div>;
}
