import { Box, Paper, Stack, Typography } from "@mui/material";

function Dashboard() {
  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#1f2937", mb: 3 }}>
        Overview
      </Typography>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Paper sx={{ p: 3, borderRadius: 3, flex: 1 }} elevation={0}>
          <Typography sx={{ color: "#6b7280", mb: 1 }}>Total Students</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 800 }}>245</Typography>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 3, flex: 1 }} elevation={0}>
          <Typography sx={{ color: "#6b7280", mb: 1 }}>Total Teachers</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 800 }}>18</Typography>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 3, flex: 1 }} elevation={0}>
          <Typography sx={{ color: "#6b7280", mb: 1 }}>Courses</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 800 }}>36</Typography>
        </Paper>
      </Stack>
    </Box>
  );
}

export default Dashboard;