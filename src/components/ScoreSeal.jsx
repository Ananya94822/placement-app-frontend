export default function ScoreSeal({ score = 0, size = 84 }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg width={size} height={size} viewBox="0 0 84 84" style={{ flexShrink: 0 }} className="score-seal">
      <defs>
        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <circle cx="42" cy="42" r={radius} fill="none" stroke="rgba(20,22,31,0.08)" strokeWidth="5" />
      <circle
        cx="42" cy="42" r={radius} fill="none"
        stroke="url(#scoreGradient)" strokeWidth="5" strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 42 42)"
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)" }}
      />
      <text x="42" y="39" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="20" fontWeight="700" fill="#14161F">
        {score}
      </text>
      <text x="42" y="53" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#5B5F73" letterSpacing="0.05em">
        / 100
      </text>
    </svg>
  );
}
