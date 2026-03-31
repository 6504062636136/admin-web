import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import AdminLayout from "./components/AdminLayout";

import Dashboard from "./pages/Dashboard";
import AdminCourseListPage from "./pages/admin/AdminCourseListPage";
import AdminCourseFormPage from "./pages/admin/AdminCourseFormPage";

import TeacherListPage from "./pages/TeacherListPage";
import AddTeacherPage from "./pages/AddTeacherPage";
import EditTeacherPage from "./pages/EditTeacherPage";

import StudentListPage from "./pages/StudentListPage";
import AddStudentPage from "./pages/AddStudentPage";
import EditStudentPage from "./pages/EditStudentPage";

function PlaceholderPage({ title }) {
  return <h2>{title}</h2>;
}

function App() {
  return (
    <BrowserRouter>
      <AdminLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/courses" element={<AdminCourseListPage />} />
          <Route path="/courses/new" element={<AdminCourseFormPage />} />
          <Route path="/courses/:id/edit" element={<AdminCourseFormPage />} />
          <Route path="/courses/new" element={<AdminCourseFormPage />} />
          <Route path="/courses/:id/edit" element={<AdminCourseFormPage />} />
          <Route path="/teachers" element={<TeacherListPage />} />
          <Route path="/teachers/add" element={<AddTeacherPage />} />
          <Route path="/teachers/edit/:id" element={<EditTeacherPage />} />

          <Route path="/students" element={<StudentListPage />} />
          <Route path="/students/add" element={<AddStudentPage />} />
          <Route path="/students/edit/:id" element={<EditStudentPage />} />

          <Route
            path="/assessments"
            element={<PlaceholderPage title="Assessments" />}
          />
          <Route
            path="/schedule"
            element={<PlaceholderPage title="Class Schedule" />}
          />
          <Route
            path="/reviews"
            element={<PlaceholderPage title="Review & Feedback" />}
          />
          <Route
            path="/reports"
            element={<PlaceholderPage title="Reports & Analytics" />}
          />
          <Route
            path="/settings"
            element={<PlaceholderPage title="System Setting" />}
          />
        </Routes>
      </AdminLayout>
    </BrowserRouter>
  );
}

export default App;