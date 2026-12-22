import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { FILING_WINDOW_DAYS } from "../data/normalize.js";
import { fmtDate, fmtSize, plural } from "./format.js";
import { lagLayout, nearestMark, MARK } from "./lagLayout.js";

const R = MARK / 2;
const TOP = 16; // room for the deadline label
const AXIS = 20;

function Shape({ side }) {
  if (side === "buy") return <circle r={R} />;
  if (side === "sell") return <path d={`M0 ${R + 0.5}L${-R - 0.5} ${-R}H${R + 0.5}Z`} />;
  return <rect x={-R + 0.5} y={-R + 0.5} width={MARK - 1} height={MARK - 1} />;
}

const Key = ({ side, label }) => (
  <span className="th-lagfield-key">
    <svg width="10" height="10" viewBox="-5 -5 10 10" className={`th-mark-${side}`} aria-hidden="true"><Shape side={side} /></svg>
    {label}
  </span>
);

const sideWord = (t) => (t.side === "other" ? t.rawSide : t.side.toUpperCase());

const describe = (t, today) =>
  `${t.memberName}, ${sideWord(t)} ${t.ticker}, ${fmtSize(t)}. Traded ${fmtDate(t.tradeDate, today)}, ` +
  `filed ${fmtDate(t.filedDate, today)}, ${plural(t.lagDays, "day")} later.`;

/* One mark per filing row, placed by the days from trade to filing. */
export default function LagField({ trades, onOpen, today }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(null);
  const [cursor, setCursor] = useState(null);

  useLayoutEffect(() => {
    const el = box.current;
    const measure = () => setWidth(Math.floor(el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => (width ? lagLayout(trades, width) : null), [trades, width]);
  const marks = layout?.marks ?? [];
  const found = marks.findIndex((m) => m.trade.id === cursor);
  const tabStop = found === -1 ? 0 : found;
  const shown = marks.find((m) => m.trade.id === (hover ?? cursor));
  /* Formatting dates for thousands of marks on every hover is slow. */
  const labels = useMemo(() => layout?.marks.map((m) => describe(m.trade, today)), [layout, today]);
  const height = layout ? TOP + layout.plotH + AXIS : 0;

  const under = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return marks[nearestMark(marks, e.clientX - r.left, e.clientY - r.top - TOP)]?.trade.id ?? null;
  };

  const onKey = (e, i) => {
    const next = {
      ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: marks.length - 1,
    }[e.key];
    if (next != null) {
      e.preventDefault();
      const m = marks[Math.max(0, Math.min(marks.length - 1, next))];
      setCursor(m.trade.id);
      box.current.querySelector(`[data-mark="${CSS.escape(m.trade.id)}"]`)?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(marks[i].trade.id);
    }
  };

  return (
    <figure className="th-lagfield">
      <figcaption>
        <span className="th-lagfield-title">Disclosure lag</span>
        <span className="th-lagfield-sub">days from trade to filing</span>
        <span className="th-lagfield-legend">
          <Key side="buy" label="buy" /><Key side="sell" label="sell" /><Key side="other" label="other" />
        </span>
      </figcaption>
      <div ref={box} className="th-lagfield-plot">
        {layout && marks.length > 0 && (
          <svg width={width} height={height} role="group" className={layout.dense ? "th-lagfield-dense" : undefined}
               aria-label={`Disclosure lag, ${plural(marks.length, "filing row")}. Arrow keys move between marks, Enter opens the row.`}
               style={{ cursor: hover ? "pointer" : "default" }}
               onPointerMove={(e) => setHover(under(e))}
               onPointerLeave={() => setHover(null)}
               onClick={(e) => { const id = under(e); if (id) { setCursor(id); onOpen(id); } }}>
            <g transform={`translate(0 ${TOP})`}>
              <rect className="th-lagfield-late" x={layout.limitX} y={0} width={width - layout.limitX} height={layout.plotH} />
              <line className="th-lagfield-base" x1={0} x2={width} y1={layout.plotH + 0.5} y2={layout.plotH + 0.5} />
              <line className="th-lagfield-limit" x1={layout.limitX} x2={layout.limitX} y1={-4} y2={layout.plotH} />
              <text className="th-lagfield-limit-label" x={layout.limitX + 5} y={-5}>{FILING_WINDOW_DAYS} day line</text>
              {layout.ticks.map((t) => (
                <text key={t.d} x={t.x} y={layout.plotH + 15} textAnchor={t.d === 0 ? "start" : "middle"}>{t.d}</text>
              ))}
              {layout.overX != null && (
                <text x={width - 2} y={layout.plotH + 15} textAnchor="end">{`>${layout.max}`}</text>
              )}
              {marks.map((m, i) => (
                <g key={m.trade.id} data-mark={m.trade.id} role="button" tabIndex={i === tabStop ? 0 : -1}
                   aria-label={labels[i]}
                   className={`th-mark th-mark-${m.trade.side} ${shown === m ? "th-mark-on" : ""}`}
                   transform={`translate(${m.x} ${m.y})`}
                   onFocus={() => setCursor(m.trade.id)} onKeyDown={(e) => onKey(e, i)}>
                  <Shape side={m.trade.side} />
                </g>
              ))}
              {layout.dense && shown && (
                <g className={`th-mark-ring th-mark-${shown.trade.side}`} transform={`translate(${shown.x} ${shown.y})`} aria-hidden="true">
                  <Shape side={shown.trade.side} />
                </g>
              )}
            </g>
          </svg>
        )}
      </div>
      {layout && (
        <>
          <div className="th-lagfield-read" aria-hidden="true">
            {shown ? describe(shown.trade, today)
              : marks.length > 0 && "Point at or tab to a mark to read it. Select it to open the row."}
          </div>
          <div className="th-lagfield-count">
            {plural(marks.length, "row")} plotted, {layout.late} over {FILING_WINDOW_DAYS} days.
            {layout.excluded > 0 && ` ${plural(layout.excluded, "row")} not plotted: no usable trade date and filing date.`}
          </div>
        </>
      )}
    </figure>
  );
}
