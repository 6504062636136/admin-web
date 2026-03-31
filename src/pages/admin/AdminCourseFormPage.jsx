import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import PreviewIcon from "@mui/icons-material/Preview";
import api from "../../api/axios";
import CurriculumBuilder from "../../components/course/CurriculumBuilder";

const categoryOptions = [
  "Programming",
  "Mathematics",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Data Analysis",
];

const statusOptions = [
  "draft",
  "pending_review",
  "approved",
  "published",
  "archived",
];

const levelOptions = ["beginner", "intermediate", "advanced"];

const initialForm = {
  title: "",
  shortDescription: "",
  description: "",
  category: "",
  instructorId: "",
  thumbnailUrl: "",
  price: "",
  discountPrice: "",
  isFree: false,
  status: "draft",
  visibility: "private",
  level: "beginner",
  durationText: "",
  maxStudents: "",
  requirements: "",
  objectives: "",
  allowEnrollment: true,
  hasCertificate: false,
  featured: false,
};

function TabPanel({ value, index, children }) {
  if (value !== index) return null;
  return <Box sx={{ pt: 3 }}>{children}</Box>;
}

function AdminCourseFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [tabValue, setTabValue] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [sections, setSections] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [teacherLoading, setTeacherLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pageTitle = useMemo(() => {
    return isEditMode ? "Edit Course" : "Add New Course";
  }, [isEditMode]);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const fetchTeachers = async () => {
    try {
      setTeacherLoading(true);
      const res = await api.get("/admin/users", {
        params: { role: "teacher" },
      });

      const teacherList = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];

      setTeachers(teacherList);
    } catch (err) {
      console.error("fetchTeachers error:", err);
      setError("โหลดรายชื่อครูไม่สำเร็จ");
    } finally {
      setTeacherLoading(false);
    }
  };

  const fetchCourseById = async () => {
    try {
      setPageLoading(true);
      setError("");

      const res = await api.get(`/admin/courses/${id}`);
      const course = res.data?.data || res.data;

      setForm({
        title: course?.title || "",
        shortDescription: course?.shortDescription || "",
        description: course?.description || "",
        category: course?.category || "",
        instructorId: course?.instructorId || course?.instructor?._id || "",
        thumbnailUrl: course?.thumbnailUrl || "",
        price: course?.price ?? "",
        discountPrice: course?.discountPrice ?? "",
        isFree: Boolean(course?.isFree),
        status: course?.status || "draft",
        visibility: course?.visibility || "private",
        level: course?.level || "beginner",
        durationText: course?.durationText || "",
        maxStudents: course?.maxStudents ?? "",
        requirements: Array.isArray(course?.requirements)
          ? course.requirements.join("\n")
          : course?.requirements || "",
        objectives: Array.isArray(course?.objectives)
          ? course.objectives.join("\n")
          : course?.objectives || "",
        allowEnrollment:
          typeof course?.allowEnrollment === "boolean"
            ? course.allowEnrollment
            : true,
        hasCertificate: Boolean(course?.hasCertificate),
        featured: Boolean(course?.featured),
      });

      setSections(Array.isArray(course?.curriculum) ? course.curriculum : []);
      setStudents(Array.isArray(course?.students) ? course.students : []);
    } catch (err) {
      console.error("fetchCourseById error:", err);
      setError("โหลดข้อมูลคอร์สไม่สำเร็จ");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
    if (isEditMode) {
      fetchCourseById();
    }
  }, [id]);

  const buildPayload = () => {
    return {
      title: form.title,
      shortDescription: form.shortDescription,
      description: form.description,
      category: form.category,
      instructorId: form.instructorId,
      thumbnailUrl: form.thumbnailUrl,
      price: Number(form.price || 0),
      discountPrice: Number(form.discountPrice || 0),
      isFree: Boolean(form.isFree),
      status: form.status,
      visibility: form.visibility,
      level: form.level,
      durationText: form.durationText,
      maxStudents: Number(form.maxStudents || 0),
      requirements: form.requirements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      objectives: form.objectives
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      allowEnrollment: Boolean(form.allowEnrollment),
      hasCertificate: Boolean(form.hasCertificate),
      featured: Boolean(form.featured),
      curriculum: sections,
    };
  };

  const validateForm = () => {
    if (!form.title.trim()) return "กรุณากรอกชื่อคอร์ส";
    if (!form.category.trim()) return "กรุณาเลือกหมวดหมู่";
    if (!form.instructorId.trim()) return "กรุณาเลือกครูผู้สอน";
    if (!form.isFree && Number(form.price || 0) <= 0) {
      return "กรุณากรอกราคาให้มากกว่า 0 หรือเลือกเป็นคอร์สฟรี";
    }
    return "";
  };

  const handleSave = async (overrideStatus = null) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const validationError = validateForm();
      if (validationError) {
        setError(validationError);
        setLoading(false);
        return;
      }

      const payload = buildPayload();
      if (overrideStatus) {
        payload.status = overrideStatus;
      }

      let res;

      if (thumbnailFile) {
        const formData = new FormData();
        formData.append("thumbnail", thumbnailFile);
        formData.append("data", JSON.stringify(payload));

        if (isEditMode) {
          res = await api.put(`/admin/courses/${id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } else {
          res = await api.post("/admin/courses", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        }
      } else {
        if (isEditMode) {
          res = await api.put(`/admin/courses/${id}`, payload);
        } else {
          res = await api.post("/admin/courses", payload);
        }
      }

      const savedCourse = res.data?.data || res.data;

      setSuccess(isEditMode ? "อัปเดตคอร์สสำเร็จ" : "เพิ่มคอร์สสำเร็จ");

      if (!isEditMode && (savedCourse?._id || savedCourse?.id)) {
        navigate(`/courses/${savedCourse._id || savedCourse.id}/edit`);
      }
    } catch (err) {
      console.error("handleSave error:", err);
      setError(err?.response?.data?.message || "บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading || teacherLoading) {
    return (
      <Box sx={{ p: 3, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/courses")}
            >
              Back
            </Button>

            <Typography variant="h5" fontWeight="bold">
              {pageTitle}
            </Typography>

            <Chip
              label={form.status || "draft"}
              color={
                form.status === "published"
                  ? "success"
                  : form.status === "pending_review"
                  ? "warning"
                  : "default"
              }
              size="small"
            />
          </Stack>

          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<PreviewIcon />}
              onClick={() => console.log("preview course")}
            >
              Preview
            </Button>

            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={() => handleSave("draft")}
              disabled={loading}
            >
              Save Draft
            </Button>

            <Button
              variant="contained"
              onClick={() => handleSave(form.status === "published" ? "published" : "approved")}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </Stack>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Card>
          <CardContent>
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label="General Info" />
              <Tab label="Curriculum" />
              <Tab label="Pricing" />
              <Tab label="Settings" />
              <Tab label="Students" />
            </Tabs>

            <Divider sx={{ mt: 2 }} />

            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <Stack spacing={2}>
                    <TextField
                      label="Course Title"
                      value={form.title}
                      onChange={(e) => handleChange("title", e.target.value)}
                      fullWidth
                    />

                    <TextField
                      label="Short Description"
                      value={form.shortDescription}
                      onChange={(e) => handleChange("shortDescription", e.target.value)}
                      fullWidth
                    />

                    <TextField
                      label="Course Description"
                      value={form.description}
                      onChange={(e) => handleChange("description", e.target.value)}
                      fullWidth
                      multiline
                      minRows={5}
                    />

                    <TextField
                      label="Requirements (1 line = 1 item)"
                      value={form.requirements}
                      onChange={(e) => handleChange("requirements", e.target.value)}
                      fullWidth
                      multiline
                      minRows={4}
                    />

                    <TextField
                      label="Objectives (1 line = 1 item)"
                      value={form.objectives}
                      onChange={(e) => handleChange("objectives", e.target.value)}
                      fullWidth
                      multiline
                      minRows={4}
                    />
                  </Stack>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Stack spacing={2}>
                    <TextField
                      select
                      label="Category"
                      value={form.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      fullWidth
                    >
                      {categoryOptions.map((item) => (
                        <MenuItem key={item} value={item}>
                          {item}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      select
                      label="Instructor"
                      value={form.instructorId}
                      onChange={(e) => handleChange("instructorId", e.target.value)}
                      fullWidth
                    >
                      {teachers.map((teacher) => (
                        <MenuItem
                          key={teacher._id || teacher.id}
                          value={teacher._id || teacher.id}
                        >
                          {teacher.name ||
                            `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() ||
                            teacher.email}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      select
                      label="Level"
                      value={form.level}
                      onChange={(e) => handleChange("level", e.target.value)}
                      fullWidth
                    >
                      {levelOptions.map((item) => (
                        <MenuItem key={item} value={item}>
                          {item}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      label="Duration Text"
                      placeholder="e.g. 8 weeks / 20 hours"
                      value={form.durationText}
                      onChange={(e) => handleChange("durationText", e.target.value)}
                      fullWidth
                    />

                    <TextField
                      label="Thumbnail URL"
                      value={form.thumbnailUrl}
                      onChange={(e) => handleChange("thumbnailUrl", e.target.value)}
                      fullWidth
                    />

                    <Button variant="outlined" component="label">
                      Upload Thumbnail
                      <input
                        hidden
                        type="file"
                        accept="image/*"
                        onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      />
                    </Button>

                    {(form.thumbnailUrl || thumbnailFile) && (
                      <Box
                        component="img"
                        src={
                          thumbnailFile
                            ? URL.createObjectURL(thumbnailFile)
                            : form.thumbnailUrl
                        }
                        alt="thumbnail preview"
                        sx={{
                          width: "100%",
                          height: 180,
                          objectFit: "cover",
                          borderRadius: 2,
                          border: "1px solid #ddd",
                        }}
                      />
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <CurriculumBuilder sections={sections} setSections={setSections} />
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    type="number"
                    label="Price"
                    value={form.price}
                    onChange={(e) => handleChange("price", e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    type="number"
                    label="Discount Price"
                    value={form.discountPrice}
                    onChange={(e) => handleChange("discountPrice", e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    label="Is Free"
                    value={String(form.isFree)}
                    onChange={(e) => handleChange("isFree", e.target.value === "true")}
                    fullWidth
                  >
                    <MenuItem value="false">No</MenuItem>
                    <MenuItem value="true">Yes</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    label="Status"
                    value={form.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    fullWidth
                  >
                    {statusOptions.map((item) => (
                      <MenuItem key={item} value={item}>
                        {item}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    label="Visibility"
                    value={form.visibility}
                    onChange={(e) => handleChange("visibility", e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="private">private</MenuItem>
                    <MenuItem value="public">public</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    type="number"
                    label="Max Students"
                    value={form.maxStudents}
                    onChange={(e) => handleChange("maxStudents", e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    label="Allow Enrollment"
                    value={String(form.allowEnrollment)}
                    onChange={(e) =>
                      handleChange("allowEnrollment", e.target.value === "true")
                    }
                    fullWidth
                  >
                    <MenuItem value="true">Yes</MenuItem>
                    <MenuItem value="false">No</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    label="Has Certificate"
                    value={String(form.hasCertificate)}
                    onChange={(e) =>
                      handleChange("hasCertificate", e.target.value === "true")
                    }
                    fullWidth
                  >
                    <MenuItem value="false">No</MenuItem>
                    <MenuItem value="true">Yes</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    label="Featured"
                    value={String(form.featured)}
                    onChange={(e) => handleChange("featured", e.target.value === "true")}
                    fullWidth
                  >
                    <MenuItem value="false">No</MenuItem>
                    <MenuItem value="true">Yes</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={4}>
              {students.length === 0 ? (
                <Alert severity="info">ยังไม่มีนักเรียนลงทะเบียนในคอร์สนี้</Alert>
              ) : (
                <Stack spacing={2}>
                  {students.map((student, index) => (
                    <Card key={student._id || student.id || index} variant="outlined">
                      <CardContent>
                        <Stack
                          direction={{ xs: "column", md: "row" }}
                          justifyContent="space-between"
                          spacing={1}
                        >
                          <Box>
                            <Typography fontWeight="bold">
                              {student.name ||
                                `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
                                "-"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {student.email || "-"}
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={1}>
                            <Chip
                              label={`Progress: ${student.progress || 0}%`}
                              color="primary"
                              variant="outlined"
                            />
                            <Chip
                              label={`Score: ${student.score || 0}`}
                              color="success"
                              variant="outlined"
                            />
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </TabPanel>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}

export default AdminCourseFormPage;