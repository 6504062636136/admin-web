import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import { fetchAdminDashboardData } from "../services/adminService";

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function getTeacherName(teacher) {
  return (
    teacher?.name ||
    `${teacher?.firstName || ""} ${teacher?.lastName || ""}`.trim() ||
    teacher?.email ||
    "Unknown Teacher"
  );
}

function getCourseInstructorName(course) {
  return (
    course?.instructorName ||
    course?.instructor?.name ||
    `${course?.instructor?.firstName || ""} ${course?.instructor?.lastName || ""}`.trim() ||
    "Unknown Instructor"
  );
}

function getInitials(name) {
  if (!name || name === "Unknown Teacher" || name === "Untitled Course") return "?";
  return name.substring(0, 2).toUpperCase();
}

function normalizeDashboardResponse(raw) {
  const payload = raw?.data ?? raw ?? {};
  const statsSource = payload?.stats || payload?.summary || payload || {};
  const pendingTeachers = toArray(payload?.pendingTeachers) || toArray(payload?.teachers);
  const pendingCourses = toArray(payload?.pendingCourses) || toArray(payload?.courses);

  return {
    stats: {
      totalUsers: toNumber(statsSource?.totalUsers),
      totalTeachers: toNumber(statsSource?.totalTeachers),
      totalStudents: toNumber(statsSource?.totalStudents),
      totalCourses: toNumber(statsSource?.totalCourses),
      pendingTeachers: toNumber(statsSource?.pendingTeachers),
      pendingCourses: toNumber(statsSource?.pendingCourses),
      revenue: toNumber(statsSource?.revenue),
    },
    pendingTeachers,
    pendingCourses,
  };
}

function StatCard({ title, value, icon, accent, subtitle }) {
  return (
    <Paper
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 4,
        border: "1px solid #e5e7eb",
        p: 2.25,
        background:
          "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(248,250,252,1) 100%)",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "0 auto 0 0",
          width: 4,
          backgroundColor: accent,
        },
      }}
    >
      <Stack direction="row" justifyContent="space-between" spacing={2}>
        <Box>
          <Typography sx={{ fontSize: 13, color: "#64748b", mb: 0.75 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 30, fontWeight: 800, color: "#0f172a", lineHeight: 1.1 }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#64748b", mt: 0.75 }}>
            {subtitle}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: 3,
            display: "grid",
            placeItems: "center",
            backgroundColor: accent,
            color: "#fff",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

function ActivityPanel({ title, items, emptyText, chipText, accent, getPrimary, getSecondary }) {
  return (
    <Paper
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 4,
        border: "1px solid #e5e7eb",
        overflow: "hidden",
        backgroundColor: "#fff",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ px: 2.5, py: 2.25, borderBottom: "1px solid #edf2f7" }}
      >
        <Box>
          <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#64748b", mt: 0.25 }}>
            Latest items waiting for admin action
          </Typography>
        </Box>
        <Chip
          label={chipText}
          size="small"
          sx={{
            backgroundColor: `${accent}14`,
            color: accent,
            fontWeight: 700,
          }}
        />
      </Stack>

      {items.length === 0 ? (
        <Box sx={{ px: 2.5, py: 6, textAlign: "center" }}>
          <Typography sx={{ color: "#64748b" }}>{emptyText}</Typography>
        </Box>
      ) : (
        <List disablePadding>
          {items.slice(0, 5).map((item, index) => (
            <Box key={item.id || item._id || item.email || item.title || index}>
              <ListItem sx={{ px: 2.5, py: 2 }}>
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: `${accent}14`,
                      color: accent,
                      fontWeight: 800,
                      borderRadius: 3,
                    }}
                  >
                    {getInitials(getPrimary(item))}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={getPrimary(item)}
                  primaryTypographyProps={{ fontWeight: 700, color: "#0f172a" }}
                  secondary={getSecondary(item)}
                />
                <Chip
                  label="Pending"
                  size="small"
                  sx={{
                    backgroundColor: "#fff7ed",
                    color: "#c2410c",
                    fontWeight: 700,
                  }}
                />
              </ListItem>
              {index !== Math.min(items.length, 5) - 1 && <Divider />}
            </Box>
          ))}
        </List>
      )}
    </Paper>
  );
}

