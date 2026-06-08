import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/layout/Layout";

// Public
import LandingPage from "./pages/landing/LandingPage";

// Auth
import LoginPage from "./pages/auth/LoginPage";

// Dashboard
import DashboardPage from "./pages/dashboard/DashboardPage";

// Students
import StudentsPage from "./pages/students/StudentsPage";
import EnrollStudentPage from "./pages/students/EnrollStudentPage";
import StudentDetailPage from "./pages/students/StudentDetailPage";

import ChangePasswordPage from "./pages/auth/ChangePasswordPage";
import MyProfilePage from "./pages/student/MyProfilePage";

// Academic
import AcademicYearsPage from "./pages/academic/AcademicYearsPage";
import ClassesPage from "./pages/academic/ClassesPage";
import SectionsPage from "./pages/academic/SectionsPage";

// Teachers
import TeachersPage from "./pages/teachers/TeachersPage";

// Attendance
import MarkAttendancePage from "./pages/attendance/MarkAttendancePage";
import ViewAttendancePage from "./pages/attendance/ViewAttendancePage";

// Marks
import ExamsPage from "./pages/marks/ExamsPage";
import EnterMarksPage from "./pages/marks/EnterMarksPage";
import ReportCardPage from "./pages/marks/ReportCardPage";

// Fees
import FeeStructuresPage from "./pages/fees/FeeStructuresPage";
import FeePaymentsPage from "./pages/fees/FeePaymentsPage";

// Student self-view
import MyAttendancePage from "./pages/student/MyAttendancePage";
import MyResultsPage from "./pages/student/MyResultsPage";
import MyFeesPage from "./pages/student/MyFeesPage";

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* All authenticated users */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin + Teacher */}
          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <StudentsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/students/:id"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <StudentDetailPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance/mark"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <MarkAttendancePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance/view"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <ViewAttendancePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/exams"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <ExamsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/exams/:examId/marks"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <EnterMarksPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/report-card/:studentId"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "TEACHER"]}>
                <Layout>
                  <ReportCardPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <Layout>
                  <ChangePasswordPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Student only: */}
          <Route
            path="/my-profile"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Layout>
                  <MyProfilePage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin only */}
          <Route
            path="/students/enroll"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <EnrollStudentPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/academic/years"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <AcademicYearsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/academic/classes"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <ClassesPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/academic/sections"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <SectionsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teachers"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <TeachersPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/fees/structures"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <FeeStructuresPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/fees/payments"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Layout>
                  <FeePaymentsPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Student only */}
          <Route
            path="/my-attendance"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Layout>
                  <MyAttendancePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-results"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Layout>
                  <MyResultsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-fees"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Layout>
                  <MyFeesPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}
