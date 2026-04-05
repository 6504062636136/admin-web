import {
  Avatar,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import BorderColorRoundedIcon from "@mui/icons-material/BorderColorRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";

// ใช้ base URL เดียวกับหน้า EditTeacherPage
const FILE_BASE_URL =
  import.meta.env.VITE_FILE_BASE_URL || "http://localhost:4000";

function UserTable({ users, onView, onEdit, onDelete, type = "teacher" }) {
  const getInitials = (user) => {
    const fullName =
      user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim();

    if (!fullName) return "U";

    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const getDisplayName = (user) => {
    return (
      user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim() || "-"
    );
  };

  const getStatusColor = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "active") {
      return { backgroundColor: "#22c55e", color: "#fff" };
    }

    if (value === "pending") {
      return { backgroundColor: "#f59e0b", color: "#fff" };
    }

    if (value === "inactive") {
      return { backgroundColor: "#9ca3af", color: "#fff" };
    }

    return { backgroundColor: "#22c55e", color: "#fff" };
  };

  const getPhotoSrc = (user) => {
    if (!user.photoUrl) return "";

    if (
      user.photoUrl.startsWith("http://") ||
      user.photoUrl.startsWith("https://")
    ) {
      return user.photoUrl;
    }

    return `${FILE_BASE_URL}${user.photoUrl}`;
  };

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        border: "2px solid #1d8cf8",
      }}
    >
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: "#0a5d7d" }}>
            <TableCell sx={headCellStyle}>ID</TableCell>
            <TableCell sx={headCellStyle}>Photo</TableCell>
            <TableCell sx={headCellStyle}>Name</TableCell>
            {type === "teacher" ? (
              <TableCell sx={headCellStyle}>Subject</TableCell>
            ) : (
              <TableCell sx={headCellStyle}>Role</TableCell>
            )}
            <TableCell sx={headCellStyle}>Email</TableCell>
            <TableCell sx={headCellStyle}>Status</TableCell>
            <TableCell sx={headCellStyle}>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {users.length > 0 ? (
            users.map((user, index) => (
              <TableRow
                key={user._id || user.id || index}
                hover
                sx={{
                  "&:nth-of-type(even)": { backgroundColor: "#fbfdff" },
                }}
              >
                <TableCell sx={bodyCellStyle}>{index + 1}</TableCell>

                <TableCell sx={bodyCellStyle}>
                  <Avatar
                    src={getPhotoSrc(user)}
                    alt={getDisplayName(user)}
                    sx={{
                      width: 38,
                      height: 38,
                      backgroundColor: "#dbeafe",
                      color: "#1d4ed8",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                    imgProps={{
                      onError: () => {
                        console.log("Image load failed:", getPhotoSrc(user));
                      },
                    }}
                  >
                    {getInitials(user)}
                  </Avatar>
                </TableCell>

                <TableCell sx={bodyCellStyle}>
                  <Typography
                    sx={{ fontWeight: 700, color: "#111827", fontSize: 13 }}
                  >
                    {getDisplayName(user)}
                  </Typography>
                </TableCell>

                {type === "teacher" ? (
                  <TableCell sx={bodyCellStyle}>
                    <Typography sx={{ fontSize: 13 }}>
                      {user.subject || "-"}
                    </Typography>
                  </TableCell>
                ) : (
                  <TableCell sx={bodyCellStyle}>
                    <Typography sx={{ fontSize: 13 }}>
                      {user.role || "-"}
                    </Typography>
                  </TableCell>
                )}

                <TableCell sx={bodyCellStyle}>
                  <Typography sx={{ fontSize: 13 }}>
                    {user.email || "-"}
                  </Typography>
                </TableCell>

                <TableCell sx={bodyCellStyle}>
                  <Chip
                    label={user.status || "Active"}
                    size="small"
                    sx={{
                      ...getStatusColor(user.status),
                      fontWeight: 700,
                      minWidth: 72,
                    }}
                  />
                </TableCell>

                <TableCell sx={bodyCellStyle}>
                  <Stack direction="row" spacing={1}>
                    {onView && (
                      <Tooltip title="View details">
                        <IconButton
                          size="small"
                          onClick={() => onView(user)}
                          sx={{
                            backgroundColor: "#1d4ed8",
                            color: "#fff",
                            "&:hover": { backgroundColor: "#1e40af" },
                          }}
                        >
                          <VisibilityRoundedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}

                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => onEdit(user)}
                        sx={{
                          backgroundColor: "#0a5d7d",
                          color: "#fff",
                          "&:hover": { backgroundColor: "#084a63" },
                        }}
                      >
                        <BorderColorRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => onDelete(user)}
                        sx={{
                          backgroundColor: "#ef4444",
                          color: "#fff",
                          "&:hover": { backgroundColor: "#dc2626" },
                        }}
                      >
                        <DeleteRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                No users found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

const headCellStyle = {
  color: "#ffffff",
  fontWeight: 800,
  fontSize: 13,
  borderBottom: "none",
};

const bodyCellStyle = {
  fontSize: 13,
  color: "#374151",
  borderBottom: "1px solid #eef2f7",
};

export default UserTable;
