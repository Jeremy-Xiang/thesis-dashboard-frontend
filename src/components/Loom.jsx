import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { fmtDate, fmtSize, plural } from "./format.js";
import { loomModel, crosses, crossedOn, nearestCrossing, FILING_WINDOW_DAYS } from "./loomLayout.js";
import "./Loom.css";

/* The disclosure loom. Every filing row with a known lag is a thread from the
   day of the trade (top rail) to the day it was filed (bottom rail). The
   upright line marks one day: it crosses exactly the trades that had been made
   by then and were not yet filed. Drawn only from rows the feed returned. */

const NIGHT = "#10131C";
const RGB = { buy: "95,224,174", sell: "255,129,114", other: "172,180,204" };
const SIDES = ["buy", "sell", "other"];
const TOP = 12;
const INTRO_MS = 1500;
const FONT = "11px 'IBM Plex Sans', system-ui, sans-serif";
const RIGHT = 12;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const stillPlease = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const sideWord = (t) => (t.side === "other" ? t.rawSide : t.side.toUpperCase());
const describe = (t, today) =>
  `${t.memberName}, ${sideWord(t)} ${t.ticker}, ${fmtSize(t)}. Traded ${fmtDate(t.tradeDate, today)}, ` +
  `filed ${fmtDate(t.filedDate, today)}, ${plural(t.lagDays, "day")} later.`;

