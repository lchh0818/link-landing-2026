import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {RGBSplit} from '../effects/RGBSplit';
import {MotionBlur} from '../effects/MotionBlur';

export function Headline({label, sub, top=9, large=false}: {label:string; sub?:string; top?:number; large?:boolean}) {
 const frame=useCurrentFrame();
 const {width,fps}=useVideoConfig();
 const progress=spring({frame:frame-2,fps,config:{damping:19,stiffness:154}});
 const shift=interpolate(progress,[0,1],[width*.11,0]);
 const separation=frame>4&&frame<17?Math.sin(frame*1.82)*Math.min(11,width/55):0;
 return <div style={{position:'absolute',left:'8%',right:'7%',top:top+'%',fontWeight:900,letterSpacing:'-.08em',fontSize:width*(large?.175:label.length>12?.083:.123),lineHeight:.91,clipPath:'inset(0 -5% 0 -5%)'}}>
   <div style={{translate:shift+'px 0',scale:'1 '+(1+Math.max(0,1-progress)*.25),opacity:Math.min(1,progress*2.1)}}>
     <MotionBlur distance={Math.abs(shift)*.24}><RGBSplit separation={separation}>{label}</RGBSplit></MotionBlur>
     {sub&&<div style={{marginTop:width*.013,color:'#fff',fontSize:width*.016,letterSpacing:'.25em',fontWeight:750}}>{sub}</div>}
   </div>
 </div>;
}
