import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppWidget from './components/WhatsAppWidget';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import PortfolioListPage from './pages/PortfolioListPage';
import CategoryPortfolioPage from './pages/CategoryPortfolioPage';
import ServicePage from './pages/ServicePage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import BlogPage from './pages/BlogPage';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import BookingPage from './pages/BookingPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminBookingDetailPage from './pages/admin/AdminBookingDetailPage';
import AdminServiceFormPage from './pages/admin/AdminServiceFormPage';
import AdminPackageFormPage from './pages/admin/AdminPackageFormPage';
import AdminPortfolioFormPage from './pages/admin/AdminPortfolioFormPage';
import AdminDeleteConfirmPage from './pages/admin/AdminDeleteConfirmPage';
import AdminSettingsFormPage from './pages/admin/AdminSettingsFormPage';

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navbar />}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Halaman Layanan khusus — klik kategori baru muncul paket & harga */}
          <Route path="/layanan" element={<ServicePage />} />
          <Route path="/layanan/:category" element={<ServiceDetailPage />} />

          {/* Alias agar link lama /service & /pricelist tetap berjalan mulus */}
          <Route path="/service" element={<Navigate to="/layanan" replace />} />
          <Route path="/pricelist" element={<Navigate to="/layanan" replace />} />
          <Route path="/pricelist/:category" element={<ServiceDetailPage />} />

          {/* Portfolio 6 strip horizontal & halaman kolase khusus per kategori */}
          <Route path="/portofolio" element={<PortfolioListPage />} />
          <Route path="/photographer" element={<Navigate to="/portofolio" replace />} />
          <Route path="/portofolio/:category" element={<CategoryPortfolioPage />} />

          <Route path="/blog" element={<BlogPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/akun" element={<AccountPage />} />
          <Route path="/booking" element={<BookingPage />} />

          {/* Halaman Admin Multi-Page Khusus via /admin */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="pesanan/:id" element={<AdminBookingDetailPage />} />
            <Route path="layanan/tambah" element={<AdminServiceFormPage />} />
            <Route path="layanan/:id/edit" element={<AdminServiceFormPage />} />
            <Route path="paket/tambah" element={<AdminPackageFormPage />} />
            <Route path="paket/:id/edit" element={<AdminPackageFormPage />} />
            <Route path="portofolio/tambah" element={<AdminPortfolioFormPage />} />
            <Route path="portofolio/:id/edit" element={<AdminPortfolioFormPage />} />
            <Route path="pengaturan/edit" element={<AdminSettingsFormPage />} />
            <Route path=":resource/:id/hapus" element={<AdminDeleteConfirmPage />} />
          </Route>
        </Routes>
      </main>

      {!isAdminRoute && (
        <>
          <Footer />
          <WhatsAppWidget />
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <AppShell />
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
