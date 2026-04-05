import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import PreviewRoundedIcon from "@mui/icons-material/PreviewRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import api from "../../api/axios";
import CurriculumBuilder from "../../components/course/CurriculumBuilder";

const categoryOptions = ["Programming", "Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Data Analysis"];
const statusOptions = ["draft", "pending_review", "approved", "published", "archived"];
const levelOptions = ["beginner", "intermediate", "advanced"];
const initialForm = {
  title: "", shortDescription: "", description: "", category: "", instructorId: "", thumbnailUrl: "",
  price: "", discountPrice: "", isFree: false, status: "draft", visibility: "private", level: "beginner",
  durationText: "", maxStudents: "", requirements: "", objectives: "", allowEnrollment: true,
  hasCertificate: false, featured: false,
};

const createEmptySession = () => ({
  title: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  location: "",
  meetingLink: "",
  capacity: "",
  instructorId: "",
});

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
  const [sessions, setSessions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [teacherLoading, setTeacherLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pageTitle = useMemo(() => (isEditMode ? "Edit Course" : "Add New Course"), [isEditMode]);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setTeacherLoading(true);
        const res = await api.get("/admin/users", { params: { role: "teacher" } });
        setTeachers(Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("fetchTeachers error:", err);
        setError("Failed to load teachers.");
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
          title: course?.title || "", shortDescription: course?.shortDescription || "", description: course?.description || "",
          category: course?.category || "", instructorId: course?.instructorId || course?.instructor?._id || "",
          thumbnailUrl: course?.thumbnailUrl || "", price: course?.price ?? "", discountPrice: course?.discountPrice ?? "",
          isFree: Boolean(course?.isFree), status: course?.status || "draft", visibility: course?.visibility || "private",
          level: course?.level || "beginner", durationText: course?.durationText || "", maxStudents: course?.maxStudents ?? "",
          requirements: Array.isArray(course?.requirements) ? course.requirements.join("\n") : course?.requirements || "",
          objectives: Array.isArray(course?.objectives) ? course.objectives.join("\n") : course?.objectives || "",
          allowEnrollment: typeof course?.allowEnrollment === "boolean" ? course.allowEnrollment : true,
          hasCertificate: Boolean(course?.hasCertificate), featured: Boolean(course?.featured),
        });
        setSections(Array.isArray(course?.curriculum) ? course.curriculum : []);
        setSessions(
          Array.isArray(course?.sessions)
            ? course.sessions.map((session) => ({
                title: session?.title || "",
                startDate: session?.startDate || "",
                endDate: session?.endDate || "",
                startTime: session?.startTime || "",
                endTime: session?.endTime || "",
                location: session?.location || "",
                meetingLink: session?.meetingLink || session?.onlineLink || "",
                capacity: session?.capacity ?? "",
                instructorId:
                  session?.instructorId || session?.instructor?._id || course?.instructorId || course?.instructor?._id || "",
              }))
            : []
        );
        setStudents(Array.isArray(course?.students) ? course.students : []);
      } catch (err) {
        console.error("fetchCourseById error:", err);
        setError("Failed to load course data.");
      } finally {
        setPageLoading(false);
      }
    };

    fetchTeachers();
    if (isEditMode) fetchCourseById();
  }, [id, isEditMode]);

  const validateForm = () => {
    if (!form.title.trim()) return "Please enter course title.";
    if (!form.category.trim()) return "Please select a category.";
    if (!form.instructorId.trim()) return "Please select an instructor.";
    if (!form.isFree && Number(form.price || 0) <= 0) return "Please enter a price greater than 0 or mark this course as free.";
    for (const session of sessions) {
      if (!session.title.trim()) return "Please enter a session title.";
      if (!session.startDate || !session.endDate) return "Please select both start and end dates for every session.";
      if (!session.startTime || !session.endTime) return "Please select both start and end times for every session.";
      if (!session.instructorId) return "Please select an instructor for every session.";
      if (!session.capacity || Number(session.capacity) <= 0) return "Please enter capacity greater than 0 for every session.";
      if (session.startDate > session.endDate) return "A session end date must be after its start date.";
      if (session.startDate === session.endDate && session.startTime >= session.endTime) return "A session end time must be after its start time.";
    }
    return "";
  };

  const buildPayload = () => ({
    title: form.title, shortDescription: form.shortDescription, description: form.description, category: form.category,
    instructorId: form.instructorId, thumbnailUrl: form.thumbnailUrl, price: Number(form.price || 0),
    discountPrice: Number(form.discountPrice || 0), isFree: Boolean(form.isFree), status: form.status,
    visibility: form.visibility, level: form.level, durationText: form.durationText, maxStudents: Number(form.maxStudents || 0),
    requirements: form.requirements.split("\n").map((item) => item.trim()).filter(Boolean),
    objectives: form.objectives.split("\n").map((item) => item.trim()).filter(Boolean),
    allowEnrollment: Boolean(form.allowEnrollment), hasCertificate: Boolean(form.hasCertificate), featured: Boolean(form.featured),
    curriculum: sections,
    sessions: sessions.map((session) => ({
      title: session.title,
      startDate: session.startDate || null,
      endDate: session.endDate || null,
      startTime: session.startTime || null,
      endTime: session.endTime || null,
      location: session.location || null,
      meetingLink: session.meetingLink || null,
      capacity: Number(session.capacity || 0),
      instructorId: session.instructorId || null,
    })),
  });

  const handleSessionChange = (index, field, value) => {
    setSessions((prev) =>
      prev.map((session, sessionIndex) =>
        sessionIndex === index ? { ...session, [field]: value } : session
      )
    );
  };

  const handleAddSession = () => {
    setSessions((prev) => [
      ...prev,
      {
        ...createEmptySession(),
        instructorId: form.instructorId || "",
      },
    ]);
  };

  const handleRemoveSession = (index) => {
    setSessions((prev) => prev.filter((_, sessionIndex) => sessionIndex !== index));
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
      if (overrideStatus) payload.status = overrideStatus;
      let res;
      if (thumbnailFile) {
        const formData = new FormData();
        formData.append("thumbnail", thumbnailFile);
        formData.append("data", JSON.stringify(payload));
        res = isEditMode
          ? await api.put(`/admin/courses/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } })
          : await api.post("/admin/courses", formData, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        res = isEditMode ? await api.put(`/admin/courses/${id}`, payload) : await api.post("/admin/courses", payload);
      }
      const savedCourse = res.data?.data || res.data;
      setSuccess(isEditMode ? "Course updated successfully." : "Course created successfully.");
      if (!isEditMode && (savedCourse?._id || savedCourse?.id)) navigate(`/courses/${savedCourse._id || savedCourse.id}/edit`);
    } catch (err) {
      console.error("handleSave error:", err);
      setError(err?.response?.data?.message || "Failed to save course.");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading || teacherLoading) {
    return <Box sx={{ minHeight: 420, display: "grid", placeItems: "center" }}><CircularProgress /></Box>;
  }

  return (
    <Stack spacing={3}>
      <Paper elevation={0} sx={{ p: 2.5, borderRadius: 4, border: "1px solid #e5e7eb", background: "linear-gradient(135deg, rgba(10,93,125,0.08), rgba(124,58,237,0.05) 60%, rgba(255,255,255,1) 100%)" }}>
        <Stack direction={{ xs: "column", lg: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", lg: "center" }} spacing={2}>
          <Box>
            <Typography sx={{ fontSize: 13, color: "#64748b", mb: 0.75 }}>Admin {">"} Courses {">"} {pageTitle}</Typography>
            <Typography sx={{ fontSize: 34, fontWeight: 800, color: "#0f172a" }}>{pageTitle}</Typography>
            <Typography sx={{ color: "#64748b", mt: 0.75 }}>Build the course details, schedule, pricing, and publishing settings.</Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate("/courses")} sx={buttonPillStyle}>Back</Button>
            <Button variant="outlined" startIcon={<PreviewRoundedIcon />} onClick={() => navigate(`/admin/courses/approvals/${id || ""}`)} disabled={!isEditMode} sx={buttonPillStyle}>Preview</Button>
            <Button variant="outlined" startIcon={<SaveRoundedIcon />} onClick={() => handleSave("draft")} disabled={loading} sx={buttonPillStyle}>Save Draft</Button>
            <Button variant="contained" onClick={() => handleSave(form.status === "published" ? "published" : "approved")} disabled={loading} sx={primaryButtonStyle}>{loading ? "Saving..." : "Save Changes"}</Button>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.7fr) 360px" }, gap: 2.5, alignItems: "start" }}>
        <Paper elevation={0} sx={{ borderRadius: 4, border: "1px solid #e5e7eb", overflow: "hidden" }}>
          <Box sx={{ px: 2.5, pt: 2.25 }}>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} variant="scrollable" scrollButtons="auto" sx={{ "& .MuiTab-root": { textTransform: "none", minHeight: 44, fontWeight: 700 } }}>
              <Tab label="General Info" />
              <Tab label="Curriculum" />
              <Tab label="Sessions" />
              <Tab label="Pricing" />
              <Tab label="Settings" />
              <Tab label="Students" />
            </Tabs>
          </Box>
          <Divider />
          <Box sx={{ p: 2.5 }}>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={8}>
                  <Stack spacing={2}>
                    <SectionTitle icon={<MenuBookRoundedIcon />} text="Course Content" />
                    <TextField label="Course Title" value={form.title} onChange={(e) => handleChange("title", e.target.value)} fullWidth />
                    <TextField label="Short Description" value={form.shortDescription} onChange={(e) => handleChange("shortDescription", e.target.value)} fullWidth />
                    <TextField label="Course Description" value={form.description} onChange={(e) => handleChange("description", e.target.value)} fullWidth multiline minRows={6} />
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField label="Requirements (1 line = 1 item)" value={form.requirements} onChange={(e) => handleChange("requirements", e.target.value)} fullWidth multiline minRows={5} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Objectives (1 line = 1 item)" value={form.objectives} onChange={(e) => handleChange("objectives", e.target.value)} fullWidth multiline minRows={5} />
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Stack spacing={2}>
                    <SectionTitle icon={<SchoolRoundedIcon />} text="Course Setup" />
                    <TextField select label="Category" value={form.category} onChange={(e) => handleChange("category", e.target.value)} fullWidth>{categoryOptions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
                    <TextField select label="Instructor" value={form.instructorId} onChange={(e) => handleChange("instructorId", e.target.value)} fullWidth>{teachers.map((teacher) => <MenuItem key={teacher._id || teacher.id} value={teacher._id || teacher.id}>{teacher.name || `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || teacher.email}</MenuItem>)}</TextField>
                    <TextField select label="Level" value={form.level} onChange={(e) => handleChange("level", e.target.value)} fullWidth>{levelOptions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
                    <TextField label="Duration Text" placeholder="e.g. 8 weeks / 20 hours" value={form.durationText} onChange={(e) => handleChange("durationText", e.target.value)} fullWidth />

                    <TextField label="Thumbnail URL" value={form.thumbnailUrl} onChange={(e) => handleChange("thumbnailUrl", e.target.value)} fullWidth />
                    <Button variant="outlined" component="label" sx={buttonPillStyle}>Upload Thumbnail<input hidden type="file" accept="image/*" onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)} /></Button>
                  </Stack>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <CurriculumBuilder sections={sections} setSections={setSections} />
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Stack spacing={2.5}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", md: "center" }}
                  spacing={1.5}
                >
                  <Box>
                    <SectionTitle icon={<GroupsRoundedIcon />} text="Course Sessions" />
                    <Typography sx={{ fontSize: 14, color: "#64748b", mt: 0.5 }}>
                      Set the date, time, location, capacity, and instructor for each teaching round.
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    startIcon={<AddRoundedIcon />}
                    onClick={handleAddSession}
                    sx={buttonPillStyle}
                  >
                    Add Session
                  </Button>
                </Stack>

                {sessions.length === 0 ? (
                  <Alert severity="info">No sessions added yet.</Alert>
                ) : (
                  <Stack spacing={2}>
                    {sessions.map((session, index) => (
                      <Paper
                        key={`session-${index}`}
                        elevation={0}
                        sx={{ p: 2.25, borderRadius: 4, border: "1px solid #e5e7eb", backgroundColor: "#fff" }}
                      >
                        <Stack spacing={2}>
                          <Stack
                            direction={{ xs: "column", md: "row" }}
                            justifyContent="space-between"
                            alignItems={{ xs: "flex-start", md: "center" }}
                            spacing={1}
                          >
                            <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
                              Session {index + 1}
                            </Typography>
                            <Button
                              color="error"
                              startIcon={<DeleteRoundedIcon />}
                              onClick={() => handleRemoveSession(index)}
                              sx={{ textTransform: "none", fontWeight: 700 }}
                            >
                              Remove
                            </Button>
                          </Stack>

                          <Grid container spacing={2}>
                            <Grid item xs={12}>
                              <TextField
                                label="Session Name"
                                placeholder="e.g. Weekend Batch A"
                                value={session.title}
                                onChange={(e) => handleSessionChange(index, "title", e.target.value)}
                                fullWidth
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                type="date"
                                label="Start Date"
                                value={session.startDate}
                                onChange={(e) => handleSessionChange(index, "startDate", e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                type="date"
                                label="End Date"
                                value={session.endDate}
                                onChange={(e) => handleSessionChange(index, "endDate", e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                type="time"
                                label="Start Time"
                                value={session.startTime}
                                onChange={(e) => handleSessionChange(index, "startTime", e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ step: 300 }}
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                type="time"
                                label="End Time"
                                value={session.endTime}
                                onChange={(e) => handleSessionChange(index, "endTime", e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ step: 300 }}
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                label="Location"
                                placeholder="Room 401 / อาคาร A"
                                value={session.location}
                                onChange={(e) => handleSessionChange(index, "location", e.target.value)}
                                fullWidth
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                label="Online Meeting Link"
                                placeholder="Zoom / Google Meet URL"
                                value={session.meetingLink}
                                onChange={(e) => handleSessionChange(index, "meetingLink", e.target.value)}
                                fullWidth
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                type="number"
                                label="Capacity"
                                value={session.capacity}
                                onChange={(e) => handleSessionChange(index, "capacity", e.target.value)}
                                fullWidth
                              />
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <TextField
                                select
                                label="Session Instructor"
                                value={session.instructorId}
                                onChange={(e) => handleSessionChange(index, "instructorId", e.target.value)}
                                fullWidth
                              >
                                {teachers.map((teacher) => (
                                  <MenuItem key={teacher._id || teacher.id} value={teacher._id || teacher.id}>
                                    {teacher.name || `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || teacher.email}
                                  </MenuItem>
                                ))}
                              </TextField>
                            </Grid>
                          </Grid>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Stack>
            </TabPanel>

            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={panelStyle}>
                    <Stack spacing={2}>
                      <SectionTitle icon={<PaidRoundedIcon />} text="Pricing" />
                      <TextField type="number" label="Price" value={form.price} onChange={(e) => handleChange("price", e.target.value)} fullWidth />
                      <TextField type="number" label="Discount Price" value={form.discountPrice} onChange={(e) => handleChange("discountPrice", e.target.value)} fullWidth />
                      <TextField select label="Is Free" value={String(form.isFree)} onChange={(e) => handleChange("isFree", e.target.value === "true")} fullWidth><MenuItem value="false">No</MenuItem><MenuItem value="true">Yes</MenuItem></TextField>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={4}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={panelStyle}>
                    <Stack spacing={2}>
                      <SectionTitle icon={<SettingsRoundedIcon />} text="Publishing" />
                      <TextField select label="Status" value={form.status} onChange={(e) => handleChange("status", e.target.value)} fullWidth>{statusOptions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
                      <TextField select label="Visibility" value={form.visibility} onChange={(e) => handleChange("visibility", e.target.value)} fullWidth><MenuItem value="private">private</MenuItem><MenuItem value="public">public</MenuItem></TextField>
                      <TextField type="number" label="Max Students" value={form.maxStudents} onChange={(e) => handleChange("maxStudents", e.target.value)} fullWidth />
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={panelStyle}>
                    <Stack spacing={2}>
                      <SectionTitle icon={<SettingsRoundedIcon />} text="Enrollment Settings" />
                      <TextField select label="Allow Enrollment" value={String(form.allowEnrollment)} onChange={(e) => handleChange("allowEnrollment", e.target.value === "true")} fullWidth><MenuItem value="true">Yes</MenuItem><MenuItem value="false">No</MenuItem></TextField>
                      <TextField select label="Has Certificate" value={String(form.hasCertificate)} onChange={(e) => handleChange("hasCertificate", e.target.value === "true")} fullWidth><MenuItem value="false">No</MenuItem><MenuItem value="true">Yes</MenuItem></TextField>
                      <TextField select label="Featured" value={String(form.featured)} onChange={(e) => handleChange("featured", e.target.value === "true")} fullWidth><MenuItem value="false">No</MenuItem><MenuItem value="true">Yes</MenuItem></TextField>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </TabPanel>

            <TabPanel value={tabValue} index={5}>
              {students.length === 0 ? <Alert severity="info">No students enrolled in this course yet.</Alert> : (
                <Stack spacing={2}>
                  {students.map((student, index) => (
                    <Paper key={student._id || student.id || index} elevation={0} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", p: 2, backgroundColor: "#fff" }}>
                      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}>
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>{student.name || `${student.firstName || ""} ${student.lastName || ""}`.trim() || "-"}</Typography>
                          <Typography variant="body2" color="text.secondary">{student.email || "-"}</Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                          <Chip label={`Progress: ${student.progress || 0}%`} color="primary" variant="outlined" />
                          <Chip label={`Score: ${student.score || 0}`} color="success" variant="outlined" />
                        </Stack>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </TabPanel>
          </Box>
        </Paper>

        <Stack spacing={2.5}>
          <Paper elevation={0} sx={panelStyle}>
            <Stack spacing={2}>
              <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>Course Summary</Typography>
              <PreviewImage form={form} thumbnailFile={thumbnailFile} />
              <InfoRow label="Status" value={form.status || "draft"} />
              <InfoRow label="Level" value={form.level || "beginner"} />
              <InfoRow label="Price" value={form.isFree ? "Free course" : formatCurrency(form.discountPrice || form.price || 0)} />
              <InfoRow label="Sessions" value={`${sessions.length} round(s)`} />
            </Stack>
          </Paper>
          <Paper elevation={0} sx={panelStyle}>
            <Stack spacing={1.5}>
              <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>Quick Notes</Typography>
              <Typography sx={{ color: "#64748b", fontSize: 14 }}>Use the `Sessions` tab to manage actual teaching dates, times, rooms, online links, capacity, and session instructors.</Typography>
              <Typography sx={{ color: "#64748b", fontSize: 14 }}>If your backend stores these fields already, they will appear again when reopening this page.</Typography>
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  );
}

function SectionTitle({ icon, text }) {
  return <Stack direction="row" spacing={1} alignItems="center"><Box sx={{ color: "#0a5d7d", display: "grid", placeItems: "center" }}>{icon}</Box><Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>{text}</Typography></Stack>;
}

function PreviewImage({ form, thumbnailFile }) {
  const previewSrc = thumbnailFile ? URL.createObjectURL(thumbnailFile) : form.thumbnailUrl || "";
  return previewSrc ? <Box component="img" src={previewSrc} alt="thumbnail preview" sx={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 3, border: "1px solid #dbe5ef" }} /> : <Box sx={{ height: 180, borderRadius: 3, border: "1px dashed #cbd5e1", background: "linear-gradient(135deg, rgba(10,93,125,0.12), rgba(124,58,237,0.08))", display: "grid", placeItems: "center" }}><Typography sx={{ color: "#475569", fontWeight: 700 }}>No thumbnail selected</Typography></Box>;
}

function InfoRow({ label, value }) {
  return <Box sx={{ p: 1.5, borderRadius: 3, border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}><Typography sx={{ fontSize: 12, color: "#64748b", mb: 0.4 }}>{label}</Typography><Typography sx={{ fontWeight: 700, color: "#0f172a" }}>{value || "-"}</Typography></Box>;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(Number(value || 0));
}

const panelStyle = { p: 2.25, borderRadius: 4, border: "1px solid #e5e7eb", backgroundColor: "#fff" };
const buttonPillStyle = { height: 40, borderRadius: "999px", textTransform: "none", fontWeight: 700 };
const primaryButtonStyle = { height: 40, borderRadius: "999px", textTransform: "none", fontWeight: 700, boxShadow: "none", backgroundColor: "#0a5d7d", "&:hover": { backgroundColor: "#084a63", boxShadow: "none" } };

export default AdminCourseFormPage;
