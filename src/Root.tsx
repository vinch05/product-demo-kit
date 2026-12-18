import {Composition, Folder} from 'remotion';
import {DEMOS} from './demos';

export const RemotionRoot = () => (
  <Folder name="Demos">
    {DEMOS.map((demo) => (
      <Composition key={demo.id} id={demo.id} component={demo.component} width={1920} height={1080} fps={30} durationInFrames={demo.durationInFrames} />
    ))}
  </Folder>
);
