import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import type { TitleCardContent } from '../../types.js';

export const TitleSequence: React.FC<{ content: TitleCardContent; duration: number }> = ({
  content,
  duration,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingOpacity = spring({ frame, fps, config: { damping: 20 } });
  const headingY = interpolate(headingOpacity, [0, 1], [30, 0]);

  const subtitleOpacity = spring({ frame: frame - 10, fps, config: { damping: 20 } });
  const subtitleY = interpolate(subtitleOpacity, [0, 1], [20, 0]);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 120,
      }}
    >
      <h1
        style={{
          color: '#ffffff',
          fontSize: 72,
          fontWeight: 700,
          textAlign: 'center',
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
          margin: 0,
          lineHeight: 1.3,
        }}
      >
        {content.heading}
      </h1>

      {content.subtitle && (
        <p
          style={{
            color: '#a0a0b0',
            fontSize: 36,
            marginTop: 24,
            textAlign: 'center',
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
          }}
        >
          {content.subtitle}
        </p>
      )}

      {content.bulletPoints && content.bulletPoints.length > 0 && (
        <div style={{ marginTop: 48 }}>
          {content.bulletPoints.map((point, i) => {
            const delay = 20 + i * 12;
            const pointOpacity = spring({ frame: frame - delay, fps, config: { damping: 20 } });
            const pointX = interpolate(pointOpacity, [0, 1], [30, 0]);

            return (
              <div
                key={i}
                style={{
                  color: '#c0c0d0',
                  fontSize: 32,
                  marginTop: 16,
                  opacity: pointOpacity,
                  transform: `translateX(${pointX}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ color: '#6366f1' }}>●</span>
                {point}
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
