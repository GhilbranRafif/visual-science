import React from 'react';
import {clamp01, easeIn, easeOut, lerp, prog} from '../../lib';
import {Book, Bubble, Cam, Chair, Clock, Coin, Glow, GROUND, Jar, Room, Svg, Table, WALL_TOP, Window, FLOOR_Y} from '../set';
import {DESK, keyPose, lerpPose, Pose, SIT, STAND, Stick, walk} from '../Stick';
import {JT, keys, P} from '../theme';

const HEAD = 345; // ground to just above the head at s = 1

/** Mop held in a hand; drawn in figure space so it always reaches the floor. */
export const mop = (sway = 0) => (h: {x: number; y: number}) => (
  <g>
    <line x1={h.x - 14} y1={h.y - 120} x2={h.x + 36 + sway} y2={-14} stroke="#9C7B55" strokeWidth={9} strokeLinecap="round" />
    <path d={`M${h.x + 6 + sway} -22 L${h.x + 70 + sway} -22 L${h.x + 76 + sway} 0 L${h.x + sway} 0 Z`} fill="#D8D2C2" />
  </g>
);

export const waving = (t: number, base: Pose, amt = 1): Pose =>
  lerpPose(base, {...base, aF: [128 + 12 * Math.sin(t * 11), 40 + 22 * Math.sin(t * 11 + 1.2)]}, amt);

/** School hallway with lockers; shared by the hook and the hug. */
export const Hallway: React.FC<{t: number; id: string}> = ({t, id}) => (
  <Room id={id} lights={[260, 820]}>
    {Array.from({length: 11}, (_, i) => {
      const x = i * 100;
      return (
        <g key={i}>
          <rect x={x + 3} y={860} width={94} height={FLOOR_Y - 866} fill={i % 2 ? P.locker : P.lockerDark} />
          {[0, 1, 2].map((v) => (
            <line key={v} x1={x + 28} x2={x + 72} y1={890 + v * 14} y2={890 + v * 14} stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
          ))}
          <rect x={x + 76} y={1010} width={8} height={34} rx={3} fill="#9AA6B0" />
        </g>
      );
    })}
    <rect x={0} y={846} width={1080} height={14} fill="#26303A" />
    <Clock x={540} y={700} t={t} />
    <rect x={150} y={640} width={190} height={130} rx={6} fill="#5A4636" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={166 + i * 58} y={656 + (i % 2) * 14} width={44} height={56} fill={[P.paper, '#E8D27A', '#A8C8E0'][i]} transform={`rotate(${(i - 1) * 4} ${188 + i * 58} 684)`} />
    ))}
  </Room>
);

const WetSign: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <path d="M-34 0 L-6 -130 L6 -130 L34 0 Z" fill="#E8B940" />
    <text x={0} y={-78} textAnchor="middle" fontWeight={900} fontSize={18} fontFamily="Inter Variable" fill={P.ink}>
      !
    </text>
    <rect x={-18} y={-62} width={36} height={6} fill={P.ink} opacity={0.6} />
  </g>
);

const Bucket: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <path d="M-36 -70 L36 -70 L28 0 L-28 0 Z" fill="#E8B940" />
    <rect x={-40} y={-76} width={80} height={10} rx={4} fill="#C99A2E" />
    <ellipse cx={0} cy={-72} rx={30} ry={5} fill="#8FB6C9" opacity={0.6} />
  </g>
);

