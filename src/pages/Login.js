import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({ usernameOrEmail: "", password: "" });
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const u = await login(form);
      setMsg("✅ Logged in as " + u.username);
      setTimeout(() => nav("/"), 600);
    } catch (err) {
      setMsg("❌ Login failed: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h2>Login</h2>
        <p className="muted"></p>

        <form onSubmit={onSubmit}>
          <input
            name="usernameOrEmail"
            placeholder="Username or Email"
            onChange={onChange}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={onChange}
            required
          />
          <button className="btn w100" type="submit">Login</button>
        </form>

        {msg && <div className="msg">{msg}</div>}

        <div className="auth-link" onClick={() => nav("/register")}>
          New user? Register →
        </div>
      </div>
    </div>
  );
}
