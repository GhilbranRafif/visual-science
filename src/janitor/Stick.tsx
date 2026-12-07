import React from 'react';
import {clamp01, easeInOut, lerp} from '../lib';
import {P} from './theme';

/**
 * Angles in degrees. Limbs: 0 = straight down, +90 = pointing the way the figure faces, 180 = up.
 * Second number of a limb is the bend at elbow/knee, relative to the first segment
 * (negative knee = shin swings back, like a real knee).
 */
export type Pose = {
  hx: number;
  hy: number;
  lean: number;
  head: number;
  aF: [number, number];
  aB: [number, number];
  lF: [number, number];
  lB: [number, number];
};

export const STAND: Pose = {hx: 0, hy: 0, lean: 0, head: 0, aF: [8, 6], aB: [-8, 6], lF: [4, 0], lB: [-4, 0]};
export const SIT: Pose = {hx: -6, hy: 64, lean: 6, head: 4, aF: [40, 50], aB: [34, 56], lF: [88, -86], lB: [82, -84]};
export const DESK: Pose = {...SIT, lean: 24, head: 18, aF: [62, 40], aB: [54, 46]};

export const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const l2 = (x: [number, number], y: [number, number]): [number, number] => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
  return {
    hx: lerp(a.hx, b.hx, k),
    hy: lerp(a.hy, b.hy, k),
    lean: lerp(a.lean, b.lean, k),
    head: lerp(a.head, b.head, k),
    aF: l2(a.aF, b.aF),
    aB: l2(a.aB, b.aB),
    lF: l2(a.lF, b.lF),
    lB: l2(a.lB, b.lB),
  };
};

/** Pose keyframes [[t, pose], ...], eased between keys. */
export const keyPose = (t: number, k: [number, Pose][], ease = easeInOut): Pose => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    if (t <= k[i + 1][0]) {
      return lerpPose(k[i][1], k[i + 1][1], ease(clamp01((t - k[i][0]) / (k[i + 1][0] - k[i][0]))));
    }
  }
  return k[k.length - 1][1];
};

/** Walk cycle; `p` is phase in radians (≈ 2π per stride pair), `amp` 0..1 blends from standing. */
export const walk = (p: number, amp = 1, base: Pose = STAND): Pose => {
  const s = Math.sin(p);
  const kneeF = -Math.max(0, Math.sin(p + 1.9)) * 48;
  const kneeB = -Math.max(0, Math.sin(p + 1.9 + Math.PI)) * 48;
  return lerpPose(
    base,
    {
      ...base,
      hy: base.hy - Math.abs(Math.cos(p)) * 6 + 3,
      lean: base.lean + 4,
      lF: [26 * s, kneeF],
      lB: [-26 * s, kneeB],
      aF: [-22 * s, 18],
      aB: [22 * s, 18],
    },
    amp,
  );
};

/** Run cycle: bigger strides, forward lean, pumping arms. */
export const run = (p: number, amp = 1, base: Pose = STAND): Pose => {
  const s = Math.sin(p);
  const kneeF = -Math.max(0, Math.sin(p + 1.7)) * 95;
  const kneeB = -Math.max(0, Math.sin(p + 1.7 + Math.PI)) * 95;
  return lerpPose(
    base,
    {
      ...base,
      hy: base.hy - Math.abs(Math.cos(p)) * 14 + 8,
      lean: 16,
      head: -6,
      lF: [42 * s, kneeF],
      lB: [-42 * s, kneeB],
      aF: [-45 * s, 80],
      aB: [45 * s, 80],
    },
    amp,
  );
};

const L = {thigh: 72, shin: 72, torso: 112, neck: 8, head: 36, upper: 62, fore: 58, w: 24};

export type Hand = {x: number; y: number; a: number};

export type StickProps = {
  x: number;
  y: number;
  s?: number;
  f?: 1 | -1;
  pose: Pose;
  color?: string;
  far?: string;
  cap?: string;
  hardhat?: boolean;
  glasses?: boolean;
  backpack?: string;
  jacket?: string;
  tie?: string;
  /** Drawn at the front (near) hand / back hand, in figure space; `a` is forearm angle (deg, 0 = down). */
  holdF?: (h: Hand) => React.ReactNode;
  holdB?: (h: Hand) => React.ReactNode;
  shadow?: boolean;
  opacity?: number;
};

