import {Composition, Folder} from 'remotion';
import {DEMOS} from './demos';
import {shortFrames, ShortVideo} from './kit';
import {SHORTS} from './shorts';

export const RemotionRoot = () => (
  <>
    <Folder name="Demos">
      {DEMOS.map((demo) => (
        <Composition key={demo.id} id={demo.id} component={demo.component} width={1920} height={1080} fps={30} durationInFrames={demo.durationInFrames} />
      ))}
    </Folder>
    <Folder name="Shorts">
      {SHORTS.flatMap((short) => [
        <Composition key={`${short.id}-Wide`} id={`${short.id}-Wide`} component={ShortVideo} width={1920} height={1080} fps={30} durationInFrames={shortFrames(short)} defaultProps={{short}} />,
        <Composition key={`${short.id}-Phone`} id={`${short.id}-Phone`} component={ShortVideo} width={1080} height={1920} fps={30} durationInFrames={shortFrames(short)} defaultProps={{short}} />,
      ])}
    </Folder>
  </>
);
