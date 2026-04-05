import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import ConfirmActionDialog from "../../components/common/ConfirmActionDialog";
import { fetchAdminUserById, fetchPendingTeachers, updateTeacherApprovalStatus } from "../../services/adminUserService";

const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL || "http://localhost:4000";

function resolveFileUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${FILE_BASE_URL}${url}`;
}

function getFileName(url) {
  try {
    const normalized = String(url || "");
    const withoutQuery = normalized.split("?")[0];
    const parts = withoutQuery.split("/").filter(Boolean);
    return parts[parts.length - 1] || "document";
  } catch {
    return "document";
  }
}

function AdminTeacherApprovalPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [confirmState, setConfirmState] = useState({ open: false, user: null, action: "" });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [detailState, setDetailState] = useState({
    open: false,
    loading: false,
    error: "",
    teacher: null,
  });

  const loadPendingTeachers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchPendingTeachers();
      setTeachers(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load pending teachers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingTeachers();
  }, []);

  const handleOpenConfirm = (user, action) => {
    setConfirmState({ open: true, user, action });
  };

  const handleOpenDetail = async (teacher) => {
    const id = teacher?.id;
    if (!id) return;

    setDetailState({
      open: true,
      loading: true,
      error: "",
      teacher: null,
    });

    try {
      const fullTeacher = await fetchAdminUserById(id);
      setDetailState({
        open: true,
        loading: false,
        error: "",
        teacher: fullTeacher,
      });
    } catch (err) {
      setDetailState({
        open: true,
        loading: false,
        error: err?.response?.data?.message || "Failed to load teacher detail.",
        teacher: null,
      });
    }
  };

  const handleCloseDetail = () => {
    setDetailState({ open: false, loading: false, error: "", teacher: null });
  };

  const handleSubmitAction = async () => {
    try {
      setSubmitLoading(true);
      const nextStatus = confirmState.action === "approve" ? "approved" : "rejected";
      await updateTeacherApprovalStatus(confirmState.user?.id, nextStatus);
      setSnackbar({
        open: true,
        message: `Teacher ${nextStatus} successfully.`,
        severity: "success",
      });
      setConfirmState({ open: false, user: null, action: "" });
      await loadPendingTeachers();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to submit approval action.",
        severity: "error",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={700}>
        Teacher Approval
      </Typography>

      {error && (
        <Stack spacing={1}>
          <Alert severity="error">{error}</Alert>
          <Button onClick={loadPendingTeachers} variant="outlined">
            Retry
          </Button>
        </Stack>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      ) : teachers.length === 0 ? (
        <Alert severity="info">No pending teacher requests.</Alert>
      ) : (
        teachers.map((teacher) => (
          <Card key={teacher.id}>
            <CardContent>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                spacing={2}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar src={teacher.avatarUrl}>{teacher.name?.[0]}</Avatar>
                  <Box>
                    <Typography fontWeight={700}>{teacher.name}</Typography>
                    <Typography variant="body2">{teacher.email}</Typography>

                    <Stack direction="row" spacing={1} mt={1}>
                      <Chip label={teacher.role || "teacher"} size="small" />
                      <Chip label={teacher.status || "pending"} size="small" color="warning" />
                    </Stack>

                    {Array.isArray(teacher.documents) && teacher.documents.length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        Documents: {teacher.documents.length}
                      </Typography>
                    )}
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    disabled={submitLoading}
                    onClick={() => handleOpenDetail(teacher)}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    disabled={submitLoading}
                    onClick={() => handleOpenConfirm(teacher, "approve")}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    disabled={submitLoading}
                    onClick={() => handleOpenConfirm(teacher, "reject")}
                  >
                    Reject
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}

      <ConfirmActionDialog
        open={confirmState.open}
        title={`${confirmState.action === "approve" ? "Approve" : "Reject"} Teacher`}
        description={`Confirm to ${confirmState.action} ${confirmState.user?.name || "this teacher"}?`}
        confirmLabel={confirmState.action === "approve" ? "Approve" : "Reject"}
        confirmColor={confirmState.action === "approve" ? "success" : "error"}
        loading={submitLoading}
        onClose={() => setConfirmState({ open: false, user: null, action: "" })}
        onConfirm={handleSubmitAction}
      />

      <Dialog open={detailState.open} onClose={handleCloseDetail} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 800 }}>Teacher Request Detail</DialogTitle>
        <DialogContent dividers>
          {detailState.loading ? (
            <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
              <CircularProgress />
            </Box>
          ) : detailState.error ? (
            <Alert severity="error">{detailState.error}</Alert>
          ) : detailState.teacher ? (
            <Stack spacing={2.5}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", md: "center" }}
              >
                <Avatar
                  src={resolveFileUrl(detailState.teacher.avatarUrl)}
                  sx={{ width: 72, height: 72, fontSize: 28, fontWeight: 700 }}
                >
                  {detailState.teacher.name?.[0]}
                </Avatar>

                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontSize: 22, fontWeight: 800 }}>
                    {detailState.teacher.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {detailState.teacher.email}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                    <Chip label={detailState.teacher.role || "teacher"} size="small" />
                    <Chip
                      label={detailState.teacher.status || "pending"}
                      size="small"
                      color="warning"
                    />
                  </Stack>
                </Box>
              </Stack>

              <Divider />

              <Box>
                <Typography sx={{ fontWeight: 800, mb: 1 }}>Documents</Typography>
                {Array.isArray(detailState.teacher.documentItems) &&
                detailState.teacher.documentItems.length > 0 ? (
                  <Stack spacing={1}>
                    {detailState.teacher.documentItems.map((doc) => {
                      const href = resolveFileUrl(doc.url);
                      return (
                        <Box
                          key={doc.key}
                          sx={{
                            p: 1.5,
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            backgroundColor: "#f8fafc",
                          }}
                        >
                          <Stack
                            direction={{ xs: "column", md: "row" }}
                            spacing={1}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", md: "center" }}
                          >
                            <Box>
                              <Typography sx={{ fontWeight: 800 }}>{doc.label}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {getFileName(href)}
                              </Typography>
                            </Box>

                            <Button
                              component="a"
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              variant="contained"
                              sx={{ textTransform: "none" }}
                            >
                              Open
                            </Button>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                ) : (
                  <Alert severity="info">No documents attached.</Alert>
                )}
              </Box>
            </Stack>
          ) : (
            <Typography sx={{ color: "#6b7280" }}>No details</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDetail}>Close</Button>
          {detailState.teacher?.id && (
            <Button
              variant="outlined"
              onClick={() => {
                handleCloseDetail();
                navigate(`/teachers/edit/${detailState.teacher.id}`);
              }}
              sx={{ textTransform: "none" }}
            >
              Edit Teacher
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}

export default AdminTeacherApprovalPage;
