import React from 'react';

const CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

// Normalized landmark layout for an open right hand, 21 points.
const POINTS: [number, number][] = [
  [0.5, 0.92],
  [0.33, 0.85], [0.24, 0.75], [0.2, 0.64], [0.19, 0.53],
  [0.37, 0.66], [0.34, 0.47], [0.33, 0.34], [0.33, 0.2],
  [0.5, 0.63], [0.5, 0.42], [0.5, 0.28], [0.5, 0.13],
  [0.62, 0.65], [0.65, 0.45], [0.67, 0.33], [0.68, 0.21],
  [0.73, 0.71], [0.79, 0.57], [0.83, 0.48], [0.86, 0.4],
];

const LABELS: Record<number, string> = {
  0: '0 · wrist',
  4: '4',
  8: '8',
  12: '12',
  16: '16',
  20: '20',
};

const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

interface Props {
  className?: string;
}

/** Technical illustration of MediaPipe's 21-point hand topology. */
export const LandmarkDiagram: React.FC<Props> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Diagram of the 21 hand landmarks returned by MediaPipe Hands"
    >
      <g stroke="var(--signal)" strokeOpacity="0.32" strokeWidth="0.5">
        {CONNECTIONS.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={POINTS[a][0] * 100}
            y1={POINTS[a][1] * 100}
            x2={POINTS[b][0] * 100}
            y2={POINTS[b][1] * 100}
          />
        ))}
      </g>

      <g fill="var(--signal)">
        {POINTS.map(([x, y], i) => (
          <g key={i}>
            {FINGERTIPS.has(i) && (
              <circle cx={x * 100} cy={y * 100} r="2.6" fill="var(--signal)" fillOpacity="0.16" />
            )}
            <circle
              cx={x * 100}
              cy={y * 100}
              r={FINGERTIPS.has(i) ? 1.35 : 0.95}
              fill={FINGERTIPS.has(i) ? 'var(--ink)' : 'var(--signal)'}
            />
          </g>
        ))}
      </g>

      <g
        fill="var(--ink-3)"
        fontSize="2.7"
        fontFamily="'Geist Mono Variable', monospace"
        letterSpacing="0.02em"
      >
        {Object.entries(LABELS).map(([idx, label]) => {
          const i = Number(idx);
          const [x, y] = POINTS[i];
          const anchor = i === 0 ? 'middle' : i === 20 ? 'end' : 'start';
          const dx = i === 0 ? 0 : i === 20 ? 2 : 4;
          const dy = i === 0 ? 5.5 : 0.9;
          return (
            <text key={idx} x={x * 100 + dx} y={y * 100 + dy} textAnchor={anchor}>
              {label}
            </text>
          );
        })}
      </g>
    </svg>
  );
};
