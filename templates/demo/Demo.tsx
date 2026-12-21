import type {FC} from 'react';
import {DemoShell, Header, SFX, type Sfx} from '../../kit';
import {BRAND, CHAPTERS, ROLES} from './brand';
import {voiceFile} from './narration';
import {BenefitsScene, OpenScene, RecapScene, StepsScene, TitleScene, UseScene} from './scenes';
import {at, cueStart, sceneAt, timeline, type SceneName} from './timeline';

const SCENES: Record<SceneName, FC> = {title: TitleScene, benefits: BenefitsScene, steps: StepsScene, open: OpenScene, use: UseScene, recap: RecapScene};

const EFFECTS: readonly Sfx[] = [
  ...(['benefit1', 'benefit2', 'benefit3'] as const).map((id): Sfx => [SFX.soft, cueStart[id], 0.25]),
  ...(['step1', 'step2', 'step3'] as const).map((id): Sfx => [SFX.soft, cueStart[id] - 2, 0.25]),
  [SFX.click, at('open', 'open'), 0.35],
  [SFX.click, at('use', 'Save'), 0.35],
  [SFX.ding, at('result', 'ready'), 0.18],
];

export const __COMPONENT__: FC = () => (
  <DemoShell
    scenes={SCENES}
    timeline={timeline}
    voiceFile={voiceFile}
    sfx={EFFECTS}
    music="demos/__SLUG__/music.wav"
    header={<Header brand={BRAND} chapters={CHAPTERS} roles={ROLES} sceneAt={sceneAt} start={sceneAt.open.from} end={sceneAt.recap.from} />}
  />
);
