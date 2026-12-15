import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/booking';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, whatsapp, password });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal memproses autentikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <div style={{ marginBottom: '1.35rem' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#666' }}>
            Akun Pelanggan
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', marginTop: 4 }}>
            {mode === 'login' ? 'Masuk untuk Melakukan Pemesanan' : 'Daftar Akun Baru'}
          </h1>
        </div>

        {searchParams.get('redirect') && (
          <div className="alert-box alert-info">
            Silakan login atau daftar terlebih dahulu untuk melakukan pemesanan photographer melalui
            website.
          </div>
        )}

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Masuk
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Daftar Baru
          </button>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-field">
                <label htmlFor="name">Nama Lengkap</label>
                <input
                  id="name"
                  type="text"
                  className="input-control"
                  placeholder="Nama lengkap atau nama brand"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="whatsapp">Nomor WhatsApp</label>
                <input
                  id="whatsapp"
                  type="tel"
                  className="input-control"
                  placeholder="081234567890"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input-control"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input-control"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-black btn-block" disabled={submitting}>
            {submitting ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Lanjut Pesan'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', fontSize: '0.78rem', color: '#666', borderTop: '1px solid #e5e5e5', paddingTop: '1rem' }}>
          Akun demo pelanggan: <strong>client@malenscreative.id</strong> / <strong>client123</strong>
          <div style={{ marginTop: 6 }}>
            Ingin lihat karya dulu?{' '}
            <Link to="/portofolio" style={{ textDecoration: 'underline', color: '#141414' }}>
              Lihat Portofolio Kategori
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
