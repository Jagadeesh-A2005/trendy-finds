import { Routes, Route } from "react-router-dom";
import AdminLayout from "../layout/AdminLayout";
import Dashboard from "../pages/Dashboard";
import ProtectedAdmin from "../../auth/ProtectedAdmin";

export default function AdminRoutes() {
  return (
    <ProtectedAdmin>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
        </Route>
      </Routes>
    </ProtectedAdmin>
  );
}
