import api from '../api/axios';

export const mapDashboardStatsFromApi = (data) => {
  if (!data) return {};
  return {
    totalUsers: data?.totalUsers || 0,
    totalTeachers: data?.totalTeachers || 0,
    totalStudents: data?.totalStudents || 0,
    totalCourses: data?.totalCourses || 0,
    pendingTeachers: data?.pendingTeachers || 0,
    pendingCourses: data?.pendingCourses || 0,
    revenue: data?.revenue || data?.totalRevenue || 0
  };
};

export const getDashboardSummary = async () => {
  try {
    const res = await api.get('/admin/dashboard/summary');
    return mapDashboardStatsFromApi(res.data?.data || res.data);
  } catch (error) {
    console.error("getDashboardSummary error:", error);
    // Safe Fallback in case Backend is missing this endpoint
    return mapDashboardStatsFromApi({}); 
  }
};
