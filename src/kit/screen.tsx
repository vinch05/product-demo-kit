import type {FC, ReactNode} from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {c, clamp, ease, font, inOut, mix, pop} from './theme';

export const SW = 1600;
export const SH = 876;
export const S = 0.93;
export const FRAME = {left: (1920 - SW * S) / 2, top: 104, chrome: 34};

export type Rect = readonly [x: number, y: number, w: number, h: number];
export type Shot = {src: string; f: number};
export type Cam = {f: number; x?: number; y?: number; z?: number; d?: number};
export type Point = {f: number; x: number; y: number; click?: boolean; d?: number};
export type Ring = {from: number; to: number; r: Rect; label?: string; side?: 'top' | 'bottom' | 'left' | 'right'; dim?: boolean; color?: string};

const camAt = (keys: Cam[], f: number) => {
  let state = {x: SW / 2, y: SH / 2, z: 1};
  for (const k of keys) {
    if (f < k.f) break;
    const target = {x: k.x ?? SW / 2, y: k.y ?? SH / 2, z: k.z ?? 1};
    const p = interpolate(f, [k.f, k.f + (k.d ?? 26)], [0, 1], {...clamp, easing: inOut});
    state = {x: mix(state.x, target.x, p), y: mix(state.y, target.y, p), z: mix(state.z, target.z, p)};
  }
  const halfW = SW / (2 * state.z);
  const halfH = SH / (2 * state.z);
  return {x: Math.min(Math.max(state.x, halfW), SW - halfW), y: Math.min(Math.max(state.y, halfH), SH - halfH), z: state.z};
};

const pointAt = (points: Point[], f: number) => {
  if (points.length === 0 || f < points[0].f - (points[0].d ?? 20)) return null;
  let pos = {x: points[0].x + 180, y: points[0].y + 160};
  for (const p of points) {
    const d = p.d ?? 20;
    if (f < p.f - d) break;
    const t = interpolate(f, [p.f - d, p.f], [0, 1], {...clamp, easing: inOut});
    pos = {x: mix(pos.x, p.x, t), y: mix(pos.y, p.y, t)};
  }
  return pos;
};

export const Pointer: FC<{press: number; scale: number}> = ({press, scale}) => (
  <svg width={34} height={34} viewBox="0 0 24 24" style={{position: 'absolute', left: 0, top: 0, transform: `scale(${scale * (1 - press * 0.18)})`, transformOrigin: '2px 1px', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.35))'}}>
    <path d="M2 1 L2 19 L7 14.6 L10.2 21.6 L13.6 20 L10.4 13.2 L17 13 Z" fill="#ffffff" stroke="#0f1b2d" strokeWidth={1.5} strokeLinejoin="round" />
  </svg>
);

export const RingBox: FC<{ring: Ring; f: number; z: number}> = ({ring, f, z}) => {
  const [x, y, w, h] = ring.r;
  const inP = pop(f, ring.from);
  const outP = interpolate(f, [ring.to - 8, ring.to], [1, 0], clamp);
  const o = Math.min(1, inP) * outP;
  if (o <= 0) return null;
  const color = ring.color ?? c.blueBright;
  const pad = 6;
  const s = mix(1.06, 1, Math.min(1, inP));
  const side = ring.side ?? 'bottom';
  const labelStyle = {
    top: {left: '50%', bottom: '100%', transform: `translate(-50%, ${-10 / z}px) scale(${1 / z})`, transformOrigin: '50% 100%'},
    bottom: {left: '50%', top: '100%', transform: `translate(-50%, ${10 / z}px) scale(${1 / z})`, transformOrigin: '50% 0%'},
    left: {right: '100%', top: '50%', transform: `translate(${-12 / z}px, -50%) scale(${1 / z})`, transformOrigin: '100% 50%'},
    right: {left: '100%', top: '50%', transform: `translate(${12 / z}px, -50%) scale(${1 / z})`, transformOrigin: '0% 50%'},
  }[side];
  return (
    <div style={{position: 'absolute', left: x - pad, top: y - pad, width: w + pad * 2, height: h + pad * 2, opacity: o, transform: `scale(${s})`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 10,
          border: `${3 / z}px solid ${color}`,
          boxShadow: ring.dim === false ? `0 0 ${18 / z}px ${color}88` : `0 0 0 4000px rgba(6,20,40,${0.32 * o}), 0 0 ${18 / z}px ${color}aa`,
        }}
      />
      {ring.label && (
        <div style={{position: 'absolute', whiteSpace: 'nowrap', ...labelStyle}}>
          <div style={{background: color, color: c.paper, fontFamily: font, fontWeight: 700, fontSize: 22, padding: '8px 16px', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.3)'}}>{ring.label}</div>
        </div>
      )}
    </div>
  );
};

// Hides private text by painting a blurred copy of the screenshot over each area.
export const Blurs: FC<{src: string; areas?: readonly Rect[]}> = ({src, areas = []}) =>
  areas.map(([x, y, w, h], i) => (
    <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 5, overflow: 'hidden', background: '#e8edf4'}}>
      <Img src={src} style={{position: 'absolute', left: -x, top: -y, width: SW, height: SH, maxWidth: 'none', filter: 'blur(9px)'}} />
    </div>
  ));

