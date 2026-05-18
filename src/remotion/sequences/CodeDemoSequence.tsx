import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import type { CodeDemoContent, ShikiTokenData } from '../../types.js';

export const CodeDemoSequence: React.FC<{
  content: CodeDemoContent;
  tokens?: ShikiTokenData;
  duration: number;
}> = ({ content, tokens, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerOpacity = spring({ frame, fps, config: { damping: 20 } });

  const lines = tokens?.lines ?? fallbackLines(content.code);
  const totalLines = lines.length;

  const revealedLines = getRevealedLineCount(frame, duration, totalLines, content.revealStrategy);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
        opacity: containerOpacity,
      }}
    >
      <div
        style={{
          backgroundColor: '#1e1e2e',
          borderRadius: 16,
          padding: 40,
          width: '100%',
          maxWidth: 1600,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          border: '1px solid #2a2a3e',
        }}
      >
        {/* Header bar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#ff5f56' }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#ffbd2e' }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#27c93f' }} />
          <span style={{ color: '#666', fontSize: 14, marginLeft: 12 }}>{content.language}</span>
        </div>

        {/* Code lines */}
        <div style={{ fontFamily: '"Fira Code", "JetBrains Mono", monospace', fontSize: 22, lineHeight: 1.7 }}>
          {lines.map((line, lineIdx) => {
            const isVisible = lineIdx < revealedLines;
            const isHighlighted = content.highlightLines?.includes(lineIdx + 1);
            const lineOpacity = isVisible ? 1 : 0;

            return (
              <div
                key={lineIdx}
                style={{
                  opacity: lineOpacity,
                  backgroundColor: isHighlighted ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  borderLeft: isHighlighted ? '3px solid #6366f1' : '3px solid transparent',
                  paddingLeft: 16,
                  paddingRight: 16,
                  transition: 'opacity 0.1s',
                }}
              >
                <span style={{ color: '#555', marginRight: 24, userSelect: 'none', fontSize: 16 }}>
                  {String(lineIdx + 1).padStart(3, ' ')}
                </span>
                {line.tokens.map((token, tokenIdx) => (
                  <span key={tokenIdx} style={{ color: token.color }}>
                    {token.content}
                  </span>
                ))}
              </div>
            );
          })}
        </div>

        {/* Annotations */}
        {content.annotations?.map((ann, i) => {
          const fraction = frame / duration;
          if (fraction < ann.appearsAtFraction) return null;

          const annotationFrame = frame - Math.floor(ann.appearsAtFraction * duration);
          const opacity = spring({ frame: annotationFrame, fps, config: { damping: 15 } });

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                right: 120,
                top: 80 + ann.line * 38,
                backgroundColor: '#6366f1',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 18,
                opacity,
                transform: `translateX(${interpolate(opacity, [0, 1], [20, 0])}px)`,
              }}
            >
              {ann.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

function getRevealedLineCount(
  frame: number,
  duration: number,
  totalLines: number,
  strategy: CodeDemoContent['revealStrategy'],
): number {
  switch (strategy) {
    case 'all-at-once':
      return totalLines;
    case 'line-by-line': {
      const progress = Math.min(1, frame / (duration * 0.8));
      return Math.ceil(progress * totalLines);
    }
    case 'block-by-block': {
      const blockSize = Math.max(3, Math.ceil(totalLines / 4));
      const progress = Math.min(1, frame / (duration * 0.7));
      const blocksRevealed = Math.ceil(progress * 4);
      return Math.min(totalLines, blocksRevealed * blockSize);
    }
  }
}

function fallbackLines(code: string): Array<{ tokens: Array<{ content: string; color: string }> }> {
  return code.split('\n').map((line) => ({
    tokens: [{ content: line, color: '#abb2bf' }],
  }));
}
