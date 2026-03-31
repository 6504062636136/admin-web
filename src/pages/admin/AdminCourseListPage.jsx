import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import api from "../../api/axios";

function AdminCourseListPage() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/courses");

      console.log("GET /admin/courses response =", res.data);

      const raw = res?.data;
      let list = [];

      if (Array.isArray(raw)) {
        list = raw;
      } else if (Array.isArray(raw?.data)) {
        list = raw.data;
      } else if (Array.isArray(raw?.courses)) {
        list = raw.courses;
      } else if (Array.isArray(raw?.items)) {
        list = raw.items;
      }

      console.log("COURSE LIST =", list);

      setCourses(list);
    } catch (err) {
      console.error("fetchCourses error:", err);
      setError("โหลดรายการคอร์สไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const result = courses.filter((course) => {
      const matchKeyword =
        !keyword ||
        (course.title || "").toLowerCase().includes(keyword.toLowerCase()) ||
        (course.category || "").toLowerCase().includes(keyword.toLowerCase());

      const matchStatus = status === "all" || (course.status || "published") === status;

      return matchKeyword && matchStatus;
    });

    console.log("courses =", courses);
    console.log("filteredCourses =", result);

    return result;
  }, [courses, keyword, status]);

  const handleDelete = async (courseId) => {
    const confirmed = window.confirm("ยืนยันการลบคอร์สนี้ใช่หรือไม่?");
    if (!confirmed) return;

    try {
      await api.delete(`/admin/courses/${courseId}`);
      fetchCourses();
    } catch (err) {
      console.error("handleDelete error:", err);
      alert(err?.response?.data?.message || "ลบคอร์สไม่สำเร็จ");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" fontWeight="bold">
            Admin Course Management
          </Typography>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/courses/new")}
          >
            Add New Course
          </Button>
        </Stack>

        <Card>
          <CardContent>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                label="Search by title or category"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                fullWidth
              />

              <TextField
                select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                sx={{ minWidth: 220 }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="draft">draft</MenuItem>
                <MenuItem value="pending_review">pending_review</MenuItem>
                <MenuItem value="approved">approved</MenuItem>
                <MenuItem value="published">published</MenuItem>
                <MenuItem value="archived">archived</MenuItem>
              </TextField>
            </Stack>
          </CardContent>
        </Card>

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={2}>
            {filteredCourses.map((course) => (
              <Card key={course._id || course.id}>
                <CardContent>
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Stack direction="row" spacing={2}>
                      <Box
                        component="img"
                        src={
                          course.thumbnailUrl ||
                          course.imageUrl ||
                          "https://via.placeholder.com/120x80?text=Course"
                        }
                        alt={course.title || "Course"}
                        sx={{
                          width: 120,
                          height: 80,
                          objectFit: "cover",
                          borderRadius: 2,
                          border: "1px solid #ddd",
                        }}
                      />

                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {course.title || "Untitled Course"}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          Category: {course.category || "-"}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          Instructor:{" "}
                          {course.instructor?.name ||
                            course.instructor?.fullName ||
                            course.instructorName ||
                            course.instructor ||
                            "-"}
                        </Typography>

                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                          <Chip
                            label={course.status || "published"}
                            size="small"
                          />
                          <Chip
                            label={course.isFree ? "Free" : `฿${course.price || 0}`}
                            color={course.isFree ? "success" : "primary"}
                            size="small"
                            variant="outlined"
                          />
                        </Stack>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <IconButton
                        color="primary"
                        onClick={() =>
                          navigate(`/courses/${course._id || course.id}/edit`)
                        }
                      >
                        <EditIcon />
                      </IconButton>

                      <IconButton
                        color="info"
                        onClick={() =>
                          navigate(`/courses/${course._id || course.id}`)
                        }
                      >
                        <VisibilityIcon />
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={() => handleDelete(course._id || course.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}

            {filteredCourses.length === 0 && (
              <Alert severity="info">ไม่พบข้อมูลคอร์ส</Alert>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

export default AdminCourseListPage;