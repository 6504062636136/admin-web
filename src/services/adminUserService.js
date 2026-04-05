import api from "../api/axios";
import { adaptAdminUser, adaptAdminUsers, extractList } from "./adminAdapters";

function unwrapUserPayload(payload) {
  let current = payload;
  for (let i = 0; i < 3; i += 1) {
    if (!current || typeof current !== "object") break;
    if (current?.data && typeof current.data === "object") {
      current = current.data;
      continue;
    }
    if (current?.user && typeof current.user === "object") {
      current = current.user;
      continue;
    }
    break;
  }
  return current || {};
}

export async function fetchPendingTeachers() {
  const res = await api.get("/admin/users", {
    params: {
      role: "teacher",
      status: "pending",
    },
  });

  return adaptAdminUsers(extractList(res.data));
}

export async function updateTeacherApprovalStatus(userId, status) {
  const res = await api.patch(`/admin/users/${userId}/approval`, {
    status,
  });

  return res.data?.data || res.data;
}

export async function fetchAdminUsers(params = {}) {
  const res = await api.get("/admin/users", { params });
  return adaptAdminUsers(extractList(res.data));
}

export async function fetchAdminUserById(userId) {
  const res = await api.get(`/admin/users/${userId}`);
  return adaptAdminUser(unwrapUserPayload(res.data));
}
