export default function TableCard({ title, rows, type }) {
  // type: "gainers" | "losers" | "active"
  return (
    <div className="table-card">
      <div className="table-title">{title}</div>

      <div className="table-rows">
        {rows.map((r, i) => (
          <div className="row" key={i}>
            <div>
              <div className="sym">{r.name}</div>
              <div className="sub">{r.price}</div>
            </div>

            {type === "active" ? (
              <div className="badge gray">Vol {r.vol}</div>
            ) : (
              <div className={`badge ${type === "gainers" ? "green" : "red"}`}>
                {r.change}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
