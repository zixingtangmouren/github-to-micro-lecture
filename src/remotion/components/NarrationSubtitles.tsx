import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

export const NarrationSubtitles: React.FC<{ text: string; duration: number }> = ({
  text,
  duration,
}) => {
  const frame = useCurrentFrame();

  // Split text into chunks (~20 chars for Chinese, ~40 for English)
  const chunks = splitIntoChunks(text, 20);
  const chunkDuration = duration / chunks.length;
  const currentChunkIdx = Math.min(Math.floor(frame / chunkDuration), chunks.length - 1);
  const currentChunk = chunks[currentChunkIdx];

  const chunkFrame = frame - currentChunkIdx * chunkDuration;
  const opacity = interpolate(chunkFrame, [0, 5, chunkDuration - 5, chunkDuration], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 80,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: 8,
          padding: '12px 24px',
          maxWidth: 1200,
          opacity,
        }}
      >
        <span style={{ color: '#ffffff', fontSize: 28, lineHeight: 1.5 }}>
          {currentChunk}
        </span>
      </div>
    </div>
  );
};

function splitIntoChunks(text: string, maxChars: number): string[] {
  const sentences = text.split(/(?<=[。！？，；、.!?,;])/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (current.length + sentence.length > maxChars && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.length > 0 ? chunks : [text];
}
