import { useEffect, useState } from "react";
import { Box, CircularProgress, Paper, Typography } from "@mui/material";
import api from "../api/axios";

function AdminDashboardPage() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminProfile = async () => {
    try {
      const response = await api.get("/admin/me");
      setAdmin(response.data.user);
    } catch (error) {
      console.error("fetchAdminProfile error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4 }}>
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Admin Dashboard
        </Typography>

        <Typography>Name: {admin?.name || "-"}</Typography>
        <Typography>Email: {admin?.email || "-"}</Typography>
        <Typography>Role: {admin?.role || "-"}</Typography>
        <Typography>Status: {admin?.status || "-"}</Typography>
      </Paper>
    </Box>
  );
}

export default AdminDashboardPage;