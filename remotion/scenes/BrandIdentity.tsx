import {ThreeCanvas} from '@remotion/three';
import {useFrame} from '@react-three/fiber';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,interpolate,staticFile} from 'remotion';
import {LinkLogo3D} from '../../components/home/LinkLogo3D';
import {Headline} from './Headline';

function CameraMove({frame, phone}: {frame: number; phone: boolean}) {
 useFrame(({camera}) => {
   camera.position.set(Math.sin(frame*.046-.84)*(phone?31:112), Math.cos(frame*.055)*34, (phone?630:480)-frame*.52);
   camera.lookAt(phone?0:36, 0, 0);
 });
 return null;
}
export function BrandIdentity(){
 const f=useCurrentFrame(), {width,height}=useVideoConfig();
 const phone=width<700;
 return <AbsoluteFill style={{background:'radial-gradient(ellipse at 65% 55%,#252044,#181a1c 72%)'}}>
  <ThreeCanvas width={width} height={height} camera={{position:[0,0,phone?630:480], fov:39}}>
   <CameraMove frame={f} phone={phone} />
   <ambientLight intensity={.96} />
   <directionalLight color="#faf8ff" intensity={4.3} position={[185*Math.cos(f*.08),140,250]} />
   <pointLight color="#8b6bff" position={[180*Math.sin(f*.11),-42,170]} intensity={62000} />
   <pointLight color="#007dff" position={[-145,92*Math.sin(f*.08),65]} intensity={40000} />
   <group position={[phone?0:95,-8,interpolate(f,[0,59],[-130,74])]} rotation={[.22*Math.cos(f*.062),interpolate(f,[0,59],[-.7,.45]),-.16+.14*Math.sin(f*.05)]} scale={phone?.64:1}>
    <LinkLogo3D compact={phone} motion={{current:{phase:f/14}}} source={staticFile('assets/home-hero-logo.svg')} />
    <mesh rotation={[1.12, .48, f*.037]} position={[0, 0, -24]}>
      <torusGeometry args={[146, .38, 4, 52]} />
      <meshBasicMaterial color="#8b6bff" transparent opacity={.31} wireframe depthWrite={false} />
    </mesh>
   </group>
  </ThreeCanvas>
  <Headline label="LINK DEMO DAY" top={10}/>
 </AbsoluteFill>;
}