export const Hall: React.FC<{t: number}> = ({t}) => {
  const H = JT.hall;
  const walkT = Math.max(0, t - H.walkOff);
  const laugh = Math.sin(t * 15) * (t < H.turn ? 1 : 0);
  const kidX = 470 - walkT * 200;
  const kidF: 1 | -1 = t < H.turn ? 1 : -1;
  const kid = t < H.walkOff
    ? keyPose(t, [
        [0, STAND],
        [H.friendLine + 0.5, {...STAND, lean: -5, head: -4}],
        [H.turn - 0.4, {...STAND, lean: 4, head: 22, aF: [12, 8]}],
        [H.noLine, {...STAND, lean: 6, head: 26}],
      ])
    : walk(walkT * 9, clamp01(walkT * 4), {...STAND, lean: 6, head: 22});
  const f1Pose = t < H.walkOff
    ? keyPose(t, [
        [0, {...STAND, lean: -8, hy: 3 * laugh, aF: [100, -8]}],
        [1.5, {...STAND, lean: -8, hy: 3 * laugh, aF: [100, -8]}],
        [1.75, STAND],
      ])
    : walk(walkT * 9 + 1, clamp01(walkT * 4));
  const f2Pose = t < H.walkOff
    ? {...STAND, lean: -6 + 3 * laugh, hy: 3 * laugh, aF: [40, 135] as [number, number]}
    : walk(walkT * 9 + 2.2, clamp01(walkT * 4));
  const fF: 1 | -1 = t < 1.75 ? 1 : -1;

  const drop = prog(t, H.waveDrop, H.waveDropEnd);
  const dadBase = keyPose(t, [
    [0, {...STAND, aB: [24, 52], hy: -3 * Math.abs(Math.sin(t * 5.5))}],
    [H.waveDrop, {...STAND, aB: [24, 52]}],
    [H.waveDropEnd + 0.3, {...STAND, aB: [24, 52], lean: 8, head: 20}],
  ]);
  const dad = lerpPose(waving(t, dadBase), {...dadBase, aF: [8, 6]}, drop);

  const z = keys(t, [[0, 1], [2.6, 1], [H.end, 1.34]]);
  const cx = keys(t, [[0, 540], [2.6, 540], [H.end, 700]]);
  const cy = keys(t, [[0, 960], [2.6, 960], [H.end, 1090]]);
  return (
    <Cam z={z} cx={cx} cy={cy}>
      <Svg>
        <Hallway t={t} id="hall" />
        <Bucket x={900} />
        <WetSign x={985} />
        <Stick x={780} y={GROUND} f={-1} pose={dad} color={P.dad} far={P.dadDark} cap={P.dadCap} holdB={mop()} />
        <Stick x={190 - walkT * 200} y={GROUND} f={fF} pose={f2Pose} color={P.friendDark} far="#5C6068" />
        <Stick x={330 - walkT * 200} y={GROUND} f={fF} pose={f1Pose} color={P.friend} far={P.friendDark} />
        <Stick x={kidX} y={GROUND} f={kidF} pose={kid} backpack="#C0504D" />
      </Svg>
      <Bubble x={330} y={GROUND - HEAD - 10} t={t} t0={H.friendLine - 0.6} t1={H.noLine - 0.12} text={'EW. IS THAT\nYOUR DAD?'} />
      <Bubble x={kidX} y={GROUND - HEAD - 10} t={t} t0={H.noLine} t1={H.end - 0.9} text="…NO." />
    </Cam>
  );
};

export const Kitchen: React.FC<{t: number}> = ({t}) => {
  const K = JT.kitchen;
  const dropped = K.coins.filter((c) => t >= c).length;
  let arm = 0;
  for (const c of K.coins) arm = Math.max(arm, prog(t, c - 0.45, c - 0.2) * (1 - prog(t, c + 0.05, c + 0.35)));
  const rub = prog(t, K.rub, K.rub + 0.4) * Math.sin((t - K.rub) * 9);
  const rubbing = prog(t, K.rub - 0.2, K.rub + 0.3);
  const dad = lerpPose(
    lerpPose({...SIT, lean: 22, head: 26, aF: [72, 22], aB: [66, 30]}, {...SIT, lean: 18, head: 18, aF: [110, -4], aB: [66, 30]}, arm),
    {...SIT, lean: 26, head: 32, aF: [70, 58 + rub * 14], aB: [64, 64 - rub * 14]},
    rubbing,
  );
  const kidX = keys(t, [[K.start, 40], [K.peek, 40], [K.peek + 0.9, 150], [K.kidHand - 0.6, 150], [K.kidHand, 236]]);
  const kidPose = keyPose(t, [
    [K.kidHand - 0.6, {...STAND, lean: 8, head: 6}],
    [K.kidHand - 0.1, walk(1.2, 0.6)],
    [K.kidHand + 0.3, {...STAND, head: 10, aF: [26, 148]}],
    [K.end, {...STAND, head: 14, aF: [26, 150]}],
  ]);
  const lampSwing = Math.sin(t * 1.3) * 1.5;
  const z = keys(t, [[K.start, 1.06], [K.coins[0] - 0.4, 1.06], [K.rub, 1.5], [K.kidHand - 0.7, 1.5], [K.kidHand + 0.2, 1.14]]);
  const cx = keys(t, [[K.start, 560], [K.rub, 650], [K.kidHand - 0.7, 650], [K.kidHand + 0.2, 470]]);
  const cy = keys(t, [[K.start, 1040], [K.rub, 1090], [K.kidHand - 0.7, 1090], [K.kidHand + 0.2, 1060]]);
  return (
    <Cam z={z} cx={cx} cy={cy}>
      <Svg>
        <Room id="kit" wall={P.wallNight} floor={P.floorWood} wood lights={[]}>
          <Window x={760} y={640} w={200} h={230} night t={t} />
          <Clock x={430} y={700} t={t} />
          <rect x={330} y={800} width={180} height={12} fill={P.woodDark} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={360 + i * 52} cy={776} r={22} fill="#C9CED6" opacity={0.75} />
          ))}
          <rect x={50} y={860} width={190} height={FLOOR_Y - 860 + 70} fill="#07090D" />
        </Room>
        <Stick x={kidX} y={GROUND} pose={kidPose} opacity={0.55 + 0.45 * prog(t, K.kidHand - 0.6, K.kidHand)} />
        <rect x={0} y={840} width={50} height={480} fill={P.wallNight} />
        <rect x={36} y={846} width={18} height={480} fill="#141924" />
        <rect x={236} y={846} width={18} height={480} fill="#141924" />
        <g transform={`rotate(${lampSwing} 610 ${WALL_TOP})`}>
          <line x1={610} y1={WALL_TOP} x2={610} y2={900} stroke="#222" strokeWidth={4} />
          <path d="M560 940 L660 940 L636 896 L584 896 Z" fill="#3A3F48" />
          <polygon points="566,940 654,940 820,1290 400,1290" fill={P.lamp} opacity={0.08} />
          <ellipse cx={610} cy={942} rx={36} ry={7} fill={P.lamp} />
        </g>
        <Glow x={610} y={1080} r={260} o={1.4} />
        <Chair x={800} f={-1} color={P.furniture} />
        <Stick
          x={790}
          y={GROUND}
          f={-1}
          pose={dad}
          color={P.dad}
          far={P.dadDark}
          cap={P.dadCap}
          holdF={(h) => <rect x={h.x - 13} y={h.y - 9} width={26} height={18} rx={6} fill={P.paper} />}
        />
        <Table x={420} w={400} />
        <Jar x={590} y={GROUND - 150} s={0.95} fill={0.3 + dropped * 0.08} />
        {[0, 1, 2, 3].map((i) => (
          <Coin key={i} x={690 + (i % 2) * 22} y={GROUND - 156 - Math.floor(i / 2) * 5} />
        ))}
        {K.coins.map((c) => {
          const k = prog(t, c - 0.28, c, easeIn);
          if (t < c - 0.28 || t > c) return null;
          return <Coin key={c} x={lerp(650, 595, k)} y={lerp(GROUND - 300, GROUND - 300, 0) + k * 120} />;
        })}
      </Svg>
    </Cam>
  );
};

