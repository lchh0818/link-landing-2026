import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

export function FilmGrain() {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents:'none', opacity:0.34}}>
    {Array.from({length:54},(_,i)=><i key={i} style={{position:'absolute', left:random(i*2+3)*100+'%', top:random(i*2+4)*100+'%', width:1+i%3, height:1+i%3, borderRadius:'50%', background:'#b8aefb', opacity:0.25+0.65*random(Math.floor(f/3)*100+i)}}/>)}
  </AbsoluteFill>;
}
