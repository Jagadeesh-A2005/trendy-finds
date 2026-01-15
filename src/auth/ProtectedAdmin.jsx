import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProtectedAdmin() {
  const [status, setStatus] = useState("loading"); 
  // loading | allowed | denied

  useEffect(() => {
    fetch("http://localhost:4000/admin/check", {
      credentials: "include"
    })
      .then(res => {
        if (res.status === 200) {
          setStatus("allowed");
        } else {
          setStatus("denied");
        }
      })
      .catch(() => setStatus("denied"));
  }, []);

  if (status === "loading") {
    return <div>Checking admin access...</div>;
  }

  if (status === "denied") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
