export default function AtlasMark() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="100%"
      height="100%"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[0, 8, 16].map((offset) => (
        <path
          key={offset}
          transform={`translate(0 ${offset})`}
          pathLength="1"
          d="M10 31 L20 26 L29 12 L36 23 L44 20 L54 28"
        />
      ))}
    </svg>
  );
}
