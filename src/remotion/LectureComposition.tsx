import React from 'react';
import { AbsoluteFill, Sequence, Audio, staticFile } from 'remotion';
import type { RenderInput, ResolvedSegment } from '../types.js';
import { TitleSequence } from './sequences/TitleSequence.js';
import { CodeDemoSequence } from './sequences/CodeDemoSequence.js';
import { PrincipleDemoSequence } from './sequences/PrincipleDemoSequence.js';
import { NarrationSubtitles } from './components/NarrationSubtitles.js';

const FPS = 30;

export const LectureComposition: React.FC<RenderInput> = ({ segments }) => {
  let frameOffset = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f0f23', fontFamily: 'system-ui, sans-serif' }}>
      {segments.map((segment) => {
        const durationInFrames = Math.ceil(segment.durationSeconds * FPS);
        const currentOffset = frameOffset;
        frameOffset += durationInFrames;

        return (
          <Sequence
            key={segment.id}
            from={currentOffset}
            durationInFrames={durationInFrames}
          >
            <Audio src={segment.audioFilePath} />
            <SegmentRenderer segment={segment} duration={durationInFrames} />
            <NarrationSubtitles text={segment.narrationText} duration={durationInFrames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SegmentRenderer: React.FC<{ segment: ResolvedSegment; duration: number }> = ({
  segment,
  duration,
}) => {
  switch (segment.renderType) {
    case 'title-card':
      return <TitleSequence content={segment.renderContent as any} duration={duration} />;
    case 'code-demo':
      return (
        <CodeDemoSequence
          content={segment.renderContent as any}
          tokens={segment.shikiTokens}
          duration={duration}
        />
      );
    case 'principle-demo':
      return <PrincipleDemoSequence content={segment.renderContent as any} duration={duration} />;
  }
};
