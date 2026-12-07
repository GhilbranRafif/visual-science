import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01, easeIn, easeInOut, prog, sp} from '../lib';
import {FONT, JFPS, JH, JT, JW, P} from './theme';

export const WALL_TOP = 520;
export const FLOOR_Y = 1210;
export const GROUND = 1335;
export const FLOOR_BOT = 1620;
const VP = {x: JW / 2, y: 760};

/** Back wall, ceiling, perspective floor, ceiling strip lights with soft cones. */
export const Room: React.FC<{
  wall?: string;
  floor?: string;
  wood?: boolean;
  lights?: number[];
  lightOn?: number;
  children?: React.ReactNode;
  id: string;
}> = ({wall = P.wall, floor = P.floorTile, wood = false, lights = [540], lightOn = 1, children, id}) => {
  const rows = [0.08, 0.2, 0.36, 0.58, 0.88];
  const cols = Array.from({length: 13}, (_, i) => -720 + i * 210);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-ceil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.void} />
          <stop offset="1" stopColor={P.ceiling} />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={floor} />
          <stop offset="1" stopColor={P.void} />
        </linearGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.13 * lightOn} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={JW} height={WALL_TOP} fill={`url(#${id}-ceil)`} />
      <rect x={0} y={WALL_TOP} width={JW} height={FLOOR_Y - WALL_TOP} fill={wall} />
      <rect x={0} y={FLOOR_Y - 18} width={JW} height={18} fill="rgba(0,0,0,0.25)" />
      <rect x={0} y={FLOOR_Y} width={JW} height={JH - FLOOR_Y} fill={`url(#${id}-floor)`} />
      {rows.map((r) => {
        const y = FLOOR_Y + (FLOOR_BOT - FLOOR_Y) * r;
        return <line key={r} x1={0} x2={JW} y1={y} y2={y} stroke={wood ? 'rgba(0,0,0,0.22)' : P.line} strokeWidth={wood ? 3 : 2} />;
      })}
      {!wood &&
        cols.map((c) => {
          const x0 = VP.x + (c + 105 - VP.x) * 1;
          const k = (JH - VP.y) / (FLOOR_Y - VP.y);
          return <line key={c} x1={x0} y1={FLOOR_Y} x2={VP.x + (x0 - VP.x) * k} y2={JH} stroke={P.line} strokeWidth={2} />;
        })}
      {wood &&
        rows.slice(0, -1).map((r, i) =>
          [0, 1, 2, 3].map((j) => {
            const y0 = FLOOR_Y + (FLOOR_BOT - FLOOR_Y) * r;
            const y1 = FLOOR_Y + (FLOOR_BOT - FLOOR_Y) * rows[i + 1];
            const x = ((j * 330 + i * 170) % 1200) - 60;
            return <line key={`${i}-${j}`} x1={x} x2={x} y1={y0} y2={y1} stroke="rgba(0,0,0,0.2)" strokeWidth={3} />;
          }),
        )}
      {children}
      {lights.map((x) => (
        <g key={x}>
          <polygon points={`${x - 95},${WALL_TOP + 40} ${x + 95},${WALL_TOP + 40} ${x + 300},${FLOOR_Y + 260} ${x - 300},${FLOOR_Y + 260}`} fill={`url(#${id}-cone)`} />
          <rect x={x - 100} y={WALL_TOP + 30} width={200} height={10} rx={5} fill={lightOn > 0.5 ? '#F4F6FA' : '#555'} opacity={0.4 + 0.6 * lightOn} />
          <rect x={x - 130} y={WALL_TOP + 24} width={260} height={22} rx={11} fill="#fff" opacity={0.08 * lightOn} />
        </g>
      ))}
    </>
  );
};

/** Warm pool of light from a practical (desk lamp, pendant). */
export const Glow: React.FC<{x: number; y: number; r: number; o?: number; color?: string}> = ({x, y, r, o = 1, color = P.lamp}) => (
  <circle cx={x} cy={y} r={r} fill={color} opacity={0.16 * o} style={{filter: `blur(${r * 0.35}px)`}} />
);

