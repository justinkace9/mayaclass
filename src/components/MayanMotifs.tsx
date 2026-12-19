/**
 * Restrained, authentic Mayan geometric motifs (stepped fret, dot-and-bar-and-shell numerals).
 * Inherit theme colors via currentColor so they stay crisp in both Parchment and Obsidian Jade dark mode.
 */

export function MayanStepDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-border-strong ${className}`}
    >
      <span className="h-px flex-1 bg-border" />
      <svg width="72" height="12" viewBox="0 0 72 12" fill="none" className="shrink-0">
        <path
          d="M0 10H14V6H22V2H30V10H42V2H50V6H58V10H72"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        <circle cx="36" cy="6" r="1.8" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function MayanGlyphMark({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8.5" cy="9" r="1.8" fill="currentColor" />
      <circle cx="15.5" cy="9" r="1.8" fill="currentColor" />
      <rect x="6" y="13.5" width="12" height="3" rx="1.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Renders a single vigesimal digit (0..19) as authentic Mayan Shell (0), Bars (5), and Dots (1).
 */
export function MayanDigitGlyph({
  value,
  compact = false,
  className = '',
}: {
  value: number;
  compact?: boolean;
  className?: string;
}) {
  const v = Math.max(0, Math.min(19, Math.floor(value)));
  const bars = Math.floor(v / 5);
  const dots = v % 5;

  const width = compact ? 56 : 84;
  const height = compact ? 44 : 64;
  const barW = compact ? 40 : 62;
  const barH = compact ? 6 : 8;
  const dotR = compact ? 3.8 : 5.2;
  const dotGap = compact ? 10.5 : 15.5;
  const barGap = compact ? 9 : 12;

  if (v === 0) {
    // Classic Mayan shell (zero)
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 84 64"
        fill="none"
        role="img"
        aria-label="Mayan numeral zero (shell)"
        className={className}
      >
        <path
          d="M14 32C14 19 26.5 11 42 11C57.5 11 70 19 70 32C70 45 57.5 53 42 53C26.5 53 14 45 14 32Z"
          stroke="currentColor"
          strokeWidth="3.2"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path
          d="M19 32H65M31 15C30 26 30 38 31 49M42 12V52M53 15C54 26 54 38 53 49"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const totalStackHeight =
    bars * barH +
    Math.max(0, bars - 1) * (barGap - barH) +
    (dots > 0 ? (bars > 0 ? barGap : 0) + dotR * 2 : 0);

  let y = (height - totalStackHeight) / 2;
  const dotsStartX = width / 2 - ((dots - 1) * dotGap) / 2;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      role="img"
      aria-label={`Mayan numeral ${v}`}
      className={className}
    >
      {dots > 0 &&
        Array.from({ length: dots }).map((_, i) => (
          <circle
            key={`dot-${i}`}
            cx={dotsStartX + i * dotGap}
            cy={y + dotR}
            r={dotR}
            fill="currentColor"
          />
        ))}
      {Array.from({ length: bars }).map((_, i) => {
        const barY = y + (dots > 0 ? dotR * 2 + barGap - (compact ? 2 : 2) : 0) + i * barGap;
        return (
          <rect
            key={`bar-${i}`}
            x={(width - barW) / 2}
            y={barY}
            width={barW}
            height={barH}
            rx={barH / 2}
            fill="currentColor"
          />
        );
      })}
    </svg>
  );
}
