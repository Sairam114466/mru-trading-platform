import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";

export default function Transactions() {
  const { userId } = useParams();
  const [tx, setTx] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get(`/api/trading/transactions/${userId}`)
      .then((res) => setTx(res.data || []))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [userId]);

  return (
    <div className="page">
      <h2>🧾 Transactions (User {userId})</h2>
      {err && <div className="msg">❌ {err}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Symbol</th><th>Qty</th><th>Price</th><th>Total</th><th>Time</th>
            </tr>
          </thead>
          <tbody>
            {tx.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.symbol}</td>
                <td>{t.quantity}</td>
                <td>{t.price}</td>
                <td>{t.totalAmount}</td>
                <td>{t.transactionTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
