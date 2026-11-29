import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FilmGrain} from '../effects/FilmGrain';
import {RGBSplit} from '../effects/RGBSplit';

export function DigitalOpening(){
 const f=useCurrentFrame(), {width,height}=useVideoConfig();
 const push=interpolate(f,[0,59],[.72,1.52]);
 return <AbsoluteFill style={{overflow:'hidden',background:'radial-gradient(ellipse at 28% 48%,#1345b3 0%,#101430 38%,#181a1c 76%)'}}>
  <AbsoluteFill style={{top:'24%', perspective:height*.53, opacity:.32, overflow:'hidden'}}>
    <div style={{position:'absolute',inset:'-15% -25%',transform:'rotateX(53deg) translateY('+(f*2)+'px)', backgroundSize:width*.067+'px '+width*.067+'px',backgroundImage:'linear-gradient(90deg,#8b6bff 1px,transparent 1px),linear-gradient(#007dff 1px,transparent 1px)',maskImage:'linear-gradient(transparent,black 34%,transparent)'}} />
  </AbsoluteFill>
  <div style={{position:'absolute', left:'21%',top:'12%', width:'58%', height:'66%',scale:String(push),perspective:height*.88, transformStyle:'preserve-3d'}}>
    {[0,1,2,3].map(i=><div key={i} style={{position:'absolute',inset:'13% 20%',border:'1px solid '+['#007dff','#8b6bff','#d946ef','#8b6bff'][i],transform:'translateZ('+(i*47+f*2)+'px) rotateX('+(54+i*13+f*.6)+'deg) rotateY('+(36-i*16+f*.7)+'deg) rotateZ('+(-34+i*35+f*.2)+'deg)',boxShadow:'inset 0 0 18px #8b6bff55,0 0 22px #007dff34'}}/>)}
  </div>
  <FilmGrain />
  <div style={{position:'absolute',top:'11%',left:'8%',fontSize:width*.032,fontWeight:900,letterSpacing:'.24em'}}><RGBSplit separation={f>34&&f<44?6*Math.sin(f*2):0}>LINK</RGBSplit></div>
 </AbsoluteFill>;
}
