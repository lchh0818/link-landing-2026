import {AbsoluteFill,staticFile} from 'remotion';
import {TransitionSeries} from '@remotion/transitions';
import {DigitalOpening} from './scenes/DigitalOpening';
import {Connection} from './scenes/Connection';
import {KineticTypography} from './scenes/KineticTypography';
import {Innovation} from './scenes/Innovation';
import {BrandIdentity} from './scenes/BrandIdentity';
import {BrandReveal} from './scenes/BrandReveal';
import {Glitch} from './effects/Glitch';

export function LinkIntro() {
  // Overlays span the edit points and consume no timeline frames.
  return <AbsoluteFill style={{background:'#181a1c',overflow:'hidden',fontFamily:'Link Film, Arial, sans-serif'}}>
   <style>{'@font-face{font-family:"Link Film";src:url("' + staticFile('fonts/home-inter.woff2') + '") format("woff2");font-weight:100 900;}'}</style>
   <TransitionSeries>
    <TransitionSeries.Sequence name="Digital Opening" durationInFrames={60}><DigitalOpening /></TransitionSeries.Sequence>
    <TransitionSeries.Overlay durationInFrames={8}><Glitch /></TransitionSeries.Overlay>
    <TransitionSeries.Sequence name="Connection" durationInFrames={60}><Connection /></TransitionSeries.Sequence>
    <TransitionSeries.Overlay durationInFrames={8}><Glitch /></TransitionSeries.Overlay>
    <TransitionSeries.Sequence name="Kinetic Typography" durationInFrames={60}><KineticTypography /></TransitionSeries.Sequence>
    <TransitionSeries.Overlay durationInFrames={8}><Glitch /></TransitionSeries.Overlay>
    <TransitionSeries.Sequence name="Innovation" durationInFrames={60}><Innovation /></TransitionSeries.Sequence>
    <TransitionSeries.Overlay durationInFrames={8}><Glitch /></TransitionSeries.Overlay>
    <TransitionSeries.Sequence name="Brand Identity" durationInFrames={60}><BrandIdentity /></TransitionSeries.Sequence>
    <TransitionSeries.Overlay durationInFrames={8}><Glitch /></TransitionSeries.Overlay>
    <TransitionSeries.Sequence name="Brand Reveal" durationInFrames={60}><BrandReveal /></TransitionSeries.Sequence>
   </TransitionSeries>
  </AbsoluteFill>;
}
