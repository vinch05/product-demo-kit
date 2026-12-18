import type {FC} from 'react';
import {DemoShell, Header, SFX, type Sfx} from '../../kit';
import {BRAND, CHAPTERS, ROLES} from './brand';
import {voiceFile} from './narration';
import {CreateScene, EndScene, OpenScene, ReviewScene, ShareScene, TitleScene} from './scenes';
import {at, sceneAt, timeline, type SceneName} from './timeline';

const SCENES: Record<SceneName, FC> = {title: TitleScene, open: OpenScene, review: ReviewScene, create: CreateScene, share: ShareScene, end: EndScene};

const EFFECTS: readonly Sfx[] = [
  ...(['transactions', 'clean', 'share'] as const).map((w): Sfx => [SFX.soft, at('why', w) - 4, 0.25]),
  [SFX.click, at('open', 'Reports'), 0.35],
  [SFX.click, at('create', 'New'), 0.35],
  [SFX.click, at('create', 'name'), 0.25],
  [SFX.click, at('create', 'period'), 0.25],
  [SFX.click, at('create', 'Create'), 0.35],
  [SFX.ding, at('ready', 'ready'), 0.2],
  [SFX.click, at('share', 'Export'), 0.35],
];

export const SampleReportsDemo: FC = () => (
  <DemoShell
    scenes={SCENES}
    timeline={timeline}
    voiceFile={voiceFile}
    sfx={EFFECTS}
    music="demos/sample-reports/music.wav"
    header={<Header brand={BRAND} chapters={CHAPTERS} roles={ROLES} sceneAt={sceneAt} start={sceneAt.open.from} end={sceneAt.end.from} />}
  />
);
