import { useState, useEffect } from "react";
import { API_BASE } from "./api.js";
import { buildLiveData } from "./normalize.js";
import { MEMBERS, TRADES, STOCKS, META } from "./reference.js";

export default function useThesisData() {
  const [data, setData] = useState({
    members: MEMBERS,
    trades: TRADES,
    stocks: STOCKS,
    meta: { ...META, freshness: "connecting live feed…" },
  });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`${API_BASE}/api/flow/congress?days=120&all_tickers=true`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = await r.json();
        const { trades, members, filings7d } = buildLiveData(d.trades || []);
        if (trades.length === 0) throw new Error("empty feed");
        if (cancelled) return;
        const at = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        setData({
          members,
          trades,
          stocks: STOCKS,
          meta: { trackedMembers: members.length, filings7d, freshness: `live · updated ${at}` },
        });
      } catch {
        if (!cancelled) {
          setData((prev) => ({
            ...prev,
            meta: { ...prev.meta, freshness: "demo data — live feed unreachable" },
          }));
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return data;
}
