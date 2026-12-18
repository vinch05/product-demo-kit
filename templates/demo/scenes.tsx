import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {c, ease, Eyebrow, font, LogoChip, pop, Screen as KitScreen, type ScreenProps} from '../../kit';
import {LOGO, SCREENS} from './brand';
import {local} from './timeline';

const Screen: FC<Omit<ScreenProps, 'dir'>> = (props) => <KitScreen dir={SCREENS} {...props} />;

export const TitleScene: FC = () => {
  const f = useCurrentFrame();
  const logo = ease(f, 6, 22);
  const title = ease(f, 22, 24);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper, padding: '150px 120px'}}>
      <div style={{opacity: logo}}>
        <LogoChip src={LOGO.src} ratio={LOGO.ratio} height={54} />
      </div>
      <div style={{marginTop: 120, transform: `scale(${Math.min(1, pop(f, 16))})`, transformOrigin: '0 50%'}}>
        <Eyebrow>New feature</Eyebrow>
      </div>
      <div style={{marginTop: 20, fontSize: 92, fontWeight: 800, letterSpacing: -2, opacity: title}}>__TITLE__</div>
    </AbsoluteFill>
  );
};

export const OpenScene: FC = () => {
  const L = local('open');
  const click = L('open', 'open');
  return (
    <Screen
      url={{dashboard: 'Dashboard'}}
      shots={[{src: 'dashboard', f: 0}]}
      cam={[{f: L('open', 'menu') - 6, x: 260, y: 260, z: 1.7, d: 30}]}
      cursor={[{f: click, x: 120, y: 183, click: true, d: 26}]}
      rings={[{from: L('open', 'menu'), to: click + 4, r: [12, 166, 240, 34], label: '__TITLE__', side: 'right'}]}
    />
  );
};

export const EndScene: FC = () => {
  const f = useCurrentFrame();
  const p = ease(f, 10, 24);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper, opacity: p, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34}}>
      <LogoChip src={LOGO.src} ratio={LOGO.ratio} height={80} />
      <div style={{fontSize: 64, fontWeight: 800}}>__TITLE__</div>
    </AbsoluteFill>
  );
};
