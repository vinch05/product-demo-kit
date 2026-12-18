import type {FC} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {c, clamp, ease, Eyebrow, font, Icon, LogoChip, mix, pop, Screen as KitScreen, type IconName, type ScreenProps} from '../../kit';
import {LOGO, SCREENS} from './brand';
import {local, localEnd} from './timeline';

const Screen: FC<Omit<ScreenProps, 'dir'>> = (props) => <KitScreen dir={SCREENS} {...props} />;

const BENEFITS: {word: string; icon: IconName; title: string; body: string}[] = [
  {word: 'transactions', icon: 'table', title: 'From your transactions', body: 'Income and expenses are pulled in for you.'},
  {word: 'clean', icon: 'sparkle', title: 'A clean summary', body: 'Totals, margin and monthly trends.'},
  {word: 'share', icon: 'send', title: 'Share in seconds', body: 'Export a polished PDF.'},
];

export const TitleScene: FC = () => {
  const f = useCurrentFrame();
  const L = local('title');
  const logo = ease(f, 6, 22);
  const title = ease(f, 18, 24);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <div style={{position: 'absolute', left: 120, top: 140, opacity: logo, transform: `translateY(${(1 - logo) * -20}px)`}}>
        <LogoChip src={LOGO.src} ratio={LOGO.ratio} height={54} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 300}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, background: c.red, fontWeight: 800, fontSize: 18, letterSpacing: 2.5, transform: `scale(${Math.min(1, pop(f, 14))})`, transformOrigin: '0 50%'}}>
          <Icon name="sparkle" size={18} color={c.paper} />
          NEW FEATURE
        </div>
        <div style={{marginTop: 24, fontSize: 96, fontWeight: 800, letterSpacing: -2, opacity: title, transform: `translateY(${(1 - title) * 30}px)`}}>Reports</div>
      </div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 600, display: 'flex', gap: 30}}>
        {BENEFITS.map((b) => {
          const s = Math.min(1, pop(f, L('why', b.word) - 4));
          return (
            <div key={b.word} style={{flex: 1, opacity: s, transform: `translateY(${(1 - s) * 40}px)`, display: 'flex', alignItems: 'center', gap: 18, padding: '24px 26px', borderRadius: 20, background: c.paper, color: c.text, boxShadow: '0 24px 50px rgba(0,0,0,0.35)'}}>
              <div style={{width: 60, height: 60, borderRadius: 16, background: c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin((f - L('why', b.word)) / 5) * 8 * Math.max(0, 1 - (f - L('why', b.word)) / 30)}deg)`}}>
                <Icon name={b.icon} size={30} color={c.paper} />
              </div>
              <div>
                <div style={{fontSize: 26, fontWeight: 800, color: c.navy}}>{b.title}</div>
                <div style={{fontSize: 19, color: c.sub, marginTop: 4}}>{b.body}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const OpenScene: FC = () => {
  const L = local('open');
  const click = L('open', 'Reports');
  return (
    <Screen
      url={{dashboard: 'Dashboard', reports: 'Reports'}}
      shots={[
        {src: 'dashboard', f: 0},
        {src: 'reports', f: click + 10},
      ]}
      cam={[
        {f: L('open', 'dashboard') - 4, z: 1.05, d: 24},
        {f: L('open', 'menu') - 10, x: 300, y: 200, z: 1.7, d: 26},
        {f: click + 10, z: 1, d: 22},
      ]}
      cursor={[{f: click, x: 110, y: 138, click: true, d: 26}]}
      rings={[{from: L('open', 'open'), to: click + 4, r: [14, 118, 221, 40], label: 'Reports', side: 'right'}]}
    />
  );
};

export const ReviewScene: FC = () => {
  const L = local('review');
  return (
    <Screen
      url="Reports"
      shots={[{src: 'reports', f: 0}]}
      cam={[{f: L('list', 'Every') - 4, x: 900, y: 260, z: 1.35, d: 28}]}
      rings={[
        {from: L('list', 'Every'), to: L('list', 'status'), r: [286, 94, 1278, 302], dim: false},
        {from: L('list', 'status'), to: localEnd('review')('list') + 30, r: [1046, 162, 110, 200], label: 'Status at a glance', side: 'bottom', color: c.amber},
      ]}
    />
  );
};

export const CreateScene: FC = () => {
  const L = local('create');
  const clickNew = L('create', 'New');
  const typed = L('create', 'name');
  const period = L('create', 'period');
  const create = L('create', 'Create');
  return (
    <Screen
      url={{reports: 'Reports', 'new-report': 'Reports  ›  New report', 'new-report-filled': 'Reports  ›  New report', report: 'Reports  ›  Q4 Summary'}}
      shots={[
        {src: 'reports', f: 0},
        {src: 'new-report', f: clickNew + 8},
        {src: 'new-report-filled', f: typed + 6},
        {src: 'report', f: create + 10},
      ]}
      cam={[
        {f: 0, x: 900, y: 260, z: 1.35, d: 1},
        {f: clickNew - 14, x: 1300, y: 200, z: 1.6, d: 22},
        {f: clickNew + 8, x: 800, y: 450, z: 1.45, d: 24},
        {f: create + 10, z: 1, d: 24},
      ]}
      cursor={[
        {f: clickNew, x: 1480, y: 136, click: true, d: 22},
        {f: typed, x: 800, y: 396, click: true, d: 20},
        {f: period, x: 800, y: 475, click: true, d: 16},
        {f: create, x: 1012, y: 596, click: true, d: 18},
      ]}
      rings={[
        {from: typed, to: period, r: [548, 375, 504, 42], label: 'Name it', side: 'top', dim: false},
        {from: period, to: create - 2, r: [548, 453, 504, 44], label: 'Pick the period', side: 'bottom', dim: false},
      ]}
    />
  );
};

export const ShareScene: FC = () => {
  const L = local('share');
  return (
    <Screen
      url="Reports  ›  Q4 Summary"
      shots={[{src: 'report', f: 0}]}
      cam={[
        {f: 0, z: 1, d: 1},
        {f: L('ready', 'Totals') - 6, x: 925, y: 330, z: 1.3, d: 28},
        {f: L('share', 'Export') - 10, x: 1300, y: 200, z: 1.6, d: 24},
      ]}
      cursor={[{f: L('share', 'Export'), x: 1485, y: 136, click: true, d: 24}]}
      rings={[
        {from: L('ready', 'ready'), to: L('ready', 'Totals'), r: [436, 118, 72, 36], label: 'Ready', side: 'right', color: c.green},
        {from: L('ready', 'Totals'), to: L('ready', 'trends'), r: [309, 169, 1232, 111], dim: false},
        {from: L('ready', 'trends'), to: L('share', 'Export') - 4, r: [332, 357, 1186, 200], label: 'Monthly trend', side: 'top', dim: false},
        {from: L('share', 'Export'), to: localEnd('share')('share') + 30, r: [1429, 117, 112, 38], label: 'Export PDF', side: 'bottom'},
      ]}
    />
  );
};

const RECAP: {word: string; icon: IconName; text: string; shot: string}[] = [
  {word: 'Reports', icon: 'layers', text: 'Open Reports', shot: 'dashboard'},
  {word: 'Acme', icon: 'pen', text: 'Create a report', shot: 'new-report-filled'},
  {word: 'Find', icon: 'send', text: 'Export and share', shot: 'report'},
];

export const EndScene: FC = () => {
  const f = useCurrentFrame();
  const L = local('end');
  const end = ease(f, localEnd('end')('close') + 4, 24);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <div style={{opacity: 1 - end}}>
        <div style={{position: 'absolute', left: 120, top: 180, opacity: ease(f, 4, 18)}}>
          <Eyebrow>Recap</Eyebrow>
          <div style={{fontSize: 64, fontWeight: 800, marginTop: 10}}>Reports, end to end</div>
        </div>
        <div style={{position: 'absolute', left: 120, right: 120, top: 380, display: 'flex', gap: 30}}>
          {RECAP.map((r, i) => {
            const s = Math.min(1, pop(f, L('close', r.word) - 6 + i * 6));
            return (
              <div key={r.text} style={{flex: 1, opacity: mix(0.15, 1, s), transform: `translateY(${(1 - s) * 30}px)`, borderRadius: 20, overflow: 'hidden', background: c.paper, color: c.text}}>
                <div style={{height: 180, overflow: 'hidden', position: 'relative', background: c.mist}}>
                  <Img src={staticFile(`${SCREENS}/${r.shot}.jpg`)} style={{position: 'absolute', width: 880, left: -60, top: -20}} />
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '18px 22px'}}>
                  <div style={{width: 46, height: 46, borderRadius: 12, background: c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Icon name={r.icon} size={24} color={c.paper} />
                  </div>
                  <div style={{fontSize: 26, fontWeight: 700}}>
                    {i + 1}. {r.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <AbsoluteFill style={{opacity: end, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30}}>
        <div style={{transform: `scale(${interpolate(end, [0, 1], [0.92, 1], clamp)})`}}>
          <LogoChip src={LOGO.src} ratio={LOGO.ratio} height={80} />
        </div>
        <div style={{fontSize: 60, fontWeight: 800}}>Reports</div>
        <div style={{fontSize: 28, color: 'rgba(255,255,255,0.8)'}}>Find it in the menu today.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
