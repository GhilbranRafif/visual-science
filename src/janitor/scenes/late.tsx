import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01, easeIn, easeOut, lerp, prog, rand, sp} from '../../lib';
import {Book, Bubble, Cam, Chair, Clock, FLOOR_Y, Glow, GROUND, Jar, Paper, Room, Svg, Table, WALL_TOP, Window} from '../set';
import {DESK, keyPose, lerpPose, run, STAND, Stick, walk} from '../Stick';
import {FONT, JFPS, JH, JT, JW, keys, P} from '../theme';
import {Hallway, mop, waving} from './early';

const HEAD = 345;

export const Library: React.FC<{t: number}> = ({t}) => {
  const Li = JT.library;
  const flip = Li.pages.reduce((acc, p) => (t > p && t < p + 0.5 ? (t - p) / 0.5 : acc), 0);
  const kid = {...DESK, aF: [64, 32 + 12 * Math.sin(t * 13)] as [number, number]};
  const shelves = Array.from({length: 5}, (_, row) =>
    Array.from({length: 26}, (_, i) => {
      const w = 26 + rand(row * 50 + i) * 18;
      return {row, i, w, h: 70 + rand(row * 31 + i * 7) * 30, c: ['#6B3E3A', '#3E5A6B', '#5A6B3E', '#7A6440', '#4A3E6B'][Math.floor(rand(i * 13 + row) * 5)]};
    }),
  );
  return (
    <Cam z={keys(t, [[Li.start, 1.02], [Li.end, 1.12]])} cx={keys(t, [[Li.start, 540], [Li.end, 580]])} cy={1000}>
      <Svg>
        <Room id="lib" wall="#2A2220" floor={P.floorWoodDark} wood lights={[]}>
          {shelves.map((row) => {
            let x = 10;
            return row.map((b) => {
              const el = <rect key={`${b.row}-${b.i}`} x={x} y={WALL_TOP + 40 + b.row * 128 + (110 - b.h)} width={b.w - 3} height={b.h} fill={b.c} opacity={0.75} />;
              x += b.w;
              return el;
            });
          })}
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <rect key={r} x={0} y={WALL_TOP + 150 + r * 128} width={1080} height={10} fill="#3B2B22" />
          ))}
          <Clock x={540} y={WALL_TOP + 100} t={t} speed={160} r={34} />
        </Room>
        <Glow x={720} y={GROUND - 200} r={280} o={1.3} color="#B8F0C0" />
        <Chair x={360} color={P.furniture} />
        <Stick x={360} y={GROUND} s={1.04} pose={kid} />
        <Table x={300} w={600} color={P.woodDark} />
        <g transform={`translate(720 ${GROUND - 150})`}>
          <rect x={-6} y={-60} width={12} height={60} fill={P.gold} />
          <path d="M-56 -60 Q0 -100 56 -60 Z" fill="#2F8A4E" />
          <ellipse cx={0} cy={-60} rx={56} ry={7} fill="#CFF5D5" opacity={0.6} />
        </g>
        <Book x={500} y={GROUND - 152} flip={flip} color="#3E5A6B" />
        <Jar x={830} y={GROUND - 150} s={0.8} fill={lerp(0.45, 0.78, prog(t, Li.start, Li.end))} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={590} y={GROUND - 170 - i * 18} width={70 - i * 5} height={16} rx={2} fill={['#7A6440', '#6B3E3A', '#3E5A6B', '#5A6B3E'][i]} />
        ))}
      </Svg>
    </Cam>
  );
};

