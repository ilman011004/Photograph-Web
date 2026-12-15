import React, { useState, useEffect, useMemo } from 'react';
import { Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  api,
  formatRupiah,
  buildWhatsAppUrl,
  formatBookingWhatsAppMessage,
} from '../services/api';
import ReceiptModal from '../components/ReceiptModal';

const PRODUCTION_TYPES = [
  'Combo Photo & Video Commercial',
  'Photography Only',
  'Video Commercial Only',
];

const STATUS_TEXT = {
  pending: 'Menunggu Konfirmasi',
  confirmed: 'Terkonfirmasi',
  in_production: 'Dalam Produksi',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export default function BookingPage() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const { studio, services, packages, addons } = useCatalog();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const initialCat = searchParams.get('category') || 'wedding';
  const initialPkg = searchParams.get('package') || '';

  const [form, setForm] = useState({
    customer_name: '',
    whatsapp: '',
    email: '',
    category_slug: initialCat,
    production_type: 'Combo Photo & Video Commercial',
    package_code: initialPkg || 'WED-COMBO',
    addon_codes: [],
    event_date: '',
    location: '',
    notes: '',
  });

  const [myBookings, setMyBookings] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.name || '',
        whatsapp: prev.whatsapp || user.whatsapp || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    const cat = searchParams.get('category');
    const pkg = searchParams.get('package');
    if (cat) {
      const matched = pkg
        ? packages.find((p) => p.code === pkg)
        : packages.find((p) => p.category_slug === cat && p.is_popular) ||
          packages.find((p) => p.category_slug === cat);
      setForm((prev) => ({
        ...prev,
        category_slug: cat,
        package_code: matched ? matched.code : 'CUSTOM',
      }));
    }
  }, [searchParams, packages]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .getMyBookings()
      .then((rows) => setMyBookings(Array.isArray(rows) ? rows : []))
      .catch(() => {});
  }, [isAuthenticated]);

  const categoryPackages = useMemo(
    () => packages.filter((p) => p.category_slug === form.category_slug),
    [packages, form.category_slug]
  );

  const selectedPkg = useMemo(
    () => packages.find((p) => p.code === form.package_code) || null,
    [packages, form.package_code]
  );

  const estimatedTotal = useMemo(() => {
    const base = selectedPkg ? Number(selectedPkg.price) : 0;
    const extra = addons
      .filter((a) => form.addon_codes.includes(a.code))
      .reduce((sum, a) => sum + Number(a.price), 0);
    return base + extra;
  }, [selectedPkg, addons, form.addon_codes]);

  // Wajib login terlebih dahulu untuk pesan!
  if (!authLoading && !isAuthenticated) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  const handleCategoryChange = (slug) => {
    const def =
      packages.find((p) => p.category_slug === slug && p.is_popular) ||
      packages.find((p) => p.category_slug === slug);
    setForm((prev) => ({
      ...prev,
      category_slug: slug,
      package_code: def ? def.code : 'CUSTOM',
    }));
  };

  const toggleAddon = (code) => {
    setForm((prev) => ({
      ...prev,
      addon_codes: prev.addon_codes.includes(code)
        ? prev.addon_codes.filter((c) => c !== code)
        : [...prev.addon_codes, code],
    }));
  };

  const submitOrder = async (channel) => {
    setError('');
    if (!form.customer_name.trim() || !form.whatsapp.trim() || !form.event_date || !form.location.trim()) {
      setError('Mohon lengkapi Nama, Nomor WhatsApp, Tanggal Acara, dan Lokasi.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createBooking({
        ...form,
        order_channel: channel,
      });
      setMyBookings((prev) => [created, ...prev]);
      setReceipt(created);

      if (channel === 'whatsapp') {
        window.open(
          buildWhatsAppUrl(studio.whatsapp, formatBookingWhatsAppMessage(created)),
          '_blank',
          'noopener,noreferrer'
        );
      }

      setForm((prev) => ({
        ...prev,
        event_date: '',
        location: '',
        notes: '',
        addon_codes: [],
      }));
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper section section-offwhite">
      <div className="container">
        <div className="section-head">
          <div className="section-kicker">Booking Photographer &amp; Video</div>
          <h1 className="section-heading">Pemesanan Layanan Produksi</h1>
          <p className="section-subtext">
            Login sebagai <strong>{user?.name}</strong> ({user?.email}). Lengkapi detail jadwal di
            bawah ini — Anda dapat memesan lewat Website maupun langsung terhubung ke WhatsApp.
          </p>
        </div>

        <div className="booking-layout">
          <div className="booking-box">
            {error && <div className="alert-box alert-error">{error}</div>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitOrder('web');
              }}
            >
              <div className="form-2col">
                <div className="form-field">
                  <label htmlFor="b_name">Nama / Nama Brand *</label>
                  <input
                    id="b_name"
                    type="text"
                    className="input-control"
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="b_wa">Nomor WhatsApp *</label>
                  <input
                    id="b_wa"
                    type="tel"
                    className="input-control"
                    placeholder="081234567890"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="b_cat">Kategori *</label>
                  <select
                    id="b_cat"
                    className="input-control"
                    value={form.category_slug}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    {services.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="b_prod">Jenis Produksi *</label>
                  <select
                    id="b_prod"
                    className="input-control"
                    value={form.production_type}
                    onChange={(e) => setForm({ ...form, production_type: e.target.value })}
                  >
                    {PRODUCTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="b_pkg">Pilihan Paket</label>
                  <select
                    id="b_pkg"
                    className="input-control"
                    value={form.package_code}
                    onChange={(e) => setForm({ ...form, package_code: e.target.value })}
                  >
                    {categoryPackages.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} — {formatRupiah(p.price)}
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Brief / Penawaran Khusus</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="b_date">Tanggal Acara / Shoot *</label>
                  <input
                    id="b_date"
                    type="date"
                    className="input-control"
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="b_loc">Lokasi Acara / Kota *</label>
                <input
                  id="b_loc"
                  type="text"
                  className="input-control"
                  placeholder="Contoh: Bromo / Universitas Brawijaya Malang / Hotel Surabaya"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
              </div>

              {addons.length > 0 && (
                <div className="form-field">
                  <label>Add-On Tambahan (Opsional)</label>
                  <div className="addon-grid-form">
                    {addons.map((a) => {
                      const active = form.addon_codes.includes(a.code);
                      return (
                        <label
                          key={a.code}
                          className={`addon-item-check ${active ? 'active' : ''}`}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => toggleAddon(a.code)}
                            />
                            <span>{a.name}</span>
                          </span>
                          <span style={{ fontSize: '0.73rem' }}>+{formatRupiah(a.price)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="b_notes">Catatan / Brief Konsep</label>
                <textarea
                  id="b_notes"
                  rows={3}
                  className="input-control"
                  placeholder="Tulis detail konsep, jam acara, jumlah produk, atau permintaan khusus..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="summary-bar">
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: '#a0a0a0' }}>
                    PAKET DIPILIH
                  </span>
                  <strong>{selectedPkg ? selectedPkg.name : 'Custom Brief'}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: '#a0a0a0' }}>
                    ESTIMASI TOTAL
                  </span>
                  <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem' }}>
                    {formatRupiah(estimatedTotal)}
                  </strong>
                </div>
              </div>

              <div className="form-2col" style={{ gap: '0.75rem' }}>
                <button type="submit" className="btn btn-black btn-block" disabled={submitting}>
                  <Send size={15} />
                  <span>{submitting ? 'Menyimpan...' : 'Pesan via Website'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-black btn-block"
                  disabled={submitting}
                  onClick={() => submitOrder('whatsapp')}
                >
                  <MessageCircle size={15} />
                  <span>Simpan &amp; Chat WhatsApp</span>
                </button>
              </div>
            </form>
          </div>

          {/* Riwayat Pesanan Saya */}
          <aside className="order-history-card">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', marginBottom: 4 }}>
              Pesanan Saya ({myBookings.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#9c9c9c' }}>
              Daftar pesanan yang pernah Anda buat menggunakan akun ini.
            </p>

            {myBookings.length === 0 ? (
              <div style={{ marginTop: '1.25rem', padding: '1.25rem', border: '1px dashed #3a3a3a', borderRadius: 8, fontSize: '0.82rem', color: '#9c9c9c' }}>
                Belum ada pesanan tersimpan.
              </div>
            ) : (
              myBookings.map((b) => (
                <div key={b.id} className="order-mini-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{b.booking_code}</strong>
                    <span className="status-badge">{STATUS_TEXT[b.status] || b.status}</span>
                  </div>
                  <div style={{ color: '#e5e5e5' }}>
                    {b.category_label} — {b.package_name}
                  </div>
                  <div style={{ color: '#9c9c9c', marginTop: 2 }}>
                    {String(b.event_date).slice(0, 10)} · {b.location}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <strong>{formatRupiah(b.estimated_total)}</strong>
                    <a
                      href={buildWhatsAppUrl(studio.whatsapp, formatBookingWhatsAppMessage(b))}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.76rem', textDecoration: 'underline', color: '#fff' }}
                    >
                      Konfirmasi WA
                    </a>
                  </div>
                </div>
              ))
            )}
          </aside>
        </div>
      </div>

      <ReceiptModal booking={receipt} studio={studio} onClose={() => setReceipt(null)} />
    </div>
  );
}
