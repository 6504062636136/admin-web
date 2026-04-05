import api from "../api/axios";

export const getStoredAdminUser = () => {
  try {
    const raw = localStorage.getItem("adminUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const isAdminRole = (user) => String(user?.role || "").toLowerCase() === "admin";

export async function fetchAdminDashboardData() {
  const res = await api.get("/admin/dashboard");
  return res.data?.data || res.data;
}