export const Clock: React.FC<{x: number; y: number; t: number; speed?: number; r?: number}> = ({x, y, t, speed = 1, r = 30}) => {
  const m = t * 6 * speed;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={P.paper} stroke="#2A2D33" strokeWidth={5} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.72} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${m})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.48} stroke={P.ink} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${60 + m / 12})`} />
    </g>
  );
};

export const Window: React.FC<{x: number; y: number; w: number; h: number; night?: boolean; warm?: boolean; t?: number}> = ({x, y, w, h, night, warm, t = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-8} width={w + 16} height={h + 16} fill="#1A1D23" rx={4} />
    <rect width={w} height={h} fill={night ? '#1B2440' : warm ? '#F2C77E' : P.sky} />
    {night && (
      <>
        <circle cx={w * 0.62} cy={h * 0.32} r={Math.min(w, h) * 0.12} fill={P.moon} />
        <circle cx={w * 0.62} cy={h * 0.32} r={Math.min(w, h) * 0.24} fill={P.moon} opacity={0.08} />
        {[0.15, 0.3, 0.8, 0.45, 0.25].map((p, i) => (
          <circle key={i} cx={w * p} cy={h * (0.15 + ((i * 37) % 60) / 100)} r={2.5} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />
        ))}
      </>
    )}
    {!night && !warm && (
      <>
        <ellipse cx={w * 0.3 + t * 4} cy={h * 0.3} rx={w * 0.18} ry={h * 0.06} fill="#fff" opacity={0.8} />
        <path d={`M0 ${h} L${w * 0.3} ${h * 0.72} L${w * 0.55} ${h * 0.86} L${w * 0.8} ${h * 0.7} L${w} ${h * 0.8} L${w} ${h} Z`} fill="#6F8A7A" />
      </>
    )}
    <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke="#1A1D23" strokeWidth={8} />
    <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="#1A1D23" strokeWidth={8} />
  </g>
);

/** Glass jar of coins. `fill` 0..1, `label` on a paper tag. */
export const Jar: React.FC<{x: number; y: number; s?: number; fill: number; label?: boolean}> = ({x, y, s = 1, fill, label = true}) => {
  const W = 120;
  const H = 150;
  const level = H * 0.9 * clamp01(fill);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-W / 2} y={-H} width={W} height={H} rx={18} fill="rgba(190,215,235,0.13)" />
      {level > 1 && (
        <g>
          <rect x={-W / 2 + 6} y={-level - 4} width={W - 12} height={level} rx={12} fill={P.gold} />
          {Array.from({length: Math.floor(level / 14)}, (_, i) => (
            <ellipse key={i} cx={-W / 2 + 24 + ((i * 29) % (W - 44))} cy={-12 - i * 13} rx={15} ry={5} fill="#F0D68A" opacity={0.85} />
          ))}
        </g>
      )}
      <rect x={-W / 2} y={-H} width={W} height={H} rx={18} fill="none" stroke="rgba(220,235,250,0.55)" strokeWidth={5} />
      <rect x={-W / 2 + 12} y={-H + 18} width={9} height={H - 50} rx={4} fill="#fff" opacity={0.25} />
      <rect x={-W / 2 - 4} y={-H - 18} width={W + 8} height={22} rx={6} fill="#8A6A3E" />
      {label && (
        <g transform="rotate(-3)">
          <rect x={-W / 2 + 8} y={-H * 0.68} width={W - 16} height={56} rx={4} fill={P.paper} />
          <text x={0} y={-H * 0.68 + 24} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill={P.ink}>
            FOR HIS
          </text>
          <text x={0} y={-H * 0.68 + 46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={19} fill={P.ink}>
            SCHOOL
          </text>
        </g>
      )}
    </g>
  );
};

export const Coin: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={13} ry={13} fill={P.gold} />
    <ellipse rx={8} ry={8} fill="none" stroke="#F3DD95" strokeWidth={2.5} />
  </g>
);

export const Table: React.FC<{x: number; w: number; y?: number; h?: number; color?: string}> = ({x, w, y = GROUND - 150, h = 150, color = P.wood}) => (
  <g>
    <rect x={x} y={y} width={w} height={16} rx={4} fill={color} />
    <rect x={x + 16} y={y + 16} width={12} height={h - 16} fill={P.woodDark} />
    <rect x={x + w - 28} y={y + 16} width={12} height={h - 16} fill={P.woodDark} />
  </g>
);

export const Chair: React.FC<{x: number; f?: 1 | -1; color?: string}> = ({x, f = 1, color = P.furnitureDark}) => (
  <g transform={`translate(${x} ${GROUND}) scale(${f} 1)`}>
    <rect x={-40} y={-82} width={76} height={12} rx={4} fill={color} />
    <rect x={-44} y={-180} width={12} height={110} rx={4} fill={color} />
    <rect x={-34} y={-70} width={9} height={70} fill={color} />
    <rect x={22} y={-70} width={9} height={70} fill={color} />
  </g>
);

export const Book: React.FC<{x: number; y: number; open?: number; color?: string; flip?: number}> = ({x, y, open = 1, color = '#7A3B3B', flip = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-46 * open - 4} y={-6} width={92 * open + 8} height={10} rx={2} fill={color} />
    <path d={`M0 -4 Q${-24 * open} -14 ${-46 * open} -6 L${-46 * open} -2 L0 0 Z`} fill={P.paper} />
    <path d={`M0 -4 Q${24 * open} -14 ${46 * open} -6 L${46 * open} -2 L0 0 Z`} fill="#E4E0D5" />
    {flip > 0 && flip < 1 && <path d={`M0 -4 Q${Math.cos(flip * Math.PI) * 24} ${-14 - Math.sin(flip * Math.PI) * 30} ${Math.cos(flip * Math.PI) * 46} ${-6 - Math.sin(flip * Math.PI) * 40}`} stroke={P.paper} strokeWidth={4} fill="none" />}
  </g>
);

export const Paper: React.FC<{w?: number; h?: number; grade?: string; color?: string; rot?: number}> = ({w = 70, h = 90, grade, color = P.green, rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={P.paper} />
    {[0.25, 0.4, 0.55].map((r) => (
      <line key={r} x1={-w / 2 + 8} x2={w / 2 - 8} y1={-h / 2 + h * r} y2={-h / 2 + h * r} stroke="#BFBBB0" strokeWidth={3} />
    ))}
    {grade && (
      <text x={0} y={h * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.36} fill={color}>
        {grade}
      </text>
    )}
  </g>
);

/** Speech bubble anchored at its tail tip (x, y), in canvas pixels. */
export const Bubble: React.FC<{x: number; y: number; t: number; t0: number; t1: number; text: string; align?: number}> = ({x, y, t, t0, t1, text, align = 0.5}) => {
  const frame = t * JFPS;
  const k = sp(frame, t0, {damping: 11, stiffness: 220, mass: 0.7}, JFPS);
  const out = prog(t, t1, t1 + 0.22, easeIn);
  if (k <= 0.001 || out >= 1) return null;
  const sc = (0.6 + 0.4 * k) * (1 - 0.15 * out);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-${align * 100}%, -100%) scale(${sc})`,
        transformOrigin: `${align * 100}% 100%`,
        opacity: clamp01(k * 1.6) * (1 - out),
      }}
    >
      <div
        style={{
          background: P.bubble,
          color: P.bubbleText,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.12,
          letterSpacing: '0.01em',
          padding: '22px 34px',
          borderRadius: 26,
          border: '3px solid rgba(255,255,255,0.16)',
          textAlign: 'center',
          whiteSpace: 'pre',
          boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
          marginBottom: 22,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          left: `${align * 100}%`,
          bottom: 2,
          width: 0,
          height: 0,
          marginLeft: -16,
          borderLeft: '16px solid transparent',
          borderRight: '16px solid transparent',
          borderTop: `24px solid ${P.bubble}`,
        }}
      />
    </div>
  );
};

