export default function StatCard({ icon, title, desc }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-desc">{desc}</div>
      </div>
    </div>
  );
}
