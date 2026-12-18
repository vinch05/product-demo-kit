import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Icon, type IconName} from './icons';
import {c, clamp, ease, font, mix} from './theme';
import type {Caption} from './timeline';

export const Stage: FC<{children?: ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 140) * 40;
  return (
    <AbsoluteFill style={{background: `radial-gradient(1200px 800px at ${30 + drift / 10}% 0%, #133a6b 0%, ${c.navy} 45%, ${c.navyDeep} 100%)`, fontFamily: font}}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)',
          backgroundSize: '34px 34px',
          backgroundPosition: `${drift}px 0px`,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.9), rgba(0,0,0,0.15))',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

export const LogoChip: FC<{src: string; ratio: number; height?: number; style?: CSSProperties}> = ({src, ratio, height = 44, style}) => (
  <div style={{background: c.paper, borderRadius: height * 0.3, padding: `${height * 0.18}px ${height * 0.36}px`, display: 'inline-flex', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', ...style}}>
    <Img src={staticFile(src)} style={{height, width: height * ratio}} />
  </div>
);

export const Eyebrow: FC<{children: ReactNode; color?: string; style?: CSSProperties}> = ({children, color = '#8fb6ff', style}) => (
  <div style={{fontSize: 18, letterSpacing: 3, fontWeight: 700, color, textTransform: 'uppercase', ...style}}>{children}</div>
);

export const Captions: FC<{captions: Caption[]}> = ({captions}) => {
  const f = useCurrentFrame();
  const chunk = captions.find((k) => f >= k.from && f < k.to);
  if (!chunk) return null;
  const p = ease(f, chunk.from, 6);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', fontFamily: font}}>
      <div style={{maxWidth: 1500, padding: '11px 26px', borderRadius: 14, background: 'rgba(5,17,34,0.86)', color: c.paper, fontSize: 30, fontWeight: 500, lineHeight: 1.3, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 6}px)`, boxShadow: '0 8px 30px rgba(0,0,0,0.35)'}}>{chunk.text}</div>
    </div>
  );
};

export type Role = {label: string; short: string; color: string; icon: IconName};
export type Chapter<N extends string, R extends string> = {scene: N; label: string; title: string; role: R};

export const HEADER_H = 76;

// Top bar during the walkthrough: product name, chapter tracker, role pill and the chapter toast.
export const Header = <N extends string, R extends string>({
  brand,
  chapters,
  roles,
  sceneAt,
  start,
  end,
}: {
  brand: {icon: string; eyebrow: string; title: string};
  chapters: readonly Chapter<N, R>[];
  roles: Record<R, Role>;
  sceneAt: Record<N, {from: number; duration: number}>;
  start: number;
  end: number;
}) => {
  const f = useCurrentFrame();
  if (f < start - 20 || f > end + 20) return null;
  const show = interpolate(f, [start - 20, start, end, end + 20], [0, 1, 1, 0], clamp);
  let index = -1;
  chapters.forEach((ch, i) => {
    if (f >= sceneAt[ch.scene].from) index = i;
  });
  const overview = index < 0;
  const chapter = chapters[Math.max(0, index)];
  const since = f - sceneAt[chapter.scene].from;
  const swap = ease(f, sceneAt[chapter.scene].from, 18);
  const role = roles[chapter.role];
  const prev = chapters[index - 1];
  const roleSwap = prev && prev.role !== chapter.role ? ease(f, sceneAt[chapter.scene].from, 14) : 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: HEADER_H, opacity: show, transform: `translateY(${(1 - show) * -30}px)`, display: 'flex', alignItems: 'center', padding: '0 44px', fontFamily: font, color: c.paper}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, width: 330}}>
        <div style={{width: 40, height: 40, borderRadius: 10, background: c.paper, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Img src={staticFile(brand.icon)} style={{width: 30, height: 30}} />
        </div>
        <div style={{lineHeight: 1.15}}>
          <div style={{fontSize: 13, letterSpacing: 2, fontWeight: 700, color: c.dim}}>{brand.eyebrow}</div>
          <div style={{fontSize: 19, fontWeight: 600}}>{brand.title}</div>
        </div>
      </div>
      <div style={{flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6}}>
        {chapters.map((ch, i) => {
          const done = i < index;
          const active = i === index;
          const grow = active ? swap : 0;
          return (
            <div key={ch.scene} style={{display: 'flex', alignItems: 'center', gap: 6}}>
              {i > 0 && <div style={{width: 16, height: 2, borderRadius: 2, background: done || active ? 'rgba(120,170,255,0.8)' : 'rgba(255,255,255,0.18)'}} />}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 13px 7px 8px',
                  borderRadius: 999,
                  background: active ? `rgba(47,124,246,${mix(0.15, 1, grow)})` : done ? 'rgba(255,255,255,0.08)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(120,170,255,0.9)' : 'rgba(255,255,255,0.14)'}`,
                  fontSize: 15,
                  whiteSpace: 'nowrap',
                  fontWeight: active ? 700 : 500,
                  color: active ? c.paper : done ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)',
                  transform: `scale(${active ? mix(0.94, 1, grow) : 1})`,
                }}
              >
                <div style={{width: 22, height: 22, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: done ? c.green : active ? c.paper : 'rgba(255,255,255,0.12)', color: active ? c.blue : c.paper}}>
                  {done ? <Icon name="check" size={14} color={c.paper} stroke={3} /> : i + 1}
                </div>
                {ch.label}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{width: 330, display: 'flex', justifyContent: 'flex-end'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '9px 18px', borderRadius: 999, background: overview ? 'rgba(255,255,255,0.14)' : role.color, fontWeight: 700, fontSize: 15, letterSpacing: 1.5, transform: `scale(${mix(0.8, 1, roleSwap)})`, opacity: mix(0.3, 1, roleSwap), boxShadow: '0 6px 20px rgba(0,0,0,0.25)'}}>
          <Icon name={role.icon} size={18} color={c.paper} />
          {overview ? 'OVERVIEW' : role.label}
        </div>
      </div>
      {!overview && since <= 110 && <ChapterToast index={index} total={chapters.length} title={chapter.title} role={role} since={since} />}
    </div>
  );
};

const ChapterToast: FC<{index: number; total: number; title: string; role: Role; since: number}> = ({index, total, title, role, since}) => {
  const p = interpolate(since, [0, 14, 92, 110], [0, 1, 1, 0], clamp);
  const slide = ease(since, 0, 18);
  return (
    <div style={{position: 'absolute', top: 838, left: 150, pointerEvents: 'none'}}>
      <div style={{opacity: p, transform: `translateX(${(1 - slide) * -40}px)`, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 26px 14px 16px', borderRadius: 18, background: 'rgba(7,26,51,0.92)', border: '1px solid rgba(120,170,255,0.45)', boxShadow: '0 18px 50px rgba(0,0,0,0.45)'}}>
        <div style={{width: 46, height: 46, borderRadius: 12, background: role.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800}}>{index + 1}</div>
        <div>
          <div style={{fontSize: 13, letterSpacing: 2, fontWeight: 700, color: c.dim}}>
            STEP {index + 1} OF {total} · {role.short}
          </div>
          <div style={{fontSize: 26, fontWeight: 700}}>{title}</div>
        </div>
      </div>
    </div>
  );
};
