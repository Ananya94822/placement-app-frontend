export default function ScoreSeal({ score = 0, size = 84 }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg width={size} height={size} viewBox="0 0 84 84" style={{ flexShrink: 0 }} className="score-seal">
      <circle cx="42" cy="42" r={radius} fill="none" stroke="#D8DDD5" strokeWidth="4" />
      <circle
        cx="42" cy="42" r={radius} fill="none"
        stroke="#B8863E" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 42 42)"
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)" }}
      />
      <text x="42" y="39" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="20" fontWeight="600" fill="#1E2A28">
        {score}
      </text>
      <text x="42" y="53" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#4B5A57" letterSpacing="0.05em">
        / 100
      </text>
    </svg>
  );
}