function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboard, setDashboard] = useState({
    stats: {
      totalUsers: 0,
      totalTeachers: 0,
      totalStudents: 0,
      totalCourses: 0,
      pendingTeachers: 0,
      pendingCourses: 0,
      revenue: 0,
    },
    pendingTeachers: [],
    pendingCourses: [],
  });

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetchAdminDashboardData();
      setDashboard(normalizeDashboardResponse(response));
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = useMemo(() => dashboard?.stats || {}, [dashboard]);
  const teachers = useMemo(() => toArray(dashboard?.pendingTeachers), [dashboard]);
  const courses = useMemo(() => toArray(dashboard?.pendingCourses), [dashboard]);

  if (loading) {
    return (
      <Box sx={{ minHeight: 420, display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Stack spacing={2} alignItems="flex-start">
        <Alert severity="error" sx={{ width: "100%", borderRadius: 3 }}>
          {error}
        </Alert>
        <Button
          variant="contained"
          onClick={loadDashboard}
          startIcon={<RefreshRoundedIcon />}
          sx={{
            borderRadius: "999px",
            textTransform: "none",
            boxShadow: "none",
            backgroundColor: "#0a5d7d",
            "&:hover": {
              backgroundColor: "#084a63",
              boxShadow: "none",
            },
          }}
        >
          Retry
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 4,
          border: "1px solid #e5e7eb",
          background:
            "linear-gradient(135deg, rgba(10,93,125,0.08), rgba(29,78,216,0.05) 55%, rgba(255,255,255,1) 100%)",
        }}
      >
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
          spacing={2}
        >
          <Box>
            <Typography sx={{ fontSize: 13, color: "#64748b", mb: 0.75 }}>
              Admin {">"} Dashboard
            </Typography>
            <Typography sx={{ fontSize: 34, fontWeight: 800, color: "#0f172a" }}>
              Overview
            </Typography>
            <Typography sx={{ color: "#64748b", mt: 0.75 }}>
              Track users, approvals, and course activity from one workspace.
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <Chip
              icon={<TrendingUpRoundedIcon />}
              label={`${stats.pendingTeachers + stats.pendingCourses} items need review`}
              sx={{
                height: 40,
                fontWeight: 700,
                backgroundColor: "#fff",
                border: "1px solid #dbe4ec",
              }}
            />
            <Button
              variant="outlined"
              startIcon={<RefreshRoundedIcon />}
              onClick={loadDashboard}
              sx={{
                height: 40,
                borderRadius: "999px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          subtitle="All registered accounts"
          icon={<PeopleAltIcon />}
          accent="#0a5d7d"
        />
        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers}
          subtitle="Approved and pending teachers"
          icon={<SchoolIcon />}
          accent="#1d4ed8"
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          subtitle="Students enrolled in platform"
          icon={<PersonIcon />}
          accent="#15803d"
        />
        <StatCard
          title="Total Courses"
          value={stats.totalCourses}
          subtitle="Courses available in system"
          icon={<MenuBookIcon />}
          accent="#7c3aed"
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        <StatCard
          title="Pending Teachers"
          value={stats.pendingTeachers}
          subtitle="Waiting for profile review"
          icon={<HourglassEmptyIcon />}
          accent="#ea580c"
        />
        <StatCard
          title="Pending Courses"
          value={stats.pendingCourses}
          subtitle="Waiting for course approval"
          icon={<PendingActionsIcon />}
          accent="#d97706"
        />
        <StatCard
          title="Revenue"
          value={`$${stats.revenue}`}
          subtitle="Current tracked revenue"
          icon={<MonetizationOnIcon />}
          accent="#0891b2"
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "repeat(2, minmax(0, 1fr))" },
          gap: 2.5,
        }}
      >
        <ActivityPanel
          title="Pending Teachers"
          items={teachers}
          emptyText="No pending teachers."
          chipText={`${teachers.length} waiting`}
          accent="#1d4ed8"
          getPrimary={getTeacherName}
          getSecondary={(teacher) => teacher.email || "No email provided"}
        />
        <ActivityPanel
          title="Pending Courses"
          items={courses}
          emptyText="No pending courses."
          chipText={`${courses.length} waiting`}
          accent="#7c3aed"
          getPrimary={(course) => course.title || "Untitled Course"}
          getSecondary={(course) => `Instructor: ${getCourseInstructorName(course)}`}
        />
      </Box>
    </Stack>
  );
}

export default AdminDashboardPage;
