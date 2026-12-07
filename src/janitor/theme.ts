import timeline from './timeline.json';
import {clamp01, easeInOut, lerp} from '../lib';

export const JT = timeline;
export const JFPS = JT.fps;
export const JW = 1080;
export const JH = 1920;

/** Palette for "Is That Your Dad?". Dad's blue is the one warm-ish colour that follows him. */
export const P = {
  void: '#0B0D11',
  ceiling: '#13161C',
  wall: '#2B323D',
  wallWarm: '#3A3430',
  wallNight: '#1E2433',
  wallTeal: '#26343A',
  floorTile: '#1C2027',
  floorWood: '#3A2E26',
  floorWoodDark: '#2A211C',
  line: 'rgba(255,255,255,0.06)',
  lineHi: 'rgba(255,255,255,0.12)',
  furniture: '#4A4F59',
  furnitureDark: '#353A43',
  wood: '#6B4E3A',
  woodDark: '#4E3829',
  locker: '#3E5566',
  lockerDark: '#324656',
  paper: '#F2EFE6',
  hero: '#FAFAF7',
  friend: '#8C9099',
  friendDark: '#6E727B',
  dad: '#5E8FC2',
  dadDark: '#456F9C',
  dadOld: '#8AA5C0',
  dadCap: '#2C4A6E',
  ink: '#111318',
  red: '#D9534F',
  green: '#4FA36B',
  lamp: '#FFD98A',
  lampGlow: 'rgba(255,217,138,0.22)',
  moon: '#EDEFF5',
  sky: '#9EC3E6',
  gold: '#D9B45A',
  suit: '#2E3440',
  curtain: '#7A2630',
  brick: '#4A3B38',
  brickDark: '#3A2E2C',
  skyDusk: '#3B4A66',
  skyLow: '#B9826A',
  steel: '#8C6A4A',
  bubble: '#101216',
  bubbleText: '#FFFFFF',
  shadow: 'rgba(0,0,0,0.35)',
};

export const FONT = '"Inter Variable", Inter, system-ui, sans-serif';

/** Keyframed value: [[t, v], ...] with easeInOut between keys. */
export const keys = (t: number, k: [number, number][], ease = easeInOut) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return lerp(v0, v1, ease(clamp01((t - t0) / (t1 - t0))));
  }
  return k[k.length - 1][1];
};
