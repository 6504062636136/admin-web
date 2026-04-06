import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import BorderColorRoundedIcon from "@mui/icons-material/BorderColorRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import api from "../api/axios";
import { resolveFileUrl } from "../utils/fileUrl";

const emptyForm = {
  name: "",
  email: "",
  role: "teacher",
  subject: "",
  status: "Active",
  photoUrl: "",
};

function Users() {
  const [users, setUsers] = useState([]);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const [formData, setFormData] = useState(emptyForm);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (error) {
      console.error("Fetch users error:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const teacherStats = useMemo(() => {
    const total = users.length;
    const activeNow = users.filter(
      (user) => (user.status || "").toLowerCase() === "active"
    ).length;
    const newRequests = users.filter(
      (user) => (user.status || "").toLowerCase() === "pending"
    ).length;

    return {
      total,
      activeNow,
      newRequests,
    };
  }, [users]);

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOpenAdd = () => {
    setFormData(emptyForm);
    setOpenAddDialog(true);
  };

  const handleCloseAdd = () => {
    setOpenAddDialog(false);
    setFormData(emptyForm);
  };

  const handleAddUser = async () => {
    try {
      await api.post("/admin/users", formData);
      handleCloseAdd();
      fetchUsers();
    } catch (error) {
      console.error("Add user error:", error);
    }
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "teacher",
      subject: user.subject || "",
      status: user.status || "Active",
      photoUrl: user.photoUrl || "",
    });
    setOpenEditDialog(true);
  };

  const handleCloseEdit = () => {
    setOpenEditDialog(false);
    setSelectedUser(null);
    setFormData(emptyForm);
  };

  const handleEditUser = async () => {
    try {
      await api.put(`/admin/users/${selectedUser.id}`, formData);
      handleCloseEdit();
      fetchUsers();
    } catch (error) {
      console.error("Edit user error:", error);
    }
  };

  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setOpenDeleteDialog(true);
  };

  const handleCloseDelete = () => {
    setOpenDeleteDialog(false);
    setSelectedUser(null);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/users/${selectedUser.id}`);
      handleCloseDelete();
      fetchUsers();
    } catch (error) {
      console.error("Delete user error:", error);
    }
  };

  const getStatusColor = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "active") {
      return {
        backgroundColor: "#22c55e",
        color: "#fff",
      };
    }

    if (value === "pending") {
      return {
        backgroundColor: "#f59e0b",
        color: "#fff",
      };
    }

    if (value === "inactive") {
      return {
        backgroundColor: "#9ca3af",
        color: "#fff",
      };
    }

    return {
      backgroundColor: "#22c55e",
      color: "#fff",
    };
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#1f2937", mb: 2 }}>
        Teacher Management
      </Typography>

      <Button
        variant="contained"
        onClick={handleOpenAdd}
        sx={{
          mb: 3,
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

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 3 }}>
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 2,
            p: 2,
            minWidth: 170,
          }}
        >
          <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
            Total Teachers
          </Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
            {teacherStats.total}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 2,
            p: 2,
            minWidth: 170,
          }}
        >
          <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
            Active Now
          </Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
            {teacherStats.activeNow}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 2,
            p: 2,
            minWidth: 170,
          }}
        >
          <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
            New Requests
          </Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
            {teacherStats.newRequests}
          </Typography>
        </Paper>
      </Stack>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          border: "2px solid #1d8cf8",
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#0a5d7d" }}>
              <TableCell sx={headCellStyle}>ID</TableCell>
              <TableCell sx={headCellStyle}>Photo</TableCell>
              <TableCell sx={headCellStyle}>Name</TableCell>
              <TableCell sx={headCellStyle}>Subject</TableCell>
              <TableCell sx={headCellStyle}>Email</TableCell>
              <TableCell sx={headCellStyle}>Status</TableCell>
              <TableCell sx={headCellStyle}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {users.length > 0 ? (
              users.map((user, index) => (
                <TableRow
                  key={user.id}
                  hover
                  sx={{
                    "&:nth-of-type(even)": {
                      backgroundColor: "#fbfdff",
                    },
                  }}
                >
                  <TableCell sx={bodyCellStyle}>{index + 1}</TableCell>

                  <TableCell sx={bodyCellStyle}>
                    {user.photoUrl ? (
                      <Avatar
                        src={resolveFileUrl(user.photoUrl)}
                        alt={user.name || "User"}
                        sx={{ width: 38, height: 38 }}
                      />
                    ) : (
                      <Avatar
                        sx={{
                          width: 38,
                          height: 38,
                          fontSize: 14,
                          fontWeight: 700,
                          backgroundColor: "#dbeafe",
                          color: "#1d4ed8",
                        }}
                      >
                        {getInitials(user.name)}
                      </Avatar>
                    )}
                  </TableCell>

                  <TableCell sx={bodyCellStyle}>
                    <Typography sx={{ fontWeight: 700, color: "#111827", fontSize: 13 }}>
                      {user.name || "-"}
                    </Typography>
                  </TableCell>

                  <TableCell sx={bodyCellStyle}>
                    <Typography sx={{ fontSize: 13 }}>{user.subject || "-"}</Typography>
                  </TableCell>

                  <TableCell sx={bodyCellStyle}>
                    <Typography sx={{ fontSize: 13 }}>{user.email || "-"}</Typography>
                  </TableCell>

                  <TableCell sx={bodyCellStyle}>
                    <Chip
                      label={user.status || "Active"}
                      size="small"
                      sx={{
                        ...getStatusColor(user.status),
                        fontWeight: 700,
                        minWidth: 72,
                      }}
                    />
                  </TableCell>

                  <TableCell sx={bodyCellStyle}>
                    <Stack direction="row" spacing={1}>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenEdit(user)}
                        sx={{
                          backgroundColor: "#0a5d7d",
                          color: "#fff",
                          "&:hover": { backgroundColor: "#084a63" },
                        }}
                      >
                        <BorderColorRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>

                      <IconButton
                        size="small"
                        onClick={() => handleOpenDelete(user)}
                        sx={{
                          backgroundColor: "#ef4444",
                          color: "#fff",
                          "&:hover": { backgroundColor: "#dc2626" },
                        }}
                      >
                        <DeleteRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openAddDialog} onClose={handleCloseAdd} fullWidth maxWidth="sm">
        <DialogTitle>Add New Teacher</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" name="name" value={formData.name} onChange={handleChange} fullWidth />
            <TextField label="Email" name="email" value={formData.email} onChange={handleChange} fullWidth />
            <TextField label="Subject" name="subject" value={formData.subject} onChange={handleChange} fullWidth />
            <TextField label="Photo URL" name="photoUrl" value={formData.photoUrl} onChange={handleChange} fullWidth />
            <TextField select label="Role" name="role" value={formData.role} onChange={handleChange} fullWidth>
              <MenuItem value="teacher">teacher</MenuItem>
              <MenuItem value="student">student</MenuItem>
              <MenuItem value="admin">admin</MenuItem>
            </TextField>
            <TextField select label="Status" name="status" value={formData.status} onChange={handleChange} fullWidth>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseAdd}>Cancel</Button>
          <Button variant="contained" onClick={handleAddUser}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEditDialog} onClose={handleCloseEdit} fullWidth maxWidth="sm">
        <DialogTitle>Edit Teacher</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" name="name" value={formData.name} onChange={handleChange} fullWidth />
            <TextField label="Email" name="email" value={formData.email} onChange={handleChange} fullWidth />
            <TextField label="Subject" name="subject" value={formData.subject} onChange={handleChange} fullWidth />
            <TextField label="Photo URL" name="photoUrl" value={formData.photoUrl} onChange={handleChange} fullWidth />
            <TextField select label="Role" name="role" value={formData.role} onChange={handleChange} fullWidth>
              <MenuItem value="teacher">teacher</MenuItem>
              <MenuItem value="student">student</MenuItem>
              <MenuItem value="admin">admin</MenuItem>
            </TextField>
            <TextField select label="Status" name="status" value={formData.status} onChange={handleChange} fullWidth>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseEdit}>Cancel</Button>
          <Button variant="contained" onClick={handleEditUser}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDeleteDialog} onClose={handleCloseDelete}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            คุณต้องการลบผู้ใช้นี้ใช่ไหม
          </Typography>
          <Typography sx={{ mt: 1, fontWeight: 700 }}>
            {selectedUser?.name || "-"}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDelete}>ยกเลิก</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            ยืนยัน
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

const headCellStyle = {
  color: "#ffffff",
  fontWeight: 800,
  fontSize: 13,
  borderBottom: "none",
};

const bodyCellStyle = {
  fontSize: 13,
  color: "#374151",
  borderBottom: "1px solid #eef2f7",
};

export default Users;
