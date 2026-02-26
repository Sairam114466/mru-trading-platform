import { useEffect, useState } from "react";
import api from "../api/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get("/api/users")
      .then((res) => setUsers(res.data || []))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  return (
    <div className="page">
      <h2>👥 Users</h2>
      {err && <div className="msg">❌ {err}</div>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Username</th><th>Email</th><th>Balance</th><th>Created</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.balance}</td>
                <td>{u.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
