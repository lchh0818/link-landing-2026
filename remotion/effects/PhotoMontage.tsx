import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {eventPhoto} from '../config';

export function PhotoMontage({photos, sequential=false}: {photos:readonly string[]; sequential?:boolean}) {
  const frame=useCurrentFrame();
  const {width}=useVideoConfig();
  const current=Math.min(photos.length-1,Math.floor(frame/20));
  return <AbsoluteFill style={{display:'grid',gridTemplateColumns:sequential?'1fr':'repeat(3, minmax(0, 1fr))', gap:width<700?3:8, background:'#141319'}}>
    {photos.map((photo,i)=> {
      if(sequential&&i!==current) return null;
      const f=sequential?frame-i*20:frame-i*4;
      const crop=interpolate(f, [0,10],[100,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
      const zoom=interpolate(f,[0,60],[1.05,1.32],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
      return <div key={photo} style={{overflow:'hidden',clipPath:'inset(0 0 '+crop+'% 0)',position:'relative'}}>
        <Img src={staticFile(eventPhoto(photo))} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:i===0?'52% 49%':i===1?'59% 49%':'50% 47%',scale:String(zoom),translate:((i%2?-1:1)*Math.max(0,f)/16)+'% 0', filter:sequential&&i===1?'grayscale(1) contrast(1.1)':undefined}}/>
      </div>;
    })}
    <AbsoluteFill style={{background:sequential?'linear-gradient(180deg,#181a1c99,transparent 55%,#181a1c5c)':'linear-gradient(155deg,#1345b37a,transparent 58%,#181a1c75)',pointerEvents:'none'}} />
  </AbsoluteFill>;
}
