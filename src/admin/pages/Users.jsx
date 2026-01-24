import { useEffect, useState } from "react";

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/admin/users", {
      credentials: "include"
    })
      .then(res => res.json())
      .then(setUsers);
  }, []);

  return (
    <div className="admin-page">
      <h1>Users</h1>

      <ul>
        {users.map(u => (
          <li key={u.user_id}>
            {u.email} — {u.role}
          </li>
        ))}
      </ul>
    </div>
  );
}
