/**
 * Sun-and-clouds mark from requirements_client/claro_final_blue.html
 * (viewBox 0 0 240 240 — circle centered, taglines live outside the SVG).
 */
export function ClaroMark() {
  return (
    <svg className="claro-mark" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Claro">
      <circle cx="120" cy="120" r="100" fill="#1F4E7A" />
      <g strokeLinecap="round" fill="none">
        <line x1="40" y1="62" x2="200" y2="62" stroke="#D9E5F0" strokeWidth="2.5" />
        <line x1="28" y1="86" x2="212" y2="86" stroke="#A8C0D8" strokeWidth="5" />
        <line x1="23" y1="118" x2="217" y2="118" stroke="#7099BD" strokeWidth="7.5" />
      </g>
      <text
        x="120"
        y="175"
        textAnchor="middle"
        fill="#FFFFFF"
        opacity="0.7"
        fontFamily="Newsreader, Georgia, serif"
        fontSize="46"
        fontWeight="500"
      >
        claro
      </text>
    </svg>
  );
}