const MiniDad: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-62} width={100} height={124} rx={6} fill={P.woodDark} />
    <rect x={-40} y={-52} width={80} height={104} fill="#D9E3EC" />
    <Stick x={0} y={44} s={0.24} f={-1} pose={{...STAND, aF: [150, 30]}} color={P.dad} far={P.dadDark} cap={P.dadCap} shadow={false} />
  </g>
);

export const Bedroom: React.FC<{t: number}> = ({t}) => {
  const R = JT.room;
  const pinK = prog(t, R.pin - 0.35, R.pin + 0.1);
  const sat = prog(t, R.sit - 0.2, R.sit + 0.4);
  const reach = prog(t, R.pin - 0.4, R.pin) * (1 - prog(t, R.pin + 0.25, R.pin + 0.6));
  const stand = lerpPose({...STAND, aF: [60, 50]}, {...STAND, lean: 4, head: -14, aF: [150, 10]}, reach);
  const kid = lerpPose(stand, {...DESK, aF: [64, 34 + 10 * Math.sin(t * 14) * prog(t, R.book + 0.3, R.book + 0.5)]}, sat);
  const lamp = prog(t, R.sit, R.sit + 0.25, easeOut);
  const photo = {x: lerp(745, 800, pinK), y: lerp(1060, 905, pinK)};
  const z = keys(t, [[R.start, 1.0], [R.end, 1.1]]);
  return (
    <Cam z={z} cx={keys(t, [[R.start, 540], [R.end, 620]])} cy={960}>
      <Svg>
        <Room id="bed" wall={P.wallNight} floor={P.floorWoodDark} wood lights={[]}>
          <Window x={110} y={660} w={190} h={210} night t={t} />
          <rect x={40} y={GROUND - 120} width={330} height={60} rx={10} fill="#3C4A63" />
          <rect x={40} y={GROUND - 140} width={90} height={34} rx={14} fill="#D5DAE3" />
          <rect x={28} y={GROUND - 210} width={20} height={210} fill={P.woodDark} />
          <rect x={30} y={GROUND - 64} width={350} height={64} fill={P.woodDark} />
        </Room>
        <Glow x={950} y={1100} r={300} o={lamp * 1.5} />
        <MiniDad x={photo.x} y={photo.y} />
        <Chair x={668} color={P.furniture} />
        <Stick x={668} y={GROUND} pose={kid} />
        <Table x={720} w={300} />
        <g transform={`translate(965 ${GROUND - 150})`}>
          <rect x={-30} y={-8} width={60} height={8} fill="#3A3F48" />
          <line x1={0} y1={-8} x2={-20} y2={-90} stroke="#3A3F48" strokeWidth={7} />
          <path d="M-20 -90 L-70 -60 L-50 -40 Z" fill="#3A3F48" />
          <ellipse cx={-58} cy={-50} rx={16} ry={6} fill={P.lamp} opacity={0.3 + 0.7 * lamp} transform="rotate(36 -58 -50)" />
        </g>
        <Book x={840} y={GROUND - 152} open={prog(t, R.book, R.book + 0.35, easeOut)} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={735} y={GROUND - 172 - i * 20} width={74 - i * 6} height={18} rx={2} fill={['#4F6D8F', '#8F5A4F', '#5F8F6A'][i]} />
        ))}
      </Svg>
    </Cam>
  );
};

