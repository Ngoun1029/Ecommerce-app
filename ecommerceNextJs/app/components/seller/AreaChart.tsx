import React from 'react';

type Props = {
  points: number[];
  labels?: string[];
  color?: string;
};

export default function AreaChart({ points, labels = [], color = '#6366f1' }: Props) {
  if (!points.length) return null;

  const outerW = 600;
  const outerH = 220;
  const margin = { top: 8, right: 10, bottom: 28, left: 40 };
  const w = outerW - margin.left - margin.right;
  const h = outerH - margin.top - margin.bottom;

  const sanitized = points.map((v) => (Number.isFinite(v) && v >= 0 ? v : 0));
  const max = Math.max(1, ...sanitized);

  const x = (i: number) => (sanitized.length === 1 ? w / 2 : (i * w) / (sanitized.length - 1));
  const y = (v: number) => h - (v / max) * h;

  const xLabels = Array.isArray(labels) && labels.length === sanitized.length ? labels : sanitized.map((_, i) => String(i + 1));
  const maxXTicks = 6;
  const step = Math.max(1, Math.ceil(xLabels.length / maxXTicks));

  const renderAxes = () => (
    <>
      <path d={`M 0 0 L 0 ${h}`} stroke="#e5e7eb" />
      <path d={`M 0 ${h} L ${w} ${h}`} stroke="#e5e7eb" />
      {yTickValues(max, 4).map((t, i) => (
        <g key={i} transform={`translate(0,${y(t)})`}>
          <line x1={0} x2={w} stroke="#f3f4f6" />
          <text x={-6} dy="0.32em" textAnchor="end" fontSize={10} fill="#6b7280">
            {formatNumber(t)}
          </text>
        </g>
      ))}
      {xLabels.map(
        (lab, i) =>
          (i % step === 0 || i === xLabels.length - 1) && (
            <g key={i} transform={`translate(${x(i)},${h})`}>
              <line y1={0} y2={4} stroke="#e5e7eb" />
              <text y={16} textAnchor="middle" fontSize={10} fill="#6b7280">
                {lab}
              </text>
            </g>
          ),
      )}
    </>
  );

  if (sanitized.length === 1) {
    const yv = y(sanitized[0]);
    return (
      <svg width="100%" viewBox={`0 0 ${outerW} ${outerH}`} preserveAspectRatio="none">
        <g transform={`translate(${margin.left},${margin.top})`}>
          {renderAxes()}
          <path d={`M 0 ${yv} L ${w} ${yv}`} fill="none" stroke={color} strokeWidth={2} />
          <circle cx={w / 2} cy={yv} r={4} fill={color} />
        </g>
      </svg>
    );
  }

  const line = sanitized.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ');
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${outerW} ${outerH}`} preserveAspectRatio="none">
      <g transform={`translate(${margin.left},${margin.top})`}>
        {renderAxes()}
        <path d={area} fill={`${color}22`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} />
        {sanitized.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={3} fill={color} />
        ))}
      </g>
    </svg>
  );
}

function yTickValues(max: number, intervals: number) {
  const arr: number[] = [];
  for (let i = 0; i <= intervals; i++) arr.push((max * i) / intervals);
  return arr;
}

function formatNumber(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return `${Math.round(n)}`;
}
