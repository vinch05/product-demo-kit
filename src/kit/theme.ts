import {loadFont} from '@remotion/google-fonts/Inter';
import {Easing, interpolate, spring} from 'remotion';

export const font = loadFont('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;

export const c = {
  navy: '#0c2a50',
  navyDeep: '#071a33',
  navyInk: '#0a2140',
  blue: '#0b5cd5',
  blueBright: '#2f7cf6',
  sky: '#dbe9ff',
  red: '#bc0000',
  teal: '#0f9f8f',
  green: '#16a34a',
  amber: '#d97706',
  amberSoft: '#fff4e0',
  paper: '#ffffff',
  mist: '#f4f7fb',
  line: '#e3e8f0',
  text: '#0f1b2d',
  sub: '#5b6b82',
  dim: '#93a3bb',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const ease = (f: number, from: number, length = 16) => interpolate(f, [from, from + length], [0, 1], {...clamp, easing: out});
export const fade = (f: number, from: number, to: number, length = 10) => interpolate(f, [from, from + length, to - length, to], [0, 1, 1, 0], clamp);
export const pop = (f: number, from: number) => (f < from ? 0 : spring({frame: f - from, fps: 30, config: {damping: 16, stiffness: 170, mass: 0.8}}));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
