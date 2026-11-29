import type {ReactNode} from 'react';

export function RGBSplit({children, separation}: {children:ReactNode; separation:number}) {
  return <div style={{position:'relative', color:'white', textShadow:separation ? 'calc(' + separation + ' * 1px) 0 #d946ef, calc(' + -separation + ' * 1px) 0 #007dff' : 'none'}}>{children}</div>;
}
