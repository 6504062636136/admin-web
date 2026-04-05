import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import AdminLayout from "./components/AdminLayout";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminCourseListPage from "./pages/admin/AdminCourseListPage";
import AdminCourseFormPage from "./pages/admin/AdminCourseFormPage";
import AdminTeacherApprovalPage from "./pages/admin/AdminTeacherApprovalPage";
import AdminCourseApprovalPage from "./pages/admin/AdminCourseApprovalPage";
import AdminCourseApprovalDetailPage from "./pages/admin/AdminCourseApprovalDetailPage";
import AdminUserListPage from "./pages/admin/AdminUserListPage";
import AdminAccessDeniedPage from "./pages/admin/AdminAccessDeniedPage";

import TeacherListPage from "./pages/TeacherListPage";
import AddTeacherPage from "./pages/AddTeacherPage";
import EditTeacherPage from "./pages/EditTeacherPage";
import StudentListPage from "./pages/StudentListPage";
import AddStudentPage from "./pages/AddStudentPage";
import EditStudentPage from "./pages/EditStudentPage";

function ProtectedAdminLayout({ children }) {
  return (
    <AdminProtectedRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/admin/login" replace />}
        />

        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        <Route path="/admin/denied" element={<AdminAccessDeniedPage />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminLayout>
              <AdminDashboardPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/admin/teachers/approvals"
          element={
            <ProtectedAdminLayout>
              <AdminTeacherApprovalPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/admin/courses/approvals"
          element={
            <ProtectedAdminLayout>
              <AdminCourseApprovalPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/admin/courses/approvals/:id"
          element={
            <ProtectedAdminLayout>
              <AdminCourseApprovalDetailPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedAdminLayout>
              <AdminUserListPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/admin/courses"
          element={
            <ProtectedAdminLayout>
              <AdminCourseListPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/courses/:id/edit"
          element={
            <ProtectedAdminLayout>
              <AdminCourseFormPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/teachers"
          element={
            <ProtectedAdminLayout>
              <TeacherListPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/teachers/add"
          element={
            <ProtectedAdminLayout>
              <AddTeacherPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/teachers/edit/:id"
          element={
            <ProtectedAdminLayout>
              <EditTeacherPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/students"
          element={
            <ProtectedAdminLayout>
              <StudentListPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/students/add"
          element={
            <ProtectedAdminLayout>
              <AddStudentPage />
            </ProtectedAdminLayout>
          }
        />

        <Route
          path="/students/edit/:id"
          element={
            <ProtectedAdminLayout>
              <EditStudentPage />
            </ProtectedAdminLayout>
          }
        />

        <Route path="/courses" element={<Navigate to="/admin/courses" replace />} />

        <Route
          path="*"
          element={<Navigate to="/admin/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
