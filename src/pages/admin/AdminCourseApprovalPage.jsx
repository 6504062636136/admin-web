import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Snackbar, Alert, Typography, Chip } from "@mui/material";
import { fetchPendingCourses, approveCourse, rejectCourse } from "../../services/adminCourseService";

function AdminCourseApprovalPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [dialogMode, setDialogMode] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, msg: "", severity: "success" });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchPendingCourses();
      setCourses(data);
    } catch (err) {
      setSnackbar({ open: true, msg: "Failed to load pending courses", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleActionClick = (course, mode) => {
    setSelectedCourse(course);
    setDialogMode(mode);
  };

  const confirmAction = async () => {
    if (!selectedCourse) return;
    try {
      if (dialogMode === "approve") {
        await approveCourse(selectedCourse.id);
        setSnackbar({ open: true, msg: "Course Approved!", severity: "success" });
      } else {
        await rejectCourse(selectedCourse.id, "Rejected by admin");
        setSnackbar({ open: true, msg: "Course Rejected", severity: "success" });
      }
      loadData();
    } catch (error) {
      setSnackbar({ open: true, msg: `Failed to ${dialogMode} course`, severity: "error" });
    } finally {
      setDialogMode("");
      setSelectedCourse(null);
    }
  };

  const canApprove = (course) => course.sessionCount > 0;

  if (loading && courses.length === 0) return <Box sx={{ p: 4 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Pending Course Approvals
      </Typography>
      
      {courses.length === 0 && !loading && (
        <Paper sx={{ p: 3, mt: 2, textAlign: "center" }}>No pending courses found.</Paper>
      )}

      <Stack spacing={2} sx={{ mt: 3 }}>
        {courses.map(course => (
          <Paper key={course.id} sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6">{course.title}</Typography>
              <Typography color="text.secondary">Instructor: {course.instructorName}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip label={`Sessions: ${course.sessionCount}`} color={course.sessionCount > 0 ? "success" : "error"} size="small" />
                <Chip label={course.isFree ? "Free" : `฿${course.price}`} size="small" />
                <Chip label={course.category} variant="outlined" size="small" />
              </Stack>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button 
                variant="contained" 
                color="success" 
                disabled={!canApprove(course)} 
                onClick={() => handleActionClick(course, "approve")}
              >
                Approve
              </Button>
              <Button variant="outlined" color="error" onClick={() => handleActionClick(course, "reject")}>Reject</Button>
            </Stack>
          </Paper>
        ))}
      </Stack>

      <Dialog open={!!dialogMode} onClose={() => setDialogMode("")}>
        <DialogTitle>Confirm {dialogMode === "approve" ? "Approval" : "Rejection"}</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {dialogMode} <b>{selectedCourse?.title}</b>?
          </Typography>
          {dialogMode === "approve" && selectedCourse?.sessionCount === 0 && (
             <Typography color="error" sx={{ mt: 2 }}>
               Warning: This course has zero sessions configured!
             </Typography>
          )}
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

export default AdminCourseApprovalPage;
