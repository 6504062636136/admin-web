import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import UserStatsCards from "../components/UserStatsCards";
import UserTable from "../components/UserTable";

const FILE_BASE_URL =
  import.meta.env.VITE_FILE_BASE_URL || "http://localhost:4000";

function unwrapUserPayload(payload) {
  let current = payload;
  for (let i = 0; i < 3; i += 1) {
    if (!current || typeof current !== "object") break;
    if (
      current?.data &&
      typeof current.data === "object" &&
      !Array.isArray(current.data)
    ) {
      current = current.data;
      continue;
    }
    if (
      current?.user &&
      typeof current.user === "object" &&
      !Array.isArray(current.user)
    ) {
      current = current.user;
      continue;
    }
    break;
  }
  return current || {};
}

function toTitleCase(value) {
  const text = String(value || "").trim();
  if (!text) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

function TeacherListPage() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    inactive: 0,
  });
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailUser, setDetailUser] = useState(null);

  const getFileUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${FILE_BASE_URL}${url}`;
  };

  const getInitials = (user) => {
    const fullName =
      user?.name || `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

    if (!fullName) return "U";

    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const getDisplayName = (user) => {
    return (
      user?.name ||
      `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
      "-"
    );
  };

  const fetchTeachers = async () => {
    try {
      const res = await api.get("/admin/users", {
        params: {
          role: "teacher",
          search,
        },
      });

      console.log("teacher list =", res.data);

      setUsers(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      console.error("Fetch teachers error:", error);
      setUsers([]);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/users/stats", {
        params: {
          role: "teacher",
        },
      });

      console.log("teacher stats =", res.data);

      setStats(res.data?.data || res.data);
    } catch (error) {
      console.error("Fetch teacher stats error:", error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [search]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setOpenDeleteDialog(true);
  };

  const handleCloseDelete = () => {
    setSelectedUser(null);
    setOpenDeleteDialog(false);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/users/${selectedUser.id || selectedUser._id}`);
      handleCloseDelete();
      fetchTeachers();
      fetchStats();
    } catch (error) {
      console.error("Delete teacher error:", error);
    }
  };

  const handleEdit = (user) => {
    navigate(`/teachers/edit/${user.id || user._id}`);
  };

  const handleOpenDetail = async (user) => {
    try {
      setDetailOpen(true);
      setDetailLoading(true);
      setDetailUser(null);

      const res = await api.get(`/admin/users/${user.id || user._id}`);
      console.log("teacher detail =", res.data);
      setDetailUser(unwrapUserPayload(res.data));
    } catch (error) {
      console.error("Fetch teacher detail error:", error);
      setDetailOpen(false);
      setDetailUser(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setDetailUser(null);
  };

  const handleAdd = () => {
    navigate("/teachers/add");
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#1f2937", mb: 2 }}>
        Teacher Management
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        sx={{ mb: 3 }}
      >
        <Button
          variant="contained"
          onClick={handleAdd}
          sx={{
            px: 3,
            py: 1,
            borderRadius: "999px",
            textTransform: "none",
            fontWeight: 700,
            backgroundColor: "#0a5d7d",
            boxShadow: "none",
            "&:hover": {
              backgroundColor: "#084a63",
              boxShadow: "none",
            },
          }}
        >
          Add new teacher
        </Button>

        <TextField
          placeholder="Search teacher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            minWidth: { xs: "100%", md: 320 },
            backgroundColor: "#fff",
          }}
        />
      </Stack>

      <UserStatsCards stats={stats} type="teacher" />

      <UserTable
        users={users}
        type="teacher"
        onView={handleOpenDetail}
        onEdit={handleEdit}
        onDelete={handleOpenDelete}
      />

      <Dialog open={openDeleteDialog} onClose={handleCloseDelete}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>คุณต้องการลบผู้ใช้นี้ใช่ไหม</Typography>
          <Typography sx={{ mt: 1, fontWeight: 700 }}>
            {selectedUser?.name ||
              `${selectedUser?.firstName || ""} ${selectedUser?.lastName || ""}`.trim() ||
              "-"}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDelete}>ยกเลิก</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            ยืนยัน
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={detailOpen}
        onClose={handleCloseDetail}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Teacher Details</DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
              <CircularProgress />
            </Box>
          ) : detailUser ? (
            <Stack spacing={3}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", md: "center" }}
              >
                <Avatar
                  src={getFileUrl(detailUser.photoUrl)}
                  alt={getDisplayName(detailUser)}
                  sx={{ width: 72, height: 72, fontSize: 28, fontWeight: 700 }}
                >
                  {getInitials(detailUser)}
                </Avatar>

                <Box>
                  <Typography sx={{ fontSize: 24, fontWeight: 800 }}>
                    {getDisplayName(detailUser)}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                    <Chip
                      label={toTitleCase(detailUser.role || "teacher")}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                    <Chip
                      label={toTitleCase(detailUser.status || "active")}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>
                </Box>
              </Stack>

              <Divider />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                  gap: 2,
                }}
              >
                <DetailItem label="Email" value={detailUser.email} />
                <DetailItem label="Phone" value={detailUser.phone} />
                <DetailItem label="Address" value={detailUser.address} />
                <DetailItem label="Date of Birth" value={detailUser.dateOfBirth} />
                <DetailItem label="Place of Birth" value={detailUser.placeOfBirth} />
                <DetailItem label="Subject" value={detailUser.subject} />
                <DetailItem label="University" value={detailUser.university} />
                <DetailItem label="Degree" value={detailUser.degree} />
                <DetailItem label="Start & End Date" value={detailUser.startEndDate} />
                <DetailItem label="City" value={detailUser.city} />
              </Box>

              <Divider />

              <Box>
                <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#111827", mb: 2 }}>
                  Teacher Documents
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                    gap: 2,
                  }}
                >
                  <DocumentItem
                    label="Degree Certificate"
                    url={detailUser.degreeCertificateUrl}
                    getFileUrl={getFileUrl}
                  />

                  <DocumentItem
                    label="Teaching License"
                    url={detailUser.teachingLicenseUrl}
                    getFileUrl={getFileUrl}
                  />

                  <DocumentItem
                    label="Transcript"
                    url={detailUser.transcriptUrl}
                    getFileUrl={getFileUrl}
                  />

                  <DocumentItem
                    label="Teacher Document"
                    url={detailUser.teacherDocumentUrl}
                    getFileUrl={getFileUrl}
                  />
                </Box>
              </Box>
            </Stack>
          ) : (
            <Typography sx={{ color: "#6b7280" }}>No details</Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDetail}>Close</Button>
          {detailUser && (
            <Button
              variant="contained"
              onClick={() => {
                handleCloseDetail();
                handleEdit(detailUser);
              }}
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
              Edit Teacher
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function DetailItem({ label, value }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 14, color: "#111827", fontWeight: 700 }}>
        {value || "-"}
      </Typography>
    </Box>
  );
}

function DocumentItem({ label, url, getFileUrl }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>
        {label}
      </Typography>

      {url ? (
        <Box sx={{ mt: 0.5 }}>
          <a
            href={getFileUrl(url)}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#0a5d7d",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            เปิดไฟล์
          </a>
        </Box>
      ) : (
        <Typography sx={{ fontSize: 14, color: "#111827", fontWeight: 700 }}>
          -
        </Typography>
      )}
    </Box>
  );
}

export default TeacherListPage;