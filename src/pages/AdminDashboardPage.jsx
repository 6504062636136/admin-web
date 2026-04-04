import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography, Grid, Card, CardContent } from "@mui/material";
import { getDashboardSummary } from "../services/adminService";
import { fetchPendingTeachers } from "../services/adminUserService";
import { fetchPendingCourses } from "../services/adminCourseService";

function AdminDashboardPage() {
  const [stats, setStats] = useState({});
  const [pendingCounts, setPendingCounts] = useState({ teachers: 0, courses: 0 });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summary, teachers, courses] = await Promise.all([
        getDashboardSummary(),
        fetchPendingTeachers().catch(() => []),
        fetchPendingCourses().catch(() => [])
      ]);
      setStats(summary);
      setPendingCounts({ teachers: teachers.length, courses: courses.length });
    } catch (error) {
      console.error("Dashboard load failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const StatCard = ({ title, value, color }) => (
    <Card sx={{ borderTop: `4px solid ${color}` }}>
      <CardContent>
        <Typography color="text.secondary" gutterBottom>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight="bold">
          {value}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Admin Summary Dashboard
      </Typography>
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Users" value={stats.totalUsers} color="#083b55" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Teachers" value={stats.totalTeachers} color="#0a5d7d" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Students" value={stats.totalStudents} color="#1abc9c" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Courses" value={stats.totalCourses} color="#f39c12" /></Grid>
        
        <Grid item xs={12} sm={6} md={4}><StatCard title="Pending Teachers" value={pendingCounts.teachers} color="#e74c3c" /></Grid>
        <Grid item xs={12} sm={6} md={4}><StatCard title="Pending Courses" value={pendingCounts.courses} color="#e67e22" /></Grid>
        <Grid item xs={12} sm={6} md={4}><StatCard title="Estimated Revenue" value={`฿${stats.revenue || 0}`} color="#27ae60" /></Grid>
      </Grid>
    </Box>
  );
}

export default AdminDashboardPage;