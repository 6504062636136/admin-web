import { useCallback, useEffect, useMemo, useState } from "react";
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
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import PublishRoundedIcon from "@mui/icons-material/PublishRounded";
import UnpublishedRoundedIcon from "@mui/icons-material/UnpublishedRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import ConfirmActionDialog from "../../components/common/ConfirmActionDialog";
import api from "../../api/axios";
import { fetchAdminCourseById, updateCourseApprovalStatus } from "../../services/adminCourseService";
import { resolveFileUrl } from "../../utils/fileUrl";

function AdminCourseApprovalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [error, setError] = useState("");
  const [course, setCourse] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [confirmState, setConfirmState] = useState({ open: false, action: "" });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const extractList = useCallback((payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.items)) return payload.items;
    if (Array.isArray(payload?.results)) return payload.results;
    if (Array.isArray(payload?.users)) return payload.users;
    if (Array.isArray(payload?.teachers)) return payload.teachers;
    return [];
  }, []);

  const extractObjectId = useCallback((value) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object") {
      const direct = value?._id ?? value?.id ?? value?.$oid ?? value?.oid;
      if (!direct) return "";
      if (typeof direct === "string") return direct;
      if (typeof direct === "object") {
        return direct?._id || direct?.id || direct?.$oid || direct?.oid || "";
      }
      return "";
    }
    return "";
  }, []);

  const mapSessionRow = useCallback((session = {}) => ({
    id: extractObjectId(session?.id) || extractObjectId(session?._id) || "",
    title: session?.title || "",
    startDate: session?.startDate || "",
    endDate: session?.endDate || "",
    startTime: session?.startTime || "",
    endTime: session?.endTime || "",
    location: session?.location || "",
    meetingLink: session?.meetingLink || session?.onlineLink || "",
    capacity: session?.capacity ?? session?.maxParticipants ?? "",
    instructorId:
      extractObjectId(session?.instructorId) ||
      extractObjectId(session?.teacherId) ||
      extractObjectId(session?.instructor) ||
      extractObjectId(session?.teacher) ||
      "",
    instructorName:
      session?.instructorName ||
      session?.instructor?.name ||
      `${session?.instructor?.firstName || ""} ${session?.instructor?.lastName || ""}`.trim() ||
      "",
    raw: session,
  }), [extractObjectId]);

  const fetchTeachers = useCallback(async () => {
    try {
      setTeachersLoading(true);
      const candidates = [
        { url: "/admin/users", params: { role: "teacher" } },
        { url: "/admin/users", params: { role: "Teacher" } },
        { url: "/admin/users", params: { role: "TEACHER" } },
        { url: "/admin/teachers" },
        { url: "/teachers" },
      ];

      let resolved = [];
      let lastErr;
      for (const candidate of candidates) {
        try {
          const res = await api.get(candidate.url, candidate.params ? { params: candidate.params } : undefined);
          const rows = extractList(res.data?.data ?? res.data);
          if (Array.isArray(rows) && rows.length > 0) {
            resolved = rows;
            break;
          }
        } catch (err) {
          lastErr = err;
          const status = err?.response?.status;
          if (status === 404 || status === 405) continue;
        }
      }

      if (resolved.length === 0 && lastErr) throw lastErr;
      setTeachers(resolved);
    } catch (err) {
      console.error("fetchTeachers error:", err);
      setTeachers([]);
    } finally {
      setTeachersLoading(false);
    }
  }, [extractList]);

  const fetchSessionsByCourseId = useCallback(async (courseId) => {
    const candidates = [
      "/admin/session",
      "/admin/sessions",
      "/session",
      "/sessions",
      `/admin/courses/${courseId}/sessions`,
      `/courses/${courseId}/sessions`,
    ];

    let lastErr;
    for (const endpoint of candidates) {
      try {
        const res = await api.get(endpoint, { params: { courseId } });
        const list = extractList(res.data?.data ?? res.data);
        return Array.isArray(list) ? list.map(mapSessionRow) : [];
      } catch (err) {
        lastErr = err;
        const status = err?.response?.status;
        if (status === 404 || status === 405) continue;
        throw err;
      }
    }

    throw lastErr;
  }, [extractList, mapSessionRow]);

  const loadCourse = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAdminCourseById(id);
      setCourse({
        ...data.raw,
        ...data,
      });

      setSessionsLoading(true);
      try {
        const sessionRows = await fetchSessionsByCourseId(id);
        setSessions(Array.isArray(sessionRows) ? sessionRows : []);
      } catch (sessionErr) {
        console.error("fetchSessionsByCourseId error:", sessionErr);
        setSessions([]);
      } finally {
        setSessionsLoading(false);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load course detail.");
    } finally {
      setLoading(false);
    }
  }, [fetchSessionsByCourseId, id]);

  useEffect(() => {
    fetchTeachers();
    loadCourse();
  }, [fetchTeachers, loadCourse]);

  const handleSubmitAction = async () => {
    try {
      setSubmitLoading(true);
      const normalizedAction = String(confirmState.action || "").toLowerCase();
      const nextStatus =
        normalizedAction === "approve"
          ? "approved"
          : normalizedAction === "reject"
            ? "rejected"
            : normalizedAction === "publish"
              ? "published"
              : normalizedAction === "restore"
                ? "published"
                : "archived";
      await updateCourseApprovalStatus(id, nextStatus);
      setSnackbar({
        open: true,
        message:
          normalizedAction === "publish"
            ? "Course published successfully."
            : normalizedAction === "restore"
              ? "Course restored successfully."
              : normalizedAction === "archive"
                ? "Course archived successfully."
                : `Course ${nextStatus} successfully.`,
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

  const disableApprove = sessionsLoading ? true : sessions.length <= 0;
  const normalizedStatus = useMemo(() => String(course?.status || "").toLowerCase(), [course?.status]);
  const isApproved = normalizedStatus === "approved";
  const isPublished = normalizedStatus === "published";
  const isArchived = normalizedStatus === "archived";
  const isPendingReview = ["pending", "pending_review"].includes(normalizedStatus);

  const teacherNameById = useMemo(() => {
    const map = new Map();
    for (const teacher of Array.isArray(teachers) ? teachers : []) {
      const teacherId = extractObjectId(teacher?._id) || extractObjectId(teacher?.id);
      if (!teacherId) continue;
      const teacherName =
        teacher?.name ||
        `${teacher?.firstName || ""} ${teacher?.lastName || ""}`.trim() ||
        teacher?.email ||
        "";
      if (teacherName) map.set(teacherId, teacherName);
    }
    return map;
  }, [extractObjectId, teachers]);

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
        value: sessionsLoading ? "Loading..." : String(sessions.length),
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
    [course, sessions.length, sessionsLoading]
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
                  ? `center / cover no-repeat url(${resolveFileUrl(course.thumbnailUrl)})`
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
              {sessionsLoading ? (
                <Box sx={{ minHeight: 140, display: "grid", placeItems: "center" }}>
                  <CircularProgress size={24} />
                </Box>
              ) : Array.isArray(sessions) && sessions.length > 0 ? (
                sessions.map((session, index) => (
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
                        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                          <Chip
                            icon={<CalendarMonthRoundedIcon fontSize="small" />}
                            label={formatDateRange(session)}
                            size="small"
                            sx={metaChipStyle}
                          />
                          <Chip
                            icon={<AccessTimeRoundedIcon fontSize="small" />}
                            label={formatTimeRange(session)}
                            size="small"
                            sx={metaChipStyle}
                          />
                        </Stack>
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
                          value={
                            session?.instructorName ||
                            teacherNameById.get(extractObjectId(session?.instructorId)) ||
                            session?.raw?.instructor?.name ||
                            (teachersLoading ? "Loading..." : "") ||
                            course?.instructorName ||
                            "-"
                          }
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

            {isPendingReview && (
              <>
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
              </>
            )}

            {isApproved && (
              <Button
                variant="contained"
                color="success"
                startIcon={<PublishRoundedIcon />}
                disabled={submitLoading}
                onClick={() => setConfirmState({ open: true, action: "publish" })}
                sx={{
                  height: 44,
                  borderRadius: "999px",
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                }}
              >
                Publish
              </Button>
            )}

            {isPublished && (
              <Button
                variant="contained"
                color="warning"
                startIcon={<UnpublishedRoundedIcon />}
                disabled={submitLoading}
                onClick={() => setConfirmState({ open: true, action: "archive" })}
                sx={{
                  height: 44,
                  borderRadius: "999px",
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                }}
              >
                Close Course
              </Button>
            )}

            {isArchived && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<RestoreRoundedIcon />}
                disabled={submitLoading}
                onClick={() => setConfirmState({ open: true, action: "restore" })}
                sx={{
                  height: 44,
                  borderRadius: "999px",
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                }}
              >
                Restore
              </Button>
            )}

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
        title={
          confirmState.action === "approve"
            ? "Approve Course"
            : confirmState.action === "reject"
              ? "Reject Course"
              : confirmState.action === "publish"
                ? "Publish Course"
                : confirmState.action === "restore"
                  ? "Restore Course"
                  : "Close Course"
        }
        description={
          confirmState.action === "publish"
            ? `Please confirm publishing ${course?.title || "this course"}.`
            : confirmState.action === "restore"
              ? `Please confirm restoring ${course?.title || "this course"}.`
              : confirmState.action === "archive"
                ? `Please confirm closing ${course?.title || "this course"}.`
                : `Confirm to ${confirmState.action} ${course?.title || "this course"}?`
        }
        confirmLabel={
          confirmState.action === "approve"
            ? "Approve"
            : confirmState.action === "reject"
              ? "Reject"
              : confirmState.action === "publish"
                ? "Publish"
                : confirmState.action === "restore"
                  ? "Restore"
                  : "Archive"
        }
        confirmColor={
          confirmState.action === "approve"
            ? "success"
            : confirmState.action === "reject"
              ? "error"
              : confirmState.action === "publish"
                ? "success"
                : confirmState.action === "restore"
                  ? "primary"
                  : "warning"
        }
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

function formatDateRange(session) {
  const startDate = session?.startDate;
  const endDate = session?.endDate;
  if (!startDate && !endDate) return "Date: -";
  if (startDate && endDate) return `Date: ${startDate} to ${endDate}`;
  return `Date: ${startDate || endDate}`;
}

function formatTimeRange(session) {
  const startTime = session?.startTime;
  const endTime = session?.endTime;
  if (!startTime && !endTime) return "Time: -";
  if (startTime && endTime) return `Time: ${startTime} to  ${endTime}`;
  return `Time: ${startTime || endTime}`;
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
