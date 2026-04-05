export function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

export function adaptAdminUser(user = {}) {
  const documentItems = [
    { key: "degreeCertificateUrl", label: "Degree Certificate", url: user.degreeCertificateUrl },
    { key: "teachingLicenseUrl", label: "Teaching License", url: user.teachingLicenseUrl },
    { key: "transcriptUrl", label: "Transcript", url: user.transcriptUrl },
    { key: "studentCardUrl", label: "Student Card", url: user.studentCardUrl },
  ].filter((item) => Boolean(item.url));

  return {
    id: user.id || user._id || "",
    name:
      user.name ||
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.email ||
      "Unknown User",
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    role: String(user.role || "").toLowerCase(),
    status: String(user.status || "").toLowerCase(),
    avatarUrl: user.photoUrl || user.avatarUrl || "",
    documents: documentItems.map((item) => item.url),
    documentItems,
    raw: user,
  };
}

export function adaptAdminUsers(users = []) {
  return Array.isArray(users) ? users.map(adaptAdminUser) : [];
}

export function adaptAdminCourse(course = {}) {
  return {
    id: course.id || course._id || "",
    title: course.title || "",
    description: course.description || "",
    shortDescription: course.shortDescription || "",
    status: String(course.status || "").toLowerCase(),
    visibility: String(course.visibility || "").toLowerCase(),
    level: String(course.level || "").toLowerCase(),
    price: course.price ?? 0,
    discountPrice: course.discountPrice ?? 0,
    isFree: Boolean(course.isFree),
    instructorId: course.instructorId || "",
    instructorName: course.instructorName || course.teacherName || "",
    thumbnailUrl: course.thumbnailUrl || "",
    raw: course,
  };
}

export function adaptAdminCourses(courses = []) {
  return Array.isArray(courses) ? courses.map(adaptAdminCourse) : [];
}

export function adaptAdminUserList(users = []) {
  return adaptAdminUsers(users);
}

export function mapAdminUserFromApi(user = {}) {
  return adaptAdminUser(user);
}

export function mapAdminCourseFromApi(course = {}) {
  return adaptAdminCourse(course);
}

export function mapAdminDashboardStatsFromApi(stats = {}) {
  return {
    totalUsers: Number(stats.totalUsers || 0),
    totalTeachers: Number(stats.totalTeachers || 0),
    totalStudents: Number(stats.totalStudents || 0),
    totalCourses: Number(stats.totalCourses || 0),
    pendingTeachers: Number(stats.pendingTeachers || 0),
    pendingCourses: Number(stats.pendingCourses || 0),
    revenue: stats.revenue || 0,
  };
}
