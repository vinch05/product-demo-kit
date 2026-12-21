import type {FC, ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Eyebrow, LogoChip} from './chrome';
import {Icon, type IconName} from './icons';
import {SH, SW} from './screen';
import {c, clamp, ease, font, mix, pop} from './theme';

export type Logo = {src: string; ratio: number};

const SlideHeading: FC<{eyebrow: string; title: ReactNode; top?: number; from?: number}> = ({eyebrow, title, top = 120, from = 6}) => {
  const p = ease(useCurrentFrame(), from, 20);
  return (
    <div style={{position: 'absolute', left: 120, top, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <div style={{fontSize: 64, fontWeight: 800, marginTop: 10, letterSpacing: -1}}>{title}</div>
    </div>
  );
};

// Opening slide: logo, badge, feature name, promise line and a tilted product shot.
export const TitleSlide: FC<{
  logo: Logo;
  badge?: string;
  title: ReactNode;
  promise: string;
  promiseAt: number;
  facts?: readonly string[];
  shot?: {src: string; offsetX?: number};
}> = ({logo, badge = 'NEW FEATURE', title, promise, promiseAt, facts = [], shot}) => {
  const f = useCurrentFrame();
  const logoIn = ease(f, 6, 22);
  const titleIn = ease(f, 22, 24);
  const sub = ease(f, promiseAt, 20);
  const shotIn = ease(f, 30, 40);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <div style={{position: 'absolute', left: 120, top: 150, opacity: logoIn, transform: `translateY(${(1 - logoIn) * -20}px)`}}>
        <LogoChip src={logo.src} ratio={logo.ratio} height={54} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 330, width: 820}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, background: c.red, fontWeight: 800, fontSize: 18, letterSpacing: 2.5, transform: `scale(${Math.min(1, pop(f, 16))})`, transformOrigin: '0 50%'}}>
          <Icon name="sparkle" size={18} color={c.paper} />
          {badge}
        </div>
        <div style={{marginTop: 28, fontSize: 92, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 30}px)`}}>{title}</div>
        <div style={{marginTop: 30, fontSize: 32, lineHeight: 1.4, color: 'rgba(255,255,255,0.82)', opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`}}>{promise}</div>
        <div style={{marginTop: 40, display: 'flex', gap: 14, opacity: sub}}>
          {facts.map((t) => (
            <div key={t} style={{padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.25)', fontSize: 20, fontWeight: 600, color: 'rgba(255,255,255,0.85)'}}>
              {t}
            </div>
          ))}
        </div>
      </div>
      {shot && (
        <div style={{position: 'absolute', left: 1010, top: 210, width: 1100, height: 660, borderRadius: 18, overflow: 'hidden', boxShadow: '0 50px 100px rgba(0,0,0,0.55)', opacity: shotIn, transform: `perspective(2200px) rotateY(${mix(-24, -14, shotIn)}deg) translateX(${(1 - shotIn) * 160}px)`, transformOrigin: '0 50%'}}>
          <Img src={staticFile(shot.src)} style={{width: SW * 0.9, height: SH * 0.9, marginLeft: -(shot.offsetX ?? 0) * 0.9}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

export type Benefit = {at: number; icon: IconName; title: string; body: string};

// "What it does" slide: up to three cards that light up on their spoken word, plus an optional alert bar.
export const BenefitsSlide: FC<{eyebrow: string; title: ReactNode; benefits: readonly Benefit[]; alert?: {at: number; icon?: IconName; title: string; body: string}}> = ({eyebrow, title, benefits, alert}) => {
  const f = useCurrentFrame();
  const alertIn = alert ? Math.min(1, pop(f, alert.at)) : 0;
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <SlideHeading eyebrow={eyebrow} title={title} />
      <div style={{position: 'absolute', left: 120, right: 120, top: 330, display: 'flex', gap: 34}}>
        {benefits.map((b, i) => {
          const next = benefits[i + 1]?.at ?? Infinity;
          const active = f >= b.at && f < next;
          const lit = interpolate(f, [b.at - 4, b.at + 10], [0, 1], clamp);
          const float = active ? Math.sin((f - b.at) / 14) * 4 : 0;
          const enter = Math.min(1, pop(f, b.at - 6));
          return (
            <div key={b.title} style={{flex: 1, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`}}>
              <div style={{height: '100%', boxSizing: 'border-box', background: c.paper, borderRadius: 22, boxShadow: '0 30px 70px rgba(0,0,0,0.35)', color: c.text, padding: '40px 38px 44px', border: `3px solid ${active ? c.blueBright : 'transparent'}`, minHeight: 360, transform: `translateY(${float - (active ? 10 : 0)}px) scale(${active ? 1.03 : 1})`, opacity: lit > 0 ? mix(0.55, 1, active || f >= next ? 1 : lit) : 0}}>
                <div style={{width: 78, height: 78, borderRadius: 18, background: c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${active ? Math.sin((f - b.at) / 6) * 6 * Math.max(0, 1 - (f - b.at) / 40) : 0}deg)`}}>
                  <Icon name={b.icon} size={40} color={c.paper} />
                </div>
                <div style={{fontSize: 36, fontWeight: 800, marginTop: 30, lineHeight: 1.15, color: c.navy}}>{b.title}</div>
                <div style={{fontSize: 24, marginTop: 18, lineHeight: 1.45, color: c.sub}}>{b.body}</div>
              </div>
            </div>
          );
        })}
      </div>
      {alert && (
        <div style={{position: 'absolute', left: 120, right: 120, top: 770, opacity: alertIn, transform: `translateY(${(1 - alertIn) * 30}px)`, display: 'flex', alignItems: 'center', gap: 24, padding: '26px 34px', borderRadius: 20, background: c.amberSoft, border: '2px solid #f3c27a', color: c.text}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: c.amber, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin((f - alert.at) / 3) * 14 * Math.max(0, 1 - (f - alert.at) / 36)}deg)`}}>
            <Icon name={alert.icon ?? 'bell'} size={36} color={c.paper} />
          </div>
          <div>
            <div style={{fontSize: 32, fontWeight: 800}}>{alert.title}</div>
            <div style={{fontSize: 24, color: c.sub, marginTop: 4}}>{alert.body}</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export type Step = {at: number; icon: IconName; who: string; title: string; body: string};

// "N simple steps" slide: circles on a progress line that light up as each step is named.
export const StepsSlide: FC<{eyebrow?: string; title: ReactNode; steps: readonly Step[]}> = ({eyebrow = 'Getting started', title, steps}) => {
  const f = useCurrentFrame();
  const last = steps.length - 1;
  const progress = last > 0 ? interpolate(f, steps.map((s) => s.at + 6), steps.map((_, i) => i / last), clamp) : 1;
  const width = Math.min(380, 1740 / steps.length - 40);
  const inset = 60 + width / 2;
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <SlideHeading eyebrow={eyebrow} title={title} from={4} />
      <div style={{position: 'absolute', left: inset, right: inset, top: 432, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.15)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 3, background: `linear-gradient(90deg, ${c.blueBright}, #8fb6ff)`}} />
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 360, display: 'flex', justifyContent: 'space-between'}}>
        {steps.map((s, i) => {
          const p = Math.min(1, pop(f, s.at - 4));
          const active = f >= s.at && (i === last || f < steps[i + 1].at);
          const pulse = active ? 1 + Math.sin((f - s.at) / 8) * 0.02 : 1;
          return (
            <div key={s.title} style={{width, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: mix(0.35, 1, p)}}>
              <div style={{width: 148, height: 148, borderRadius: 74, background: p > 0.5 ? c.blueBright : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${mix(0.8, active ? 1.08 : 1, p) * pulse})`, boxShadow: active ? '0 0 0 12px rgba(47,124,246,0.25), 0 20px 50px rgba(0,0,0,0.4)' : 'none'}}>
                <Icon name={s.icon} size={64} color={c.paper} />
              </div>
              <div style={{marginTop: 30, fontSize: 18, letterSpacing: 2.5, fontWeight: 700, color: '#8fb6ff'}}>
                STEP {i + 1} · {s.who.toUpperCase()}
              </div>
              <div style={{marginTop: 10, fontSize: 34, fontWeight: 800}}>{s.title}</div>
              <div style={{marginTop: 12, fontSize: 23, lineHeight: 1.4, color: 'rgba(255,255,255,0.75)', transform: `translateY(${(1 - p) * 16}px)`}}>{s.body}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export type RecapTile = {at: number; icon: IconName; text: string; where: string; shot: string; x: number; y: number; color?: string};

const THUMB = {w: 542, h: 150, k: 0.55};
const thumbOffset = (center: number, view: number, full: number) => Math.min(0, Math.max(view - full, -(center * THUMB.k - view / 2)));

// Recap tiles with real-screen thumbnails and "where to find it", then the end card once the voice finishes.
export const RecapSlide: FC<{
  title: ReactNode;
  tiles: readonly RecapTile[];
  dir: string;
  closing?: {at: number; words: readonly string[]; tail?: string};
  end: {at: number; logo: Logo; title: ReactNode; next: string};
}> = ({title, tiles, dir, closing, end}) => {
  const f = useCurrentFrame();
  const endCard = ease(f, end.at, 26);
  return (
    <AbsoluteFill style={{fontFamily: font, color: c.paper}}>
      <div style={{opacity: 1 - endCard}}>
        <SlideHeading eyebrow="Recap" title={title} top={150} />
        <div style={{position: 'absolute', left: 120, right: 120, top: 330, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26}}>
          {tiles.map((r, i) => {
            const s = Math.min(1, pop(f, r.at - 4));
            return (
              <div key={r.text} style={{opacity: mix(0.2, 1, s), transform: `translateY(${(1 - s) * 30}px)`, borderRadius: 20, background: c.paper, color: c.text, overflow: 'hidden', boxShadow: s > 0.5 ? '0 24px 50px rgba(0,0,0,0.35)' : 'none'}}>
                <div style={{position: 'relative', height: THUMB.h, overflow: 'hidden', background: c.mist, borderBottom: `1px solid ${c.line}`}}>
                  <Img src={staticFile(`${dir}/${r.shot}.jpg`)} style={{position: 'absolute', width: SW * THUMB.k, height: SH * THUMB.k, left: thumbOffset(r.x, THUMB.w, SW * THUMB.k), top: thumbOffset(r.y, THUMB.h, SH * THUMB.k)}} />
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px'}}>
                  <div style={{width: 48, height: 48, borderRadius: 12, background: r.color ?? c.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                    <Icon name={r.icon} size={26} color={c.paper} />
                  </div>
                  <div style={{minWidth: 0}}>
                    <div style={{fontSize: 26, fontWeight: 700}}>
                      {i + 1}. {r.text}
                    </div>
                    <div style={{fontSize: 17, color: c.sub, marginTop: 2, whiteSpace: 'nowrap'}}>{r.where}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {closing && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', gap: 18, opacity: ease(f, closing.at, 20)}}>
            {closing.words.map((w, i) => (
              <div key={w} style={{padding: '14px 30px', borderRadius: 999, background: 'rgba(47,124,246,0.22)', border: '1px solid rgba(120,170,255,0.6)', fontSize: 28, fontWeight: 700, opacity: ease(f, closing.at + 10 + i * 8, 14)}}>
                {w}
              </div>
            ))}
            {closing.tail && <div style={{padding: '14px 30px', fontSize: 28, fontWeight: 600, color: 'rgba(255,255,255,0.8)', opacity: ease(f, closing.at + 40, 14)}}>{closing.tail}</div>}
          </div>
        )}
      </div>
      <AbsoluteFill style={{opacity: endCard, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34}}>
        <LogoChip src={end.logo.src} ratio={end.logo.ratio} height={80} />
        <div style={{fontSize: 64, fontWeight: 800, letterSpacing: -1}}>{end.title}</div>
        <div style={{fontSize: 30, color: 'rgba(255,255,255,0.8)'}}>{end.next}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Tilted phone for a step that happens off the computer; use it as a Screen overlay.
export const PhoneOverlay: FC<{from: number; to: number; children: ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  const p = Math.min(1, pop(f, from)) * interpolate(f, [to - 10, to], [1, 0], clamp);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', right: 70, top: 120, opacity: p, transform: `translateY(${(1 - p) * 40}px) rotate(${mix(8, 4, p)}deg)`}}>
      <div style={{width: 250, height: 500, borderRadius: 40, background: '#0b1626', padding: 12, boxShadow: '0 40px 80px rgba(0,0,0,0.5)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 30, background: c.paper, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: font, color: c.text}}>
          <div style={{width: 80, height: 22, borderRadius: 12, background: '#0b1626', marginTop: 10}} />
          {children}
        </div>
      </div>
    </div>
  );
};
