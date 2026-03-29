/**
 * ScoreDisplay — Circular SVG score ring with large numeric display.
 * Brutalist style: thick stroke, no rounded caps, stark black/white.
 */

interface ScoreDisplayProps {
  score: number; // 1–10
}

export default function ScoreDisplay({ score }: ScoreDisplayProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const fraction = score / 10;
  const dashOffset = circumference * (1 - fraction);

  // Color based on score
  const strokeColor =
    score >= 8 ? "#16a34a" : score >= 5 ? "#d97706" : "#dc2626";

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative w-36 h-36">
        <svg
          viewBox="0 0 128 128"
          className="w-full h-full -rotate-90"
          aria-label={`Score: ${score} out of 10`}
        >
          {/* Background track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="oklch(0.92 0 0)"
            strokeWidth="8"
          />
          {/* Score arc */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        {/* Numeric score in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black leading-none">{score}</span>
          <span className="text-xs font-mono text-black/40 mt-1">/10</span>
        </div>
      </div>
      <span
        className="text-xs font-mono tracking-[0.2em] uppercase"
        style={{ color: strokeColor }}
      >
        {score >= 8 ? "Excellent" : score >= 5 ? "Average" : "Poor"}
      </span>
    </div>
  );
}