export const Hug: React.FC<{t: number}> = ({t}) => {
  const G = JT.hug;
  const runK = prog(t, G.run, G.stop, (x) => x);
  const kidX = t < G.hug ? lerp(-120, 560, runK) : keys(t, [[G.hug, 560], [G.hug + 0.35, 668]]);
  const hugK = prog(t, G.hug, G.hug + 0.35, easeOut);
  const kidPose = t < G.stop
    ? run((t - G.run) * 13, 1)
    : lerpPose(
        keyPose(t, [
          [G.stop, run(0, 1)],
          [G.stop + 0.2, {...STAND, aF: [160, 6]}],
        ]),
        {...STAND, lean: 10, head: 8, aF: [92, 52], aB: [86, 58]},
        hugK,
      );
  const sway = Math.sin(t * 3) * 22 * (1 - prog(t, G.stop, G.stop + 0.3));
  const dad = lerpPose(
    {...STAND, aB: [24, 52], aF: [30, 40], lean: 6 + Math.sin(t * 3) * 3},
    {...STAND, lean: 14, head: 14, aF: [96, 58], aB: [90, 62]},
    prog(t, G.stop + 0.1, G.hug + 0.4),
  );
  const look = prog(t, G.stop, G.stop + 0.5);
  return (
    <Cam z={keys(t, [[G.start, 1], [G.hug, 1], [G.end, 1.18]])} cx={keys(t, [[G.start, 540], [G.hug, 540], [G.end, 600]])} cy={keys(t, [[G.start, 960], [G.end, 1040]])}>
      <Svg>
        <Hallway t={t} id="hug" />
        <Stick x={170} y={GROUND} pose={{...STAND, lean: -4 * look, head: -8 * look}} color={P.friendDark} far="#5C6068" />
        <Stick x={290} y={GROUND} pose={{...STAND, lean: -6 * look, aF: [20 + 120 * look, 110 * look]}} color={P.friend} far={P.friendDark} />
        <Stick x={770} y={GROUND} f={-1} pose={dad} color={P.dad} far={P.dadDark} cap={P.dadCap} holdB={t < G.stop + 0.2 ? mop(sway) : undefined} />
        {t >= G.stop + 0.2 && (
          <g>
            <line x1={880} y1={GROUND - 250} x2={920} y2={GROUND - 14} stroke="#9C7B55" strokeWidth={9} strokeLinecap="round" />
            <path d="M890 1313 L954 1313 L960 1335 L884 1335 Z" fill="#D8D2C2" />
          </g>
        )}
        <Stick
          x={kidX}
          y={GROUND}
          s={1.07}
          pose={kidPose}
          backpack="#C0504D"
          holdF={(h) => (
            <g transform={`translate(${h.x + 10} ${h.y - 60})`}>
              <Paper w={96} h={124} grade="A+" />
            </g>
          )}
        />
      </Svg>
      <Bubble x={540} y={GROUND - HEAD * 1.07 - 10} align={0.85} t={t} t0={G.lookLine} t1={G.hug + 0.5} text="DAD! LOOK!" />
    </Cam>
  );
};

const Letter: React.FC = () => (
  <g>
    <rect x={-95} y={-125} width={190} height={250} rx={4} fill={P.paper} />
    <text x={0} y={-88} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill={P.ink}>
      SCHOOL OF
    </text>
    <text x={0} y={-68} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill={P.ink}>
      ARCHITECTURE
    </text>
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-70} x2={70} y1={-40 + i * 16} y2={-40 + i * 16} stroke="#BFBBB0" strokeWidth={3} />
    ))}
    <g transform="translate(0 52) rotate(-8)">
      <rect x={-82} y={-28} width={164} height={52} rx={6} fill="none" stroke={P.green} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.green}>
        ACCEPTED
      </text>
    </g>
  </g>
);

export const LetterScene: React.FC<{t: number}> = ({t}) => {
  const Le = JT.letter;
  const lift = prog(t, Le.open, Le.open + 0.4, easeOut);
  const give = prog(t, Le.jar, Le.jar + 0.5);
  const kid = lerpPose(
    lerpPose({...STAND, aF: [40, 40]}, {...STAND, head: -6, aF: [122, 30]}, lift),
    {...STAND, lean: 8, head: 10, aF: [40, 50], aB: [84, 20]},
    give,
  );
  const dad = lerpPose({...STAND, aF: [40, 70], aB: [36, 74]}, {...STAND, lean: 10, head: 6, aF: [82, 10], aB: [78, 14]}, give);
  const dadX = lerp(790, 720, give);
  return (
    <Cam z={keys(t, [[Le.start, 1.3], [Le.jar, 1.36], [Le.end, 1.2]])} cx={keys(t, [[Le.start, 470], [Le.jar, 520], [Le.end, 560]])} cy={keys(t, [[Le.start, 1020], [Le.end, 1060]])}>
      <Svg>
        <Room id="let" wall={P.wallWarm} floor={P.floorWood} wood lights={[540]}>
          <Window x={140} y={640} w={240} h={250} t={t} />
          <Clock x={760} y={700} t={t} />
        </Room>
        <Stick
          x={dadX}
          y={GROUND}
          f={-1}
          pose={dad}
          color={P.dad}
          far={P.dadDark}
          cap={P.dadCap}
          holdF={(h) => (
            <g transform={`translate(${h.x + 30} ${h.y + 60}) scale(-1 1)`}>
              <Jar x={0} y={0} s={0.75} fill={1} />
            </g>
          )}
        />
        <Stick
          x={430}
          y={GROUND}
          s={1.1}
          pose={kid}
          holdF={(h) => (
            <g transform={`translate(${h.x + 40} ${h.y - 40 * (1 - give)}) scale(${0.85 - 0.35 * give})`}>
              <Letter />
            </g>
          )}
        />
      </Svg>
    </Cam>
  );
};