const BASE_Z = 1.22;
const BASE_DY = 70;

/** Camera: zoom `z` with canvas point (cx, cy) at the frame centre. */
export const Cam: React.FC<{z: number; cx: number; cy: number; children: React.ReactNode}> = ({z: zr, cx, cy: cyr, children}) => {
  // every room is framed a bit tighter than the full set, centred on the figures
  const z = zr * BASE_Z;
  const cy = cyr + BASE_DY;
  const tx = JW / 2 - cx * z;
  const ty = JH / 2 - cy * z;
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0'}}>
      {children}
    </AbsoluteFill>
  );
};

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={JW} height={JH} viewBox={`0 0 ${JW} ${JH}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

export type SceneDef = {start: number; end: number; C: React.FC<{t: number}>};

const WALL = 300;

/**
 * Rooms sit side by side in one building: between scenes the camera trucks sideways
 * through a dark wall, with motion blur from the actual velocity.
 */
export const Shell: React.FC<{t: number; scenes: SceneDef[]}> = ({t, scenes}) => {
  const span = JW + WALL;
  const wipe = JT.wipe;
  // camera x along the building at time t
  const camX = (tt: number) => {
    let x = 0;
    for (let i = 0; i < scenes.length - 1; i++) {
      x += span * easeInOut(clamp01((tt - scenes[i].end) / wipe));
    }
    return x;
  };
  const x = camX(t);
  const v = Math.abs(x - camX(t - 1 / JFPS));
  const blur = Math.min(60, v * 0.22);
  return (
    <AbsoluteFill style={{background: P.void, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="hblur" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: blur > 0.3 ? 'url(#hblur)' : undefined}}>
        {scenes.map((s, i) => {
          const left = i * span - x;
          if (left <= -span || left >= JW) return null;
          const Scene = s.C;
          return (
            <React.Fragment key={i}>
              <AbsoluteFill style={{transform: `translateX(${left}px)`, overflow: 'hidden', width: JW}}>
                <Scene t={t} />
              </AbsoluteFill>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: left + JW,
                  width: WALL,
                  height: JH,
                  background: `linear-gradient(90deg, #07080A, #15181D 45%, #0C0E11)`,
                }}
              />
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 85% 60% at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
