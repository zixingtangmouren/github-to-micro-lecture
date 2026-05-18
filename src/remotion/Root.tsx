import React from 'react';
import { Composition } from 'remotion';
import { LectureComposition } from './LectureComposition.js';
import type { RenderInput } from '../types.js';

export const Root: React.FC = () => {
  return (
    <Composition
      id="Lecture"
      component={LectureComposition as any}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        lectureIndex: 0,
        lectureTitle: '',
        segments: [],
      }}
      calculateMetadata={({ props }: { props: RenderInput }) => {
        const totalSeconds = (props.segments ?? []).reduce(
          (sum: number, seg: { durationSeconds: number }) => sum + seg.durationSeconds,
          0,
        );
        return {
          durationInFrames: Math.max(1, Math.ceil(totalSeconds * 30)),
        };
      }}
    />
  );
};
