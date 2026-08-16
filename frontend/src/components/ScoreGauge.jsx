import React from 'react';

export default function ScoreGauge({ score = 0, size = 160, strokeWidth = 12 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  let strokeColor = '#34D399'; // Green (80+)
  let label = 'Strong ATS Match';
  let badgeBg = 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300';

  if (score < 60) {
    strokeColor = '#F87171'; // Red
    label = 'Needs Improvement';
    badgeBg = 'bg-rose-950/60 border-rose-500/40 text-rose-300';
  } else if (score < 80) {
    strokeColor = '#FBBF24'; // Yellow
    label = 'Moderate Match';
    badgeBg = 'bg-amber-950/60 border-amber-500/40 text-amber-300';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1E1E26"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Active Score Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Inner Score Number */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
            {score}
          </span>
          <span className="text-[10px] uppercase font-bold text-[#6E6E82] tracking-wider">
            out of 100
          </span>
        </div>
      </div>

      <div className={`mt-3 px-3 py-1 rounded-full border text-xs font-semibold ${badgeBg}`}>
        {label}
      </div>
    </div>
  );
}
