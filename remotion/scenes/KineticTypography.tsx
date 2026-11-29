import {AbsoluteFill, interpolate, useCurrentFrame,useVideoConfig} from 'remotion';
import {MaskReveal} from '../effects/MaskReveal';
import {Headline} from './Headline';
import {FilmGrain} from '../effects/FilmGrain';
export function KineticTypography(){
 const f=useCurrentFrame(), {width}=useVideoConfig();
 return <AbsoluteFill style={{overflow:'hidden',backgroundColor:f<36?'#1345b3':'#242045'}}>
  <div style={{position:'absolute',top:'32%',left:'-15%',fontSize:width*.44,fontWeight:900,color:'transparent',whiteSpace:'nowrap',WebkitTextStroke:'2px #8b6bff',opacity:.47,translate:interpolate(f,[0,59],[16,-24])+'% 0', transform:'skewX(-14deg)'}}>CREATE.</div>
  <div style={{position:'absolute',inset:0,background:'linear-gradient(112deg,transparent 37%,#d946ef45 38%,transparent 40%)',translate:(66-f*2.2)+'% 0'}} />
  <MaskReveal><Headline label="CREATE." large top={11}/></MaskReveal>
  <FilmGrain />
 </AbsoluteFill>;
}
