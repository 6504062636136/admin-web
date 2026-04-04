import api from '../api/axios';

export const mapCourseFromApi = (data) => {
  if (!data) return null;
  return {
    id: data.id || data._id,
    title: data.title || 'Untitled Course',
    category: data.category || 'Uncategorized',
    price: data.price || 0,
    isFree: data.isFree || false,
    status: data.status || 'draft',
    instructorName: data.instructor?.name || data.instructor?.fullName || data.instructorName || data.instructor || 'Unknown Instructor',
    level: data.level || 'All Levels',
    sessionCount: data.sessionCount || data.sessions?.length || 0, // Fallback เช็คจาก array session
    thumbnailUrl: data.thumbnailUrl || data.imageUrl || null
  };
};

export const fetchPendingCourses = async () => {
  try {
    const res = await api.get('/admin/courses', { params: { status: 'pending_review' } });
    const raw = res.data?.data || res.data?.items || res.data?.courses || res.data || [];
    return (Array.isArray(raw) ? raw : []).map(mapCourseFromApi);
  } catch (error) {
    console.error("fetchPendingCourses error:", error);
    throw error;
  }
};

export const approveCourse = async (id) => {
  return await api.patch(`/admin/courses/${id}/approve`);
};

export const rejectCourse = async (id, reason) => {
  return await api.patch(`/admin/courses/${id}/reject`, { reason });
};
