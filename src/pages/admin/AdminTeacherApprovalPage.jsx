import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Snackbar, Alert, Typography } from "@mui/material";
import { fetchPendingTeachers, approveTeacher, rejectTeacher } from "../../services/adminUserService";

function AdminTeacherApprovalPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogMode, setDialogMode] = useState(""); // 'approve' | 'reject'
  const [snackbar, setSnackbar] = useState({ open: false, msg: "", severity: "success" });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchPendingTeachers();
      setTeachers(data);
    } catch (err) {
      setSnackbar({ open: true, msg: "Failed to load pending teachers", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleActionClick = (user, mode) => {
    setSelectedUser(user);
    setDialogMode(mode);
  };

  const confirmAction = async () => {
    if (!selectedUser) return;
    try {
      if (dialogMode === "approve") {
        await approveTeacher(selectedUser.id);
        setSnackbar({ open: true, msg: "Teacher Approved!", severity: "success" });
      } else {
        await rejectTeacher(selectedUser.id, "Rejected by admin");
        setSnackbar({ open: true, msg: "Teacher Rejected", severity: "success" });
      }
      loadData();
    } catch (error) {
      setSnackbar({ open: true, msg: `Failed to ${dialogMode} teacher`, severity: "error" });
    } finally {
      setDialogMode("");
      setSelectedUser(null);
    }
  };

  if (loading && teachers.length === 0) return <Box sx={{ p: 4 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Pending Teacher Approvals
      </Typography>
      
      {teachers.length === 0 && !loading && (
        <Paper sx={{ p: 3, mt: 2, textAlign: "center" }}>No pending teachers found.</Paper>
      )}

      <Stack spacing={2} sx={{ mt: 3 }}>
        {teachers.map(teacher => (
          <Paper key={teacher.id} sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">{teacher.name}</Typography>
              <Typography color="text.secondary">{teacher.email}</Typography>
              {teacher.documentUrl && (
                <Typography variant="body2">
                  <a href={teacher.documentUrl} target="_blank" rel="noreferrer">View Resume/Document</a>
                </Typography>
              )}
            </Box>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" color="success" onClick={() => handleActionClick(teacher, "approve")}>Approve</Button>
              <Button variant="outlined" color="error" onClick={() => handleActionClick(teacher, "reject")}>Reject</Button>
            </Stack>
          </Paper>
        ))}
      </Stack>

      <Dialog open={!!dialogMode} onClose={() => setDialogMode("")}>
        <DialogTitle>Confirm {dialogMode === "approve" ? "Approval" : "Rejection"}</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {dialogMode} <b>{selectedUser?.name}</b>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogMode("")}>Cancel</Button>
          <Button variant="contained" color={dialogMode === "approve" ? "success" : "error"} onClick={confirmAction}>
            Confirm {dialogMode}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

export default AdminTeacherApprovalPage;
