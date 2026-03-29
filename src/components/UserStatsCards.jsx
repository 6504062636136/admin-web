import { Paper, Stack, Typography } from "@mui/material";

function StatCard({ title, value }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid #e5e7eb",
        borderRadius: 2,
        p: 2,
        minWidth: 170,
      }}
    >
      <Typography sx={{ fontSize: 13, color: "#6b7280", mb: 1 }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#111827" }}>
        {value}
      </Typography>
    </Paper>
  );
}

function UserStatsCards({ stats, type = "teacher" }) {
  const thirdTitle = type === "teacher" ? "Pending Teachers" : "Inactive Students";
  const thirdValue = type === "teacher" ? stats.pending : stats.inactive;

  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 3 }}>
      <StatCard
        title={type === "teacher" ? "Total Teachers" : "Total Students"}
        value={stats.total}
      />
      <StatCard
        title={type === "teacher" ? "Active Teachers" : "Active Students"}
        value={stats.active}
      />
      <StatCard title={thirdTitle} value={thirdValue} />
    </Stack>
  );
}

export default UserStatsCards;