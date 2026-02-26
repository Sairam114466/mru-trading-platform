import { useEffect, useMemo, useState } from "react";
import StatCard from "../components/StatCard";
import TableCard from "../components/TableCard";
import CandleChart from "../components/CandleChart";
import api from "../api/api";

export default function Home() {
  const gainers = [
    { name: "NCI", price: "$2.64", change: "+238.46%" },
    { name: "QVCGP", price: "$5.60", change: "+133.33%" },
    { name: "DXST", price: "$0.31", change: "+79.83%" },
    { name: "JFBRW", price: "$0.02", change: "+78.00%" },
    { name: "COCH", price: "$0.66", change: "+69.20%" },
  ];

  const losers = [
    { name: "JRIA", price: "$0.02", change: "-68.55%" },
    { name: "UNX", price: "$3.14", change: "-54.95%" },
    { name: "LIMN", price: "$0.60", change: "-52.60%" },
    { name: "AIOW", price: "$0.02", change: "-51.06%" },
    { name: "UPB", price: "$14.69", change: "-47.18%" },
  ];

  const active = [
    { name: "SOXS", price: "$1.69", vol: "867.9M" },
    { name: "RENX", price: "$0.21", vol: "825.7M" },
    { name: "QNCX", price: "$0.61", vol: "823.6M" },
    { name: "KIDZ", price: "$0.19", vol: "491.4M" },
    { name: "DXST", price: "$0.31", vol: "259.9M" },
  ];

  // ✅ LIVE TRADING STATE
  const [symbol, setSymbol] = useState("TCS.NSE");
  const [quote, setQuote] = useState(null); // {symbol, price, source, message}
  const [ticks, setTicks] = useState([]);
  const [basePrice, setBasePrice] = useState(null);

  async function loadQuote() {
    try {
      const res = await api.get(`/api/stocks/quote/${symbol}`);
      const data = res.data;
      setQuote(data);

      const price = Number(data?.price || 0);
      if (!Number.isFinite(price) || price <= 0) return;

      setTicks((prev) => [...prev, { t: Date.now(), price }].slice(-160));
      setBasePrice((prevBase) => (prevBase === null ? price : prevBase));
    } catch (e) {
      console.log("Live quote error:", e);
    }
  }

  // ✅ Poll every 5 seconds (live feel)
  useEffect(() => {
    loadQuote();
    const timer = setInterval(loadQuote, 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [symbol]);

  // ✅ ticks -> candles (1 candle per 15s)
  const candles = useMemo(() => {
    if (!ticks.length) return [];
    const bucketMs = 15000;
    const map = new Map();

    for (const x of ticks) {
      const bucket = Math.floor(x.t / bucketMs) * bucketMs;
      const time = Math.floor(bucket / 1000);

      if (!map.has(bucket)) {
        map.set(bucket, { time, open: x.price, high: x.price, low: x.price, close: x.price });
      } else {
        const c = map.get(bucket);
        c.high = Math.max(c.high, x.price);
        c.low = Math.min(c.low, x.price);
        c.close = x.price;
      }
    }
    return Array.from(map.values()).sort((a, b) => a.time - b.time);
  }, [ticks]);

  const changePct = useMemo(() => {
    const p = Number(quote?.price || 0);
    if (!basePrice || !Number.isFinite(p) || basePrice === 0) return null;
    return ((p - basePrice) / basePrice) * 100;
  }, [quote, basePrice]);

  const latestCandle = candles.length ? candles[candles.length - 1] : null;

  return (
    <div className="page">
      <div className="hero">
        <h1>Welcome to MRU Trading Platform 🎓</h1>
        <p>Full-Stack Trading Application Demo for Malla Reddy University Students</p>

        <div className="stats-grid">
          <StatCard
            icon="📊"
            title="Real-Time Market Data"
            desc="Access live stock quotes powered by API"
          />
          <StatCard
            icon="💸"
            title="Buy & Sell Stocks"
            desc="Execute trades with real-time price validation"
          />
          <StatCard
            icon="💼"
            title="Portfolio Management"
            desc="Track your investments with P/L calculations"
          />
          <StatCard
            icon="📈"
            title="Interactive Charts"
            desc="Visualize stock prices and portfolio distribution"
          />
        </div>
      </div>

      <div className="section">
        <div className="section-head">
          <h2>Market Overview</h2>
          <button className="btn btn-outline">🔄 Refresh</button>
        </div>

        <div className="overview-grid">
          <TableCard title="📈 Top Gainers" rows={gainers} type="gainers" />
          <TableCard title="📉 Top Losers" rows={losers} type="losers" />
          <TableCard title="🔥 Most Active" rows={active} type="active" />
        </div>
      </div>

      {/* ✅ LIVE TRADING SECTION BELOW MARKET OVERVIEW */}
      <div className="section">
        <div className="section-head">
          <h2>⚡ Live Trading</h2>

          <div className="live-actions">
            <input
              className="market-input"
              value={symbol}
              onChange={(e) => {
                setSymbol(e.target.value.toUpperCase());
                setTicks([]);
                setBasePrice(null);
              }}
              placeholder="Ex: TCS.NSE / AAPL.US"
            />
            <button className="btn btn-outline" onClick={loadQuote}>🔄</button>
          </div>
        </div>

        <div className="live-grid">
          {/* Chart */}
          <div className="chart-card">
            <div className="chart-title">📉 {symbol} Live Chart</div>
            <CandleChart candles={candles} />
          </div>

          {/* Live Price Panel */}
          <div className="live-card">
            <div className="live-title">Live Price</div>

            <div className="live-price">
              {quote?.price ?? "--"}
              {changePct !== null ? (
                <span className={`live-badge ${changePct >= 0 ? "up" : "down"}`}>
                  {changePct >= 0 ? "+" : ""}
                  {changePct.toFixed(2)}%
                </span>
              ) : null}
            </div>

            <div className="muted" style={{ marginTop: 6 }}>
              Source: <b>{quote?.source || "LIVE"}</b>
            </div>

            {quote?.message ? (
              <div className="muted" style={{ marginTop: 6 }}>{quote.message}</div>
            ) : null}

            <div className="live-mini">
              <div className="mini-row"><span className="muted">Open</span><b>{latestCandle?.open ?? "--"}</b></div>
              <div className="mini-row"><span className="muted">High</span><b>{latestCandle?.high ?? "--"}</b></div>
              <div className="mini-row"><span className="muted">Low</span><b>{latestCandle?.low ?? "--"}</b></div>
              <div className="mini-row"><span className="muted">Close</span><b>{latestCandle?.close ?? "--"}</b></div>
            </div>

            <div className="live-buttons">
              <a className="btn w100" href="/market">Go to Trade</a>
              <button className="btn btn-outline w100" onClick={() => { setTicks([]); setBasePrice(null); }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}