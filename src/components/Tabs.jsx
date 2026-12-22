/* Tabs with arrow key, Home and End support. Selection follows focus. */
export default function Tabs({ tabs, value, onChange }) {
  const onKey = (e) => {
    const i = tabs.findIndex(([k]) => k === value);
    const next = {
      ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length,
      Home: 0, End: tabs.length - 1,
    }[e.key];
    if (next == null) return;
    e.preventDefault();
    onChange(tabs[next][0]);
    document.getElementById(`tab-${tabs[next][0]}`)?.focus();
  };
  return (
    <div className="th-tabs" role="tablist" aria-label="Views" onKeyDown={onKey}>
      {tabs.map(([k, label]) => (
        <button type="button" key={k} id={`tab-${k}`} role="tab" aria-selected={value === k}
          aria-controls={`panel-${k}`} tabIndex={value === k ? 0 : -1}
          className={`th-tab ${value === k ? "th-tab-active" : ""}`} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}
