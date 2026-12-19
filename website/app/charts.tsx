export default function HistoryChart({ rows, gpa }: {
  rows: { cycle: string; coda_gpa_low: number | null; coda_gpa_high: number | null }[];
  gpa: string;
}) {
  const valid = rows.filter(r => r.coda_gpa_low !== null && r.coda_gpa_high !== null)
    .sort((a, b) => a.cycle.localeCompare(b.cycle));
  if (!valid.length) return <p>No GPA ranges available.</p>;
  const x = (n: number) => 120 + n / 4.333 * 440;
  return <div>
    <h3>Historical GPA ranges</h3>
    <svg viewBox={`0 0 600 ${valid.length * 38 + 45}`} role="img" aria-label="Historical middle 50 percent GPA ranges and your GPA" style={{width: "100%", maxWidth: 700, minWidth: 300}}>
      {[0, 1, 2, 3, 4].map(n => <g key={n}>
        <line x1={x(n)} x2={x(n)} y1="10" y2={valid.length * 38 + 12} stroke="#444" />
        <text x={x(n)} y={valid.length * 38 + 30} fill="#eee" textAnchor="middle" fontSize="12">{n}</text>
      </g>)}
      {valid.map((r, i) => <g key={r.cycle}>
        <text x="5" y={i * 38 + 28} fill="#eee" fontSize="13">{r.cycle}</text>
        <line x1={x(r.coda_gpa_low!)} x2={x(r.coda_gpa_high!)} y1={i * 38 + 24} y2={i * 38 + 24} stroke="#ff5555" strokeWidth="9" />
      </g>)}
      {gpa !== "" && Number(gpa) >= 0 && Number(gpa) <= 4.333 && <line x1={x(Number(gpa))} x2={x(Number(gpa))} y1="8" y2={valid.length * 38 + 12} stroke="white" strokeDasharray="4 3" />}
    </svg>
    <p>Red: middle 50% of enrolled students. Dashed white: your GPA.</p>
  </div>;
}
