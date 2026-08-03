// A deterministic, decorative QR-style tile generated from a string.
// (Illustrative for the demo — production encodes the real provider pay-link.)

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function QrTile({ value, size = 132 }: { value: string; size?: number }) {
  const N = 21;
  const cell = size / N;
  const seed = hash(value);
  let s = seed;
  const rnd = () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };

  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
    return inBox(0, 0) || inBox(0, N - 7) || inBox(N - 7, 0);
  };

  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (isFinder(r, c)) continue;
      if (rnd() > 0.52) cells.push({ r, c });
    }
  }

  const finder = (br: number, bc: number) => (
    <g key={`f-${br}-${bc}`}>
      <rect x={bc * cell} y={br * cell} width={7 * cell} height={7 * cell} rx={cell} fill="#0f172a" />
      <rect x={(bc + 1) * cell} y={(br + 1) * cell} width={5 * cell} height={5 * cell} rx={cell * 0.6} fill="#fff" />
      <rect x={(bc + 2) * cell} y={(br + 2) * cell} width={3 * cell} height={3 * cell} rx={cell * 0.4} fill="#0ba071" />
    </g>
  );

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-xl bg-white">
      {cells.map(({ r, c }) => (
        <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} rx={cell * 0.25} fill="#0f172a" />
      ))}
      {finder(0, 0)}
      {finder(0, N - 7)}
      {finder(N - 7, 0)}
    </svg>
  );
}
