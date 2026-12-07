import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../components/primitives';
import {useFonts} from '../components/useFonts';
import {Bedroom, Hall, Kitchen} from './scenes/early';
import {Ceremony, Drafting, Hug, Library, LetterScene, Site} from './scenes/late';
import {SceneDef, Shell} from './set';
import {JFPS, JT} from './theme';

const SCENES: SceneDef[] = [
  {...JT.hall, C: Hall},
  {...JT.kitchen, C: Kitchen},
  {...JT.room, C: Bedroom},
  {...JT.library, C: Library},
  {...JT.hug, C: Hug},
  {...JT.letter, C: LetterScene},
  {...JT.draft, C: Drafting},
  {...JT.site, C: Site},
  {...JT.ceremony, C: Ceremony},
];

/** "Is That Your Dad?": a janitor's son, 42 s, 1080×1920. */
export const JanitorVideo: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / JFPS;
  return (
    <AbsoluteFill>
      <Shell t={t} scenes={SCENES} />
      <Grain frame={frame} opacity={0.06} />
    </AbsoluteFill>
  );
};
