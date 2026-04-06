import api from "../api/axios";
import { extractList, mapAdminCourseFromApi } from "./adminAdapters";

export const fetchAdminCourses = async (params = {}) => {
  const response = await api.get("/admin/courses", { params });
  return extractList(response?.data).map(mapAdminCourseFromApi);
};

export const fetchPendingCourses = async () => {
  const courses = await fetchAdminCourses({ status: "pending" });
  return courses.filter((course) => course.status === "pending");
};

export const updateCourseApprovalStatus = async (courseId, status) => {
  const response = await api.put(`/admin/courses/${courseId}`, { status });
  return mapAdminCourseFromApi(response?.data?.data || response?.data || {});
};

export const publishAdminCourse = async (courseId) => updateCourseApprovalStatus(courseId, "published");

export const archiveAdminCourse = async (courseId) => updateCourseApprovalStatus(courseId, "archived");

export const restoreAdminCourse = async (courseId) => updateCourseApprovalStatus(courseId, "published");

export const deleteAdminCourse = async (courseId) => {
  await api.delete(`/admin/courses/${courseId}`);
};

export const fetchAdminCourseById = async (courseId) => {
  const response = await api.get(`/admin/courses/${courseId}`);
  return mapAdminCourseFromApi(response?.data?.data || response?.data || {});
};
