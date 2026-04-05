import { Navigate } from "react-router-dom";
import { getStoredAdminUser, isAdminRole } from "../services/adminService";

function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem("adminToken");
  const user = getStoredAdminUser();

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdminRole(user)) {
    return <Navigate to="/admin/denied" replace />;
  }

  return children;
}

export default AdminProtectedRoute;
