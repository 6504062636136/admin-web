import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

function AdminAccessDeniedPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
      <Stack spacing={2} sx={{ maxWidth: 480, width: "100%" }}>
        <Typography variant="h4" fontWeight={700}>Access Denied</Typography>
        <Alert severity="error">You do not have admin permission for this page.</Alert>
        <Button variant="contained" onClick={() => navigate("/admin/login")}>Go to Login</Button>
      </Stack>
    </Box>
  );
}

export default AdminAccessDeniedPage;
