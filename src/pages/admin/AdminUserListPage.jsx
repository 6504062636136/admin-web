import { useEffect, useMemo, useState } from "react";
import {
  Alert,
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
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import BorderColorRoundedIcon from "@mui/icons-material/BorderColorRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { fetchAdminUserById, fetchAdminUsers } from "../../services/adminUserService";

const FILE_BASE_URL =
  import.meta.env.VITE_FILE_BASE_URL || "http://localhost:4000";

const emptyAdminForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  status: "Active",
  role: "admin",
};

function AdminUserListPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [adminForm, setAdminForm] = useState(emptyAdminForm);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAdminUsers();
      setUsers(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchedRole = roleFilter === "all" || user.role === roleFilter;
      const matchedStatus = statusFilter === "all" || user.status === statusFilter;
      const text = keyword.trim().toLowerCase();
      const matchedSearch =
        !text ||
        user.name.toLowerCase().includes(text) ||
        user.email.toLowerCase().includes(text) ||
        String(user.raw?.phone || "").toLowerCase().includes(text);

      return matchedRole && matchedStatus && matchedSearch;
    });
  }, [users, roleFilter, statusFilter, keyword]);

  const stats = useMemo(() => {
    const total = users.length;
    const teachers = users.filter((user) => user.role === "teacher").length;
    const students = users.filter((user) => user.role === "student").length;
    const admins = users.filter((user) => user.role === "admin").length;
    const active = users.filter((user) => user.status === "active").length;
    const pending = users.filter((user) => user.status === "pending").length;

    return {
      total,
      teachers,
      students,
      admins,
      active,
      pending,
    };
  }, [users]);

  const handleOpenDetail = async (user) => {
    try {
      setDetailLoading(true);
      setDetailOpen(true);

      const detail = await fetchAdminUserById(user.id);
      setSelectedUser({
        ...detail.raw,
        ...detail,
      });
    } catch (err) {
      setToast({
        open: true,
        message: err?.response?.data?.message || "Failed to load user details.",
        severity: "error",
      });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedUser(null);
  };

  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    setDeleteOpen(false);
    setSelectedUser(null);
  };

  const handleDelete = async () => {
    try {
      setSaving(true);
      await api.delete(`/admin/users/${selectedUser.id || selectedUser._id}`);
      setToast({
        open: true,
        message: "User deleted successfully.",
        severity: "success",
      });
      handleCloseDelete();
      await loadUsers();
    } catch (err) {
      setToast({
        open: true,
        message: err?.response?.data?.message || "Failed to delete user.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (user) => {
    if (user.role === "teacher") {
      navigate(`/teachers/edit/${user.id}`);
      return;
    }

    if (user.role === "student") {
      navigate(`/students/edit/${user.id}`);
      return;
    }

    try {
      setSaving(false);
      const detail = await fetchAdminUserById(user.id);
      const raw = detail.raw || {};

      setSelectedUser({
        ...raw,
        ...detail,
      });
      setAdminForm({
        firstName: raw.firstName || "",
        lastName: raw.lastName || "",
        email: raw.email || "",
        phone: raw.phone || "",
        status: toStatusLabel(raw.status || detail.status || "active"),
        role: String(raw.role || detail.role || "admin").toLowerCase(),
      });
      setEditOpen(true);
    } catch (err) {
      setToast({
        open: true,
        message: err?.response?.data?.message || "Failed to load admin user.",
        severity: "error",
      });
    }
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setSelectedUser(null);
    setAdminForm(emptyAdminForm);
  };

  const handleAdminFormChange = (event) => {
    const { name, value } = event.target;
    setAdminForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveAdmin = async () => {
    try {
      setSaving(true);

      const payload = {
        firstName: adminForm.firstName,
        lastName: adminForm.lastName,
        name: `${adminForm.firstName} ${adminForm.lastName}`.trim(),
        email: adminForm.email,
        phone: adminForm.phone,
        role: adminForm.role,
        status: adminForm.status,
      };

      await api.put(`/admin/users/${selectedUser.id || selectedUser._id}`, payload);

      setToast({
        open: true,
        message: "Admin user updated successfully.",
        severity: "success",
      });
      handleCloseEdit();
      await loadUsers();
    } catch (err) {
      setToast({
        open: true,
        message: err?.response?.data?.message || "Failed to update admin user.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          mb: 2.5,
          p: 2.5,
          borderRadius: 4,
          border: "1px solid #e5e7eb",
          background:
            "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(249,251,252,1) 100%)",
        }}
      >
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
          spacing={2}
        >
          <Box>
            <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
              Admin {">"} User Management
            </Typography>
            <Typography sx={{ fontSize: 32, fontWeight: 800, color: "#111827" }}>
              All Users
            </Typography>
            <Typography sx={{ color: "#6b7280", mt: 1 }}>
              Manage teachers, students, and admins from one place.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ width: { xs: "100%", lg: "auto" } }}
          >
            <StatPill label="Total" value={stats.total} />
            <StatPill label="Active" value={stats.active} />
            <StatPill label="Pending" value={stats.pending} />
            <Button
              variant="outlined"
              startIcon={<RefreshRoundedIcon />}
              onClick={loadUsers}
              sx={{
                minHeight: 44,
                borderRadius: "999px",
                textTransform: "none",
                fontWeight: 700,
                px: 2.25,
                alignSelf: { xs: "stretch", sm: "center" },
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
          mb: 3,
        }}
      >
        <SummaryCard
          title="Total Users"
          value={stats.total}
          subtitle={`${filteredUsers.length} in current view`}
          icon={<GroupRoundedIcon />}
          accent="#0a5d7d"
        />
        <SummaryCard
          title="Teachers"
          value={stats.teachers}
          subtitle={`${stats.pending} waiting for action`}
          icon={<SchoolRoundedIcon />}
          accent="#1d4ed8"
        />
        <SummaryCard
          title="Students"
          value={stats.students}
          subtitle={`${stats.active} active accounts`}
          icon={<PersonRoundedIcon />}
          accent="#15803d"
        />
        <SummaryCard
          title="Admins"
          value={stats.admins}
          subtitle="Quick edit supported here"
          icon={<AdminPanelSettingsRoundedIcon />}
          accent="#9333ea"
        />
      </Box>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          p: 2.25,
          mb: 3,
          border: "1px solid #e5e7eb",
          backgroundColor: "#fbfcfe",
        }}
      >
        <Stack
          direction={{ xs: "column", xl: "row" }}
          spacing={1.5}
          alignItems={{ xs: "stretch", xl: "center" }}
        >
          <TextField
            label="Search user"
            placeholder="Search by name, email, or phone"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: <SearchRoundedIcon sx={{ color: "#94a3b8", mr: 1 }} />,
            }}
          />

          <TextField
            select
            label="Role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            sx={{ minWidth: { xs: "100%", xl: 180 } }}
          >
            <MenuItem value="all">All roles</MenuItem>
            <MenuItem value="teacher">Teacher</MenuItem>
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>

          <TextField
            select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: { xs: "100%", xl: 180 } }}
          >
            <MenuItem value="all">All status</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </TextField>

          <Box
            sx={{
              ml: { xl: "auto" },
              px: 1.5,
              py: 1.25,
              minWidth: { xs: "100%", xl: 180 },
              borderRadius: 3,
              border: "1px dashed #cbd5e1",
              backgroundColor: "#fff",
            }}
          >
            <Typography sx={{ fontSize: 12, color: "#64748b" }}>
              Current results
            </Typography>
            <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
              {filteredUsers.length} users
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {error && (
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Alert severity="error">{error}</Alert>
          <Box>
            <Button variant="outlined" onClick={loadUsers}>
              Retry
            </Button>
          </Box>
        </Stack>
      )}

      {loading ? (
        <Box sx={{ py: 8, display: "flex", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid #d7e2ea",
            minHeight: 520,
            maxHeight: 520,
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.04)",
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#0a5d7d" }}>
                <TableCell sx={headCellStyle}>User</TableCell>
                <TableCell sx={headCellStyle}>Role</TableCell>
                <TableCell sx={headCellStyle}>Contact</TableCell>
                <TableCell sx={headCellStyle}>Status</TableCell>
                <TableCell sx={headCellStyle}>Files</TableCell>
                <TableCell sx={headCellStyle} align="right">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography sx={{ fontWeight: 700, color: "#111827", mb: 1 }}>
                      No users found
                    </Typography>
                    <Typography sx={{ color: "#6b7280" }}>
                      Try changing the search or filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user, index) => (
                  <TableRow
                    key={user.id || user._id || index}
                    hover
                    sx={{
                      "&:nth-of-type(even)": { backgroundColor: "#fbfdff" },
                      "&:hover": { backgroundColor: "#f8fbff" },
                    }}
                  >
                    <TableCell sx={bodyCellStyle}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          src={getFileUrl(user.avatarUrl)}
                          alt={user.name}
                          sx={{
                            width: 44,
                            height: 44,
                            backgroundColor: "#dbeafe",
                            color: "#1d4ed8",
                            fontWeight: 700,
                          }}
                        >
                          {getInitials(user.name)}
                        </Avatar>

                        <Box>
                          <Typography sx={{ fontWeight: 700, color: "#111827" }}>
                            {user.name}
                          </Typography>
                          <Typography sx={{ fontSize: 13, color: "#6b7280" }}>
                            #{index + 1}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell sx={bodyCellStyle}>
                      <Chip
                        label={toTitleCase(user.role || "user")}
                        size="small"
                        sx={getRoleChipStyle(user.role)}
                      />
                    </TableCell>

                    <TableCell sx={bodyCellStyle}>
                      <Typography sx={{ fontSize: 13, color: "#111827" }}>
                        {user.email || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "#6b7280", mt: 0.4 }}>
                        {user.raw?.phone || "No phone number"}
                      </Typography>
                    </TableCell>

                    <TableCell sx={bodyCellStyle}>
                      <Chip
                        label={toTitleCase(user.status || "active")}
                        size="small"
                        sx={getStatusChipStyle(user.status)}
                      />
                    </TableCell>

                    <TableCell sx={bodyCellStyle}>
                      <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                        {user.documents?.length || 0} files
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: "#6b7280", mt: 0.4 }}>
                        {user.role === "teacher"
                          ? user.raw?.subject || "No subject"
                          : user.role === "student"
                            ? user.raw?.schoolName || "No school"
                            : "Admin account"}
                      </Typography>
                    </TableCell>

                    <TableCell sx={bodyCellStyle} align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Tooltip title="View details">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDetail(user)}
                            sx={iconButtonStyle("#1d4ed8", "#1e40af")}
                          >
                            <VisibilityRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip
                          title={
                            user.role === "admin"
                              ? "Quick edit admin"
                              : `Edit ${user.role || "user"}`
                          }
                        >
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(user)}
                            sx={iconButtonStyle("#0a5d7d", "#084a63")}
                          >
                            <BorderColorRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete user">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDelete(user)}
                            sx={iconButtonStyle("#ef4444", "#dc2626")}
                          >
                            <DeleteRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={detailOpen}
        onClose={handleCloseDetail}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>User Details</DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
              <CircularProgress />
            </Box>
          ) : selectedUser ? (
            <Stack spacing={3}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", md: "center" }}
              >
                <Avatar
                  src={getFileUrl(selectedUser.avatarUrl || selectedUser.photoUrl)}
                  alt={selectedUser.name}
                  sx={{ width: 72, height: 72, fontSize: 28, fontWeight: 700 }}
                >
                  {getInitials(selectedUser.name)}
                </Avatar>

                <Box>
                  <Typography sx={{ fontSize: 24, fontWeight: 800 }}>
                    {selectedUser.name}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                    <Chip
                      label={toTitleCase(selectedUser.role || "user")}
                      size="small"
                      sx={getRoleChipStyle(selectedUser.role)}
                    />
                    <Chip
                      label={toTitleCase(selectedUser.status || "active")}
                      size="small"
                      sx={getStatusChipStyle(selectedUser.status)}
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
                <DetailItem label="Email" value={selectedUser.email} />
                <DetailItem label="Phone" value={selectedUser.phone} />
                <DetailItem label="Address" value={selectedUser.address} />
                <DetailItem label="Date of Birth" value={selectedUser.dateOfBirth} />
                <DetailItem label="Place of Birth" value={selectedUser.placeOfBirth} />
                <DetailItem
                  label="Documents"
                  value={`${selectedUser.documents?.length || 0} uploaded file(s)`}
                />
                {selectedUser.role === "teacher" && (
                  <>
                    <DetailItem label="Subject" value={selectedUser.subject} />
                    <DetailItem label="University" value={selectedUser.university} />
                    <DetailItem label="Degree" value={selectedUser.degree} />
                    <DetailItem label="City" value={selectedUser.city} />
                  </>
                )}
                {selectedUser.role === "student" && (
                  <>
                    <DetailItem label="School Name" value={selectedUser.schoolName} />
                    <DetailItem label="Grade Level" value={selectedUser.gradeLevel} />
                    <DetailItem label="Program" value={selectedUser.program} />
                    <DetailItem label="Parent Name" value={selectedUser.parentName} />
                    <DetailItem label="Parent Phone" value={selectedUser.parentPhone} />
                  </>
                )}
              </Box>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDetail}>Close</Button>
          {selectedUser && (
            <Button
              variant="contained"
              onClick={() => {
                handleCloseDetail();
                handleEdit(selectedUser);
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
              Edit User
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={editOpen} onClose={handleCloseEdit} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 800 }}>Edit Admin User</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="First Name"
              name="firstName"
              value={adminForm.firstName}
              onChange={handleAdminFormChange}
              fullWidth
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={adminForm.lastName}
              onChange={handleAdminFormChange}
              fullWidth
            />
            <TextField
              label="Email"
              name="email"
              value={adminForm.email}
              onChange={handleAdminFormChange}
              type="email"
              fullWidth
            />
            <TextField
              label="Phone"
              name="phone"
              value={adminForm.phone}
              onChange={handleAdminFormChange}
              fullWidth
            />
            <TextField
              select
              label="Role"
              name="role"
              value={adminForm.role}
              onChange={handleAdminFormChange}
              fullWidth
            >
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
            <TextField
              select
              label="Status"
              name="status"
              value={adminForm.status}
              onChange={handleAdminFormChange}
              fullWidth
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Approved">Approved</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseEdit}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveAdmin}
            disabled={saving}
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
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={handleCloseDelete}>
        <DialogTitle sx={{ fontWeight: 800 }}>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#4b5563" }}>
            Delete this user account permanently?
          </Typography>
          <Typography sx={{ mt: 1.5, fontWeight: 700, color: "#111827" }}>
            {selectedUser?.name || "-"}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDelete}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={saving}
          >
            {saving ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function SummaryCard({ title, value, subtitle, icon, accent }) {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid #e5e7eb",
        p: 2.25,
        minHeight: 132,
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
          <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
            {value}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#6b7280", mt: 0.5 }}>
            {subtitle}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: 3,
            display: "grid",
            placeItems: "center",
            color: "#fff",
            backgroundColor: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

function StatPill({ label, value }) {
  return (
    <Box
      sx={{
        px: 1.75,
        py: 1.1,
        borderRadius: "999px",
        border: "1px solid #dbe3ea",
        backgroundColor: "#fff",
        minWidth: 92,
      }}
    >
      <Typography sx={{ fontSize: 11, color: "#64748b", lineHeight: 1.1 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a", mt: 0.25 }}>
        {value}
      </Typography>
    </Box>
  );
}

function DetailItem({ label, value }) {
  return (
    <Box
      sx={{
        borderRadius: 3,
        border: "1px solid #e5e7eb",
        p: 2,
        backgroundColor: "#f8fafc",
      }}
    >
      <Typography sx={{ fontSize: 12, color: "#6b7280", mb: 0.5 }}>
        {label}
      </Typography>
      <Typography sx={{ color: "#111827", fontWeight: 700 }}>
        {value || "-"}
      </Typography>
    </Box>
  );
}

function getFileUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${FILE_BASE_URL}${url}`;
}

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function toTitleCase(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!text) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function toStatusLabel(value) {
  const normalized = String(value || "").trim().toLowerCase();

  if (normalized === "approved") return "Approved";
  if (normalized === "rejected") return "Rejected";
  if (normalized === "inactive") return "Inactive";
  if (normalized === "pending") return "Pending";
  return "Active";
}

function getRoleChipStyle(role) {
  const normalized = String(role || "").toLowerCase();

  if (normalized === "teacher") {
    return {
      backgroundColor: "#dbeafe",
      color: "#1d4ed8",
      fontWeight: 700,
    };
  }

  if (normalized === "student") {
    return {
      backgroundColor: "#dcfce7",
      color: "#15803d",
      fontWeight: 700,
    };
  }

  return {
    backgroundColor: "#f3e8ff",
    color: "#7e22ce",
    fontWeight: 700,
  };
}

function getStatusChipStyle(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "active" || normalized === "approved") {
    return {
      backgroundColor: "#dcfce7",
      color: "#166534",
      fontWeight: 700,
    };
  }

  if (normalized === "pending") {
    return {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      fontWeight: 700,
    };
  }

  if (normalized === "rejected") {
    return {
      backgroundColor: "#fee2e2",
      color: "#b91c1c",
      fontWeight: 700,
    };
  }

  return {
    backgroundColor: "#e5e7eb",
    color: "#4b5563",
    fontWeight: 700,
  };
}

function iconButtonStyle(backgroundColor, hoverColor) {
  return {
    backgroundColor,
    color: "#fff",
    "&:hover": {
      backgroundColor: hoverColor,
    },
  };
}

const headCellStyle = {
  color: "#fff",
  fontWeight: 800,
  fontSize: 13,
  borderBottom: "none",
  backgroundColor: "#0a5d7d",
};

const bodyCellStyle = {
  fontSize: 13,
  color: "#374151",
  borderBottom: "1px solid #eef2f7",
};

export default AdminUserListPage;