export type ScreenProps = {
  shots: Shot[];
  cam?: Cam[];
  cursor?: Point[];
  rings?: Ring[];
  blurs?: Record<string, readonly Rect[]>;
  url?: string | Record<string, string>;
  overlay?: ReactNode;
  enter?: number;
  dir: string;
};

export const Screen: FC<ScreenProps> = ({shots, cam = [], cursor = [], rings = [], blurs = {}, url = '', overlay, enter = 0, dir}) => {
  const f = useCurrentFrame();
  const {x, y, z} = camAt(cam, f);
  const pos = pointAt(cursor, f);
  const clicks = cursor.filter((p) => p.click);
  const press = clicks.reduce((m, p) => Math.max(m, interpolate(f, [p.f - 3, p.f, p.f + 6], [0, 1, 0], clamp)), 0);
  const appear = ease(f, enter, 22);
  const current = [...shots].reverse().find((shot) => f >= shot.f) ?? shots[0];
  const label = typeof url === 'string' ? url : (url[current.src] ?? Object.values(url)[0]);
  const W = SW * S;
  const H = SH * S;
  return (
    <div style={{position: 'absolute', left: FRAME.left, top: FRAME.top, width: W, height: H + FRAME.chrome, borderRadius: 16, overflow: 'hidden', background: c.paper, boxShadow: '0 40px 90px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)', opacity: appear, transform: `translateY(${(1 - appear) * 28}px) scale(${mix(0.98, 1, appear)})`}}>
      <div style={{height: FRAME.chrome, background: '#eef2f7', display: 'flex', alignItems: 'center', padding: '0 14px', gap: 8, borderBottom: `1px solid ${c.line}`}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((col) => (
          <div key={col} style={{width: 12, height: 12, borderRadius: 6, background: col}} />
        ))}
        <div style={{marginLeft: 18, flex: 1, maxWidth: 980, height: 24, borderRadius: 7, background: c.paper, border: `1px solid ${c.line}`, display: 'flex', alignItems: 'center', gap: 9, padding: '0 12px', fontFamily: font, fontSize: 15, fontWeight: 600, color: c.text, whiteSpace: 'nowrap'}}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={c.blue} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z" />
            <circle cx={12} cy={10} r={2.5} />
          </svg>
          {label}
        </div>
      </div>
      <div style={{position: 'relative', width: W, height: H, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: `scale(${S}) translate(${SW / 2}px, ${SH / 2}px) scale(${z}) translate(${-x}px, ${-y}px)`}}>
          {shots.map((shot, i) => {
            const next = shots[i + 1];
            const o = i === 0 ? 1 : interpolate(f, [shot.f, shot.f + 8], [0, 1], clamp);
            const gone = next && f >= next.f + 8;
            if (o <= 0 || gone) return null;
            return (
              <div key={`${shot.src}-${i}`} style={{position: 'absolute', inset: 0, opacity: o}}>
                <Img src={staticFile(`${dir}/${shot.src}.jpg`)} style={{width: SW, height: SH, display: 'block'}} />
                <Blurs src={staticFile(`${dir}/${shot.src}.jpg`)} areas={blurs[shot.src]} />
              </div>
            );
          })}
          {rings.map((ring, i) => (
            <RingBox key={i} ring={ring} f={f} z={z} />
          ))}
          {clicks.map((p, i) => {
            const t = interpolate(f, [p.f, p.f + 16], [0, 1], clamp);
            if (f < p.f || t >= 1) return null;
            return <div key={i} style={{position: 'absolute', left: p.x - 26, top: p.y - 26, width: 52, height: 52, borderRadius: 26, border: `${3 / z}px solid ${c.blueBright}`, background: 'rgba(47,124,246,0.18)', transform: `scale(${mix(0.3, 1.4, t)})`, opacity: 1 - t}} />;
          })}
          {pos && (
            <div style={{position: 'absolute', left: pos.x - 2, top: pos.y - 1, width: 0, height: 0}}>
              <Pointer press={press} scale={1 / (z * S)} />
            </div>
          )}
        </div>
        {overlay}
      </div>
    </div>
  );
};

export const Tag: FC<{children: ReactNode; x: number; y: number; from: number; to: number; color?: string; icon?: ReactNode}> = ({children, x, y, from, to, color = c.navy, icon}) => {
  const f = useCurrentFrame();
  const p = Math.min(1, pop(f, from)) * interpolate(f, [to - 8, to], [1, 0], clamp);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${mix(0.92, 1, p)})`, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderRadius: 16, background: color, color: c.paper, fontFamily: font, fontSize: 24, fontWeight: 700, boxShadow: '0 16px 40px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
      {icon}
      {children}
    </div>
  );
};
