import { Box, Typography } from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import RateReviewRoundedIcon from "@mui/icons-material/RateReviewRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { Link, useLocation } from "react-router-dom";

function AdminLayout({ children }) {
  const location = useLocation();

  const menuItems = [
    { label: "Overview", path: "/admin/dashboard", icon: <DashboardRoundedIcon fontSize="small" /> },
    { label: "Teacher Approvals", path: "/admin/approvals/teachers", icon: <CheckCircleRoundedIcon fontSize="small" /> },
    { label: "Course Approvals", path: "/admin/approvals/courses", icon: <CheckCircleRoundedIcon fontSize="small" /> },
    { label: "All Courses", path: "/courses", icon: <MenuBookRoundedIcon fontSize="small" /> },
    { label: "All Teachers", path: "/teachers", icon: <SchoolRoundedIcon fontSize="small" /> },
    { label: "All Students", path: "/students", icon: <PersonRoundedIcon fontSize="small" /> },
    { label: "Assessments", path: "/assessments", icon: <AssignmentRoundedIcon fontSize="small" /> },
    { label: "Class Schedule", path: "/schedule", icon: <EventNoteRoundedIcon fontSize="small" /> },
    { label: "Review & Feedback", path: "/reviews", icon: <RateReviewRoundedIcon fontSize="small" /> },
    { label: "Reports & Analytics", path: "/reports", icon: <BarChartRoundedIcon fontSize="small" /> },
    { label: "System Setting", path: "/settings", icon: <SettingsRoundedIcon fontSize="small" /> },
  ];

  const isActivePath = (path) => location.pathname === path;

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#edf1f5", p: 2 }}>
      <Box
        sx={{
          display: "flex",
          minHeight: "calc(100vh - 32px)",
          borderRadius: "18px",
          overflow: "hidden",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          backgroundColor: "#ffffff",
        }}
      >
        <Box
          sx={{
            width: 260,
            background: "linear-gradient(180deg, #083b55 0%, #0a5d7d 100%)",
            color: "white",
            px: 3,
            py: 3,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              letterSpacing: 0.5,
              mb: 4,
            }}
          >
            InteractEDU
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 3 }}>
            <DashboardRoundedIcon />
            <Typography sx={{ fontWeight: 800, fontSize: 28 }}>DashBoard</Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
            {menuItems.map((item) => {
              const active = isActivePath(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{ textDecoration: "none" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                      px: 2,
                      py: 1.25,
                      borderRadius: "999px",
                      color: active ? "#0a5d7d" : "rgba(255,255,255,0.92)",
                      backgroundColor: active ? "#f4f7fa" : "transparent",
                      fontWeight: active ? 700 : 500,
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: active ? "#f4f7fa" : "rgba(255,255,255,0.08)",
                      },
                    }}
                  >
                    {item.icon}
                    <Typography sx={{ fontSize: 14 }}>{item.label}</Typography>
                  </Box>
                </Link>
              );
            })}
          </Box>
        </Box>

        <Box sx={{ flex: 1, backgroundColor: "#f7f8fb", p: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 2,
              mb: 2,
            }}
          >
            <NotificationsNoneRoundedIcon sx={{ color: "#6b7280" }} />
            <AccountCircleRoundedIcon sx={{ color: "#5b61ff", fontSize: 32 }} />
          </Box>

          <Box
            sx={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              p: 3,
              minHeight: "calc(100vh - 120px)",
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default AdminLayout;