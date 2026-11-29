import {PhotoMontage} from '../effects/PhotoMontage';
import {Headline} from './Headline';
import {Glitch} from '../effects/Glitch';
import {Sequence} from 'remotion';
export function Innovation(){return <>
 <PhotoMontage photos={['02','17','18']} sequential />
 <Headline label="GROW." sub="LINK DEMO DAY  /  2025" />
 <Sequence from={17} durationInFrames={8} layout="none"><Glitch/></Sequence>
 <Sequence from={37} durationInFrames={8} layout="none"><Glitch/></Sequence>
</>}
