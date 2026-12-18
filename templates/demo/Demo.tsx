import type {FC} from 'react';
import {DemoShell, Header, SFX, type Sfx} from '../../kit';
import {BRAND, CHAPTERS, ROLES} from './brand';
import {voiceFile} from './narration';
import {EndScene, OpenScene, TitleScene} from './scenes';
import {at, sceneAt, timeline, type SceneName} from './timeline';

const SCENES: Record<SceneName, FC> = {title: TitleScene, open: OpenScene, end: EndScene};

const EFFECTS: readonly Sfx[] = [[SFX.click, at('open', 'open'), 0.35]];

export const __COMPONENT__: FC = () => (
  <DemoShell
    scenes={SCENES}
    timeline={timeline}
    voiceFile={voiceFile}
    sfx={EFFECTS}
    music="demos/__SLUG__/music.wav"
    header={<Header brand={BRAND} chapters={CHAPTERS} roles={ROLES} sceneAt={sceneAt} start={sceneAt.open.from} end={sceneAt.end.from} />}
  />
);
