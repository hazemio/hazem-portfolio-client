import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy, useEffect } from 'react';
import { useThemeStore } from './store';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import SocialSidebar from './components/layout/SocialSidebar';
import RamadanBanner from './components/layout/RamadanBanner';
import PortfolioPage from './pages/Portfolio';
import AdminLogin from './pages/admin/Login';
import AdminLayout from './pages/admin/Layout';
import ProtectedRoute from './components/admin/ProtectedRoute';
import ClientProtectedRoute from './components/client/ClientProtectedRoute';
import ClientLayout from './pages/client/ClientLayout';
import ClientLogin from './pages/client/ClientLogin';
import ClientRegister from './pages/client/ClientRegister';
import { AdminSocialLinks, AdminSkills, AdminServices, AdminExperience, AdminEducation } from './pages/admin/AdminEntities';

const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetails'));
const PrivacyPage = lazy(() => import('./pages/Privacy'));
const ClientDashboard = lazy(() => import('./pages/client/ClientDashboard'));
const ClientProjectWorkspace = lazy(() => import('./pages/client/ClientProjectWorkspace'));

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProfile = lazy(() => import('./pages/admin/AdminProfile'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));
const AdminCertificates = lazy(() => import('./pages/admin/AdminCertificates'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminLinkedIn = lazy(() => import('./pages/admin/AdminLinkedIn'));
const AdminClientProjects = lazy(() => import('./pages/admin/AdminClientProjects'));
const AdminServiceRequests = lazy(() => import('./pages/admin/AdminServiceRequests'));
const AdminPayments = lazy(() => import('./pages/admin/AdminPayments'));
const AdminPaymentMethods = lazy(() => import('./pages/admin/AdminPaymentMethods'));

const Spin = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-10 h-10 rounded-full border-3 border-brand-500 border-t-transparent animate-spin" />
  </div>
);

function PublicLayout() {
  return (
    <>
      <RamadanBanner />
      <Navbar />
      <SocialSidebar />
      <Outlet />
      <Footer />
    </>
  );
}

export default function App() {
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--bg-raised)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />
      <Routes>
        {/* Public Portfolio Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PortfolioPage />} />
          <Route
            path="/projects/:id"
            element={
              <Suspense fallback={<Spin />}>
                <ProjectDetailsPage />
              </Suspense>
            }
          />
          <Route
            path="/privacy"
            element={
              <Suspense fallback={<Spin />}>
                <PrivacyPage />
              </Suspense>
            }
          />
        </Route>

        {/* Client Auth Routes */}
        <Route path="/client/login" element={<ClientLogin />} />
        <Route path="/client/register" element={<ClientRegister />} />

        {/* Protected Client Workspace */}
        <Route
          path="/client"
          element={
            <ClientProtectedRoute>
              <ClientLayout />
            </ClientProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/client/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <Suspense fallback={<Spin />}>
                <ClientDashboard />
              </Suspense>
            }
          />
          <Route
            path="projects/:projectId"
            element={
              <Suspense fallback={<Spin />}>
                <ClientProjectWorkspace />
              </Suspense>
            }
          />
        </Route>

        {/* Admin Login */}
        <Route path="/tech/mode1/dash/hg/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Dashboard */}
        <Route
          path="/tech/mode1/dash/hg/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={<Spin />}>
                <AdminDashboard />
              </Suspense>
            }
          />
          <Route
            path="client-projects"
            element={
              <Suspense fallback={<Spin />}>
                <AdminClientProjects />
              </Suspense>
            }
          />
          <Route
            path="service-requests"
            element={
              <Suspense fallback={<Spin />}>
                <AdminServiceRequests />
              </Suspense>
            }
          />
          <Route
            path="payments"
            element={
              <Suspense fallback={<Spin />}>
                <AdminPayments />
              </Suspense>
            }
          />
          <Route
            path="payment-methods"
            element={
              <Suspense fallback={<Spin />}>
                <AdminPaymentMethods />
              </Suspense>
            }
          />
          <Route
            path="profile"
            element={
              <Suspense fallback={<Spin />}>
                <AdminProfile />
              </Suspense>
            }
          />
          <Route
            path="projects"
            element={
              <Suspense fallback={<Spin />}>
                <AdminProjects />
              </Suspense>
            }
          />
          <Route
            path="certificates"
            element={
              <Suspense fallback={<Spin />}>
                <AdminCertificates />
              </Suspense>
            }
          />
          <Route
            path="social-links"
            element={
              <Suspense fallback={<Spin />}>
                <AdminSocialLinks />
              </Suspense>
            }
          />
          <Route
            path="skills"
            element={
              <Suspense fallback={<Spin />}>
                <AdminSkills />
              </Suspense>
            }
          />
          <Route
            path="services"
            element={
              <Suspense fallback={<Spin />}>
                <AdminServices />
              </Suspense>
            }
          />
          <Route
            path="experience"
            element={
              <Suspense fallback={<Spin />}>
                <AdminExperience />
              </Suspense>
            }
          />
          <Route
            path="education"
            element={
              <Suspense fallback={<Spin />}>
                <AdminEducation />
              </Suspense>
            }
          />
          <Route
            path="linkedin"
            element={
              <Suspense fallback={<Spin />}>
                <AdminLinkedIn />
              </Suspense>
            }
          />
          <Route
            path="messages"
            element={
              <Suspense fallback={<Spin />}>
                <AdminMessages />
              </Suspense>
            }
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