/* One frame. Returns true while the line is still moving or a thread is still ringing. */
function step(now, s, { model: m, size: { w, h } = {}, day: target, pickId: picked }, cv, thumbEl, onLineDay) {
  if (!m || !cv || !w || !h) return false;

  if (s.model !== m) {
    /* New rows or new filters: threads start at rest. */
    s.amp = new Float32Array(m.threads.length);
    s.born = new Float64Array(m.threads.length);
    s.model = m;
    s.lastDay = -1;
  }
  const still = stillPlease();
  const goal = target + 0.5;
  const dt = Math.min(0.05, s.then ? (now - s.then) / 1000 : 0.016);
  s.then = now;
  const before = s.pos;
  if (s.pos == null) s.pos = still ? goal : 0.5; // first sight: the line travels in from the left edge
  else if (still) s.pos = goal;
  else if (s.intro !== false) {
    s.introAt ??= now;
    const k = Math.min(1, (now - s.introAt) / INTRO_MS);
    s.pos = 0.5 + (goal - 0.5) * (1 - (1 - k) ** 3);
    if (k === 1) s.intro = false;
  } else {
    s.pos += (goal - s.pos) * (1 - Math.exp(-dt * 16));
    if (Math.abs(goal - s.pos) < 0.02) s.pos = goal;
  }
  const gutter = w < 560 ? 40 : 58;
  const plotW = Math.max(1, w - gutter - RIGHT);
  const px = (d) => gutter + (d / m.span) * plotW;
  const bot = h - 0.5;
  const lineDay = clamp(Math.floor(s.pos), 0, m.span);
  const speed = before == null ? 0 : Math.abs(s.pos - before) * (plotW / m.span);

  /* The line plucks each thread it starts to cross. */
  let ringing = false;
  for (let i = 0; i < m.threads.length; i++) {
    const th = m.threads[i];
    if (!still && lineDay !== s.lastDay && s.lastDay >= 0 && crosses(th, lineDay) && !crosses(th, s.lastDay)) {
      s.amp[i] = clamp(speed * 0.9, 1.5, 7);
      s.born[i] = now;
    }
    if (s.amp[i] > 0) {
      s.amp[i] *= Math.exp(-dt * 4.5);
      if (s.amp[i] < 0.08 || still) s.amp[i] = 0; else ringing = true;
    }
  }
  if (lineDay !== s.lastDay) { s.lastDay = lineDay; onLineDay(lineDay); }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }

  /* Every thread at rest is painted once and kept. A frame then costs one
     copy plus the threads the line is crossing. */
  if (!s.base || s.baseFor !== m || s.base.width !== W || s.base.height !== H || s.baseStale) {
    s.base ??= document.createElement("canvas");
    s.base.width = W; s.base.height = H;
    s.baseFor = m; s.baseStale = false;
    const b = s.base.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.fillStyle = NIGHT;
    b.fillRect(0, 0, w, h);
    b.font = FONT;
    b.textBaseline = "middle";
    b.fillStyle = "rgba(232,234,240,.62)";
    b.fillText("traded", 0, TOP + 1);
    b.fillText("filed", 0, bot - 7);
    b.beginPath(); b.rect(gutter - 1, 0, w - gutter + 1, h); b.clip();
    b.lineWidth = 1;
    b.strokeStyle = "rgba(232,234,240,.07)";
    b.beginPath();
    for (const mo of m.months) { b.moveTo(Math.round(px(mo.d)) + 0.5, TOP); b.lineTo(Math.round(px(mo.d)) + 0.5, bot); }
    b.stroke();
    b.strokeStyle = "rgba(232,234,240,.28)";
    b.beginPath(); b.moveTo(gutter, TOP + 0.5); b.lineTo(w, TOP + 0.5); b.stroke();
    b.globalCompositeOperation = "lighter";
    /* Rows the filters set aside stay as a trace, so the scale never jumps. */
    b.strokeStyle = "rgba(172,180,204,.045)";
    b.beginPath();
    for (const th of m.threads) if (!th.on) { b.moveTo(px(th.a), TOP); b.lineTo(px(th.b), bot); }
    b.stroke();
    /* At rest a thread is in the paper's own tone, fainter when there are more of them. */
    b.strokeStyle = `rgba(233,236,230,${clamp(0.095 / Math.sqrt(m.shown / plotW), 0.03, 0.3)})`;
    b.beginPath();
    for (const th of m.threads) if (th.on) { b.moveTo(px(th.a), TOP); b.lineTo(px(th.b), bot); }
    b.stroke();
  }

  const c = cv.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.drawImage(s.base, 0, 0);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.font = FONT;
  c.textBaseline = "middle";
  c.save();
  c.beginPath();
  c.rect(gutter - 1, 0, w - gutter + 1, h);
  c.clip();

  const lineX = px(s.pos);
  const at = (th) => clamp((s.pos - th.a) / (th.b - th.a), 0, 1);
  const hit = m.threads.filter((th) => crosses(th, lineDay));
  const lit = clamp((5 / Math.sqrt(hit.length || 1)) * Math.sqrt(plotW / 1000), 0.24, 0.95);
  /* Right of the line has not happened yet. Colour belongs to the trades the line is crossing. */
  c.fillStyle = "rgba(16,19,28,.5)";
  c.fillRect(lineX, TOP + 1, w - lineX, h);
  c.lineWidth = hit.length > 120 ? (plotW < 500 ? 0.75 : 1) : 1.4;
  for (const side of SIDES) {
    c.strokeStyle = `rgba(${RGB[side]},${lit})`;
    const path = new Path2D();
    for (let i = 0; i < m.threads.length; i++) {
      const th = m.threads[i];
      if (th.trade.side !== side || !crosses(th, lineDay)) continue;
      const x0 = px(th.a), x1 = px(th.b);
      path.moveTo(x0, TOP);
      if (s.amp[i] > 0) {
        const f = at(th);
        const off = s.amp[i] * Math.sin((now - s.born[i]) * 0.03);
        path.quadraticCurveTo(x0 + (x1 - x0) * f + 2 * off, TOP + (bot - TOP) * f, x1, bot);
      } else path.lineTo(x1, bot);
    }
    /* Full strength up to the line: the wait so far. Fainter past it: the wait still to come. */
    c.save(); c.beginPath(); c.rect(0, 0, lineX, h); c.clip(); c.stroke(path); c.restore();
    c.globalAlpha = 0.4;
    c.save(); c.beginPath(); c.rect(lineX, 0, w - lineX, h); c.clip(); c.stroke(path); c.restore();
    c.globalAlpha = 1;
  }

  /* A trade made on this day and filed on the last allowed day runs along this guide. */
  const limitX = px(s.pos + FILING_WINDOW_DAYS);
  c.strokeStyle = "rgba(16,19,28,.7)";
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(lineX, TOP); c.lineTo(limitX, bot); c.stroke();
  c.strokeStyle = "#FFC857";
  c.lineWidth = 1.5;
  c.setLineDash([5, 4]);
  c.beginPath(); c.moveTo(lineX, TOP); c.lineTo(limitX, bot); c.stroke();
  c.setLineDash([]);
  const label = `${FILING_WINDOW_DAYS} days`;
  const labelW = c.measureText(label).width;
  const tagY = TOP + (bot - TOP) * 0.3;
  const fits = lineX + (limitX - lineX) * 0.3 + 12 + labelW + 8 < w;
  const tagX = fits ? lineX + (limitX - lineX) * 0.3 + 12 : lineX - 12 - labelW - 12;
  c.fillStyle = NIGHT;
  c.beginPath(); c.roundRect(tagX, tagY - 10, labelW + 12, 20, 4); c.fill();
  c.fillStyle = "#FFC857";
  c.fillText(label, tagX + 6, tagY + 1);

  c.strokeStyle = "rgba(244,246,241,.9)";
  c.beginPath(); c.moveTo(Math.round(lineX) + 0.5, 0); c.lineTo(Math.round(lineX) + 0.5, h); c.stroke();

  const r = hit.length > 150 ? 1.6 : hit.length > 60 ? 2 : 3;
  let chosen = null;
  for (const side of SIDES) {
    c.fillStyle = `rgb(${RGB[side]})`;
    c.beginPath();
    for (const th of hit) {
      if (th.trade.side !== side) continue;
      const y = TOP + (bot - TOP) * at(th);
      if (th.trade.id === picked) chosen = { th, y };
      c.moveTo(lineX + r, y); c.arc(lineX, y, r, 0, Math.PI * 2);
    }
    c.fill();
  }
  if (chosen) {
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(px(chosen.th.a), TOP); c.lineTo(px(chosen.th.b), bot); c.stroke();
    c.fillStyle = NIGHT;
    c.beginPath(); c.arc(lineX, chosen.y, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = `rgb(${RGB[chosen.th.trade.side]})`;
    c.beginPath(); c.arc(lineX, chosen.y, 2.5, 0, Math.PI * 2); c.fill();
  }
  c.restore();

  if (thumbEl) thumbEl.style.transform = `translateX(${lineX.toFixed(1)}px)`;
  if (s.pos !== goal || ringing) return true;
  s.then = 0;
  return false;
}

