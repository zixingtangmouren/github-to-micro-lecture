import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import type { PrincipleDemoContent, DiagramElement } from '../../types.js';

export const PrincipleDemoSequence: React.FC<{
  content: PrincipleDemoContent;
  duration: number;
}> = ({ content, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (content.visualType === 'bullet-reveal') {
    return <BulletReveal elements={content.elements} revealOrder={content.revealOrder} />;
  }

  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 100 }}>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {content.revealOrder.map((elementId, orderIdx) => {
          const element = content.elements.find((e) => e.id === elementId);
          if (!element) return null;

          const revealFrame = (orderIdx / content.revealOrder.length) * duration * 0.7;
          const opacity = spring({
            frame: frame - revealFrame,
            fps,
            config: { damping: 15 },
          });

          if (element.type === 'arrow') {
            return <ArrowElement key={elementId} element={element} opacity={opacity} elements={content.elements} />;
          }

          return <BoxElement key={elementId} element={element} opacity={opacity} visualType={content.visualType} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

const BoxElement: React.FC<{
  element: DiagramElement;
  opacity: number;
  visualType: PrincipleDemoContent['visualType'];
}> = ({ element, opacity, visualType }) => {
  const pos = element.position ?? { x: 50, y: 50 };
  const scale = interpolate(opacity, [0, 1], [0.8, 1]);

  const bgColor = element.type === 'group' ? 'rgba(99, 102, 241, 0.1)' : '#1e1e2e';
  const borderColor = element.type === 'group' ? '#6366f1' : '#3a3a5e';

  return (
    <div
      style={{
        position: 'absolute',
        left: `${pos.x}%`,
        top: `${pos.y}%`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        backgroundColor: bgColor,
        border: `2px solid ${borderColor}`,
        borderRadius: 12,
        padding: '16px 28px',
        color: '#e0e0f0',
        fontSize: 24,
        fontWeight: 500,
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {element.text}
    </div>
  );
};

const ArrowElement: React.FC<{
  element: DiagramElement;
  opacity: number;
  elements: DiagramElement[];
}> = ({ element, opacity, elements }) => {
  if (!element.connectsTo || element.connectsTo.length === 0) return null;

  const from = element.position ?? { x: 50, y: 50 };
  const targetElement = elements.find((e) => e.id === element.connectsTo![0]);
  const to = targetElement?.position ?? { x: 50, y: 50 };

  return (
    <svg
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity,
      }}
    >
      <defs>
        <marker id={`arrow-${element.id}`} markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#6366f1" />
        </marker>
      </defs>
      <line
        x1={`${from.x}%`}
        y1={`${from.y}%`}
        x2={`${to.x}%`}
        y2={`${to.y}%`}
        stroke="#6366f1"
        strokeWidth="2"
        markerEnd={`url(#arrow-${element.id})`}
        strokeDasharray={`${opacity * 100}%`}
      />
      {element.text && (
        <text
          x={`${(from.x + to.x) / 2}%`}
          y={`${(from.y + to.y) / 2 - 2}%`}
          fill="#a0a0b0"
          fontSize="18"
          textAnchor="middle"
        >
          {element.text}
        </text>
      )}
    </svg>
  );
};

const BulletReveal: React.FC<{
  elements: DiagramElement[];
  revealOrder: number[];
}> = ({ elements, revealOrder }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '100px 160px',
        gap: 24,
      }}
    >
      {revealOrder.map((elementId, idx) => {
        const element = elements.find((e) => e.id === elementId);
        if (!element) return null;

        const delay = idx * 15;
        const opacity = spring({ frame: frame - delay, fps, config: { damping: 20 } });
        const x = interpolate(opacity, [0, 1], [40, 0]);

        return (
          <div
            key={elementId}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              opacity,
              transform: `translateX(${x}px)`,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#6366f1',
                flexShrink: 0,
              }}
            />
            <span style={{ color: '#e0e0f0', fontSize: 32, lineHeight: 1.5 }}>
              {element.text}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
