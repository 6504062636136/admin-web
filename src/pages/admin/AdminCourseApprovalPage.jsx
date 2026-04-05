import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import ConfirmActionDialog from "../../components/common/ConfirmActionDialog";
import { fetchPendingCourses, updateCourseApprovalStatus } from "../../services/adminCourseService";

function AdminCourseApprovalPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [courses, setCourses] = useState([]);
  const [confirmState, setConfirmState] = useState({ open: false, course: null, action: "" });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const loadPendingCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchPendingCourses();
      setCourses(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load pending courses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingCourses();
  }, []);

  const handleSubmitAction = async () => {
    try {
      setSubmitLoading(true);
      const nextStatus = confirmState.action === "approve" ? "approved" : "rejected";
      await updateCourseApprovalStatus(confirmState.course?.id, nextStatus);
      setSnackbar({ open: true, message: `Course ${nextStatus} successfully.`, severity: "success" });
      setConfirmState({ open: false, course: null, action: "" });
      await loadPendingCourses();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to submit course action.",
        severity: "error",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={700}>Course Approval</Typography>

      {error && (
        <Stack spacing={1}>
          <Alert severity="error">{error}</Alert>
          <Button onClick={loadPendingCourses} variant="outlined">Retry</Button>
        </Stack>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress /></Box>
      ) : courses.length === 0 ? (
        <Alert severity="info">No pending courses.</Alert>
      ) : (
        courses.map((course) => {
          const disableApprove = Number(course.sessionCount || 0) <= 0;

          return (
            <Card key={course.id}>
              <CardContent>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography fontWeight={700}>{course.title}</Typography>
                    <Typography variant="body2">Instructor: {course.instructorName}</Typography>
                    <Typography variant="body2">
                      Category: {course.category} | Level: {course.level} | Sessions: {course.sessionCount}
                    </Typography>
                    <Stack direction="row" spacing={1} mt={1}>
                      <Chip label={course.status} size="small" color="warning" />
                      <Chip label={`฿${course.price}`} size="small" variant="outlined" />
                    </Stack>
                    {disableApprove && (
                      <Alert sx={{ mt: 1 }} severity="warning">
                        This course has no sessions. Approve action is disabled.
                      </Alert>
                    )}
                  </Box>

                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="outlined"
                      onClick={() => navigate(`/admin/courses/approvals/${course.id}`)}
                    >
                      ดูรายละเอียด
                    </Button>
                    <Button
                      variant="contained"
                      color="success"
                      disabled={submitLoading || disableApprove}
                      onClick={() => setConfirmState({ open: true, course, action: "approve" })}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      disabled={submitLoading}
                      onClick={() => setConfirmState({ open: true, course, action: "reject" })}
                    >
                      Reject
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          );
        })
      )}

      <ConfirmActionDialog
        open={confirmState.open}
        title={`${confirmState.action === "approve" ? "Approve" : "Reject"} Course`}
        description={`Confirm to ${confirmState.action} ${confirmState.course?.title || "this course"}?`}
        confirmLabel={confirmState.action === "approve" ? "Approve" : "Reject"}
        confirmColor={confirmState.action === "approve" ? "success" : "error"}
        loading={submitLoading}
        onClose={() => setConfirmState({ open: false, course: null, action: "" })}
        onConfirm={handleSubmitAction}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Stack>
  );
}

export default AdminCourseApprovalPage;
