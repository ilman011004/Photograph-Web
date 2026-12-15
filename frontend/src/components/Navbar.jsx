import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Camera, ChevronDown, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';

export default function Navbar() {
  const { studio } = useCatalog();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const isLayananActive =
    location.pathname.startsWith('/layanan') ||
    location.pathname.startsWith('/service') ||
    location.pathname.startsWith('/pricelist');
  const isPortfolioActive =
    location.pathname.startsWith('/portofolio') || location.pathname.startsWith('/photographer');

  const handleLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className={`site-header-v2 ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-v2-inner">
        {/* Brand (klik untuk kembali ke Beranda) */}
        <Link to="/" className="nav-v2-brand" aria-label="Kembali ke Beranda">
          <span className="nav-v2-logo-mark">
            <Camera size={18} strokeWidth={1.8} />
          </span>
          <span className="nav-v2-brand-text">
            <strong>{studio.name}</strong>
            <small>{studio.tagline || 'PHOTO & VIDEO COMMERCIAL'}</small>
          </span>
        </Link>

        {/* Center Single-Row Navigation — Clean tanpa dropdown */}
        <nav className="nav-v2-links" aria-label="Navigasi utama">
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-v2-link ${isActive ? 'active' : ''}`}
          >
            Tentang Kami
          </NavLink>

          <Link to="/layanan" className={`nav-v2-link ${isLayananActive ? 'active' : ''}`}>
            Layanan
          </Link>

          <Link to="/portofolio" className={`nav-v2-link ${isPortfolioActive ? 'active' : ''}`}>
            Portfolio
          </Link>

          <NavLink
            to="/blog"
            className={({ isActive }) => `nav-v2-link ${isActive ? 'active' : ''}`}
          >
            Blog
          </NavLink>
        </nav>

        {/* Right Actions — Rapi & jelas bedanya */}
        <div className="nav-v2-actions">
          <Link
            to={isAuthenticated ? '/booking' : '/login?redirect=/booking'}
            className="btn btn-white btn-sm"
          >
            Reservasi
          </Link>

          {isAuthenticated ? (
            <div className="account-menu-wrap" ref={accountRef}>
              <button
                type="button"
                className={`account-trigger ${accountOpen ? 'open' : ''}`}
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
              >
                <span className="account-avatar">
                  {(user.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="account-name">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className={accountOpen ? 'rot-180' : ''} />
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <div className="account-dropdown-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <Link to="/akun" className="account-dropdown-item">
                    <User size={15} />
                    <span>Akun &amp; Pesanan Saya</span>
                  </Link>

                  <Link to="/booking" className="account-dropdown-item">
                    <CalendarCheck size={15} />
                    <span>Buat Reservasi Baru</span>
                  </Link>

                  <div className="dropdown-sep" />

                  <button
                    type="button"
                    className="account-dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-v2-login-btn">
              Login
            </Link>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Menu navigasi"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <div className={`mobile-nav-panel ${mobileOpen ? 'open' : ''}`}>
        <Link to="/about">Tentang Kami</Link>
        <Link to="/layanan">Layanan</Link>
        <Link to="/portofolio">Portfolio</Link>
        <Link to="/blog">Blog</Link>
        {isAuthenticated ? (
          <>
            <Link to="/akun">Akun &amp; Pesanan Saya ({user.name})</Link>
            <Link to="/booking">Buat Reservasi</Link>
            <button type="button" onClick={handleLogout}>
              Keluar
            </button>
          </>
        ) : (
          <Link to="/login">Login / Daftar untuk Reservasi</Link>
        )}
      </div>
    </header>
  );
}
