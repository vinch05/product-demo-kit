import {Audio} from '@remotion/media';
import type {FC, ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LogoChip, Stage} from './chrome';
import {SFX} from './DemoShell';
import {Icon} from './icons';
import {Blurs, Pointer, RingBox, SH, SW, type Rect} from './screen';
import {beatFrames, FPS, shortFrames, speech, type Beat, type Letter, type Look, type Mark, type Note, type Short} from './short-plan';
import {c, clamp, ease, font, inOut, mix, pop} from './theme';

type Of<K extends Beat['kind']> = Extract<Beat, {kind: K}>;
type Size = {width: number; height: number};
type Box = Size & {left: number; top: number};

const ACCENT = '#8fb6ff';
const sec = (s: number) => Math.round(s * FPS);

// Everything is centered on `middle`; on a phone that is the middle of the area apps leave uncovered on an ordinary post.
const useLayout = () => {
  const {width, height} = useVideoConfig();
  const phone = height > width;
  return phone
    ? {phone, middle: 880, pill: {left: 60, top: 190}, text: {left: 60, width: 900, height: 260}, card: {left: 40, width: 1000, height: 900}, hero: {left: 60, width: 920, height: 500}, center: {left: 90, width: 900, height: 520}, label: 1.75}
    : {phone, middle: 540, pill: {left: 90, top: 64}, text: {left: 90, width: 530, height: 700}, card: {left: 670, width: 1170, height: 860}, hero: {left: 90, width: 940, height: 640}, center: {left: 160, width: 1600, height: 420}, label: 1.4};
};

