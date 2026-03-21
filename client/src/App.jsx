import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProtectedRoute, AdminRoute, GuestRoute } from '@/components/common/RouteGuards';

import LandingPage from '@/pages/LandingPage';
import { HowItWorksPage, DrawResultsPage } from '@/pages/PublicPages';
import CharitiesPage from '@/pages/CharitiesPage';
import SubscribePage from '@/pages/SubscribePage';
import { LoginPage, SignupPage, VerifyEmailPage, ForgotPasswordPage, ResetPasswordPage } from '@/pages/AuthPages';
import DashboardPage from '@/pages/user/DashboardPage';
import SettingsPage from '@/pages/user/SettingsPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminDraws from '@/pages/admin/AdminDraws';
import AdminCharities from '@/pages/admin/AdminCharities';
import AdminWinners from '@/pages/admin/AdminWinners';

const PublicLayout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
        <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
        <Route path="/draws" element={<PublicLayout><DrawResultsPage /></PublicLayout>} />
        <Route path="/charities" element={<PublicLayout><CharitiesPage /></PublicLayout>} />
        <Route path="/subscribe" element={<PublicLayout><SubscribePage /></PublicLayout>} />

        {/* Auth (guest only) */}
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
        <Route path="/reset-password" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />

        {/* User protected */}
        <Route path="/dashboard" element={<ProtectedRoute><PublicLayout><DashboardPage /></PublicLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><PublicLayout><SettingsPage /></PublicLayout></ProtectedRoute>} />

        {/* Admin protected */}
        <Route path="/admin" element={<AdminRoute><PublicLayout><AdminDashboard /></PublicLayout></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><PublicLayout><AdminUsers /></PublicLayout></AdminRoute>} />
        <Route path="/admin/draws" element={<AdminRoute><PublicLayout><AdminDraws /></PublicLayout></AdminRoute>} />
        <Route path="/admin/charities" element={<AdminRoute><PublicLayout><AdminCharities /></PublicLayout></AdminRoute>} />
        <Route path="/admin/winners" element={<AdminRoute><PublicLayout><AdminWinners /></PublicLayout></AdminRoute>} />

        {/* 404 */}
        <Route path="*" element={
          <PublicLayout>
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <p className="text-8xl font-black gradient-text mb-4">404</p>
                <p className="text-xl text-muted-foreground mb-6">Page not found</p>
                <a href="/" className="btn-primary">Go Home</a>
              </div>
            </div>
          </PublicLayout>
        } />
      </Routes>
    </BrowserRouter>
  );
}
