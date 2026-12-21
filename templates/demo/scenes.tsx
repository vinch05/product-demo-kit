import type {FC} from 'react';
import {BenefitsSlide, c, RecapSlide, Screen as KitScreen, StepsSlide, TitleSlide, type ScreenProps} from '../../kit';
import {LOGO, SCREENS} from './brand';
import {local, localEnd} from './timeline';

const Screen: FC<Omit<ScreenProps, 'dir'>> = (props) => <KitScreen dir={SCREENS} {...props} />;

export const TitleScene: FC = () => {
  const L = local('title');
  return <TitleSlide logo={LOGO} title="__TITLE__" promise="Open it, use it, and get the result you need." promiseAt={L('promise', 'You’ll')} facts={['Walkthrough']} shot={{src: `${SCREENS}/result.jpg`}} />;
};

export const BenefitsScene: FC = () => {
  const L = local('benefits');
  return (
    <BenefitsSlide
      eyebrow="__TITLE__"
      title="What it does for you"
      benefits={[
        {at: L('benefit1', 'First'), icon: 'sparkle', title: 'The main outcome', body: 'What the viewer gets, and what makes it possible.'},
        {at: L('benefit2', 'Second'), icon: 'clock', title: 'Less work', body: 'What they no longer have to do.'},
        {at: L('benefit3', 'third'), icon: 'flag', title: 'Fewer surprises', body: 'What it catches early.'},
      ]}
    />
  );
};

export const StepsScene: FC = () => {
  const L = local('steps');
  return (
    <StepsSlide
      title="Three simple steps"
      steps={[
        {at: L('step1', 'One'), icon: 'layers', who: 'You', title: 'Open it', body: 'From the menu.'},
        {at: L('step2', 'Two'), icon: 'pen', who: 'You', title: 'Fill it in', body: 'Add the details and save.'},
        {at: L('step3', 'Three'), icon: 'check', who: 'You', title: 'Review the result', body: 'See the status at a glance.'},
      ]}
    />
  );
};

export const OpenScene: FC = () => {
  const L = local('open');
  const click = L('open', 'open');
  return (
    <Screen
      url={{dashboard: 'Dashboard', form: '__TITLE__'}}
      shots={[
        {src: 'dashboard', f: 0},
        {src: 'form', f: click + 8},
      ]}
      cam={[
        {f: L('open', 'dashboard'), z: 1.06},
        {f: L('open', 'menu') - 6, x: 260, y: 260, z: 1.7, d: 30},
        {f: click + 8, z: 1, d: 22},
      ]}
      cursor={[{f: click, x: 120, y: 183, click: true, d: 26}]}
      rings={[{from: L('open', 'menu'), to: click + 4, r: [12, 166, 240, 34], label: '__TITLE__', side: 'right'}]}
    />
  );
};

export const UseScene: FC = () => {
  const L = local('use');
  const save = L('use', 'Save');
  const ready = L('result', 'ready');
  return (
    <Screen
      url={{form: '__TITLE__', result: '__TITLE__  ›  Result'}}
      shots={[
        {src: 'form', f: 0},
        {src: 'result', f: save + 10},
      ]}
      cam={[
        {f: L('use', 'details') - 6, x: 800, y: 430, z: 1.4, d: 26},
        {f: save + 10, z: 1, d: 24},
        {f: ready - 6, x: 900, y: 300, z: 1.4, d: 26},
      ]}
      cursor={[{f: save, x: 1000, y: 600, click: true, d: 24}]}
      rings={[
        {from: L('use', 'details'), to: save - 4, r: [550, 370, 500, 130], label: 'Fill in the details', side: 'top', dim: false},
        {from: ready, to: localEnd('use')('result') + 30, r: [436, 118, 72, 36], label: 'Ready', side: 'right', color: c.green},
      ]}
    />
  );
};

export const RecapScene: FC = () => {
  const L = local('recap');
  return (
    <RecapSlide
      title="__TITLE__, end to end"
      dir={SCREENS}
      tiles={[
        {at: L('recap', 'Finding'), icon: 'layers', text: 'Open it', where: 'Menu › __TITLE__', shot: 'dashboard', x: 260, y: 200},
        {at: L('recap', 'filling'), icon: 'pen', text: 'Fill it in', where: '__TITLE__', shot: 'form', x: 800, y: 430},
        {at: L('recap', 'reviewing'), icon: 'check', text: 'Review the result', where: '__TITLE__ › Result', shot: 'result', x: 900, y: 300},
      ]}
      closing={{at: L('close', 'It’s'), words: ['Open', 'Fill in', 'Review'], tail: 'all in one place'}}
      end={{at: localEnd('recap')('close') + 6, logo: LOGO, title: '__TITLE__', next: 'Open __TITLE__ from the menu to get started.'}}
    />
  );
};