const charWidth = (ch: string) => (/[iljI.,:;'!|’ ]/.test(ch) ? 0.29 : /[rtf()-]/.test(ch) ? 0.41 : /[mwMW%@&]/.test(ch) ? 0.9 : /[A-Z]/.test(ch) ? 0.72 : 0.62);
const textWidth = (text: string) => [...text].reduce((sum, ch) => sum + charWidth(ch) - 0.02, 0);

const fit = (text: string, box: Size, max: number) => {
  const paragraphs = text.split('\n').map((p) => p.split(' '));
  const linesAt = (size: number) =>
    paragraphs.reduce((sum, words) => {
      let count = 1;
      let line = '';
      for (const w of words) {
        const next = line ? `${line} ${w}` : w;
        if (textWidth(next) * size > box.width && line) {
          count++;
          line = w;
        } else line = next;
      }
      return sum + count;
    }, 0);
  for (let size = max; size > 40; size -= 2) {
    const lines = linesAt(size);
    if (lines * size * 1.06 <= box.height && paragraphs.flat().every((w) => textWidth(w) * size <= box.width)) return {size, height: lines * size * 1.06};
  }
  return {size: 40, height: linesAt(40) * 42.4};
};

const inTwo = (text: string) => text.replace(/([.?!]) /, '$1\n');

const bare = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const Headline: FC<{text: string; accent?: string; box: Box; max: number; still?: boolean; turn?: number; center?: boolean; middle?: boolean}> = ({text, accent = '', box, max, still, turn, center, middle}) => {
  const f = useCurrentFrame();
  const lit = accent.split(' ').map(bare);
  const words = text.split(' ');
  const second = words.findIndex((w) => /[.?!]$/.test(w)) + 1;
  return (
    <div style={{position: 'absolute', ...box, display: 'flex', alignItems: middle ? 'center' : 'flex-end', justifyContent: center ? 'center' : 'flex-start'}}>
      <div style={{fontFamily: font, fontWeight: 800, fontSize: fit(turn === undefined ? text : inTwo(text), box, max).size, lineHeight: 1.06, letterSpacing: '-0.025em', color: c.paper, textAlign: center ? 'center' : 'left', textWrap: 'balance'}}>
        {words.map((w, i) => {
          const late = turn !== undefined && i >= second;
          const p = late ? ease(f, sec(turn) + (i - second) * 2, 10) : still ? 1 : ease(f, 2 + i * 2, 10);
          return (
            <span key={i}>
              {turn !== undefined && i === second && <br />}
              <span style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 40}px)`, color: lit.includes(bare(w)) ? ACCENT : undefined}}>{w}</span>{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const NoteCard: FC<{note: Note; box: {left: number; top: number; width: number}; still?: boolean; tilt?: number; grow?: number}> = ({note, box, still, tilt = 0, grow = 1}) => {
  const f = useCurrentFrame();
  const p = still ? 1 : pop(f, sec(note.at ?? 0.5));
  const color = note.color ?? c.red;
  return (
    <div style={{position: 'absolute', ...box, width: box.width / grow, boxSizing: 'border-box', transformOrigin: '0 0', display: 'flex', alignItems: 'center', gap: 28, padding: '28px 34px', borderRadius: 32, background: c.paper, fontFamily: font, boxShadow: '0 40px 90px rgba(3,12,28,0.55), 0 0 0 2px rgba(15,27,45,0.08)', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 90}px) rotate(${tilt}deg) scale(${mix(0.85, 1, p) * grow})`}}>
      <div style={{width: 100, height: 100, borderRadius: 26, background: `${color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
        <Icon name={note.icon} size={58} color={color} stroke={2.2} />
      </div>
      <div style={{minWidth: 0}}>
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', color: c.text}}>{note.title}</div>
        {note.line && <div style={{marginTop: 6, fontSize: 33, fontWeight: 500, lineHeight: 1.2, color: c.sub}}>{note.line}</div>}
      </div>
    </div>
  );
};

type Cam = Size & {k: number; x: number; y: number};

const keepInside = (cam: Cam): Cam => ({
  ...cam,
  x: Math.max(Math.min(cam.x, SW - cam.width / 2 / cam.k), cam.width / 2 / cam.k),
  y: Math.max(Math.min(cam.y, SH - cam.height / 2 / cam.k), cam.height / 2 / cam.k),
});

// Sizes the card to the shape of the area it shows, so no part of it is blank.
const frameFor = (r: Rect, room: Size): Cam => {
  const k = Math.min(room.width / r[2], room.height / r[3], 2.8);
  return {k, width: r[2] * k, height: r[3] * k, x: r[0] + r[2] / 2, y: r[1] + r[3] / 2};
};

const camera = (looks: readonly Look[], room: Size, phone: boolean, f: number) => {
  const target = (look: Look) => frameFor((phone && look.phoneFocus) || look.focus, room);
  const first = target(looks[0]);
  let cam: Cam = {...first, k: first.k * 1.08};
  looks.forEach((look, i) => {
    const from = i === 0 ? 0 : sec(look.at ?? 0);
    const p = interpolate(f, [from, from + 16], [0, 1], {...clamp, easing: i === 0 ? undefined : inOut});
    const to = target(look);
    const swap = i > 0 && look.src !== looks[i - 1].src;
    const move = swap ? Number(f >= from) : p;
    cam = {k: mix(cam.k, to.k, move), x: mix(cam.x, to.x, move), y: mix(cam.y, to.y, move), width: mix(cam.width, to.width, p), height: mix(cam.height, to.height, p)};
  });
  return keepInside({...cam, k: Math.max(cam.k, cam.width / SW, cam.height / SH)});
};

const NOTE_H = 156;

const ShowBeat: FC<{beat: Of<'show'>; screens: string}> = ({beat, screens}) => {
  const f = useCurrentFrame();
  const {phone, middle, text, card, label} = useLayout();
  const {looks, click, ring, note} = beat;
  const marks: readonly Mark[] = ring ? (Array.isArray(ring) ? ring : [ring as Mark]) : [];
  const ringEnd = (mark: Mark, next?: Mark) => {
    const swap = looks.find((look, i) => i > 0 && look.src !== looks[i - 1].src && (look.at ?? 0) > mark.at);
    return Math.min(next ? sec(next.at) + 4 : Infinity, swap ? sec(swap.at ?? 0) : Infinity, beatFrames(beat) + 20);
  };
  const grow = phone ? 1.12 : 1;
  const noteH = note ? (note.line ? NOTE_H : NOTE_H - 20) * grow : 0;
  const hang = note ? noteH * 0.55 : 0;
  const {k, x, y, width, height} = camera(looks, {width: card.width, height: card.height - hang}, phone, f);
  const tallest = Math.max(...looks.map((look) => frameFor((phone && look.phoneFocus) || look.focus, {width: card.width, height: card.height - hang}).height));
  const headlines = [{at: 0, text: beat.text, accent: beat.accent}, ...looks.flatMap((look) => (look.text ? [{at: look.at ?? 0, text: look.text, accent: look.accent}] : []))];
  const fits = headlines.map((line) => fit(line.text, text, phone ? 116 : 104));
  const size = Math.min(...fits.map((line) => line.size));
  const words = {size, height: Math.max(...headlines.map((line) => fit(line.text, text, size).height))};
  const gap = phone ? 44 : 0;
  const total = phone ? words.height + gap + tallest + hang : height + hang;
  const top = middle - total / 2 + (phone ? words.height + gap : 0);
  const left = card.left + (card.width - width) / 2;
  const textBox = phone ? {left: text.left, width: text.width, top: top - gap - words.height, height: words.height} : {...text, top: middle - text.height / 2};
  const enter = ease(f, 0, 14);
  const drift = 1 + (f / beatFrames(beat)) * 0.012;
  const clickAt = click ? sec(click.at) : 0;
  const clickEnd = Math.min(...looks.map((look) => sec(look.at ?? 0)).filter((at) => at > clickAt), Infinity);
  const travel = interpolate(f, [clickAt - 16, clickAt], [0, 1], {...clamp, easing: inOut});
  const press = interpolate(f, [clickAt - 3, clickAt, clickAt + 6], [0, 1, 0], clamp);
  const ripple = interpolate(f, [clickAt, clickAt + 16], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {headlines.map((line, i) => {
        const from = sec(line.at);
        const until = headlines[i + 1] ? sec(headlines[i + 1].at) : beatFrames(beat);
        return until > from ? (
          <Sequence key={i} name={line.text} from={from} durationInFrames={until - from}>
            <Headline text={line.text} accent={line.accent} box={textBox} max={size} middle />
          </Sequence>
        ) : null;
      })}
      <div style={{position: 'absolute', left, top, width, height, borderRadius: 30, overflow: 'hidden', background: c.paper, boxShadow: '0 50px 110px rgba(0,0,0,0.55), 0 0 0 2px rgba(143,182,255,0.35)', transform: `perspective(2400px) translateY(${(1 - enter) * 120}px) rotateX(${(1 - enter) * 12}deg) scale(${mix(0.94, 1, enter) * drift})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: `translate(${width / 2}px, ${height / 2}px) scale(${k}) translate(${-x}px, ${-y}px)`}}>
          {looks.map((look, i) => {
            const from = sec(look.at ?? 0);
            if (i > 0 && f < from) return null;
            const src = staticFile(look.src.includes('/') ? look.src : `${screens}/${look.src}.jpg`);
            return (
              <div key={`${look.src}-${i}`} style={{position: 'absolute', inset: 0, opacity: i === 0 || look.src !== looks[i - 1].src ? 1 : interpolate(f, [from, from + 5], [0, 1], clamp)}}>
                <Img src={src} style={{width: SW, height: SH, display: 'block'}} />
                <Blurs src={src} areas={look.blurs} />
              </div>
            );
          })}
          {marks.map((mark, i) => (
            <RingBox key={i} ring={{from: sec(mark.at), to: ringEnd(mark, marks[i + 1]), r: mark.r, label: mark.label, side: mark.side, color: mark.color, dim: false}} f={f} z={k / label} />
          ))}
          {click && f >= clickAt && f < clickEnd && ripple < 1 && <div style={{position: 'absolute', left: click.x - 40, top: click.y - 40, width: 80, height: 80, borderRadius: 40, border: `4px solid ${c.blueBright}`, background: 'rgba(47,124,246,0.22)', transform: `scale(${mix(0.3, 1.4, ripple)})`, opacity: 1 - ripple}} />}
          {click && f >= clickAt - 16 && f < clickEnd && (
            <div style={{position: 'absolute', left: click.x + (1 - travel) * 150, top: click.y + (1 - travel) * 130, opacity: interpolate(f, [clickAt + 14, clickAt + 22], [1, 0], clamp)}}>
              <Pointer press={press} scale={(label * 1.2) / k} />
            </div>
          )}
        </div>
      </div>
      {note && <NoteCard note={note} grow={grow} box={phone ? {left: 90, top: top + height + hang - noteH, width: 900} : {left: Math.max(left - 60, 600), top: top + height + hang - noteH, width: 760}} />}
    </AbsoluteFill>
  );
};

const LetterArt: FC<{letter: Letter; box: Box}> = ({letter, box}) => {
  const f = useCurrentFrame();
  const settle = ease(f, 0, 20);
  const bar = (width: string, height = 14, color = '#dfe6f0') => <div style={{width, height, borderRadius: height / 2, background: color}} />;
  return (
    <div style={{position: 'absolute', ...box, transform: `scale(${1 + f * 0.0004})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: '#b9c9e2', opacity: 0.5, transform: `rotate(${mix(3, 9, settle)}deg)`}} />
      <div style={{position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 22, background: c.paper, boxShadow: '0 60px 120px rgba(0,0,0,0.55)', padding: box.width * 0.08, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: font, transform: `rotate(${mix(-1, 3, settle)}deg)`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 12, width: '34%'}}>
            {bar('100%')}
            {bar('70%')}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 999, background: '#fdeaea', color: c.red, fontWeight: 800, fontSize: 28, letterSpacing: '0.06em'}}>
            <Icon name="alert" size={32} color={c.red} stroke={2.6} />
            {letter.tag}
          </div>
        </div>
        <div style={{fontSize: 66, fontWeight: 800, letterSpacing: '-0.03em', color: c.text}}>{letter.title}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
          {bar('100%')}
          {bar('92%')}
          {bar('60%')}
        </div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          {letter.rows.map(([name, value]) => (
            <div key={name} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '16px 0', borderTop: `2px solid ${c.line}`, fontSize: 34, color: c.sub, fontWeight: 600}}>
              {name}
              <span style={{fontSize: 46, fontWeight: 800, color: c.red, letterSpacing: '-0.02em'}}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const HookBeat: FC<{beat: Of<'hook'>; screens: string; first: boolean}> = ({beat, screens, first}) => {
  const f = useCurrentFrame();
  const {phone, middle, hero, center} = useLayout();
  const {shot, blurs, note, letter} = beat;
  const settle = ease(f, 0, 18);
  const push = 1 + (f / beatFrames(beat)) * 0.04;
  const art = shot || note || letter;
  const max = phone ? 138 : 132;
  const words = fit(beat.turn === undefined ? beat.text : inTwo(beat.text), hero, max);
  const artH = letter ? 640 : note ? 280 : 700;
  const start = middle - (words.height + 70 + artH) / 2;
  const box = !art ? {...center, top: middle - center.height / 2} : phone ? {...hero, top: start, height: words.height} : {...hero, top: middle - hero.height / 2};
  const artTop = phone ? start + words.height + 70 : middle - artH / 2;
  const noteBox = phone ? {left: 80, top: artTop + 60, width: 900} : {left: 1050, top: middle - 90, width: 780};
  return (
    <AbsoluteFill>
      {shot && (
        <div style={{position: 'absolute', left: phone ? 90 : 1060, top: phone ? artTop : 200, width: 1260, borderRadius: 26, overflow: 'hidden', boxShadow: '0 60px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(143,182,255,0.35)', transformOrigin: '0 50%', transform: `perspective(2200px) rotateY(${mix(-24, -15, settle)}deg) rotateX(${phone ? 8 : 3}deg) scale(${push})`}}>
          <div style={{position: 'relative', width: SW, height: SH, zoom: 1260 / SW}}>
            <Img src={staticFile(`${screens}/${shot}.jpg`)} style={{width: SW, height: SH, display: 'block'}} />
            <Blurs src={staticFile(`${screens}/${shot}.jpg`)} areas={blurs} />
          </div>
        </div>
      )}
      {letter && <LetterArt letter={letter} box={phone ? {left: 230, top: artTop, width: 620, height: 640} : {left: 1130, top: middle - 370, width: 620, height: 740}} />}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${mix(1.05, 1, settle)})`, transformOrigin: '20% 40%'}}>
        <Headline text={beat.text} accent={beat.accent} box={box} max={max} turn={beat.turn} still={first} middle center={!art} />
      </div>
      {note && (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${noteBox.left}px ${noteBox.top}px`, transform: `scale(${push})`}}>
          {[2, 1].map((i) => (
            <div key={i} style={{position: 'absolute', ...noteBox, top: noteBox.top - i * 30, height: 190, borderRadius: 36, background: c.paper, opacity: 0.32 / i, transform: `rotate(${mix(-5, -2.5, settle) + i * 3.5 * settle}deg)`}} />
          ))}
          <NoteCard note={note} box={noteBox} grow={1.25} tilt={mix(-5, -2.5, settle)} still={first && note.at === undefined} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const RevealBeat: FC<{beat: Of<'reveal'>; screens: string}> = ({beat, screens}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {phone} = useLayout();
  const rise = ease(f, 0, 24);
  const focus = (phone && beat.phoneFocus) || beat.focus;
  const top = phone ? 640 : 350;
  const cardW = Math.min(phone ? 940 : 1500, ((phone ? 860 : height - top - 70) * focus[2]) / focus[3]);
  const k = cardW / focus[2];
  const src = staticFile(`${screens}/${beat.shot}.jpg`);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(${width * 0.6}px ${height * 0.5}px at 50% 55%, rgba(47,124,246,${0.55 * rise}), transparent)`}} />
      <Headline text={beat.text} accent={beat.accent} box={phone ? {left: 60, top: 290, width: 960, height: 310} : {left: 160, top: 130, width: 1600, height: 180}} max={phone ? 140 : 128} center middle />
      <div style={{position: 'absolute', left: (width - cardW) / 2, top, width: cardW, height: focus[3] * k, borderRadius: 30, overflow: 'hidden', background: c.paper, boxShadow: '0 -10px 120px rgba(47,124,246,0.45), 0 0 0 2px rgba(143,182,255,0.4)', transformOrigin: '50% 0', transform: `perspective(2400px) translateY(${(1 - rise) * 420}px) rotateX(${mix(38, 10, rise)}deg) scale(${1 + (f / beatFrames(beat)) * 0.03})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: `scale(${k}) translate(${-focus[0]}px, ${-focus[1]}px)`}}>
          <Img src={src} style={{width: SW, height: SH, display: 'block'}} />
          <Blurs src={src} areas={beat.blurs} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StackBeat: FC<{beat: Of<'stack'>}> = ({beat}) => {
  const f = useCurrentFrame();
  const {phone, middle, text} = useLayout();
  const grow = phone ? 1.2 : 1.35;
  const step = NOTE_H * grow + 30;
  const tall = beat.notes.length * step - 30;
  const box = phone ? text : {left: 90, width: 640, height: 700};
  const max = phone ? 132 : 128;
  const words = fit(beat.text, box, max);
  const start = middle - (words.height + 60 + tall) / 2;
  const top = phone ? start + words.height + 60 : middle - tall / 2;
  return (
    <AbsoluteFill>
      <Headline text={beat.text} accent={beat.accent} box={phone ? {...box, top: start, height: words.height} : {...box, top: middle - box.height / 2}} max={max} middle />
      {beat.notes.map((note, i) => {
        const place = phone ? {left: 60, top: top + i * step, width: 960} : {left: 810, top: top + i * step, width: 1020};
        return (
          <div key={note.title}>
            <div style={{position: 'absolute', ...place, height: NOTE_H * grow, boxSizing: 'border-box', borderRadius: 36, border: '2px solid rgba(143,182,255,0.22)', background: 'rgba(143,182,255,0.06)', opacity: ease(f, i * 3, 10) * (1 - Math.min(1, pop(f, sec(note.at ?? 0.5))))}} />
            <NoteCard note={note} grow={grow} box={place} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const LineBeat: FC<{beat: Of<'line'>}> = ({beat}) => {
  const f = useCurrentFrame();
  const {phone, middle, center} = useLayout();
  const box = {...center, height: phone ? 760 : 620};
  return (
    <AbsoluteFill style={{background: 'rgba(3,10,22,0.45)', transform: `scale(${1 + (f / beatFrames(beat)) * 0.05})`, transformOrigin: `50% ${middle}px`}}>
      <Headline text={beat.text} accent={beat.accent} box={{...box, top: middle - box.height / 2}} max={phone ? 172 : 190} center middle />
    </AbsoluteFill>
  );
};

const PayoffBeat: FC<{beat: Of<'payoff'>}> = ({beat}) => {
  const f = useCurrentFrame();
  const {phone, middle, center} = useLayout();
  const p = pop(f, 2);
  const value = fit(beat.value, center, phone ? 230 : 300);
  const room = {left: center.left, width: center.width, height: phone ? 280 : 200};
  const line = fit(beat.text, room, phone ? 92 : 88);
  const gap = 40;
  const top = middle - (value.height + gap + line.height) / 2;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(1100px 800px at 50% ${middle}px, rgba(47,124,246,${0.5 * Math.min(1, p)}), transparent)`}} />
      <div style={{position: 'absolute', left: center.left, width: center.width, top, height: value.height, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 40, color: c.paper, fontFamily: font, fontWeight: 800, fontSize: value.size, lineHeight: 1.06, letterSpacing: '-0.04em', transform: `scale(${mix(0.5, 1, p)})`, opacity: Math.min(1, p * 2)}}>
        {beat.icon && <Icon name={beat.icon} size={value.size * 0.75} color={ACCENT} stroke={2.4} />}
        {beat.value}
      </div>
      <Headline text={beat.text} accent={beat.accent} box={{...room, top: top + value.height + gap, height: line.height}} max={phone ? 92 : 88} center middle />
    </AbsoluteFill>
  );
};

const CtaBeat: FC<{beat: Of<'cta'>; brand: Short['brand']}> = ({beat, brand}) => {
  const f = useCurrentFrame();
  const {phone, middle, center} = useLayout();
  const buttonAt = beat.actionAt === undefined ? 14 : sec(beat.actionAt);
  const button = pop(f, buttonAt);
  const pulse = 1 + (f < buttonAt + 12 ? 0 : Math.max(0, Math.sin((f - buttonAt - 12) / 9)) * 0.025);
  const points = beat.points ?? [];
  const max = phone ? 136 : 140;
  const words = fit(beat.text, center, max);
  return (
    <div style={{position: 'absolute', left: center.left, width: center.width, top: middle, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: phone ? 56 : 44}}>
      <div style={{transform: `scale(${Math.min(1.05, pop(f, 0))})`}}>
        <LogoChip src={brand.logo.src} ratio={brand.logo.ratio} height={phone ? 96 : 84} />
      </div>
      <div style={{position: 'relative', width: '100%', height: words.height}}>
        <Headline text={beat.text} accent={beat.accent} box={{left: 0, top: 0, width: center.width, height: words.height}} max={max} center middle />
      </div>
      {points.length > 0 && (
        <div style={{display: 'flex', flexDirection: phone ? 'column' : 'row', gap: phone ? 22 : 56, fontFamily: font, fontWeight: 600, fontSize: phone ? 48 : 40, color: c.paper}}>
          {points.map((point, i) => {
            const p = ease(f, 10 + i * 6, 12);
            return (
              <div key={point} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>
                <Icon name="check" size={phone ? 50 : 42} color={ACCENT} stroke={3} />
                {point}
              </div>
            );
          })}
        </div>
      )}
      <div style={{padding: phone ? '32px 52px' : '28px 60px', whiteSpace: 'nowrap', borderRadius: 999, background: c.blueBright, color: c.paper, fontFamily: font, fontWeight: 700, fontSize: 48, textAlign: 'center', boxShadow: '0 24px 60px rgba(47,124,246,0.45)', opacity: Math.min(1, button), transform: `scale(${button * pulse})`}}>{beat.action}</div>
    </div>
  );
};

const Cut: FC<{first: boolean; last: boolean; frames: number; children: ReactNode}> = ({first, last, frames, children}) => {
  const f = useCurrentFrame();
  const enter = first ? 1 : ease(f, 0, 8);
  const exit = last ? 0 : interpolate(f, [frames - 4, frames], [0, 1], clamp);
  return <AbsoluteFill style={{opacity: Math.min(enter * 2, 1 - exit), transform: `translateY(${exit * -50}px)`}}>{children}</AbsoluteFill>;
};

const sounds = (beat: Beat, first: boolean): [string, number, number][] => {
  const list: [string, number, number][] = first ? [] : [[SFX.whoosh, -4, 0.25]];
  if (beat.kind === 'show' && beat.click) list.push([SFX.click, sec(beat.click.at), 0.5]);
  if (beat.kind === 'show' && beat.ring) [beat.ring].flat().forEach((mark) => list.push([SFX.soft, sec((mark as Mark).at), 0.35]));
  if ((beat.kind === 'show' || beat.kind === 'hook') && beat.note?.at !== undefined) list.push([SFX.soft, sec(beat.note.at), 0.4]);
  if (beat.kind === 'stack') beat.notes.forEach((note) => list.push([SFX.soft, sec(note.at ?? 0.5), 0.45]));
  beat.hits?.forEach((hit) => list.push([SFX[hit.sound], sec(hit.at), hit.volume ?? 0.5]));
  if (beat.kind === 'payoff') list.push([SFX.ding, 3, 0.4]);
  if (beat.kind === 'cta') list.push([SFX.soft, beat.actionAt === undefined ? 14 : sec(beat.actionAt), 0.4]);
  return list;
};

// Plays a short; the same beats lay themselves out for a landscape or a phone-shaped canvas.
export const ShortVideo: FC<{short: Short}> = ({short}) => {
  const {pill, phone} = useLayout();
  const total = shortFrames(short);
  const {beats, brand, screens, music, musicFrom = 0, voice} = short;
  const lines = speech(short);
  const {under, open} = short.musicLevel ?? {under: 0.16, open: 0.42};
  const musicAt = (f: number) => {
    const near = lines.reduce((best, {from, to}) => Math.min(best, Math.max(sec(from) - f, f - sec(to), 0)), Infinity);
    const level = lines.length ? interpolate(near, [0, 10], [under, open], clamp) : 0.6;
    return level * interpolate(f, [0, 4, total - (lines.length ? 48 : 24), total - 1], [0, 1, 1, 0], clamp);
  };
  const starts = beats.map((_, i) => beats.slice(0, i).reduce((sum, b) => sum + beatFrames(b), 0));
  const pillEnd = beats.at(-1)?.kind === 'cta' ? starts.at(-1)! : total;
  return (
    <AbsoluteFill>
      <Stage />
      {beats.map((beat, i) => (
        <Sequence key={i} name={`${i + 1} ${beat.kind}`} from={starts[i]} durationInFrames={beatFrames(beat)}>
          <Cut first={i === 0} last={i === beats.length - 1} frames={beatFrames(beat)}>
            {beat.kind === 'hook' && <HookBeat beat={beat} screens={screens} first={i === 0} />}
            {beat.kind === 'reveal' && <RevealBeat beat={beat} screens={screens} />}
            {beat.kind === 'show' && <ShowBeat beat={beat} screens={screens} />}
            {beat.kind === 'stack' && <StackBeat beat={beat} />}
            {beat.kind === 'line' && <LineBeat beat={beat} />}
            {beat.kind === 'payoff' && <PayoffBeat beat={beat} />}
            {beat.kind === 'cta' && <CtaBeat beat={beat} brand={brand} />}
          </Cut>
        </Sequence>
      ))}
      <Sequence name="brand" durationInFrames={pillEnd} layout="none">
        <div style={{position: 'absolute', ...pill, display: 'flex', alignItems: 'center', gap: 16, fontFamily: font, fontWeight: 700, fontSize: phone ? 34 : 30, color: c.paper}}>
          <div style={{width: 60, height: 60, borderRadius: 16, background: c.paper, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Img src={staticFile(brand.icon)} style={{width: 44, height: 44}} />
          </div>
          {brand.name}
        </div>
      </Sequence>
      {beats.flatMap((beat, i) =>
        sounds(beat, i === 0).map(([file, at, volume], j) => (
          <Sequence key={`${i}-${j}`} name={file.split('/').at(-1)} from={Math.max(0, starts[i] + at)} durationInFrames={75} layout="none">
            <Audio src={staticFile(file)} volume={volume} />
          </Sequence>
        )),
      )}
      {music && <Audio src={staticFile(music)} trimBefore={sec(musicFrom)} volume={musicAt} />}
      {lines.map(({id, from}) => (
        <Sequence key={id} name={`voice ${id}`} from={sec(from)} layout="none">
          <Audio src={staticFile(`${voice!.files}/${id}.wav`)} volume={1.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
