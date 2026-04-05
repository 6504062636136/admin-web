import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import ViewModuleRoundedIcon from "@mui/icons-material/ViewModuleRounded";
import ConfirmActionDialog from "../../components/common/ConfirmActionDialog";
import { fetchAdminCourseById, updateCourseApprovalStatus } from "../../services/adminCourseService";

function AdminCourseApprovalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [course, setCourse] = useState(null);
  const [confirmState, setConfirmState] = useState({ open: false, action: "" });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAdminCourseById(id);
      setCourse({
        ...data.raw,
        ...data,
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load course detail.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const handleSubmitAction = async () => {
    try {
      setSubmitLoading(true);
      const nextStatus = confirmState.action === "approve" ? "approved" : "rejected";
      await updateCourseApprovalStatus(id, nextStatus);
      setSnackbar({
        open: true,
        message: `Course ${nextStatus} successfully.`,
        severity: "success",
      });
      setConfirmState({ open: false, action: "" });
      await loadCourse();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Failed to submit action.",
        severity: "error",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const disableApprove = Number(course?.sessionCount || course?.curriculum?.length || 0) <= 0;

  const overviewItems = useMemo(
    () => [
      {
        label: "Instructor",
        value: course?.instructorName || course?.instructor?.name || "-",
        icon: <SchoolRoundedIcon fontSize="small" />,
      },
      {
        label: "Category",
        value: course?.category || "-",
        icon: <ViewModuleRoundedIcon fontSize="small" />,
      },
      {
        label: "Level",
        value: toTitleCase(course?.level || "general"),
        icon: <MenuBookRoundedIcon fontSize="small" />,
      },
      {
        label: "Price",
        value: formatCurrency(course?.discountPrice || course?.price || 0),
        icon: <PaymentsRoundedIcon fontSize="small" />,
      },
      {
        label: "Sessions",
        value: String(course?.sessionCount || course?.curriculum?.length || 0),
        icon: <MenuBookRoundedIcon fontSize="small" />,
      },
      {
        label: "Visibility",
        value: toTitleCase(course?.visibility || "private"),
        icon: <ViewModuleRoundedIcon fontSize="small" />,
      },
      {
        label: "Teaching Schedule",
        value: getScheduleText(course),
        icon: <PaymentsRoundedIcon fontSize="small" />,
      },
    ],
    [course]
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: 420, display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Stack spacing={1.5}>
        <Alert severity="error">{error}</Alert>
        <Box>
          <Button variant="outlined" onClick={loadCourse}>
            Retry
          </Button>
        </Box>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
      >
        <Box>
          <Typography sx={{ fontSize: 13, color: "#64748b", mb: 0.75 }}>
            Admin {">"} Course Approval {">"} Detail
          </Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 800, color: "#0f172a" }}>
            Course Detail
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/admin/courses/approvals")}
          sx={{
            borderRadius: "999px",
            textTransform: "none",
            fontWeight: 700,
          }}
        >
          Back
        </Button>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 4,
          border: "1px solid #e5e7eb",
          background:
            "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(8,145,178,0.04) 55%, rgba(255,255,255,1) 100%)",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "340px minmax(0, 1fr)" },
            gap: 2.5,
            alignItems: "stretch",
          }}
        >
          <Box
            sx={{
              minHeight: 240,
              borderRadius: 4,
              overflow: "hidden",
              border: "1px solid #dbe5ef",
              background:
                course?.thumbnailUrl
                  ? `center / cover no-repeat url(${course.thumbnailUrl})`
                  : "linear-gradient(135deg, #0a5d7d, #1d4ed8)",
              display: "grid",
              placeItems: "center",
              color: "#fff",
            }}
          >
            {!course?.thumbnailUrl && (
              <Stack spacing={1} alignItems="center">
                <MenuBookRoundedIcon sx={{ fontSize: 44 }} />
                <Typography sx={{ fontWeight: 800, fontSize: 22 }}>
                  {getInitials(course?.title)}
                </Typography>
              </Stack>
            )}
          </Box>

          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "flex-start" }}
              spacing={1.5}
            >
              <Box>
                <Typography sx={{ fontSize: 30, fontWeight: 800, color: "#0f172a" }}>
                  {course?.title || "Untitled Course"}
                </Typography>
                <Typography sx={{ color: "#64748b", mt: 0.75 }}>
                  {course?.shortDescription || "No short description available."}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                <Chip
                  label={toTitleCase(course?.status || "-")}
                  size="small"
                  sx={getStatusChipStyle(course?.status)}
                />
                <Chip
                  label={course?.isFree ? "Free course" : formatCurrency(course?.price || 0)}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
            </Stack>

            <Typography sx={{ color: "#475569", lineHeight: 1.75 }}>
              {course?.description || "No detailed description available for this course."}
            </Typography>

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
              <Chip label={`ID: ${course?.id || "-"}`} size="small" sx={metaChipStyle} />
              <Chip label={`Duration: ${course?.durationText || "-"}`} size="small" sx={metaChipStyle} />
              <Chip label={`Schedule: ${getScheduleText(course)}`} size="small" sx={metaChipStyle} />
              <Chip
                label={`Enrollment: ${course?.allowEnrollment ? "Open" : "Closed"}`}
                size="small"
                sx={metaChipStyle}
              />
            </Stack>
          </Stack>
        </Box>
      </Paper>

      {disableApprove && (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          This course has no sessions. Approve action is disabled.
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.5fr) 360px" },
          gap: 2.5,
        }}
      >
        <Stack spacing={2.5}>
          <Paper
            elevation={0}
            sx={{ borderRadius: 4, border: "1px solid #e5e7eb", overflow: "hidden" }}
          >
            <SectionHeader title="Course Overview" />
            <Box
              sx={{
                p: 2.5,
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: 1.5,
              }}
            >
              {overviewItems.map((item) => (
                <InfoCard
                  key={item.label}
                  icon={item.icon}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </Box>
          </Paper>

          <Paper
            elevation={0}
            sx={{ borderRadius: 4, border: "1px solid #e5e7eb", overflow: "hidden" }}
          >
            <SectionHeader title="Learning Content" />
            <Stack spacing={2} sx={{ p: 2.5 }}>
              <DetailBlock
                title="Requirements"
                items={normalizeList(course?.requirements)}
                emptyText="No requirements listed."
              />
              <Divider />
              <DetailBlock
                title="Objectives"
                items={normalizeList(course?.objectives)}
                emptyText="No objectives listed."
              />
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={{ borderRadius: 4, border: "1px solid #e5e7eb", overflow: "hidden" }}
          >
            <SectionHeader title="Course Sessions" />
            <Stack spacing={2} sx={{ p: 2.5 }}>
              {Array.isArray(course?.sessions) && course.sessions.length > 0 ? (
                course.sessions.map((session, index) => (
                  <Box
                    key={session?._id || session?.id || `session-${index}`}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      border: "1px solid #e2e8f0",
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    <Stack spacing={1.25}>
                      <Stack
                        direction={{ xs: "column", md: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "flex-start", md: "center" }}
                        spacing={1}
                      >
                        <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                          {session?.title || `Session ${index + 1}`}
                        </Typography>
                        <Chip
                          label={getSessionScheduleText(session)}
                          size="small"
                          sx={metaChipStyle}
                        />
                      </Stack>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                          gap: 1.25,
                        }}
                      >
                        <InfoCard
                          icon={<SchoolRoundedIcon fontSize="small" />}
                          label="Session Instructor"
                          value={session?.instructor?.name || session?.instructorName || course?.instructorName || "-"}
                        />
                        <InfoCard
                          icon={<ViewModuleRoundedIcon fontSize="small" />}
                          label="Capacity"
                          value={String(session?.capacity ?? "-")}
                        />
                        <InfoCard
                          icon={<MenuBookRoundedIcon fontSize="small" />}
                          label="Location"
                          value={session?.location || "-"}
                        />
                        <InfoCard
                          icon={<PaymentsRoundedIcon fontSize="small" />}
                          label="Online Meeting"
                          value={session?.meetingLink || session?.onlineLink || "-"}
                        />
                      </Box>
                    </Stack>
                  </Box>
                ))
              ) : (
                <Typography sx={{ color: "#64748b" }}>
                  No sessions added for this course.
                </Typography>
              )}
            </Stack>
          </Paper>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            alignSelf: "start",
            borderRadius: 4,
            border: "1px solid #e5e7eb",
            overflow: "hidden",
          }}
        >
          <SectionHeader title="Admin Actions" />
          <Stack spacing={2} sx={{ p: 2.5 }}>
            <InfoRow label="Current status" value={toTitleCase(course?.status || "-")} />
            <InfoRow label="Instructor" value={course?.instructorName || "-"} />
            <InfoRow
              label="Review readiness"
              value={disableApprove ? "Missing sessions" : "Ready to review"}
            />

            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleRoundedIcon />}
              disabled={submitLoading || disableApprove}
              onClick={() => setConfirmState({ open: true, action: "approve" })}
              sx={{
                height: 44,
                borderRadius: "999px",
                textTransform: "none",
                fontWeight: 700,
                boxShadow: "none",
              }}
            >
              Approve Course
            </Button>

            <Button
              variant="outlined"
              color="error"
              startIcon={<CancelRoundedIcon />}
              disabled={submitLoading}
              onClick={() => setConfirmState({ open: true, action: "reject" })}
              sx={{
                height: 44,
                borderRadius: "999px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Reject Course
            </Button>

            <Button
              variant="outlined"
              onClick={() => navigate(`/courses/${course?.id}/edit`)}
              sx={{
                height: 44,
                borderRadius: "999px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Edit Course
            </Button>
          </Stack>
        </Paper>
      </Box>

      <ConfirmActionDialog
        open={confirmState.open}
        title={`${confirmState.action === "approve" ? "Approve" : "Reject"} Course`}
        description={`Confirm to ${confirmState.action} ${course?.title || "this course"}?`}
        confirmLabel={confirmState.action === "approve" ? "Approve" : "Reject"}
        confirmColor={confirmState.action === "approve" ? "success" : "error"}
        loading={submitLoading}
        onClose={() => setConfirmState({ open: false, action: "" })}
        onConfirm={handleSubmitAction}
      />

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

function SectionHeader({ title }) {
  return (
    <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid #edf2f7" }}>
      <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
        {title}
      </Typography>
    </Box>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <Box
      sx={{
        p: 1.75,
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        backgroundColor: "#f8fafc",
      }}
    >
      <Stack direction="row" spacing={1.1} alignItems="center" sx={{ mb: 0.75, color: "#64748b" }}>
        {icon}
        <Typography sx={{ fontSize: 12 }}>{label}</Typography>
      </Stack>
      <Typography sx={{ fontWeight: 800, color: "#0f172a" }}>{value || "-"}</Typography>
    </Box>
  );
}

function DetailBlock({ title, items, emptyText }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0f172a", mb: 1.25 }}>
        {title}
      </Typography>
      {items.length === 0 ? (
        <Typography sx={{ color: "#64748b" }}>{emptyText}</Typography>
      ) : (
        <Stack spacing={1}>
          {items.map((item, index) => (
            <Box
              key={`${title}-${index}`}
              sx={{
                px: 1.5,
                py: 1.2,
                borderRadius: 3,
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
              }}
            >
              <Typography sx={{ color: "#334155" }}>{item}</Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}

function InfoRow({ label, value }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        backgroundColor: "#f8fafc",
      }}
    >
      <Typography sx={{ fontSize: 12, color: "#64748b", mb: 0.4 }}>{label}</Typography>
      <Typography sx={{ fontWeight: 700, color: "#0f172a" }}>{value || "-"}</Typography>
    </Box>
  );
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toTitleCase(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!text) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getInitials(name) {
  const text = String(name || "").trim();
  if (!text) return "?";
  return text.slice(0, 2).toUpperCase();
}

function formatCurrency(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getScheduleText(course) {
  const startDate = course?.startDate;
  const endDate = course?.endDate;
  const startTime = course?.startTime;
  const endTime = course?.endTime;

  if (!startDate && !endDate && !startTime && !endTime) {
    return "Not scheduled";
  }

  const dateText =
    startDate && endDate
      ? `${startDate} to ${endDate}`
      : startDate || endDate || "Date not complete";

  const timeText =
    startTime && endTime
      ? `${startTime} to ${endTime}`
      : startTime || endTime || "Time not complete";

  return `${dateText} | ${timeText}`;
}

function getSessionScheduleText(session) {
  const startDate = session?.startDate;
  const endDate = session?.endDate;
  const startTime = session?.startTime;
  const endTime = session?.endTime;

  if (!startDate && !endDate && !startTime && !endTime) {
    return "Not scheduled";
  }

  const dateText =
    startDate && endDate
      ? `${startDate} to ${endDate}`
      : startDate || endDate || "Date not complete";

  const timeText =
    startTime && endTime
      ? `${startTime} to ${endTime}`
      : startTime || endTime || "Time not complete";

  return `${dateText} | ${timeText}`;
}

function getStatusChipStyle(status) {
  const normalized = String(status || "").toLowerCase();

  if (["approved", "published"].includes(normalized)) {
    return {
      backgroundColor: "#dcfce7",
      color: "#166534",
      fontWeight: 700,
    };
  }

  if (["pending", "draft", "pending_review"].includes(normalized)) {
    return {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      fontWeight: 700,
    };
  }

  if (["rejected", "archived"].includes(normalized)) {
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

const metaChipStyle = {
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  color: "#475569",
  fontWeight: 600,
};

export default AdminCourseApprovalDetailPage;
