import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="nav">
      <div className="nav-left">
        <div className="brand">
          <div className="brand-title">🎓 MRU Trading Platform</div>
          <div className="brand-sub">Malla Reddy University - Full Stack Demo</div>
        </div>

        <div className="nav-links">
          <Link to="/">🏠 Dashboard</Link>
          <Link to="/market">📈 Market</Link>
          <Link to="/users">👥 Users</Link>
        </div>
      </div>

      <div className="nav-right">
        {user ? (
          <>
            <div className="chip">Hi, {user.username}</div>
            <button
              className="btn btn-outline"
              onClick={() => navigate(`/portfolio/${user.id}`)}
            >
              Portfolio
            </button>
            <button className="btn btn-danger" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <button className="btn" onClick={() => navigate("/login")}>
            Login / Register
          </button>
        )}
      </div>
    </div>
  );
}
