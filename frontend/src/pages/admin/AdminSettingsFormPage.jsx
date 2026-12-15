import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Save, Eye, EyeOff, Phone, Mail } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminSettingsFormPage() {
  const navigate = useNavigate();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();
  const current = overview.settings;

  const [form, setForm] = useState({
    studio_name: '',
    studio_tagline: '',
    studio_handle: '',
    studio_whatsapp: '',
    studio_email: '',
    studio_city: '',
    studio_hours: '',
    owner_notify_email: '',
    smtp_host: 'smtp.gmail.com',
    smtp_port: '465',
    smtp_secure: true,
    smtp_user: '',
    smtp_pass: '',
    clear_smtp_pass: false,
  });

  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!current) return;
    setForm((prev) => ({
      ...prev,
      studio_name: current.studio_name || '',
      studio_tagline: current.studio_tagline || '',
      studio_handle: current.studio_handle || '',
      studio_whatsapp: current.studio_whatsapp || '',
      studio_email: current.studio_email || '',
      studio_city: current.studio_city || '',
      studio_hours: current.studio_hours || '',
      owner_notify_email: current.owner_notify_email || '',
      smtp_host: current.smtp_host || 'smtp.gmail.com',
      smtp_port: String(current.smtp_port || 465),
      smtp_secure: typeof current.smtp_secure === 'boolean' ? current.smtp_secure : true,
      smtp_user: current.smtp_user || '',
      smtp_pass: '',
      clear_smtp_pass: false,
    }));
  }, [current]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        studio_name: form.studio_name,
        studio_tagline: form.studio_tagline,
        studio_handle: form.studio_handle,
        studio_whatsapp: form.studio_whatsapp,
        studio_email: form.studio_email,
        studio_city: form.studio_city,
        studio_hours: form.studio_hours,
        owner_notify_email: form.owner_notify_email,
        smtp_host: form.smtp_host,
        smtp_port: Number(form.smtp_port) || 465,
        smtp_secure: Boolean(form.smtp_secure),
        smtp_user: form.smtp_user,
        clear_smtp_pass: form.clear_smtp_pass,
      };
      if (form.smtp_pass.trim()) {
        payload.smtp_pass = form.smtp_pass;
      }

      await api.adminUpdateSettings(payload);
      await reloadAll();
      setFlashMessage(
        'Pengaturan kontak studio & notifikasi email berhasil disimpan dan langsung aktif di website.'
      );
      navigate('/admin?tab=pengaturan');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-subpage-wrap">
      <Link to="/admin?tab=pengaturan" className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Pengaturan</span>
      </Link>

      <div className="admin-subpage-card">
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 4 }}>
          Edit Pengaturan Studio &amp; Notifikasi
        </h2>
        <p style={{ fontSize: '0.84rem', color: '#9a9a9a', marginBottom: '1.5rem' }}>
          Semua perubahan Nomor HP/WhatsApp, Email, maupun Notifikasi Email disimpan ke database
          dan langsung aktif tanpa perlu restart server.
        </p>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* BAGIAN 1: KONTAK & PROFIL STUDIO */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-heading)',
              fontSize: '0.76rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#d4d4d4',
              marginBottom: '1rem',
              paddingBottom: '0.55rem',
              borderBottom: '1px solid #2b2b2b',
            }}
          >
            <Phone size={14} />
            <span>Kontak &amp; Profil Studio Publik</span>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label htmlFor="st_wa">Nomor HP / WhatsApp *</label>
              <input
                id="st_wa"
                type="tel"
                className="input-control"
                placeholder="081234567890 atau 6281234567890"
                value={form.studio_whatsapp}
                onChange={(e) => setForm({ ...form, studio_whatsapp: e.target.value })}
                required
              />
              <small style={{ color: '#8f8f8f', fontSize: '0.74rem' }}>
                Dipakai untuk tombol WhatsApp, Footer, dan konfirmasi booking (awalan 0 otomatis
                diubah ke 62).
              </small>
            </div>

            <div className="form-field">
              <label htmlFor="st_email">Email Kontak Publik *</label>
              <input
                id="st_email"
                type="email"
                className="input-control"
                placeholder="booking@malenscreative.id"
                value={form.studio_email}
                onChange={(e) => setForm({ ...form, studio_email: e.target.value })}
                required
              />
              <small style={{ color: '#8f8f8f', fontSize: '0.74rem' }}>
                Ditampilkan pada bagian kontak di Footer website.
              </small>
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label htmlFor="st_name">Nama Studio *</label>
              <input
                id="st_name"
                type="text"
                className="input-control"
                value={form.studio_name}
                onChange={(e) => setForm({ ...form, studio_name: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="st_tagline">Tagline</label>
              <input
                id="st_tagline"
                type="text"
                className="input-control"
                value={form.studio_tagline}
                onChange={(e) => setForm({ ...form, studio_tagline: e.target.value })}
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label htmlFor="st_handle">Instagram / Handle</label>
              <input
                id="st_handle"
                type="text"
                className="input-control"
                placeholder="@malens.creative"
                value={form.studio_handle}
                onChange={(e) => setForm({ ...form, studio_handle: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="st_hours">Jam Operasional</label>
              <input
                id="st_hours"
                type="text"
                className="input-control"
                placeholder="Senin – Minggu · 08.00 – 21.00 WIB"
                value={form.studio_hours}
                onChange={(e) => setForm({ ...form, studio_hours: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="st_city">Kota &amp; Area Layanan</label>
            <input
              id="st_city"
              type="text"
              className="input-control"
              placeholder="Malang & Surabaya — Melayani Bromo & Seluruh Indonesia"
              value={form.studio_city}
              onChange={(e) => setForm({ ...form, studio_city: e.target.value })}
            />
          </div>

          {/* BAGIAN 2: NOTIFIKASI EMAIL PESANAN (SMTP) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-heading)',
              fontSize: '0.76rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#d4d4d4',
              marginTop: '2rem',
              marginBottom: '1rem',
              paddingBottom: '0.55rem',
              borderBottom: '1px solid #2b2b2b',
            }}
          >
            <Mail size={14} />
            <span>Notifikasi Email Pesanan Baru (Gmail / SMTP)</span>
          </div>

          <div
            style={{
              background: '#141414',
              border: '1px solid #2c2c2c',
              borderRadius: 8,
              padding: '0.9rem 1rem',
              fontSize: '0.8rem',
              color: '#b5b5b5',
              lineHeight: 1.6,
              marginBottom: '1.2rem',
            }}
          >
            Untuk Gmail: aktifkan <strong>Verifikasi 2 Langkah</strong> lalu buat{' '}
            <strong>App Password (16 karakter)</strong> di{' '}
            <a
              href="https://myaccount.google.com/apppasswords"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#fff', textDecoration: 'underline' }}
            >
              myaccount.google.com/apppasswords
            </a>
            , lalu tempelkan di kolom App Password di bawah.
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label htmlFor="st_owner_email">Email Penerima Notifikasi (Pemilik)</label>
              <input
                id="st_owner_email"
                type="email"
                className="input-control"
                placeholder="emailpemilik@gmail.com"
                value={form.owner_notify_email}
                onChange={(e) => setForm({ ...form, owner_notify_email: e.target.value })}
              />
              <small style={{ color: '#8f8f8f', fontSize: '0.74rem' }}>
                Setiap pesanan baru otomatis dikirim ke alamat email ini.
              </small>
            </div>

            <div className="form-field">
              <label htmlFor="st_smtp_user">Email Pengirim (Gmail / SMTP User)</label>
              <input
                id="st_smtp_user"
                type="email"
                className="input-control"
                placeholder="emailgmailanda@gmail.com"
                value={form.smtp_user}
                onChange={(e) => setForm({ ...form, smtp_user: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="st_smtp_pass">
              App Password Gmail / Password SMTP{' '}
              {current?.smtp_pass_configured && (
                <span style={{ color: '#a3a3a3', fontWeight: 400 }}>
                  (Tersimpan: {current.smtp_pass_masked})
                </span>
              )}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="st_smtp_pass"
                type={showPass ? 'text' : 'password'}
                className="input-control"
                style={{ paddingRight: '2.75rem' }}
                placeholder={
                  current?.smtp_pass_configured
                    ? 'Kosongkan jika tidak ingin mengganti App Password'
                    : 'Tempel 16 karakter App Password Gmail'
                }
                value={form.smtp_pass}
                onChange={(e) =>
                  setForm({ ...form, smtp_pass: e.target.value, clear_smtp_pass: false })
                }
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#9a9a9a',
                  padding: 4,
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {current?.smtp_pass_configured && (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 6,
                  fontSize: '0.76rem',
                  color: '#9a9a9a',
                  cursor: 'pointer',
                  fontWeight: 400,
                }}
              >
                <input
                  type="checkbox"
                  checked={form.clear_smtp_pass}
                  onChange={(e) =>
                    setForm({ ...form, clear_smtp_pass: e.target.checked, smtp_pass: '' })
                  }
                />
                <span>Hapus App Password tersimpan (nonaktifkan email otomatis)</span>
              </label>
            )}
          </div>

          <div className="form-2col">
            <div className="form-field">
              <label htmlFor="st_smtp_host">Server SMTP (Default Gmail)</label>
              <input
                id="st_smtp_host"
                type="text"
                className="input-control"
                value={form.smtp_host}
                onChange={(e) => setForm({ ...form, smtp_host: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="st_smtp_port">Port SMTP (465 SSL / 587 TLS)</label>
              <input
                id="st_smtp_port"
                type="number"
                className="input-control"
                value={form.smtp_port}
                onChange={(e) =>
                  setForm({
                    ...form,
                    smtp_port: e.target.value,
                    smtp_secure: Number(e.target.value) === 465,
                  })
                }
              />
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.82rem',
              color: '#cccccc',
              cursor: 'pointer',
              marginTop: 4,
            }}
          >
            <input
              type="checkbox"
              checked={form.smtp_secure}
              onChange={(e) => setForm({ ...form, smtp_secure: e.target.checked })}
            />
            <span>Gunakan koneksi aman SSL/TLS (centang untuk port 465)</span>
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.75rem' }}>
            <button type="submit" className="btn btn-white" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </button>
            <Link to="/admin?tab=pengaturan" className="btn btn-outline-white">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
