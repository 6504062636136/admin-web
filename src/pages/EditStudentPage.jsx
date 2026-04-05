import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

const FILE_BASE_URL =
  import.meta.env.VITE_FILE_BASE_URL || "http://localhost:4000";

function unwrapUserPayload(payload) {
  let current = payload;
  for (let i = 0; i < 3; i += 1) {
    if (!current || typeof current !== "object") break;
    if (current?.data && typeof current.data === "object" && !Array.isArray(current.data)) {
      current = current.data;
      continue;
    }
    if (current?.user && typeof current.user === "object" && !Array.isArray(current.user)) {
      current = current.user;
      continue;
    }
    break;
  }
  return current || {};
}

function normalizeStatus(status) {
  const value = String(status || "").trim().toLowerCase();
  if (value === "active") return "Active";
  if (value === "pending") return "Pending";
  if (value === "inactive") return "Inactive";
  return status || "Active";
}

function EditStudentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    placeOfBirth: "",
    schoolName: "",
    gradeLevel: "",
    program: "",
    city: "",
    parentName: "",
    parentPhone: "",
    status: "Active",
    role: "student",
  });

  const [existingFiles, setExistingFiles] = useState({
    photoUrl: "",
    transcriptUrl: "",
    studentCardUrl: "",
  });

  const [files, setFiles] = useState({
    photo: null,
    transcript: null,
    studentCard: null,
  });

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const getFileUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${FILE_BASE_URL}${url}`;
  };

  const fetchStudent = useCallback(async () => {
    try {
      setPageLoading(true);

      const res = await api.get(`/admin/users/${id}`);
      const user = unwrapUserPayload(res.data);

      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        password: "",
        phone: user.phone || "",
        address: user.address || "",
        dateOfBirth: user.dateOfBirth || "",
        placeOfBirth: user.placeOfBirth || "",
        schoolName: user.schoolName || "",
        gradeLevel: user.gradeLevel || "",
        program: user.program || "",
        city: user.city || "",
        parentName: user.parentName || "",
        parentPhone: user.parentPhone || "",
        status: normalizeStatus(user.status),
        role: user.role || "student",
      });

      setExistingFiles({
        photoUrl: user.photoUrl || "",
        transcriptUrl: user.transcriptUrl || "",
        studentCardUrl: user.studentCardUrl || "",
      });
    } catch (error) {
      console.error("Fetch student detail error:", error);
      alert("โหลดข้อมูลนักเรียนไม่สำเร็จ");
    } finally {
      setPageLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    const file = selectedFiles?.[0] || null;

    setFiles((prev) => ({
      ...prev,
      [name]: file,
    }));
  };

  const handleCancel = () => {
    navigate("/students");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const submitData = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (key === "password" && !String(value || "").trim()) return;
        submitData.append(key, value);
      });

      submitData.append(
        "name",
        `${formData.firstName} ${formData.lastName}`.trim()
      );

      if (files.photo) {
        submitData.append("photo", files.photo);
      }

      if (files.transcript) {
        submitData.append("transcript", files.transcript);
      }

      if (files.studentCard) {
        submitData.append("studentCard", files.studentCard);
      }

      await api.put(`/admin/users/${id}`, submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      navigate("/students");
    } catch (error) {
      console.error("Update student error:", error);
      alert(error?.response?.data?.error || "แก้ไขข้อมูลนักเรียนไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <Box>
        <Typography sx={{ fontSize: 24, fontWeight: 700 }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
        Student {">"} Edit Student
      </Typography>

      <Typography sx={{ fontSize: 38, fontWeight: 800, color: "#111827", mb: 3 }}>
        Edit Student
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: "22px",
            overflow: "hidden",
            border: "1px solid #e5e7eb",
            mb: 3,
          }}
        >
          <Box
            sx={{
              backgroundColor: "#0a5d7d",
              color: "#fff",
              px: 3,
              py: 1.8,
            }}
          >
            <Typography sx={{ fontSize: 28, fontWeight: 800 }}>
              Personal Details
            </Typography>
          </Box>

          <Box sx={{ p: 3 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 3,
              }}
            >
              <Box>
                <FieldLabel text="First Name *" />
                <TextField
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Email *" />
                <TextField
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Password (leave blank if not changing)" />
                <TextField
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  fullWidth
                />

                <FieldLabel text="Address *" />
                <TextField
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  minRows={2}
                  required
                />
              </Box>

              <Box>
                <FieldLabel text="Last Name *" />
                <TextField
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Phone *" />
                <TextField
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Current Photo" />
                {existingFiles.photoUrl ? (
                  <Box sx={{ mb: 2 }}>
                    <img
                      src={getFileUrl(existingFiles.photoUrl)}
                      alt="Student"
                      style={{
                        width: 140,
                        height: 140,
                        objectFit: "cover",
                        borderRadius: 12,
                        border: "1px solid #e5e7eb",
                      }}
                    />
                  </Box>
                ) : (
                  <Typography sx={{ color: "#6b7280", mb: 2 }}>
                    ไม่มีรูปเดิม
                  </Typography>
                )}

                <FieldLabel text="Replace Photo (PNG, JPG, JPEG)" />
                <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                  {files.photo ? files.photo.name : "Upload New Image"}
                  <input
                    type="file"
                    hidden
                    name="photo"
                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                    onChange={handleFileChange}
                  />
                </Button>
              </Box>

              <Box>
                <FieldLabel text="Date of Birth *" />
                <TextField
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Box>

              <Box>
                <FieldLabel text="Place of Birth *" />
                <TextField
                  name="placeOfBirth"
                  value={formData.placeOfBirth}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Box>
            </Box>
          </Box>
        </Paper>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 3,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              borderRadius: "22px",
              overflow: "hidden",
              border: "1px solid #e5e7eb",
            }}
          >
            <Box
              sx={{
                backgroundColor: "#0a5d7d",
                color: "#fff",
                px: 3,
                py: 1.8,
              }}
            >
              <Typography sx={{ fontSize: 28, fontWeight: 800 }}>
                Academic Information
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <FieldLabel text="School Name *" />
              <TextField
                name="schoolName"
                value={formData.schoolName}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Grade Level *" />
              <TextField
                name="gradeLevel"
                value={formData.gradeLevel}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Program / Major" />
              <TextField
                name="program"
                value={formData.program}
                onChange={handleChange}
                fullWidth
              />

              <FieldLabel text="City *" />
              <TextField
                name="city"
                value={formData.city}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Parent Name *" />
              <TextField
                name="parentName"
                value={formData.parentName}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Parent Phone *" />
              <TextField
                name="parentPhone"
                value={formData.parentPhone}
                onChange={handleChange}
                fullWidth
                required
              />
            </Box>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              borderRadius: "22px",
              overflow: "hidden",
              border: "1px solid #e5e7eb",
            }}
          >
            <Box
              sx={{
                backgroundColor: "#0a5d7d",
                color: "#fff",
                px: 3,
                py: 1.8,
              }}
            >
              <Typography sx={{ fontSize: 28, fontWeight: 800 }}>
                Documents
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <FieldLabel text="Current Transcript" />
              {existingFiles.transcriptUrl ? (
                <a
                  href={getFileUrl(existingFiles.transcriptUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open current transcript
                </a>
              ) : (
                <Typography sx={{ color: "#6b7280", mb: 2 }}>
                  ไม่มีไฟล์เดิม
                </Typography>
              )}

              <FieldLabel text="Replace Transcript (PDF)" />
              <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                {files.transcript ? files.transcript.name : "Upload New PDF"}
                <input
                  type="file"
                  hidden
                  name="transcript"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                />
              </Button>

              <FieldLabel text="Current Student Card" />
              {existingFiles.studentCardUrl ? (
                <a
                  href={getFileUrl(existingFiles.studentCardUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open current student card
                </a>
              ) : (
                <Typography sx={{ color: "#6b7280", mb: 2 }}>
                  ไม่มีไฟล์เดิม
                </Typography>
              )}

              <FieldLabel text="Replace Student Card (PDF / JPG / PNG)" />
              <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                {files.studentCard ? files.studentCard.name : "Upload New File"}
                <input
                  type="file"
                  hidden
                  name="studentCard"
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  onChange={handleFileChange}
                />
              </Button>

              <FieldLabel text="Status" />
              <TextField
                select
                name="status"
                value={formData.status}
                onChange={handleChange}
                fullWidth
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Box>
          </Paper>
        </Box>

        <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 4 }}>
          <Button
            type="button"
            onClick={handleCancel}
            sx={{
              minWidth: 140,
              height: 52,
              borderRadius: "999px",
              backgroundColor: "#d1d5db",
              color: "#111827",
              textTransform: "none",
              fontSize: 20,
              fontWeight: 800,
              "&:hover": {
                backgroundColor: "#c4c9d1",
              },
            }}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={loading}
            sx={{
              minWidth: 220,
              height: 52,
              borderRadius: "999px",
              backgroundColor: "#0a5d7d",
              color: "#fff",
              textTransform: "none",
              fontSize: 18,
              fontWeight: 800,
              "&:hover": {
                backgroundColor: "#084a63",
              },
              "&.Mui-disabled": {
                backgroundColor: "#94a3b8",
                color: "#fff",
              },
            }}
          >
            {loading ? "Updating..." : "Update Student"}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

function FieldLabel({ text }) {
  return (
    <Typography
      sx={{
        fontSize: 14,
        fontWeight: 700,
        color: "#111827",
        mb: 1,
        mt: 1.5,
      }}
    >
      {text}
    </Typography>
  );
}

export default EditStudentPage;
