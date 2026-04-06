import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import BorderColorRoundedIcon from "@mui/icons-material/BorderColorRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import UnpublishedRoundedIcon from "@mui/icons-material/UnpublishedRounded";
import PublishRoundedIcon from "@mui/icons-material/PublishRounded";
import RestoreRoundedIcon from "@mui/icons-material/RestoreRounded";
import ConfirmActionDialog from "../../components/common/ConfirmActionDialog";
import { archiveAdminCourse, deleteAdminCourse, fetchAdminCourses, publishAdminCourse, restoreAdminCourse } from "../../services/adminCourseService";

function AdminCourseListPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("title");
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [targetCourse, setTargetCourse] = useState(null);
  const [courseAction, setCourseAction] = useState({ open: false, action: "", course: null });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAdminCourses();
      setCourses(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load course list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    const result = courses.filter((course) => {
      const category = String(course.category || course.raw?.category || "").toLowerCase();
      const instructor = String(course.instructorName || "").toLowerCase();
      const level = String(course.level || "").toLowerCase();
      const matchKeyword =
        !text ||
        course.title.toLowerCase().includes(text) ||
        category.includes(text) ||
        instructor.includes(text) ||
        level.includes(text);
      const matchStatus = status === "all" || course.status === status;
      return matchKeyword && matchStatus;
    });

    return result.sort((a, b) => {
      if (sortBy === "status") return a.status.localeCompare(b.status);
      if (sortBy === "price") return Number(a.price || 0) - Number(b.price || 0);
      return a.title.localeCompare(b.title);
    });
  }, [courses, keyword, status, sortBy]);

  const stats = useMemo(() => {
    const total = courses.length;
    const published = courses.filter((course) => String(course.status || "").toLowerCase() === "published").length;
    const pending = courses.filter((course) => course.status === "pending").length;
    const totalValue = courses.reduce(
      (sum, course) => sum + Number(course.discountPrice || course.price || 0),
      0
    );

    return {
      total,
      published,
      pending,
      totalValue,
    };
  }, [courses]);

  const handleDeleteCourse = async () => {
    try {
      setSubmitLoading(true);
      await deleteAdminCourse(targetCourse?.id);
      setSnackbar({
        open: true,
        message: "Course deleted successfully.",
        severity: "success",
      });
      setTargetCourse(null);
      await loadCourses();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Delete course failed.",
        severity: "error",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCourseAction = async () => {
    try {
      setActionLoading(true);
      const courseId = courseAction.course?.id;
      const action = courseAction.action;

      let updated;
      if (action === "publish") updated = await publishAdminCourse(courseId);
      if (action === "archive") updated = await archiveAdminCourse(courseId);
      if (action === "restore") updated = await restoreAdminCourse(courseId);

      if (updated) {
        setCourses((prev) => prev.map((course) => (course.id === courseId ? { ...course, ...updated } : course)));
      }
      setSnackbar({
        open: true,
        message:
          action === "publish"
            ? "Course published successfully."
            : action === "restore"
              ? "Course restored successfully."
              : "Course archived successfully.",
        severity: "success",
      });
      setCourseAction({ open: false, action: "", course: null });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || "Course action failed.",
        severity: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 4,
          border: "1px solid #e5e7eb",
          background:
            "linear-gradient(135deg, rgba(124,58,237,0.06), rgba(8,145,178,0.05) 55%, rgba(255,255,255,1) 100%)",
        }}
      >
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
          spacing={2}
        >
          <Box>
            <Typography sx={{ fontSize: 13, color: "#64748b", mb: 0.75 }}>
              Admin {">"} Course Management
            </Typography>
            <Typography sx={{ fontSize: 34, fontWeight: 800, color: "#0f172a" }}>
              Courses
            </Typography>
            <Typography sx={{ color: "#64748b", mt: 0.75 }}>
              Manage course visibility, pricing, and publishing status from one place.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={loadCourses}
            sx={{
              height: 40,
              borderRadius: "999px",
              textTransform: "none",
              fontWeight: 700,
            }}
          >
            Refresh
          </Button>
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
        }}
      >
        <SummaryCard
          title="Total Courses"
          value={stats.total}
          subtitle={`${filteredCourses.length} in current view`}
          icon={<MenuBookRoundedIcon />}
          accent="#7c3aed"
        />
        <SummaryCard
          title="Published"
          value={stats.published}
          subtitle="Approved and visible courses"
          icon={<PublishedWithChangesRoundedIcon />}
          accent="#0f766e"
        />
        <SummaryCard
          title="Pending"
          value={stats.pending}
          subtitle="Waiting for admin review"
          icon={<PendingActionsRoundedIcon />}
          accent="#ea580c"
        />
        <SummaryCard
          title="Catalog Value"
          value={formatCurrency(stats.totalValue)}
          subtitle="Based on current course prices"
          icon={<PaymentsRoundedIcon />}
          accent="#0891b2"
        />
      </Box>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          p: 2.25,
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
            label="Search course"
            placeholder="Search by title, category, instructor, or level"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: <SearchRoundedIcon sx={{ color: "#94a3b8", mr: 1 }} />,
            }}
          />
          <TextField
            select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            sx={{ minWidth: { xs: "100%", xl: 170 } }}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="published">Published</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="archived">Archived</MenuItem>
          </TextField>
          <TextField
            select
            label="Sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            sx={{ minWidth: { xs: "100%", xl: 170 } }}
          >
            <MenuItem value="title">Title</MenuItem>
            <MenuItem value="status">Status</MenuItem>
            <MenuItem value="price">Price</MenuItem>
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
              {filteredCourses.length} courses
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {error && (
        <Stack spacing={1}>
          <Alert severity="error">{error}</Alert>
          <Box>
            <Button onClick={loadCourses} variant="outlined">
              Retry
            </Button>
          </Box>
        </Stack>
      )}

      {loading ? (
        <Box sx={{ minHeight: 420, display: "grid", placeItems: "center" }}>
          <CircularProgress />
        </Box>
      ) : filteredCourses.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 3 }}>
          No courses found.
        </Alert>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              xl: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {filteredCourses.map((course) => {
            const category = course.category || course.raw?.category || "Uncategorized";
            const level = course.level || course.raw?.level || "General";
            const price = Number(course.discountPrice || course.price || 0);
            const shortDescription =
              course.shortDescription || course.description || course.raw?.description || "";
            const normalizedStatus = String(course.status || "").toLowerCase();
            const isPublished = normalizedStatus === "published";
            const isApproved = normalizedStatus === "approved";
            const isArchived = normalizedStatus === "archived";

            return (
              <Paper
                key={course.id}
                elevation={0}
                sx={{
                  p: 2.25,
                  borderRadius: 4,
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#fff",
                  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.04)",
                }}
              >
                <Stack spacing={2}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    spacing={1.5}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
                        {course.title}
                      </Typography>
                      <Typography sx={{ fontSize: 14, color: "#64748b", mt: 0.5 }}>
                        By {course.instructorName || "Unknown instructor"}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                      <Chip
                        label={toTitleCase(course.status)}
                        size="small"
                        sx={getStatusChipStyle(course.status)}
                      />
                      <Chip
                        label={formatCurrency(price)}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    </Stack>
                  </Stack>

                  <Typography
                    sx={{
                      color: "#475569",
                      minHeight: 44,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {shortDescription || "No course description available."}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                    <Chip label={category} size="small" sx={metaChipStyle} />
                    <Chip label={toTitleCase(level)} size="small" sx={metaChipStyle} />
                    <Chip
                      label={course.isFree ? "Free course" : course.visibility || "Visible"}
                      size="small"
                      sx={metaChipStyle}
                    />
                  </Stack>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "stretch", sm: "center" }}
                    spacing={1.5}
                  >
                    <Box>
                      <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>
                        Course ID
                      </Typography>
                      <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>
                        {course.id}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="View approval detail">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/admin/courses/approvals/${course.id}`)}
                          sx={iconButtonStyle("#1d4ed8", "#1e40af")}
                        >
                          <VisibilityRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      {isApproved && (
                        <Tooltip title="Publish course">
                          <IconButton
                            size="small"
                            onClick={() => setCourseAction({ open: true, action: "publish", course })}
                            disabled={submitLoading || actionLoading}
                            sx={iconButtonStyle("#0f766e", "#115e59")}
                          >
                            <PublishRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                      {isPublished && (
                        <Tooltip title="Close course (Archive)">
                          <IconButton
                            size="small"
                            onClick={() => setCourseAction({ open: true, action: "archive", course })}
                            disabled={submitLoading || actionLoading}
                            sx={iconButtonStyle("#a16207", "#854d0e")}
                          >
                            <UnpublishedRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                      {isArchived && (
                        <Tooltip title="Restore / Republish course">
                          <IconButton
                            size="small"
                            onClick={() => setCourseAction({ open: true, action: "restore", course })}
                            disabled={submitLoading || actionLoading}
                            sx={iconButtonStyle("#2563eb", "#1d4ed8")}
                          >
                            <RestoreRoundedIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Edit course">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/courses/${course.id}/edit`)}
                          sx={iconButtonStyle("#0a5d7d", "#084a63")}
                        >
                          <BorderColorRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete course">
                        <IconButton
                          size="small"
                          onClick={() => setTargetCourse(course)}
                          disabled={submitLoading || actionLoading}
                          sx={iconButtonStyle("#ef4444", "#dc2626")}
                        >
                          <DeleteRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </Stack>
              </Paper>
            );
          })}
        </Box>
      )}

      <ConfirmActionDialog
        open={courseAction.open}
        title={
          courseAction.action === "publish"
            ? "Publish Course"
            : courseAction.action === "restore"
              ? "Restore Course"
              : "Close Course"
        }
        description={
          courseAction.action === "publish"
            ? `Please confirm publishing ${courseAction.course?.title || "this course"}.`
            : courseAction.action === "restore"
              ? `Please confirm restoring ${courseAction.course?.title || "this course"}.`
              : `Please confirm closing ${courseAction.course?.title || "this course"}.`
        }
        confirmLabel={
          courseAction.action === "publish"
            ? "Publish"
            : courseAction.action === "restore"
              ? "Restore"
              : "Archive"
        }
        confirmColor={courseAction.action === "publish" ? "success" : courseAction.action === "restore" ? "primary" : "warning"}
        loading={actionLoading}
        onClose={() => setCourseAction({ open: false, action: "", course: null })}
        onConfirm={handleCourseAction}
      />

      <ConfirmActionDialog
        open={Boolean(targetCourse)}
        title="Delete Course"
        description={`Please confirm deleting ${targetCourse?.title || "this course"}.`}
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitLoading}
        onClose={() => setTargetCourse(null)}
        onConfirm={handleDeleteCourse}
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

function toTitleCase(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!text) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getStatusChipStyle(status) {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "active" || normalized === "approved" || normalized === "published") {
    return {
      backgroundColor: "#dcfce7",
      color: "#166534",
      fontWeight: 700,
    };
  }

  if (normalized === "pending" || normalized === "draft") {
    return {
      backgroundColor: "#fef3c7",
      color: "#b45309",
      fontWeight: 700,
    };
  }

  if (normalized === "rejected" || normalized === "archived") {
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

function formatCurrency(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}

function iconButtonStyle(backgroundColor, hoverColor) {
  return {
    backgroundColor,
    color: "#fff",
    "&:hover": {
      backgroundColor: hoverColor,
    },
    "&.Mui-disabled": {
      backgroundColor: "#cbd5e1",
      color: "#fff",
    },
  };
}

const metaChipStyle = {
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  color: "#475569",
  fontWeight: 600,
};

export default AdminCourseListPage;
