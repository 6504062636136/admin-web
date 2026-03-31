import AdminCourseListPage from "../pages/admin/AdminCourseListPage";
import AdminCourseFormPage from "../pages/admin/AdminCourseFormPage";

const adminCourseRoutes = [
  {
    path: "/admin/courses",
    element: <AdminCourseListPage />,
  },
  {
    path: "/admin/courses/new",
    element: <AdminCourseFormPage />,
  },
  {
    path: "/admin/courses/:id/edit",
    element: <AdminCourseFormPage />,
  },
];

export default adminCourseRoutes;