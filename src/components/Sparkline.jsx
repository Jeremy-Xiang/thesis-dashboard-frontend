export default function Sparkline({ data, up }) {
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * 72},${22 - ((v - min) / range) * 20}`).join(" ");
  return (
    <svg className="th-spark" width="72" height="24" viewBox="0 0 72 24" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={up ? "#3FB68B" : "#E25C5C"} strokeWidth="1.5" />
    </svg>
  );
}
