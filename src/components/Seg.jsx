export default function Seg({ value, onChange, options }) {
  return (
    <div className="th-seg" role="group">
      {options.map(([v, label]) => (
        <button type="button" key={v} aria-pressed={value === v} className={`th-seg-btn ${value === v ? "th-seg-on" : ""}`} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
