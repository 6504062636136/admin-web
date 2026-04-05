import { useEffect, useState } from "react";
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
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

function EditTeacherPage() {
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
    subject: "",
    degree: "",
    university: "",
    city: "",
    startEndDate: "",
    status: "Active",
    role: "teacher",
  });

  const [existingFiles, setExistingFiles] = useState({
    photoUrl: "",
    degreeCertificateUrl: "",
    teachingLicenseUrl: "",
    transcriptUrl: "",
  });

  const [files, setFiles] = useState({
    photo: null,
    degreeCertificate: null,
    teachingLicense: null,
    transcript: null,
  });

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const getFileUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `${FILE_BASE_URL}${url}`;
  };

  useEffect(() => {
    let cancelled = false;

    const fetchTeacher = async () => {
      try {
        setPageLoading(true);

        const res = await api.get(`/admin/users/${id}`);
        const user = unwrapUserPayload(res.data);

        if (cancelled) return;

        setFormData({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          password: "",
          phone: user.phone || "",
          address: user.address || "",
          dateOfBirth: user.dateOfBirth || "",
          placeOfBirth: user.placeOfBirth || "",
          subject: user.subject || "",
          degree: user.degree || "",
          university: user.university || "",
          city: user.city || "",
          startEndDate: user.startEndDate || "",
          status: normalizeStatus(user.status),
          role: user.role || "teacher",
        });

        setExistingFiles({
          photoUrl: user.photoUrl || "",
          degreeCertificateUrl: user.degreeCertificateUrl || "",
          teachingLicenseUrl: user.teachingLicenseUrl || "",
          transcriptUrl: user.transcriptUrl || "",
        });
      } catch (error) {
        console.error("Fetch teacher detail error:", error);

        if (cancelled) return;

        setToast({
          open: true,
          message: "Validation Error",
          severity: "error",
        });
      } finally {
        if (!cancelled) setPageLoading(false);
      }
    };

    fetchTeacher();

    return () => {
      cancelled = true;
    };
  }, [id]);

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
    navigate("/teachers");
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    setOpenConfirmDialog(true);
  };

  const handleSubmit = async () => {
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

      if (files.degreeCertificate) {
        submitData.append("degreeCertificate", files.degreeCertificate);
      }

      if (files.teachingLicense) {
        submitData.append("teachingLicense", files.teachingLicense);
      }

      if (files.transcript) {
        submitData.append("transcript", files.transcript);
      }

      await api.put(`/admin/users/${id}`, submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setOpenConfirmDialog(false);

      setToast({
        open: true,
        message: "Success",
        severity: "success",
      });

      setTimeout(() => {
        navigate("/teachers");
      }, 1200);
    } catch (error) {
      console.error("Update teacher error:", error);

      setOpenConfirmDialog(false);

      setToast({
        open: true,
        message: error?.response?.data?.error || "Validation Error",
        severity: "error",
      });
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
        Teacher {">"} Edit Teacher
      </Typography>

      <Typography sx={{ fontSize: 38, fontWeight: 800, color: "#111827", mb: 3 }}>
        Edit Teacher
      </Typography>

      <Box component="form" onSubmit={handleOpenConfirm}>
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
                      alt="Teacher"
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
                Education
              </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
              <FieldLabel text="University *" />
              <TextField
                name="university"
                value={formData.university}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Degree *" />
              <TextField
                name="degree"
                value={formData.degree}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Start & End Date *" />
              <TextField
                name="startEndDate"
                value={formData.startEndDate}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="City *" />
              <TextField
                name="city"
                value={formData.city}
                onChange={handleChange}
                fullWidth
                required
              />

              <FieldLabel text="Subject *" />
              <TextField
                name="subject"
                value={formData.subject}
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
              <FieldLabel text="Current Degree Certificate" />
              {existingFiles.degreeCertificateUrl ? (
                <a
                  href={getFileUrl(existingFiles.degreeCertificateUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open current degree certificate
                </a>
              ) : (
                <Typography sx={{ color: "#6b7280", mb: 2 }}>
                  ไม่มีไฟล์เดิม
                </Typography>
              )}

              <FieldLabel text="Replace Degree Certificate (PDF)" />
              <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                {files.degreeCertificate
                  ? files.degreeCertificate.name
                  : "Upload New PDF"}
                <input
                  type="file"
                  hidden
                  name="degreeCertificate"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                />
              </Button>

              <FieldLabel text="Current Teaching License" />
              {existingFiles.teachingLicenseUrl ? (
                <a
                  href={getFileUrl(existingFiles.teachingLicenseUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open current teaching license
                </a>
              ) : (
                <Typography sx={{ color: "#6b7280", mb: 2 }}>
                  ไม่มีไฟล์เดิม
                </Typography>
              )}

              <FieldLabel text="Replace Teaching License (PDF)" />
              <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                {files.teachingLicense
                  ? files.teachingLicense.name
                  : "Upload New PDF"}
                <input
                  type="file"
                  hidden
                  name="teachingLicense"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                />
              </Button>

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
            {loading ? "Updating..." : "Update Teacher"}
          </Button>
        </Stack>
      </Box>

      <Dialog
        open={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
      >
        <DialogTitle>Confirm Update</DialogTitle>
        <DialogContent>
          <Typography>Do you want to update this information?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenConfirmDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Updating..." : "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%", fontWeight: 700 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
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

export default EditTeacherPage;