/** Blueprint of a school that draws itself on. */
const Blueprint: React.FC<{k: number}> = ({k}) => {
  const lines = [
    'M30 210 L30 90 L250 90 L250 210',
    'M18 92 L140 30 L262 92',
    'M120 210 L120 150 L160 150 L160 210',
    'M50 110 L90 110 L90 140 L50 140 Z',
    'M190 110 L230 110 L230 140 L190 140 Z',
    'M80 64 L200 64 L200 82 L80 82 Z',
    'M140 30 L140 0 L170 8 L140 16',
  ];
  return (
    <g>
      <rect x={0} y={-20} width={280} height={250} fill="#2E5C8A" />
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={0} x2={280} y1={-20 + i * 32} y2={-20 + i * 32} stroke="#fff" opacity={0.08} />
      ))}
      {lines.map((d, i) => {
        const p = clamp01(k * lines.length - i);
        return <path key={i} d={d} stroke="#EAF2FA" strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

export const Drafting: React.FC<{t: number}> = ({t}) => {
  const D = JT.draft;
  const k = prog(t, D.draw, D.end - 0.3, (x) => x);
  const pen = Math.sin(t * 9);
  return (
    <Cam z={keys(t, [[D.start, 1.05], [D.end, 1.18]])} cx={keys(t, [[D.start, 560], [D.end, 620]])} cy={1010}>
      <Svg>
        <Room id="dra" wall={P.wallTeal} floor={P.floorWood} wood lights={[620]}>
          <rect x={760} y={860} width={240} height={12} fill={P.woodDark} />
          <Window x={120} y={650} w={200} h={220} t={t} />
        </Room>
        <Jar x={880} y={860} s={0.6} fill={0} />
        <Stick x={430} y={GROUND} s={1.12} pose={{...STAND, lean: 14, head: 16, aF: [96 + 8 * pen, 10 + 10 * pen], aB: [60, 40]}} jacket={P.paper} tie={P.dad} />
        <g transform="translate(700 1335)">
          <line x1={-90} y1={0} x2={-40} y2={-170} stroke={P.furnitureDark} strokeWidth={12} />
          <line x1={90} y1={0} x2={40} y2={-170} stroke={P.furnitureDark} strokeWidth={12} />
        </g>
        <g transform="translate(560 1050) rotate(-14) scale(0.95)">
          <Blueprint k={k} />
        </g>
      </Svg>
    </Cam>
  );
};

export const Site: React.FC<{t: number}> = ({t}) => {
  const S = JT.site;
  const h = lerp(240, 600, prog(t, S.rise, S.end, easeOut));
  const hook = Math.sin(t * 1.6) * 8;
  return (
    <Cam z={keys(t, [[S.start, 1.0], [S.end, 1.1]])} cx={keys(t, [[S.start, 540], [S.end, 600]])} cy={keys(t, [[S.start, 960], [S.end, 990]])}>
      <Svg>
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.void} />
            <stop offset="0.45" stopColor={P.skyDusk} />
            <stop offset="1" stopColor={P.skyLow} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={JW} height={FLOOR_Y} fill="url(#dusk)" />
        <rect x={0} y={FLOOR_Y} width={JW} height={JH - FLOOR_Y} fill="#2D2621" />
        <g transform={`translate(0 ${FLOOR_Y})`}>
          {Array.from({length: 7}, (_, i) => (
            <g key={i}>
              <line x1={460 + i * 80} x2={460 + i * 80} y1={0} y2={-h} stroke={P.steel} strokeWidth={10} />
              {i < 6 &&
                Array.from({length: Math.floor(h / 90)}, (_, j) => (
                  <line key={j} x1={460 + i * 80} x2={540 + i * 80} y1={-30 - j * 90} y2={-30 - j * 90} stroke={P.steel} strokeWidth={8} />
                ))}
            </g>
          ))}
        </g>
        <line x1={150} y1={FLOOR_Y} x2={150} y2={360} stroke="#C99A2E" strokeWidth={16} />
        <line x1={60} y1={380} x2={900} y2={380} stroke="#C99A2E" strokeWidth={14} />
        <g transform={`rotate(${hook} 760 380)`}>
          <line x1={760} y1={380} x2={760} y2={640} stroke="#222" strokeWidth={3} />
          <rect x={700} y={640} width={120} height={22} fill={P.steel} />
        </g>
        <Stick
          x={300}
          y={GROUND}
          s={1.12}
          pose={{...STAND, aF: [128, 0], aB: [30, 50]}}
          hardhat
          jacket={P.paper}
          tie={P.dad}
          holdB={(hd) => <rect x={hd.x - 8} y={hd.y - 50} width={16} height={100} rx={8} fill="#5E8FC2" />}
        />
        <Stick
          x={930}
          y={GROUND + 20}
          f={-1}
          pose={{...STAND, lean: 14, head: 8, aB: [30, 10], hy: 6}}
          color={P.dadOld}
          far={P.dad}
          cap={P.dadCap}
          glasses
          holdB={(hd) => <line x1={hd.x} y1={hd.y} x2={hd.x + 16} y2={0} stroke="#7A5A3A" strokeWidth={8} strokeLinecap="round" />}
        />
        <g opacity={0.8}>
          <line x1={800} x2={1080} y1={GROUND - 170} y2={GROUND - 170} stroke="#9AA3AD" strokeWidth={6} />
          {Array.from({length: 8}, (_, i) => (
            <g key={i}>
              <line x1={800 + i * 40} x2={840 + i * 40} y1={GROUND - 170} y2={GROUND + 10} stroke="#9AA3AD" strokeWidth={2} />
              <line x1={840 + i * 40} x2={800 + i * 40} y1={GROUND - 170} y2={GROUND + 10} stroke="#9AA3AD" strokeWidth={2} />
            </g>
          ))}
          <line x1={810} x2={810} y1={GROUND - 180} y2={GROUND + 14} stroke="#9AA3AD" strokeWidth={8} />
        </g>
      </Svg>
    </Cam>
  );
};

const Confetti: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const dt = t - t0;
  if (dt < 0) return null;
  return (
    <g>
      {Array.from({length: 70}, (_, i) => {
        const x0 = 120 + rand(i) * 840;
        const vy = 160 + rand(i + 9) * 160;
        const y = 560 + dt * vy - 200 * Math.exp(-dt * 3) * rand(i + 3);
        const x = x0 + Math.sin(dt * 3 + i) * 30;
        const c = [P.gold, P.paper, P.red, P.green, P.dad][i % 5];
        return <rect key={i} x={x} y={y} width={12} height={7} fill={c} transform={`rotate(${dt * 300 * (rand(i + 5) - 0.5) + i * 40} ${x} ${y})`} opacity={clamp01(1.4 - dt / 7)} />;
      })}
    </g>
  );
};

export const Ceremony: React.FC<{t: number}> = ({t}) => {
  const Ce = JT.ceremony;
  const frame = t * JFPS;
  const fall = prog(t, Ce.pull, Ce.reveal + 0.5, easeIn);
  const pop = sp(frame, Ce.reveal, {damping: 8, stiffness: 200}, JFPS);
  const signScale = 1 + 0.06 * Math.sin(pop * Math.PI) * (1 - pop) + 0.0;
  const lightUp = prog(t, Ce.reveal, Ce.reveal + 0.6, easeOut);
  const pullK = prog(t, Ce.pull - 0.25, Ce.pull) * (1 - prog(t, Ce.pull + 0.3, Ce.pull + 0.7));
  const sonWave = prog(t, Ce.sonWave - 0.2, Ce.sonWave + 0.2);
  const son = lerpPose(
    lerpPose({...STAND, aF: [70, 30], aB: [60, 30]}, {...STAND, aF: [40, 0], aB: [60, 30], lean: -4}, pullK),
    {...STAND, aF: [132 + 12 * Math.sin(t * 10), 38 + 22 * Math.sin(t * 10 + 1)], aB: [60, 30]},
    sonWave,
  );
  const leave = Math.max(0, t - (Ce.toJar - 0.3));
  const sonX = 300 + leave * 230;
  const sonPose = leave > 0 ? walk(leave * 9, clamp01(leave * 4)) : son;
  const point = prog(t, Ce.kidLine - 0.2, Ce.kidLine + 0.2) * (1 - prog(t, Ce.sonLine + 0.6, Ce.sonLine + 1));
  const student = lerpPose({...STAND, head: -10}, {...STAND, head: -14, aF: [104, -6]}, point);
  const tear = prog(t, Ce.tear - 0.3, Ce.tear + 0.1) * (1 - prog(t, Ce.dadWave - 0.4, Ce.dadWave - 0.1));
  const dadBase = {...STAND, lean: 14, head: 10, aB: [30, 10] as [number, number], hy: 6};
  const dad = lerpPose(
    lerpPose(dadBase, {...dadBase, head: 22, aF: [150, 132]}, tear),
    waving(t, dadBase),
    prog(t, Ce.dadWave - 0.15, Ce.dadWave + 0.2),
  );
  const tearDrop = prog(t, Ce.tear + 0.05, Ce.tear + 0.9, easeIn);

  const z = keys(t, [
    [Ce.start, 1],
    [Ce.riser, 1],
    [Ce.reveal, 1.12],
    [Ce.kidLine - 0.6, 1.12],
    [Ce.kidLine - 0.1, 1],
    [Ce.sonLine + 2.2, 1],
    [Ce.tear - 0.6, 1.62],
    [Ce.dadWave + 0.1, 1.62],
    [Ce.sonWave - 0.1, 1.0],
    [Ce.toJar, 1.0],
    [Ce.toJar + 1.4, 2.3],
  ]);
  const cx = keys(t, [
    [Ce.start, 540],
    [Ce.riser, 540],
    [Ce.kidLine - 0.6, 540],
    [Ce.kidLine - 0.1, 560],
    [Ce.sonLine + 2.2, 560],
    [Ce.tear - 0.6, 840],
    [Ce.dadWave + 0.1, 840],
    [Ce.sonWave - 0.1, 560],
    [Ce.toJar, 560],
    [Ce.toJar + 1.4, 300],
  ]);
  const cy = keys(t, [
    [Ce.start, 960],
    [Ce.riser, 960],
    [Ce.reveal, 880],
    [Ce.kidLine - 0.6, 880],
    [Ce.kidLine - 0.1, 1000],
    [Ce.sonLine + 2.2, 1000],
    [Ce.tear - 0.6, 1080],
    [Ce.dadWave + 0.1, 1080],
    [Ce.sonWave - 0.1, 1000],
    [Ce.toJar, 1000],
    [Ce.toJar + 1.4, 1010],
  ]);
  const fade = prog(t, Ce.end - 0.6, Ce.end);
  return (
    <>
      <Cam z={z} cx={cx} cy={cy}>
        <Svg>
          <defs>
            <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={P.lamp} stopOpacity={0.05 + 0.18 * lightUp} />
              <stop offset="1" stopColor={P.lamp} stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={JW} height={WALL_TOP} fill={P.void} />
          <rect x={0} y={WALL_TOP - 40} width={JW} height={FLOOR_Y - WALL_TOP + 40} fill={P.brick} />
          {Array.from({length: 18}, (_, r) => (
            <line key={r} x1={0} x2={JW} y1={WALL_TOP - 40 + r * 40} y2={WALL_TOP - 40 + r * 40} stroke={P.brickDark} strokeWidth={3} />
          ))}
          {[110, 850].map((x) =>
            [820, 960].map((y) => <Window key={`${x}-${y}`} x={x} y={y} w={120} h={100} warm />),
          )}
          <rect x={430} y={900} width={220} height={FLOOR_Y - 900} fill="#2A2F38" />
          <line x1={540} x2={540} y1={900} y2={FLOOR_Y} stroke="#1A1D23" strokeWidth={6} />
          <rect x={0} y={FLOOR_Y} width={JW} height={JH - FLOOR_Y} fill="#2A2D33" />
          <rect x={0} y={FLOOR_Y} width={JW} height={10} fill="#3A3F48" />
          <polygon points={`200,${WALL_TOP} 330,${WALL_TOP} 520,${FLOOR_Y + 200} 40,${FLOOR_Y + 200}`} fill="url(#spot)" />
          <polygon points={`750,${WALL_TOP} 880,${WALL_TOP} 1040,${FLOOR_Y + 200} 560,${FLOOR_Y + 200}`} fill="url(#spot)" />
          <g transform={`translate(540 700) scale(${signScale})`}>
            <rect x={-300} y={-95} width={600} height={190} rx={10} fill="#1E2229" stroke={P.gold} strokeWidth={6} />
            <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} letterSpacing="0.02em" fill={P.gold}>
              JOSEPH MILLER
            </text>
            <text x={0} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing="0.4em" fill={P.paper}>
              SCHOOL
            </text>
            <Glow x={0} y={0} r={320} o={lightUp * (1 - prog(t, Ce.reveal + 1, Ce.reveal + 3)) * 2} />
          </g>
          {fall < 1 && (
            <g transform={`translate(0 ${fall * 900}) rotate(${fall * 8} 540 700)`} opacity={1 - fall * 0.7}>
              <path d="M220 590 Q540 560 860 590 L880 820 Q540 840 200 820 Z" fill={P.curtain} />
              {[300, 420, 540, 660, 780].map((x) => (
                <path key={x} d={`M${x} 585 Q${x + 10} 700 ${x - 6} 828`} stroke="rgba(0,0,0,0.25)" strokeWidth={6} fill="none" />
              ))}
              <path d="M220 590 Q540 560 860 590" stroke={P.gold} strokeWidth={8} fill="none" />
            </g>
          )}
          {fall < 0.05 && <line x1={214} y1={810} x2={318 + pullK * 6} y2={1020 + pullK * 40} stroke={P.gold} strokeWidth={4} />}
          <Confetti t={t} t0={Ce.reveal} />
          <Stick x={sonX} y={GROUND} s={1.1} pose={sonPose} jacket={P.suit} tie={P.red} />
          <g transform={`translate(300 ${GROUND})`}>
            <path d="M-70 -200 L70 -200 L56 0 L-56 0 Z" fill={P.woodDark} />
            <rect x={-80} y={-212} width={160} height={16} rx={4} fill={P.wood} />
            <circle cx={0} cy={-120} r={22} fill="none" stroke={P.gold} strokeWidth={5} />
          </g>
          <Jar x={300} y={GROUND - 212} s={0.42} fill={0} />
          <line x1={250} y1={GROUND - 212} x2={232} y2={GROUND - 290} stroke="#222" strokeWidth={5} />
          <ellipse cx={230} cy={GROUND - 296} rx={9} ry={14} fill="#333" />
          <Stick x={620} y={GROUND} s={0.68} pose={student} color={P.paper} far="#CFCAC0" backpack="#4F6D8F" />
          <Stick x={880} y={GROUND} f={-1} pose={dad} color={P.dadOld} far={P.dad} cap={P.dadCap} glasses holdB={(hd) => <line x1={hd.x} y1={hd.y} x2={hd.x + 16} y2={0} stroke="#7A5A3A" strokeWidth={8} strokeLinecap="round" />} />
          {tearDrop > 0 && tearDrop < 1 && <path d={`M${848} ${GROUND - 290 + tearDrop * 160} q-7 12 0 18 q7 -6 0 -18 Z`} fill="#BFE3FF" opacity={1 - tearDrop * 0.6} />}
          <g>
            {Array.from({length: 13}, (_, i) => {
              const x = -30 + i * 92 + (i % 2) * 20;
              const y = 1560 + (i % 3) * 40;
              return (
                <g key={i}>
                  <path d={`M${x - 70} ${y + 260} Q${x - 66} ${y + 70} ${x} ${y + 64} Q${x + 66} ${y + 70} ${x + 70} ${y + 260} Z`} fill="#0D0F13" />
                  <circle cx={x} cy={y + 20} r={42} fill="#0D0F13" />
                </g>
              );
            })}
          </g>
        </Svg>
        <Bubble x={620} y={GROUND - HEAD * 0.68 - 10} t={t} t0={Ce.kidLine} t1={Ce.sonLine - 0.15} text={'IS THAT\nYOUR DAD?'} />
        <Bubble x={300} y={GROUND - HEAD * 1.1 - 10} t={t} t0={Ce.sonLine} t1={Ce.sonLine + 2.3} text={'YES.\nTHAT\'S MY DAD.'} align={0.3} />
      </Cam>
      <AbsoluteFill style={{background: P.void, opacity: fade}} />
    </>
  );
};

