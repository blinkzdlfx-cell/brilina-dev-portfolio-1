import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './features/admin/AdminLayout';
import { AuthProvider } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServicesPage } from './pages/ServicesPage';
import { AdminCaseStudiesPage } from './pages/admin/AdminCaseStudiesPage';
import {
  AdminFaqsPage,
  AdminPricingPage,
  AdminTestimonialsPage,
} from './pages/admin/AdminContentCollectionsPages';
import {
  AdminCertificationsPage,
  AdminEducationPage,
  AdminExperiencePage,
} from './pages/admin/AdminCredentialsPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { TemporaryAdminRegistrationPage } from './pages/admin/TemporaryAdminRegistrationPage';
import { AdminResetPasswordPage } from './pages/admin/AdminResetPasswordPage';
import { AdminMediaPage } from './pages/admin/AdminMediaPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import {
  AdminAboutPage,
  AdminHomepagePage,
  AdminSeoPage,
  AdminSettingsPage,
  AdminSocialLinksPage,
} from './pages/admin/AdminSiteConfigPages';
import { AdminSkillsPage } from './pages/admin/AdminSkillsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Portfolio Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/setup" element={<TemporaryAdminRegistrationPage />} />
              <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

              {/* Protected Admin CMS Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="case-studies" element={<AdminCaseStudiesPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="services" element={<AdminServicesPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
                <Route path="education" element={<AdminEducationPage />} />
                <Route path="certifications" element={<AdminCertificationsPage />} />
                <Route path="testimonials" element={<AdminTestimonialsPage />} />
                <Route path="pricing" element={<AdminPricingPage />} />
                <Route path="faqs" element={<AdminFaqsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="media" element={<AdminMediaPage />} />
                <Route path="homepage" element={<AdminHomepagePage />} />
                <Route path="about" element={<AdminAboutPage />} />
                <Route path="social" element={<AdminSocialLinksPage />} />
                <Route path="seo" element={<AdminSeoPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
