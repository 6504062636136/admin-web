import { Avatar, Box, Button, Chip, Stack, Typography } from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import ChecklistRoundedIcon from "@mui/icons-material/ChecklistRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getStoredAdminUser, isAdminRole } from "../services/adminService";

function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const adminUser = getStoredAdminUser();

  const menuItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: <DashboardRoundedIcon fontSize="small" />,
    },
    {
      label: "Teacher Approvals",
      path: "/admin/teachers/approvals",
      icon: <HowToRegRoundedIcon fontSize="small" />,
    },
    {
      label: "Course Approvals",
      path: "/admin/courses/approvals",
      icon: <ChecklistRoundedIcon fontSize="small" />,
    },
    {
      label: "Users",
      path: "/admin/users",
      icon: <PersonRoundedIcon fontSize="small" />,
    },
    {
      label: "Courses",
      path: "/admin/courses",
      icon: <MenuBookRoundedIcon fontSize="small" />,
    },
    {
      label: "Teachers",
      path: "/teachers",
      icon: <SchoolRoundedIcon fontSize="small" />,
    },
  ];

  const isActivePath = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin/login", { replace: true });
  };

  if (!isAdminRole(adminUser)) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "280px minmax(0, 1fr)" },
        height: "100vh",
        overflow: "hidden",
        background:
          "linear-gradient(180deg, rgba(7,48,71,1) 0%, rgba(9,72,103,1) 100%)",
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          px: 2.5,
          py: 3,
          color: "#fff",
          borderRight: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Box>
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 3 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                backgroundColor: "rgba(255,255,255,0.14)",
              }}
            >
              <SpaceDashboardRoundedIcon />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
                InteractEDU
              </Typography>
              <Typography sx={{ fontSize: 12, opacity: 0.72 }}>
                Admin workspace
              </Typography>
            </Box>
          </Stack>

          <Box
            sx={{
              p: 2,
              borderRadius: 4,
              mb: 2.5,
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>
              {adminUser?.name || "Admin"}
            </Typography>
            <Typography sx={{ fontSize: 13, opacity: 0.75, mt: 0.5 }}>
              {adminUser?.email || "admin@interactedu.com"}
            </Typography>
            <Chip
              label="Administrator"
              size="small"
              sx={{
                mt: 1.5,
                color: "#dbeafe",
                backgroundColor: "rgba(219,234,254,0.12)",
                fontWeight: 700,
              }}
            />
          </Box>

          <Stack spacing={0.75}>
            {menuItems.map((item) => {
              const active = isActivePath(item.path);

              return (
                <Link key={item.path} to={item.path} style={{ textDecoration: "none" }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                      px: 1.75,
                      py: 1.3,
                      borderRadius: 3,
                      color: active ? "#0f2942" : "rgba(255,255,255,0.88)",
                      backgroundColor: active ? "#ffffff" : "transparent",
                      boxShadow: active ? "0 12px 24px rgba(3, 18, 26, 0.16)" : "none",
                      fontWeight: active ? 700 : 500,
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: active ? "#ffffff" : "rgba(255,255,255,0.08)",
                      },
                    }}
                  >
                    {item.icon}
                    <Typography sx={{ fontSize: 14 }}>{item.label}</Typography>
                  </Box>
                </Link>
              );
            })}
          </Stack>
        </Box>

        <Button
          onClick={handleLogout}
          startIcon={<LogoutRoundedIcon />}
          sx={{
            alignSelf: "flex-start",
            color: "#fff",
            textTransform: "none",
            borderRadius: "999px",
            px: 1.5,
            "&:hover": {
              backgroundColor: "rgba(255,255,255,0.08)",
            },
          }}
        >
          Logout
        </Button>
      </Box>

      <Box
        sx={{
          minWidth: 0,
          height: "100vh",
          p: { xs: 1.25, sm: 2, md: 2.5 },
          background:
            "linear-gradient(180deg, rgba(245,249,252,0.98) 0%, rgba(237,243,248,0.98) 100%)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            borderRadius: { xs: 4, md: 5 },
            overflow: "hidden",
            border: "1px solid rgba(148,163,184,0.18)",
            backgroundColor: "rgba(255,255,255,0.82)",
            boxShadow: "0 20px 45px rgba(15, 23, 42, 0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Box
            sx={{
              px: { xs: 2, md: 3 },
              py: 2,
              borderBottom: "1px solid #e5edf4",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.9) 100%)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography sx={{ fontSize: 12, color: "#64748b", mb: 0.5 }}>
                  Admin Console
                </Typography>
                <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
                  {menuItems.find((item) => isActivePath(item.path))?.label || "Workspace"}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.25} alignItems="center">
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "999px",
                    display: "grid",
                    placeItems: "center",
                    color: "#64748b",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <NotificationsNoneRoundedIcon sx={{ fontSize: 21 }} />
                </Box>
                <Avatar
                  sx={{
                    width: 42,
                    height: 42,
                    backgroundColor: "#0a5d7d",
                    fontWeight: 800,
                  }}
                >
                  {(adminUser?.name || adminUser?.email || "A").charAt(0).toUpperCase()}
                </Avatar>
              </Stack>
            </Stack>
          </Box>

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              px: { xs: 1.5, md: 2.5 },
              py: { xs: 1.5, md: 2.5 },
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
