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
  Snackbar,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function AddStudentPage() {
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
    schoolName: "",
    gradeLevel: "",
    program: "",
    city: "",
    parentName: "",
    parentPhone: "",
    photoUrl: "",
    transcriptUrl: "",
    studentCardUrl: "",
    status: "Active",
    role: "student",
  });

  const [files, setFiles] = useState({
    photoFile: null,
    transcriptFile: null,
    studentCardFile: null,
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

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

      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      if (files.photoFile) data.append("photo", files.photoFile);
      if (files.transcriptFile) data.append("transcript", files.transcriptFile);
      if (files.studentCardFile) data.append("studentCard", files.studentCardFile);

      await api.post("/admin/users", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setToast({
        open: true,
        message: "Success",
        severity: "success",
      });

      setTimeout(() => {
        navigate("/students");
      }, 1200);
    } catch (error) {
      console.error("Create student error:", error);

      setToast({
        open: true,
        message: error?.response?.data?.error || "Validation Error",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
        Student {">"} Add New Student
      </Typography>

      <Typography sx={{ fontSize: 38, fontWeight: 800, color: "#111827", mb: 3 }}>
        Add New Student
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

                <FieldLabel text="Email *" />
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
                  placeholder="12 March 2008"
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
                  Academic Information
                </Typography>
              </Box>

              <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <FieldLabel text="School Name *" />
                    <TextField
                      name="schoolName"
                      value={formData.schoolName}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Grade Level *" />
                    <TextField
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleChange}
                      fullWidth
                      placeholder="Grade 10 / ม.4"
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Program / Major" />
                    <TextField
                      name="program"
                      value={formData.program}
                      onChange={handleChange}
                      fullWidth
                      placeholder="Science-Math"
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

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Parent Name *" />
                    <TextField
                      name="parentName"
                      value={formData.parentName}
                      onChange={handleChange}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FieldLabel text="Parent Phone *" />
                    <TextField
                      name="parentPhone"
                      value={formData.parentPhone}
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
                    <FieldLabel text="Upload Student Card (PDF / JPG / PNG)" />
                    <Button variant="outlined" component="label" fullWidth sx={{ height: 56 }}>
                      {files.studentCardFile
                        ? files.studentCardFile.name
                        : "Upload file"}
                      <input
                        type="file"
                        hidden
                        name="studentCardFile"
                        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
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
            {loading ? "Uploading..." : "Create Account"}
          </Button>
        </Stack>
      </Box>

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

export default AddStudentPage;