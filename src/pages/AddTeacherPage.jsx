import { useState } from "react";
import {
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { uploadFileToStorage } from "../firebase/storage";

function AddTeacherPage() {
  const navigate = useNavigate();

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
    degreeCertificateUrl: "",
    teachingLicenseUrl: "",
    transcriptUrl: "",
    photoUrl: "",
    status: "Active",
    role: "teacher",
  });

  const [files, setFiles] = useState({
    photoFile: null,
    degreeCertificateFile: null,
    teachingLicenseFile: null,
    transcriptFile: null,
  });

  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let photoUrl = "";
      let degreeCertificateUrl = "";
      let teachingLicenseUrl = "";
      let transcriptUrl = "";

      if (files.photoFile) {
        photoUrl = await uploadFileToStorage(files.photoFile, "teachers/photos");
      }

      if (files.degreeCertificateFile) {
        degreeCertificateUrl = await uploadFileToStorage(
          files.degreeCertificateFile,
          "teachers/documents/degree-certificates"
        );
      }

      if (files.teachingLicenseFile) {
        teachingLicenseUrl = await uploadFileToStorage(
          files.teachingLicenseFile,
          "teachers/documents/teaching-licenses"
        );
      }

      if (files.transcriptFile) {
        transcriptUrl = await uploadFileToStorage(
          files.transcriptFile,
          "teachers/documents/transcripts"
        );
      }

      await api.post("/admin/users", {
        ...formData,
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        role: "teacher",
        photoUrl,
        degreeCertificateUrl,
        teachingLicenseUrl,
        transcriptUrl,
      });

      navigate("/teachers");
    } catch (error) {
      console.error("Create teacher error:", error);
      alert("สร้างข้อมูลครูไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
        Teacher {">"} Add New Teacher
      </Typography>

      <Typography sx={{ fontSize: 38, fontWeight: 800, color: "#111827", mb: 3 }}>
        Add New Teacher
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
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FieldLabel text="First Name *" />
                <TextField
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Email Name *" />
                <TextField
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <FieldLabel text="Password *" />
                <TextField
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  fullWidth
                  required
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
              </Grid>

              <Grid item xs={12} md={6}>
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

                <FieldLabel text="Photo * (PNG, JPG, JPEG)" />
                <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                  {files.photoFile ? files.photoFile.name : "Upload Image"}
                  <input
                    type="file"
                    hidden
                    name="photoFile"
                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                    onChange={handleFileChange}
                  />
                </Button>
              </Grid>

              <Grid item xs={12} md={6}>
                <FieldLabel text="Date of Birth *" />
                <TextField
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  fullWidth
                  placeholder="12 March 1985"
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FieldLabel text="Place of Birth *" />
                <TextField
                  name="placeOfBirth"
                  value={formData.placeOfBirth}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
            </Grid>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: "22px",
                overflow: "hidden",
                border: "1px solid #e5e7eb",
                height: "100%",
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
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <FieldLabel text="University *" />
                    <TextField
                      name="university"
                      value={formData.university}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Degree *" />
                    <TextField
                      name="degree"
                      value={formData.degree}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Start & End Date *" />
                    <TextField
                      name="startEndDate"
                      value={formData.startEndDate}
                      onChange={handleChange}
                      fullWidth
                      placeholder="2007 - 2012"
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="City *" />
                    <TextField
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <FieldLabel text="Subject *" />
                    <TextField
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: "22px",
                overflow: "hidden",
                border: "1px solid #e5e7eb",
                height: "100%",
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
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <FieldLabel text="Upload Degree Certificate (PDF)" />
                    <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                      {files.degreeCertificateFile
                        ? files.degreeCertificateFile.name
                        : "Upload file (PDF)"}
                      <input
                        type="file"
                        hidden
                        name="degreeCertificateFile"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                      />
                    </Button>
                  </Grid>

                  <Grid item xs={12}>
                    <FieldLabel text="Upload Teaching License (PDF)" />
                    <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                      {files.teachingLicenseFile
                        ? files.teachingLicenseFile.name
                        : "Upload file (PDF)"}
                      <input
                        type="file"
                        hidden
                        name="teachingLicenseFile"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                      />
                    </Button>
                  </Grid>

                  <Grid item xs={12}>
                    <FieldLabel text="Upload Transcript (PDF)" />
                    <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                      {files.transcriptFile
                        ? files.transcriptFile.name
                        : "Upload file (PDF)"}
                      <input
                        type="file"
                        hidden
                        name="transcriptFile"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                      />
                    </Button>
                  </Grid>

                  <Grid item xs={12}>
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
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <Stack
          direction="row"
          spacing={2}
          justifyContent="flex-end"
          sx={{ mt: 4 }}
        >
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
              fontSize: 26,
              fontWeight: 800,
              "&:hover": {
                backgroundColor: "#c4c9d1",
              },
            }}
          >
            Cancle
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
            {loading ? "Uploading..." : "Create Account"}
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

export default AddTeacherPage;