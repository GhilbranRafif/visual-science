import React from 'react';
import {Composition, Still} from 'remotion';
import {ArticleCover} from './ArticleCover';
import {EffortVideo} from './EffortVideo';
import {JanitorVideo} from './janitor/JanitorVideo';
import {JFPS, JH, JT, JW} from './janitor/theme';
import {FPS, H, TL, W} from './lib';

export const Root: React.FC = () => (
  <>
    <Composition
      id="EffortVideo"
      component={EffortVideo}
      durationInFrames={Math.round(TL.duration * FPS)}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="JanitorsSon"
      component={JanitorVideo}
      durationInFrames={Math.round(JT.duration * JFPS)}
      fps={JFPS}
      width={JW}
      height={JH}
    />
    <Still id="ArticleCover" component={ArticleCover} width={2000} height={800} />
  </>
);
