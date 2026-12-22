export default function Seg({ value, onChange, options }) {
  return (
    <div className="th-seg" role="group">
      {options.map(([v, label]) => (
        <button key={v} className={`th-seg-btn ${value === v ? "th-seg-on" : ""}`} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
