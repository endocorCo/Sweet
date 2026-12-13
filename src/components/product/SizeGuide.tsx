const guides = {
  sneakers: {
    head: ["MX", "US", "EU", "CM"],
    rows: [["24", "6", "38.5", "24"], ["25", "7", "40", "25"], ["26", "8", "41", "26"], ["27", "9", "42.5", "27"], ["28", "10", "44", "28"], ["29", "11", "45", "29"]],
  },
  apparel: {
    head: ["Talla", "Pecho (cm)", "Largo (cm)"],
    rows: [["XS", "104", "66"], ["S", "110", "69"], ["M", "116", "72"], ["L", "122", "75"], ["XL", "128", "77"], ["XXL", "134", "79"]],
  },
  caps: {
    head: ["Talla", "Circunferencia (cm)"],
    rows: [["7", "55.8"], ["7 1/8", "56.8"], ["7 1/4", "57.7"], ["7 3/8", "58.7"], ["7 1/2", "59.6"], ["7 5/8", "60.6"]],
  },
} as const;

export function SizeGuide({ type }: { type: keyof typeof guides }) {
  const g = guides[type];
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left font-mono text-[12px] tabular-nums">
        <thead>
          <tr>{g.head.map((h) => <th key={h} className="border-b border-line-strong py-2 pr-4 font-normal text-smoke">{h}</th>)}</tr>
        </thead>
        <tbody>
          {g.rows.map((r) => (
            <tr key={r[0]}>{r.map((c, i) => <td key={i} className="border-b border-line py-2 pr-4">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[13px] text-smoke">Medidas de referencia de la demo. Si estás entre dos tallas, elige la mayor.</p>
    </div>
  );
}
