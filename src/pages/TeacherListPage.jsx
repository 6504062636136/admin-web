import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import UserStatsCards from "../components/UserStatsCards";
import UserTable from "../components/UserTable";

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
    </Box>
  );
}

export default TeacherListPage;