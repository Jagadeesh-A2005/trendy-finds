export default function Topbar() {
  const logout = async () => {
    await fetch("http://localhost:4000/logout", {
      method: "POST",
      credentials: "include"
    });

    window.location.href = "/"; // back to login
  };

  return (
    <header className="admin-topbar">
      <span>Admin Panel</span>
      <button onClick={logout}>Logout</button>
    </header>
  );
}
