import { useState, useEffect } from "react";
import TradeForm from "../components/TradeForm";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import CandleChart from "../components/CandleChart";
import { getQuote } from "../api/marketApi";

export default function Market() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lastTradeResult, setLastTradeResult] = useState(null);
  const [symbol, setSymbol] = useState("AAPL");
  const [candles, setCandles] = useState([]);

  // Poll latest quote and append as small candle every 2s
  useEffect(() => {
    let mounted = true;
    let timer = null;

    const fetchAndAppend = async () => {
      try {
        const res = await getQuote(symbol);
        const price = res?.data?.price ?? (res?.data?.last ?? null);
        if (price == null) return;

        const t = Math.floor(Date.now() / 1000);
        const newCandle = { time: t, open: price, high: price, low: price, close: price };

        // If last candle has same timestamp (unlikely), replace it; otherwise append.
        setCandles((prev) => {
          if (!mounted) return prev;
          const last = prev[prev.length - 1];
          if (last && last.time === newCandle.time) {
            // merge into last candle
            const merged = {
              time: last.time,
              open: last.open,
              high: Math.max(last.high, newCandle.high),
              low: Math.min(last.low, newCandle.low),
              close: newCandle.close,
            };
            return [...prev.slice(0, -1), merged];
          }
          return [...prev, newCandle].slice(-500); // cap history
        });
      } catch (err) {
        // ignore polling errors
      }
    };

    // initial fetch
    fetchAndAppend();
    timer = setInterval(fetchAndAppend, 2000);

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
    };
  }, [symbol]);

  async function buyTrade(payload) {
    // POST /api/trading/buy
    const res = await api.post("/api/trading/buy", payload);
    setLastTradeResult(res.data);
    return res.data;
  }

  async function sellTrade(payload) {
    // POST /api/trading/sell
    // payload: { userId, symbol, quantity, sellerName }
    const res = await api.post("/api/trading/sell", payload);
    setLastTradeResult(res.data);
    return res.data;
  }

  const quickActions = (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          className="btn btn-outline"
          onClick={() => (user ? navigate(`/portfolio/${user.id}`) : navigate("/login"))}
        >
          View Portfolio
        </button>
        <button
          className="btn btn-outline"
          onClick={() => (user ? navigate(`/transactions/${user.id}`) : navigate("/login"))}
        >
          View Transactions
        </button>
      </div>

      {lastTradeResult && (
        <div className="msg" style={{ marginTop: 12 }}>
          <b>Last Trade Response:</b>{" "}
          {typeof lastTradeResult === "string"
            ? lastTradeResult
            : JSON.stringify(lastTradeResult)}
        </div>
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="section-head">
        <h2>📈 Market (Buy / Sell)</h2>
        <div className  ="muted" style={{ fontSize: 13 }}>
          {user ? `Logged in as ${user.username} (id: ${user.id})` : "Login to trade"}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={{ marginRight: 8 }}>Symbol:</label>
        <input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} style={{ width: 100 }} />
      </div>

      <div style={{ marginTop: 12 }}>
        <CandleChart candles={candles} />
      </div>

      <div className="trade-grid">
        {/* BUY */}
        <TradeForm
          title="Buy Stocks"
          subtitle="POST /api/trading/buy"
          buttonText="Buy Now"
          onSubmit={buyTrade}
          defaultUserId={user?.id}
        />

        {/* SELL */}
        <TradeForm
          title="Sell Stocks"
          subtitle="POST /api/trading/sell"
          buttonText="Sell Now"
          onSubmit={sellTrade}
          defaultUserId={user?.id}
          extraFieldLabel="Seller Name"
          extraFieldName="sellerName"
          defaultExtraFieldValue={user?.username || ""}
        />
      </div>

      {quickActions}
    </div>
  );
}
