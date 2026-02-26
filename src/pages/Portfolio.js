import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";

export default function Portfolio() {
  const { userId } = useParams();
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get(`/api/trading/portfolio/${userId}`)
      .then((res) => setItems(res.data || []))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [userId]);

  return (
    <div className="page">
      <h2>💼 Portfolio (User {userId})</h2>
      {err && <div className="msg">❌ {err}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Symbol</th><th>Qty</th><th>Current Price</th><th>Total Value</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p, i) => (
              <tr key={i}>
                <td>{p.symbol}</td>
                <td>{p.quantity}</td>
                <td>{p.currentPrice}</td>
                <td>{p.totalValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
