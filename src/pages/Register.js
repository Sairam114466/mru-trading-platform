import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      await register(form);
      setMsg("✅ Registered successfully. Please login.");
      setTimeout(() => nav("/login"), 800);
    } catch (err) {
      setMsg("❌ Register failed: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h2>Create Account</h2>
        <p className="muted">Register using Swagger: /api/users/register</p>

        <form onSubmit={onSubmit}>
          <input name="username" placeholder="Username" onChange={onChange} required />
          <input name="email" placeholder="Email" onChange={onChange} required />
          <input name="password" type="password" placeholder="Password" onChange={onChange} required />
          <button className="btn w100" type="submit">Register</button>
        </form>

        {msg && <div className="msg">{msg}</div>}

        <div className="auth-link" onClick={() => nav("/login")}>
          Already have account? Login →
        </div>
      </div>
    </div>
  );
}
