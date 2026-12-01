import React from 'react';
import { Composition } from 'remotion';
import { FPS, HEIGHT, WIDTH } from './config';
import { BebeSaranVideo, TOTAL } from './Video';

export const Root: React.FC = () => (
  <Composition id="BebeSaran" component={BebeSaranVideo} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
);
