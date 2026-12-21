import {Audio} from '@remotion/media';
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions, Stage} from './chrome';
import {clamp, inOut} from './theme';
import type {Caption} from './timeline';

export type Sfx = readonly [file: string, frame: number, volume: number];

export const SFX = {
  click: 'sfx/click.wav',
  soft: 'sfx/soft.wav',
  whoosh: 'sfx/whoosh.wav',
  ding: 'sfx/ding.wav',
  impact: 'sfx/impact.wav',
  riser: 'sfx/riser.wav',
} as const;

const Crossfade: FC<{duration: number; overlap: number; first: boolean; last: boolean; children: ReactNode}> = ({duration, overlap, first, last, children}) => {
  const f = useCurrentFrame();
  const fadeIn = first ? 1 : interpolate(f, [overlap * 0.35, overlap], [0, 1], {...clamp, easing: inOut});
  const fadeOut = last ? 1 : interpolate(f, [duration, duration + overlap * 0.65], [1, 0], {...clamp, easing: inOut});
  return <AbsoluteFill style={{opacity: Math.min(fadeIn, fadeOut)}}>{children}</AbsoluteFill>;
};

// Plays the scenes with matching crossfades, the header and captions, the voice, sound effects and a music bed that dips under the voice.
export const DemoShell = <N extends string, C extends string>({
  scenes,
  timeline,
  voiceFile,
  sfx,
  music,
  header,
  musicUnderVoice = 0.1,
  musicInBreaks = 0.17,
  voiceVolume = 1.6,
}: {
  scenes: Record<N, FC>;
  timeline: {sceneNames: N[]; sceneAt: Record<N, {from: number; duration: number}>; cueOrder: C[]; cueStart: Record<C, number>; cueEnd: Record<C, number>; duration: number; overlap: number; captions: Caption[]};
  voiceFile: (id: C) => string;
  sfx: readonly Sfx[];
  music?: string;
  header?: ReactNode;
  musicUnderVoice?: number;
  musicInBreaks?: number;
  voiceVolume?: number;
}) => {
  const {sceneNames, sceneAt, cueOrder, cueStart, cueEnd, duration, overlap, captions} = timeline;
  const speaking = cueOrder.map((id) => [cueStart[id], cueEnd[id]] as const);
  const musicVolume = (f: number) => {
    const near = speaking.reduce((best, [from, to]) => Math.min(best, f < from ? from - f : f > to ? f - to : 0), Infinity);
    const level = interpolate(near, [0, 12], [musicUnderVoice, musicInBreaks], clamp);
    return level * interpolate(f, [0, 30, duration - 90, duration - 1], [0, 1, 1, 0], clamp);
  };
  return (
    <AbsoluteFill>
      <Stage />
      {sceneNames.map((name, i) => {
        const Scene = scenes[name] as FC;
        const {from, duration: length} = sceneAt[name];
        const last = i === sceneNames.length - 1;
        return (
          <Sequence key={name} name={name} from={from} durationInFrames={length + (last ? 0 : overlap)}>
            <Crossfade duration={length} overlap={overlap} first={i === 0} last={last}>
              <Scene />
            </Crossfade>
          </Sequence>
        );
      })}
      {header}
      <Captions captions={captions} />
      {cueOrder.map((id) => (
        <Sequence key={id} name={`voice ${id}`} from={cueStart[id]} layout="none">
          <Audio src={staticFile(voiceFile(id))} volume={voiceVolume} />
        </Sequence>
      ))}
      {sceneNames.slice(1).map((name) => (
        <Sequence key={`whoosh-${name}`} name="whoosh" from={Math.max(0, sceneAt[name].from - 4)} durationInFrames={45} layout="none">
          <Audio src={staticFile(SFX.whoosh)} volume={0.12} />
        </Sequence>
      ))}
      {sfx.map(([file, frame, volume], i) => (
        <Sequence key={i} name={file.split('/').at(-1)} from={Math.max(0, frame)} durationInFrames={45} layout="none">
          <Audio src={staticFile(file)} volume={volume} />
        </Sequence>
      ))}
      {music && <Audio src={staticFile(music)} volume={musicVolume} />}
    </AbsoluteFill>
  );
};
