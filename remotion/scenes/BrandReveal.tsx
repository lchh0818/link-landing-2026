import {AbsoluteFill,Freeze,OffthreadVideo,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Headline} from './Headline';
export function BrandReveal(){
 const f=useCurrentFrame(),{width}=useVideoConfig();
 const alpha=interpolate(f,[28,52],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <AbsoluteFill style={{background:'#181a1c'}}>
  <Freeze frame={0}><OffthreadVideo muted src={staticFile(width<700?'videos/link-hero-cinematic-mobile.mp4':'videos/link-hero-cinematic.mp4')} style={{width:'100%',height:'100%',objectFit:'cover'}} /></Freeze>
  <AbsoluteFill style={{opacity:alpha,background:'linear-gradient(160deg,#181a1cc7,transparent 65%)'}}>
   {[0,1,2].map(i=>{
     const fLocal=f-i*4;
     const travel=interpolate(fLocal,[0,24],[44,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
     const visibility=interpolate(fLocal,[0,10,28],[.56,.28,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
     return <div key={i} style={{position:'absolute',right:(14+i*9)+'%',top:(17+i*8)+'%',width:'32%',height:'58%',border:'1px solid #8b6bff',translate:travel+'% 0',rotate:(-15+i*11)+'deg',opacity:visibility}} />;
   })}
   <Headline label="FUTURE INNOVATORS" top={11} />
  </AbsoluteFill>
 </AbsoluteFill>;
}
