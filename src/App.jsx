import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import AdminLayout from "./components/AdminLayout";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import Dashboard from "./pages/Dashboard";
import AdminCourseListPage from "./pages/admin/AdminCourseListPage";
import AdminCourseFormPage from "./pages/admin/AdminCourseFormPage";

import TeacherListPage from "./pages/TeacherListPage";
import AddTeacherPage from "./pages/AddTeacherPage";
import EditTeacherPage from "./pages/EditTeacherPage";

import StudentListPage from "./pages/StudentListPage";
import AddStudentPage from "./pages/AddStudentPage";
import EditStudentPage from "./pages/EditStudentPage";

import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminTeacherApprovalPage from "./pages/admin/AdminTeacherApprovalPage";
import AdminCourseApprovalPage from "./pages/admin/AdminCourseApprovalPage";

function PlaceholderPage({ title }) {
  return <h2>{title}</h2>;
}

function AdminLayoutWrapper({ children }) {
  return <AdminLayout>{children}</AdminLayout>;
}

function App() {
  const token = localStorage.getItem("adminToken");

  return (
    <BrowserRouter>
      <Routes>
        {/* หน้าแรกเข้าเว็บ */}
        <Route
          path="/"
          element={
            token ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />

        {/* หน้า login */}
        <Route
          path="/admin/login"
          element={
            token ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage />
          }
        />

        {/* กลุ่มหน้าที่ต้อง login ก่อน */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminDashboardPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/approvals/teachers"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminTeacherApprovalPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/approvals/courses"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminCourseApprovalPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <Dashboard />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/courses"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminCourseListPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/courses/new"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminCourseFormPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/courses/:id/edit"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AdminCourseFormPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/teachers"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <TeacherListPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/teachers/add"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AddTeacherPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/teachers/edit/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <EditTeacherPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/students"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <StudentListPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/students/add"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <AddStudentPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/students/edit/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <EditStudentPage />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/assessments"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <PlaceholderPage title="Assessments" />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/schedule"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <PlaceholderPage title="Class Schedule" />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/reviews"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <PlaceholderPage title="Review & Feedback" />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <PlaceholderPage title="Reports & Analytics" />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <AdminProtectedRoute>
              <AdminLayoutWrapper>
                <PlaceholderPage title="System Setting" />
              </AdminLayoutWrapper>
            </AdminProtectedRoute>
          }
        />

        {/* path อื่นทั้งหมด */}
        <Route
          path="*"
          element={
            token ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;