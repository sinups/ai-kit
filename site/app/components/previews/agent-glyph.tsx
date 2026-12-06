const GLYPH_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function AgentGlyph({
  pattern,
  color,
  size = 12,
}: {
  pattern: string;
  color: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
      className="block shrink-0"
      color={color}
    >
      {GLYPH_CELLS.filter((cell) => pattern[cell] === "1").map((cell) => (
        <rect
          key={cell}
          x={(cell % 3) * 4.4 + 0.4}
          y={Math.floor(cell / 3) * 4.4 + 0.4}
          width={2.4}
          height={2.4}
          rx={0.5}
        />
      ))}
    </svg>
  );
}
