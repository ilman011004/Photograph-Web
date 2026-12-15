import React, { useState, useEffect, useCallback } from 'react';
import { Link, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import {
  LogOut,
  RefreshCw,
  Database,
  ClipboardList,
  Layers,
  Tag,
  Images,
  ExternalLink,
  Menu,
  X,
  Camera,
  Mail,
  Send,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { api } from '../../services/api';

export default function AdminLayout() {
  const { user, isAdmin, authLoading, login, logout } = useAuth();
  const { refreshCatalog } = useCatalog();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('admin@malenscreative.id');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [overview, setOverview] = useState({
    database: null,
    mailer: null,
    settings: null,
    services: [],
    bookings: [],
    portfolio: [],
    packages: [],
    users: [],
  });
  const [loadingData, setLoadingData] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [flashMessage, setFlashMessage] = useState('');

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, location.search]);

  const loadOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await api.adminOverview();
      setOverview({
        database: data.database || null,
        mailer: data.mailer || null,
        settings: data.settings || null,
        services: data.services || [],
        bookings: data.bookings || [],
        portfolio: data.portfolio || [],
        packages: data.packages || [],
        users: data.users || [],
      });
    } catch (err) {
      setFlashMessage(err.message || 'Gagal memuat data admin.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadOverview();
    }
  }, [isAdmin, loadOverview]);

  const reloadAll = useCallback(async () => {
    await loadOverview();
    refreshCatalog();
  }, [loadOverview, refreshCatalog]);

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setFlashMessage('');
    try {
      const res = await api.adminTestEmail();
      setFlashMessage(res.message || 'Email tes berhasil dikirim ke email pemilik.');
      await loadOverview();
    } catch (err) {
      setFlashMessage(err.message || 'Gagal mengirim email tes.');
    } finally {
      setTestingEmail(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await login(email, password, 'admin');
    } catch (err) {
      setLoginError(err.message || 'Login admin gagal.');
    } finally {
      setLoggingIn(false);
    }
  };

  if (authLoading) {
    return (
      <section className="auth-section dark">
        <p>Memeriksa sesi admin...</p>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="auth-section dark">
        <div className="auth-card dark-card">
          <div style={{ marginBottom: '1.5rem' }}>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '0.7rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#9c9c9c',
              }}
            >
              Restricted Area · /admin
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', marginTop: 6 }}>
              Admin Login
            </h1>
            <p style={{ fontSize: '0.84rem', color: '#a0a0a0', marginTop: 4 }}>
              Masuk menggunakan akun Administrator untuk mengelola MALENS CREATIVE.
            </p>
          </div>

          {user && user.role !== 'admin' && (
            <div className="alert-box alert-error">
              Anda sedang login sebagai pelanggan ({user.email}). Silakan login ulang dengan akun
              Administrator.
            </div>
          )}

          {loginError && <div className="alert-box alert-error">{loginError}</div>}

          <form onSubmit={handleAdminLogin}>
            <div className="form-field">
              <label htmlFor="admin_email">Email Admin</label>
              <input
                id="admin_email"
                type="email"
                className="input-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="admin_pass">Password Admin</label>
              <input
                id="admin_pass"
                type="password"
                className="input-control"
                placeholder="Masukkan password admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-white btn-block" disabled={loggingIn}>
              {loggingIn ? 'Memverifikasi...' : 'Masuk Dashboard Admin'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.25rem',
              fontSize: '0.78rem',
              color: '#8f8f8f',
              borderTop: '1px solid #2e2e2e',
              paddingTop: '0.9rem',
            }}
          >
            Default: <strong>admin@malenscreative.id</strong> / <strong>admin123</strong>
            <div style={{ marginTop: 6 }}>
              <Link to="/" style={{ textDecoration: 'underline', color: '#fff' }}>
                ← Kembali ke Website Utama
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Tentukan menu sidebar aktif (mendukung /admin?tab=... dan semua sub-route /admin/layanan/..., dll)
  const tabParam = searchParams.get('tab');
  const path = location.pathname;
  const activeNav = path.startsWith('/admin/pengaturan')
    ? 'pengaturan'
    : path.startsWith('/admin/layanan')
    ? 'layanan'
    : path.startsWith('/admin/paket')
    ? 'paket'
    : path.startsWith('/admin/portofolio')
    ? 'portofolio'
    : path.startsWith('/admin/pesanan')
    ? 'pesanan'
    : tabParam || 'pesanan';

  const navItems = [
    {
      id: 'pesanan',
      label: 'Pesanan',
      to: '/admin?tab=pesanan',
      count: overview.bookings.length,
      Icon: ClipboardList,
    },
    {
      id: 'layanan',
      label: 'Layanan',
      to: '/admin?tab=layanan',
      count: overview.services.length,
      Icon: Layers,
    },
    {
      id: 'paket',
      label: 'Paket',
      to: '/admin?tab=paket',
      count: overview.packages.length,
      Icon: Tag,
    },
    {
      id: 'portofolio',
      label: 'Portofolio',
      to: '/admin?tab=portofolio',
      count: overview.portfolio.length,
      Icon: Images,
    },
  ];

  return (
    <div className="admin-shell admin-with-sidebar">
      {/* Header khusus mobile */}
      <div className="admin-mobile-bar">
        <Link to="/admin" className="admin-sidebar-brand" style={{ padding: 0, border: 'none' }}>
          <span className="nav-v2-logo-mark" style={{ width: 32, height: 32 }}>
            <Camera size={15} />
          </span>
          <div>
            <strong>MALENS CREATIVE</strong>
            <small>Admin Panel</small>
          </div>
        </Link>
        <button
          type="button"
          className="mobile-menu-btn"
          style={{ display: 'inline-flex' }}
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Toggle menu admin"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Overlay saat sidebar mobile terbuka */}
      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR KIRI */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-top">
          <Link to="/admin" className="admin-sidebar-brand">
            <span className="nav-v2-logo-mark">
              <Camera size={17} strokeWidth={1.8} />
            </span>
            <div>
              <strong>MALENS CREATIVE</strong>
              <small>Admin Panel</small>
            </div>
          </Link>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div
              className={`admin-db-status ${overview.database?.connected ? 'connected' : ''}`}
              title={overview.database?.message || ''}
            >
              <Database size={13} />
              <span>
                {overview.database?.connected ? 'PostgreSQL Terhubung' : 'Fallback Lokal'}
              </span>
            </div>

            <div
              className={`admin-db-status ${overview.mailer?.configured ? 'connected' : ''}`}
              title={
                overview.mailer?.configured
                  ? `Notifikasi aktif ke ${overview.mailer.recipient}`
                  : 'Isi SMTP_USER, SMTP_PASS, & OWNER_NOTIFY_EMAIL di backend/.env'
              }
            >
              <Mail size={13} />
              <span>
                {overview.mailer?.configured ? 'Email Notif: Aktif' : 'Email Notif: Belum Diatur'}
              </span>
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Menu Admin">
          <div className="admin-sidebar-section-label">Manajemen</div>
          {navItems.map(({ id, label, to, count, Icon }) => (
            <Link
              key={id}
              to={to}
              className={`admin-sidebar-link ${activeNav === id ? 'active' : ''}`}
            >
              <span className="admin-sidebar-link-left">
                <Icon size={16} />
                <span>{label}</span>
              </span>
              <span className="admin-sidebar-badge">{count}</span>
            </Link>
          ))}

          <div className="admin-sidebar-section-label" style={{ marginTop: '1.1rem' }}>
            Sistem
          </div>
          <Link
            to="/admin?tab=pengaturan"
            className={`admin-sidebar-link ${activeNav === 'pengaturan' ? 'active' : ''}`}
          >
            <span className="admin-sidebar-link-left">
              <Settings size={16} />
              <span>Pengaturan</span>
            </span>
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-sidebar-action"
            onClick={handleTestEmail}
            disabled={testingEmail}
          >
            <Send size={15} />
            <span>{testingEmail ? 'Mengirim Tes...' : 'Tes Notif Email'}</span>
          </button>

          <button
            type="button"
            className="admin-sidebar-action"
            onClick={loadOverview}
            disabled={loadingData}
          >
            <RefreshCw size={15} />
            <span>{loadingData ? 'Memuat...' : 'Refresh Data'}</span>
          </button>

          <Link to="/" className="admin-sidebar-action">
            <ExternalLink size={15} />
            <span>Lihat Website</span>
          </Link>

          <button type="button" className="admin-sidebar-action logout" onClick={logout}>
            <LogOut size={15} />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      {/* KONTEN UTAMA KANAN */}
      <div className="admin-main-content">
        {flashMessage && (
          <div
            className="alert-box"
            style={{
              background: '#222',
              border: '1px solid #444',
              color: '#fff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
            }}
          >
            <span>{flashMessage}</span>
            <button
              type="button"
              onClick={() => setFlashMessage('')}
              style={{ color: '#aaa', fontSize: '0.78rem' }}
            >
              Tutup
            </button>
          </div>
        )}

        <Outlet
          context={{
            overview,
            loadingData,
            testingEmail,
            handleTestEmail,
            reloadAll,
            setFlashMessage,
          }}
        />
      </div>
    </div>
  );
}