export default function Loom({ trades, active, onOpen, today }) {
  const model = useMemo(() => loomModel(trades, active), [trades, active]);
  const stage = useRef(null);
  const canvas = useRef(null);
  const thumb = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [chosenDay, setChosenDay] = useState(null); // null until the viewer moves the line
  const [liveDay, setLiveDay] = useState(() => (stillPlease() ? null : 0)); // the day the drawn line is on
  const [pickId, setPickId] = useState(null);

  const hasThreads = model != null;
  const lastPointer = useRef("mouse");
  const span = model?.span ?? 1;
  const day = clamp(chosenDay ?? model?.peak ?? 0, 0, span);
  const shownDay = clamp(liveDay ?? day, 0, span);
  const crossed = useMemo(() => (model ? crossedOn(model, day) : []), [model, day]);
  const pick = crossed.find((th) => th.trade.id === pickId) || null;
  const monthNames = useMemo(() => (model ? model.months.map((mo) => fmtDate(mo.iso, today).split(" ")[0]) : []), [model, today]);

  /* Everything the frame loop reads, refreshed after each render. */
  const view = useRef({});
  const sim = useRef({ pos: null, amp: null, born: null, lastDay: -1, raf: 0, then: 0, model: null });

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const measure = () => setSize({ w: Math.floor(el.clientWidth), h: Math.floor(el.clientHeight) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasThreads]);


  const kick = useCallback(() => {
    const s = sim.current;
    if (s.raf) return;
    const tick = (now) => {
      s.raf = 0;
      if (step(now, s, view.current, canvas.current, thumb.current, setLiveDay)) s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, []);
  useLayoutEffect(() => {
    view.current = { model, size, day, pickId: pick ? pickId : null };
    kick();
  });
  useEffect(() => {
    const s = sim.current;
    /* Fonts arrive after the first frame; redraw the two rail words with them. */
    document.fonts?.ready.then(() => { s.baseStale = true; kick(); });
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; };
  }, [kick]);

  if (!model) return null;

  const moveTo = (d) => {
    sim.current.intro = false;
    setChosenDay(clamp(d, 0, span));
  };
  const gutter = size.w < 560 ? 40 : 58;
  const plotW = Math.max(1, size.w - gutter - RIGHT);
  const plotH = Math.max(1, size.h - TOP);

  const fromPointer = (e) => {
    const box = stage.current.getBoundingClientRect();
    const d = clamp(Math.floor(((e.clientX - box.left - gutter) / plotW) * span), 0, span);
    const reach = (lastPointer.current === "mouse" ? 12 : 18) / plotH;
    const near = nearestCrossing(model.threads.filter((th) => crosses(th, d)), d, (e.clientY - box.top - TOP) / plotH, reach);
    moveTo(d);
    setPickId(near ? near.trade.id : null);
    return near;
  };
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, PageUp: 7, PageDown: -7 }[e.key];
    if (step != null) { moveTo(day + step); setPickId(null); }
    else if (e.key === "Home") { moveTo(0); setPickId(null); }
    else if (e.key === "End") { moveTo(span); setPickId(null); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!crossed.length) return;
      const i = crossed.indexOf(pick);
      const next = i === -1 ? (e.key === "ArrowDown" ? 0 : crossed.length - 1)
        : clamp(i + (e.key === "ArrowDown" ? 1 : -1), 0, crossed.length - 1);
      sim.current.intro = false;
      setChosenDay(day);
      setPickId(crossed[next].trade.id);
    } else if ((e.key === "Enter" || e.key === " ") && pick) onOpen(pick.trade.id);
    else if (e.key === "Escape") setPickId(null);
    else return;
    e.preventDefault();
  };

  const n = model.hidden[shownDay];
  const late = model.hiddenLate[shownDay];
  const when = fmtDate(model.dateOf(shownDay), today);
  const scope = active ? "matching your filters" : "in this feed";
  const say = n > 0
    ? `By the end of ${when}, ${plural(n, "trade")} ${scope} had been made but not yet filed.`
    : `By the end of ${when}, no trade ${scope} was waiting to be filed.`;
  const sayLate = n === 0 ? "" : late === 0
    ? `${n === 1 ? "It was" : "All were"} filed within ${FILING_WINDOW_DAYS} days of the trade.`
    : `${late === n && n > 1 ? "All" : late} of them ${late === 1 ? "was" : "were"} filed more than ${FILING_WINDOW_DAYS} days after the trade.`;
  const peakN = model.hidden[model.peak];

  return (
    <section className="th-loom" aria-label="Disclosure lag">
      <div className="th-night"><div className="th-shell">
      <p className="th-loom-say">{say}</p>
      <p className="th-loom-late">{sayLate || "\u00a0"}</p>

      <div className="th-loom-months" aria-hidden="true">
        {size.w > 0 && model.months.map((mo, i) => {
          const x = gutter + (mo.d / span) * plotW;
          const prev = i > 0 ? gutter + (model.months[i - 1].d / span) * plotW : -99;
          return x - prev > 34 && x < size.w - 24 && (
            <span key={mo.iso} style={{ left: x }}>{monthNames[i]}</span>
          );
        })}
      </div>
      <div ref={stage} className="th-loom-stage" role="slider" tabIndex={0}
           aria-label="Day" aria-describedby="th-loom-keys"
           aria-valuemin={0} aria-valuemax={span} aria-valuenow={day}
           aria-valuetext={`${say} ${sayLate}${pick ? ` Selected: ${describe(pick.trade, today)}` : ""}`}
           style={{ cursor: pick ? "pointer" : "ew-resize" }}
           onKeyDown={onKey}
           onPointerDown={(e) => {
             lastPointer.current = e.pointerType || "mouse";
             if (e.pointerType !== "mouse") { e.currentTarget.setPointerCapture?.(e.pointerId); fromPointer(e); }
           }}
           onPointerMove={(e) => {
             lastPointer.current = e.pointerType || "mouse";
             if (e.pointerType === "mouse" || e.buttons) fromPointer(e);
           }}
           onClick={(e) => {
             if (e.detail === 0) return; // keyboard activation is handled in onKey
             const near = fromPointer(e);
             /* A mouse click opens the row. A tap only selects, and the Open row button follows. */
             if (near && lastPointer.current === "mouse") onOpen(near.trade.id);
           }}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      </div></div>
      <div className="th-shell">
      <div className="th-loom-foot" aria-hidden="true">
        <span ref={thumb} className="th-loom-thumb"><span>{when}</span></span>
      </div>
      <span id="th-loom-keys" className="th-sr">
        Left and right arrows move one day, Page Up and Page Down move a week. Up and down arrows step through
        the trades on the line. Enter opens the selected row.
      </span>

      <p className="th-loom-read">
        {pick ? (
          <>
            {describe(pick.trade, today)}{" "}
            <button type="button" className="th-btn" onClick={() => onOpen(pick.trade.id)}>Open row</button>
          </>
        ) : "Drag the line across the dates. Each bead on it is a trade already made and not yet filed. Pick a bead to read it."}
      </p>
      <p className="th-loom-note">
        {plural(model.shown, "row")} drawn, trade date above and filing date below.
        {model.excluded > 0 && ` ${plural(model.excluded, "row")} not drawn: no usable trade date and filing date.`}
        {model.early > 0 && ` ${plural(model.early, "trade")} from before ${fmtDate(model.start, today)} ${model.early === 1 ? "enters" : "enter"} at the left edge.`}
        {" "}Only rows in this feed are counted, so the real number on any day is at least this.
        {peakN > 0 && (
          <>
            {" "}
            <button type="button" className="th-loom-peak" onClick={() => { moveTo(model.peak); setPickId(null); }}>
              Most at once: {peakN} on {fmtDate(model.dateOf(model.peak), today)}
            </button>
          </>
        )}
      </p>
      </div>
    </section>
  );
}
