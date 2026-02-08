import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

import About from './Pages/About'
import LogIn from './Pages/auth/LogIn'
import RequiredAuth from './Pages/auth/RequiredAuth'
import SignUp from './Pages/auth/SignUp'
import UnprotectedRoute from './Pages/auth/UnprotectedRoute'
import Certificates from './Pages/certificates/Certificates'
import TemplateManager from './Pages/certificates/TemplateManager'
import Contact from './Pages/Contact'
import CourseDescription from './Pages/course/CourseDescription'
import CourseList from './Pages/course/CourseList'
import CreateCourse from './Pages/course/CreateCourse'
import EditCourse from './Pages/course/EditCourse'
import AddCourseLecture from './Pages/dashboard/AddCourseLecture'
import AdminDashboard from './Pages/dashboard/AdminDashboard'
import CourseLectures from './Pages/dashboard/CourseLectures'
import CourseResults from './Pages/dashboard/CourseResults'
import EditCourseLecture from './Pages/dashboard/EditCourseLecture'
import LearnerDashboard from './Pages/dashboard/LearnerDashboard'
import Reports from './Pages/dashboard/Reports'
import SuperAdminDashboard from './Pages/dashboard/SuperAdminDashboard'
import TrainerDashboard from './Pages/dashboard/TrainerDashboard'
import UserManagement from './Pages/dashboard/UserManagement'
import HomePage from './Pages/HomePage'
import NotFound from './Pages/NotFound'
import ChangePassword from './Pages/password/ChangePassword'
import ResetPassword from './Pages/password/ResetPassword'
import Checkout from './Pages/payments/Checkout'
import CheckoutFail from './Pages/payments/CheckoutFail'
import CheckoutSuccess from './Pages/payments/CheckoutSuccess'
import CreateQuiz from './Pages/quizzes/CreateQuiz'
import QuizAttempt from './Pages/quizzes/QuizAttempt'
import QuizHistory from './Pages/quizzes/QuizHistory'
import Profile from './Pages/user/Profile'
function App() {
  const location = useLocation();
  useEffect(() => {
    const setTitle = () => {
      const path = location.pathname;
      if (path === '/') {
        document.title = 'Learning Management System';
      }
      else if (path === '/about') {
        document.title = 'About - Learning Management System';
      } else if (path === '/contact') {
        document.title = 'Contact - Learning Management System';
      } else if (path === '/signup') {
        document.title = 'Sign Up - Learning Management System';
      } else if (path === '/login') {
        document.title = 'Log In - Learning Management System';
      } else if (path === '/courses') {
        document.title = 'All courses - Learning Management System';
      } else if (path === '/course/description') {
        document.title = 'Course description - Learning Management System';
      } else if (path === '/course/create') {
        document.title = 'Create course - Learning Management System';
      } else if (path === '/admin/dashboard') {
        document.title = 'Admin dashboard - Learning Management System';
      } else if (path === '/profile') {
        document.title = 'Profile - Learning Management System';
      } else if (path === '/profile/changePassword') {
        document.title = 'Change Password - Learning Management System';
      } else if (path === '/certificates') {
        document.title = 'Certificates - Learning Management System';
      } else if (path === '/dashboard/superadmin') {
        document.title = 'Super Admin Dashboard - Learning Management System';
      } else if (path === '/dashboard/admin') {
        document.title = 'Admin Dashboard - Learning Management System';
      } else if (path === '/dashboard/trainer') {
        document.title = 'Trainer Dashboard - Learning Management System';
      } else if (path === '/dashboard/learner') {
        document.title = 'Learner Dashboard - Learning Management System';
      }
    };

    setTitle();
  }, [location.pathname]);

  return (
    <>
      <Routes>
        <Route path='*' element={<NotFound />} />

        <Route path='/' element={<HomePage />} />

        <Route element={<UnprotectedRoute />}>
          <Route path='/signup' element={<SignUp />} />
          <Route path='/login' element={<LogIn />} />
        </Route>

        <Route path='/reset-password/:resetToken' element={<ResetPassword />} />

        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />

        <Route path='/courses' element={<CourseList />} />
        <Route path='/course/description' element={<CourseDescription />} />

        {/* Super Admin Routes */}
        <Route element={<RequiredAuth allowedRole={["SUPER_ADMIN"]} />}>
          <Route path='/admin/super-dashboard' element={<SuperAdminDashboard />} />
          <Route path='/admin/user-management' element={<UserManagement />} />
          <Route path='/admin/system-settings' element={<AdminDashboard />} />
        </Route>

        {/* Admin/HR Routes */}
        <Route element={<RequiredAuth allowedRole={["ADMIN", "HR"]} />}>
          <Route path='/admin/dashboard' element={<AdminDashboard />} />
          <Route path='/admin/user-management' element={<UserManagement />} />
          <Route path='/admin/reports' element={<Reports />} />
          <Route path='/admin/certificates/templates' element={<TemplateManager />} />
        </Route>

        {/* Trainer Routes */}
        <Route element={<RequiredAuth allowedRole={["TRAINER"]} />}>
          <Route path='/trainer/dashboard' element={<TrainerDashboard />} />
          <Route path='/course/create' element={<CreateCourse />} />
          <Route path='/course/:name/:id/editCourse' element={<EditCourse />} />
          <Route path='/course/:name/:id/lectures/addlecture' element={<AddCourseLecture />} />
          <Route path='/course/:name/:id/lectures/editlecture' element={<EditCourseLecture />} />
          <Route path='/course/:name/:id/quizzes/new' element={<CreateQuiz />} />
        </Route>

        {/* Learner Routes */}
        <Route element={<RequiredAuth allowedRole={["LEARNER", "USER"]} />}>
          <Route path='/learner/dashboard' element={<LearnerDashboard />} />
        </Route>

        {/* Shared Routes (Admin/Trainer/SUPER_ADMIN) */}
        <Route element={<RequiredAuth allowedRole={["ADMIN", "TRAINER", "SUPER_ADMIN"]} />}>
          <Route path='/course/create' element={<CreateCourse />} />
          <Route path='/course/:name/:id/editCourse' element={<EditCourse />} />
          <Route path='/course/:name/:id/lectures/addlecture' element={<AddCourseLecture />} />
          <Route path='/course/:name/:id/lectures/editlecture' element={<EditCourseLecture />} />
          <Route path='/course/:name/:id/quizzes/new' element={<CreateQuiz />} />
          <Route path='/course/:name/:id/results' element={<CourseResults />} />
        </Route>

        {/* All Authenticated Users */}
        <Route element={<RequiredAuth allowedRole={["ADMIN", "USER", "TRAINER", "LEARNER", "SUPER_ADMIN", "HR"]} />}>
          <Route path='/profile' element={<Profile />} />
          <Route path='/profile/changePassword' element={<ChangePassword />} />
          <Route path='/course/:name/checkout' element={<Checkout />} />
          <Route path='/course/:name/checkout/success' element={<CheckoutSuccess />} />
          <Route path='/course/:name/checkout/fail' element={<CheckoutFail />} />
          <Route path='/course/:name/:id/lectures' element={<CourseLectures />} />
          <Route path='/certificates' element={<Certificates />} />
          <Route path='/quiz/:quizId/attempt' element={<QuizAttempt />} />
          <Route path='/quizzes/history' element={<QuizHistory />} />
        </Route>

        {/* Legacy Dashboard Routes (redirect to role-based dashboards) */}
        <Route element={<RequiredAuth allowedRole={["ADMIN", "SUPER_ADMIN"]} />}>
          <Route path='/admin/dashboard' element={<AdminDashboard />} />
          <Route path='/dashboard/admin' element={<AdminDashboard />} />
        </Route>
        <Route element={<RequiredAuth allowedRole={["SUPER_ADMIN"]} />}>
          <Route path='/dashboard/superadmin' element={<SuperAdminDashboard />} />
        </Route>
        <Route element={<RequiredAuth allowedRole={["TRAINER"]} />}>
          <Route path='/dashboard/trainer' element={<TrainerDashboard />} />
        </Route>
        <Route element={<RequiredAuth allowedRole={["LEARNER", "USER"]} />}>
          <Route path='/dashboard/learner' element={<LearnerDashboard />} />
        </Route>

      </Routes>
    </>
  )
}

export default App