export const Stick: React.FC<StickProps> = ({
  x,
  y,
  s = 1,
  f = 1,
  pose,
  color = P.hero,
  far,
  cap,
  hardhat,
  glasses,
  backpack,
  jacket,
  tie,
  holdF,
  holdB,
  shadow = true,
  opacity = 1,
}) => {
  const farC = far ?? color;
  const r = (d: number) => (d * Math.PI) / 180;
  // figure space: x forward (we flip with scale(f,1)), y down, origin on the ground between the feet
  const dir = (a: number) => [Math.sin(r(a)), Math.cos(r(a))];
  const hip = [pose.hx, -(L.thigh + L.shin) + pose.hy];
  const up = [Math.sin(r(pose.lean)), -Math.cos(r(pose.lean))];
  const neck = [hip[0] + up[0] * L.torso, hip[1] + up[1] * L.torso];
  const hu = [Math.sin(r(pose.lean + pose.head)), -Math.cos(r(pose.lean + pose.head))];
  const headC = [neck[0] + hu[0] * (L.neck + L.head), neck[1] + hu[1] * (L.neck + L.head)];
  const shoulder = [neck[0] - up[0] * 10, neck[1] - up[1] * 10];

  const limb = (o: number[], a: [number, number], l1: number, l2: number) => {
    const d1 = dir(a[0]);
    const j = [o[0] + d1[0] * l1, o[1] + d1[1] * l1];
    const d2 = dir(a[0] + a[1]);
    const e = [j[0] + d2[0] * l2, j[1] + d2[1] * l2];
    return {j, e, a2: a[0] + a[1]};
  };
  const legF = limb(hip, pose.lF, L.thigh, L.shin);
  const legB = limb(hip, pose.lB, L.thigh, L.shin);
  const armF = limb(shoulder, pose.aF, L.upper, L.fore);
  const armB = limb(shoulder, pose.aB, L.upper, L.fore);
  const path = (o: number[], l: {j: number[]; e: number[]}) => `M${o[0]} ${o[1]} L${l.j[0]} ${l.j[1]} L${l.e[0]} ${l.e[1]}`;
  const stroke = {fill: 'none', strokeWidth: L.w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const footY = Math.max(legF.e[1], legB.e[1]);

  return (
    <g transform={`translate(${x} ${y}) scale(${s * f} ${s})`} opacity={opacity}>
      {shadow && <ellipse cx={hip[0] + 4} cy={Math.min(0, footY) + 6} rx={70} ry={11} fill={P.shadow} />}
      {backpack && (
        <rect
          x={-46}
          y={-10}
          width={40}
          height={78}
          rx={14}
          fill={backpack}
          transform={`translate(${shoulder[0]} ${shoulder[1]}) rotate(${pose.lean})`}
        />
      )}
      <path d={path(hip, legB)} stroke={farC} {...stroke} />
      <path d={path(shoulder, armB)} stroke={farC} {...stroke} />
      {holdB?.({x: armB.e[0], y: armB.e[1], a: armB.a2})}
      <path d={`M${hip[0]} ${hip[1]} L${neck[0]} ${neck[1]}`} stroke={color} {...stroke} strokeWidth={L.w + 4} />
      {jacket && (
        <g transform={`translate(${hip[0]} ${hip[1]}) rotate(${pose.lean})`}>
          <path d={`M-20 8 L-18 ${-L.torso + 2} L18 ${-L.torso + 2} L22 8 Z`} fill={jacket} stroke={jacket} strokeWidth={8} strokeLinejoin="round" />
          {tie && <path d={`M0 ${-L.torso + 6} L-6 ${-L.torso + 52} L0 ${-L.torso + 62} L6 ${-L.torso + 52} Z`} fill={tie} />}
        </g>
      )}
      <path d={path(hip, legF)} stroke={color} {...stroke} />
      <circle cx={headC[0]} cy={headC[1]} r={L.head} fill={color} />
      {glasses && (
        <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${pose.lean + pose.head})`}>
          <circle cx={22} cy={-4} r={9} fill="none" stroke={P.ink} strokeWidth={3.5} />
          <line x1={13} y1={-4} x2={-10} y2={-8} stroke={P.ink} strokeWidth={3} />
        </g>
      )}
      {cap && (
        <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${pose.lean + pose.head})`}>
          <path d={`M-37 -6 A37 37 0 0 1 37 -6 Z`} fill={cap} />
          <path d={`M20 -8 L58 -4 Q60 2 52 3 L20 1 Z`} fill={cap} />
        </g>
      )}
      {hardhat && (
        <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${pose.lean + pose.head})`}>
          <path d={`M-40 -4 A40 40 0 0 1 40 -4 Z`} fill={P.lamp} />
          <rect x={-46} y={-8} width={96} height={9} rx={4} fill="#E8B940" />
        </g>
      )}
      <path d={path(shoulder, armF)} stroke={color} {...stroke} />
      {holdF?.({x: armF.e[0], y: armF.e[1], a: armF.a2})}
    </g>
  );
};
