import { getScoreColor } from '../../utils/formatters';

/**
 * Restrained circular score indicator displaying AI resume match out of 100.
 */
export default function ScoreRing({ score, size = 104, strokeWidth = 8, showLabel = true }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safeScore / 100) * circumference;
  const { stroke, text, label } = getScoreColor(safeScore);

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8F2EF"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold leading-none tabular-nums ${size >= 96 ? 'text-2xl' : 'text-sm'} ${text}`}>
            {safeScore}
          </span>
          <span className="text-[10px] font-medium text-[#71817D] mt-0.5">/ 100</span>
        </div>
      </div>
      {showLabel && <span className="text-xs font-semibold text-[#123F3B]">{label}</span>}
    </div>
  );
}
