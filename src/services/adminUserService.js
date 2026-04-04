import api from '../api/axios';

export const mapUserFromApi = (data) => {
  if (!data) return null;
  return {
    id: data.id || data._id,
    name: data.name || data.fullName || `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'Unknown User',
    email: data.email || '-',
    role: data.role || 'student',
    status: data.status || 'inactive',
    avatar: data.avatar || data.profileImage || null,
    documentUrl: data.documentUrl || data.resumeUrl || null
  };
};

export const fetchPendingTeachers = async () => {
  try {
    // กำหนด query params ตามหลักการกรอง backend เดิม
    const res = await api.get('/admin/users', { params: { role: 'teacher', status: 'pending' } });
    const raw = res.data?.data || res.data?.items || res.data || [];
    return (Array.isArray(raw) ? raw : []).map(mapUserFromApi);
  } catch (error) {
    console.error("fetchPendingTeachers error:", error);
    throw error;
  }
};

export const approveTeacher = async (id) => {
  return await api.patch(`/admin/users/${id}/approve`);
};

export const rejectTeacher = async (id, reason) => {
  return await api.patch(`/admin/users/${id}/reject`, { reason });
};
