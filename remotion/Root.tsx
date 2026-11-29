import {Composition} from 'remotion';
import {LinkIntro} from './LinkIntro';
export function Root() {
  return <>
    <Composition id="LinkIntro" component={LinkIntro} width={1920} height={1080} fps={30} durationInFrames={360} />
    <Composition id="LinkIntroMobile" component={LinkIntro} width={432} height={720} fps={30} durationInFrames={360} />
  </>;
}
