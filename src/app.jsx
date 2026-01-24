import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminRoutes from "./admin/routes/AdminRoutes";
import Login from "./auth/Login";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<AdminRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
