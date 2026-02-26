import { useEffect, useState } from "react";

export default function TradeForm({
  title,
  subtitle,
  buttonText,
  onSubmit,

  // for SELL: sellerName
  extraFieldLabel,
  extraFieldName,

  // auto-fill values
  defaultUserId,
  defaultExtraFieldValue,
}) {
  const [form, setForm] = useState({
    userId: defaultUserId || "",
    symbol: "",
    quantity: "",
    ...(extraFieldName ? { [extraFieldName]: defaultExtraFieldValue || "" } : {}),
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // whenever logged-in user changes, auto-fill userId + sellerName
    setForm((p) => ({
      ...p,
      userId: defaultUserId || p.userId,
      ...(extraFieldName
        ? { [extraFieldName]: defaultExtraFieldValue || p[extraFieldName] }
        : {}),
    }));
    // eslint-disable-next-line
  }, [defaultUserId, defaultExtraFieldValue]);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    const uid = Number(form.userId);
    const qty = Number(form.quantity);

    if (!uid || uid <= 0) return setMsg("❌ Enter a valid userId");
    if (!form.symbol.trim()) return setMsg("❌ Enter symbol (ex: TCS)");
    if (!Number.isFinite(qty) || qty <= 0) return setMsg("❌ Quantity must be > 0");

    // SELL specific validation
    if (extraFieldName && !form[extraFieldName]?.trim()) {
      return setMsg(`❌ ${extraFieldLabel || extraFieldName} is required`);
    }

    try {
      setLoading(true);

      const payload = {
        userId: uid,
        symbol: form.symbol.trim().toUpperCase(),
        quantity: qty,
      };

      if (extraFieldName) payload[extraFieldName] = form[extraFieldName].trim();

      const data = await onSubmit(payload);

      if (typeof data === "string") setMsg("✅ " + data);
      else if (data?.message) setMsg("✅ " + data.message);
      else setMsg("✅ Trade Successful!");

      // reset symbol & qty only
      setForm((p) => ({
        ...p,
        symbol: "",
        quantity: "",
        ...(extraFieldName ? { [extraFieldName]: p[extraFieldName] } : {}),
      }));
    } catch (err) {
      setMsg(
        "❌ " +
          (err?.response?.data?.message ||
            err?.response?.data ||
            err.message ||
            "Trade failed")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="trade-card">
      <div className="trade-head">
        <div>
          <div className="trade-title">{title}</div>
          <div className="trade-sub">{subtitle}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          <div>
            <label>User ID</label>
            <input
              name="userId"
              placeholder="ex: 3"
              value={form.userId}
              onChange={onChange}
              required
            />
          </div>

          <div>
            <label>Symbol</label>
            <input
              name="symbol"
              placeholder="ex: TCS"
              value={form.symbol}
              onChange={onChange}
              required
            />
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label>Quantity</label>
            <input
              name="quantity"
              placeholder="ex: 5"
              value={form.quantity}
              onChange={onChange}
              required
            />
          </div>

          {extraFieldName ? (
            <div>
              <label>{extraFieldLabel}</label>
              <input
                name={extraFieldName}
                placeholder="ex: Sai"
                value={form[extraFieldName]}
                onChange={onChange}
                required
              />
            </div>
          ) : (
            <div className="hint-box">
              <div className="hint-title">Tip</div>
              <div className="hint-text">
                Symbol should match your backend stock list.
              </div>
            </div>
          )}
        </div>

        <button className="btn w100" disabled={loading} type="submit">
          {loading ? "Processing..." : buttonText}
        </button>

        {msg && <div className="msg" style={{ marginTop: 12 }}>{msg}</div>}
      </form>
    </div>
  );
}
