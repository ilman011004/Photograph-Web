import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Save, MessageCircle, Trash2 } from 'lucide-react';
import { api, formatRupiah, buildWhatsAppUrl } from '../../services/api';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending (Menunggu Konfirmasi)' },
  { value: 'confirmed', label: 'Confirmed (Jadwal Terkonfirmasi)' },
  { value: 'in_production', label: 'In Production (Produksi / Editing)' },
  { value: 'completed', label: 'Completed (Selesai)' },
  { value: 'cancelled', label: 'Cancelled (Dibatalkan)' },
];

export default function AdminBookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();

  const booking = overview.bookings.find((b) => String(b.id) === String(id));
  const [status, setStatus] = useState(booking?.status || 'pending');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (booking) setStatus(booking.status);
  }, [booking]);

  if (!booking) {
    return (
      <div className="admin-subpage-wrap">
        <Link to="/admin?tab=pesanan" className="back-link">
          <ArrowLeft size={15} />
          <span>Kembali ke Daftar Pesanan</span>
        </Link>
        <div className="admin-subpage-card">
          <p>Data pesanan tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.adminUpdateBookingStatus(booking.id, status);
      await reloadAll();
      setFlashMessage(`Status pesanan ${booking.booking_code} diperbarui menjadi "${status}".`);
      navigate('/admin?tab=pesanan');
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status.');
    } finally {
      setSaving(false);
    }
  };

  const studioName = overview.settings?.studio_name || 'MALENS CREATIVE';
  const waLink = buildWhatsAppUrl(
    booking.whatsapp,
    `Halo ${booking.customer_name}, kami dari ${studioName} mengonfirmasi pesanan ${booking.booking_code} (${booking.package_name} - ${String(booking.event_date).slice(0, 10)}).`
  );

  return (
    <div className="admin-subpage-wrap">
      <Link to="/admin?tab=pesanan" className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Daftar Pesanan</span>
      </Link>

      <div className="admin-subpage-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.74rem', color: '#9a9a9a', letterSpacing: '0.1em' }}>
              DETAIL PESANAN · {booking.order_channel?.toUpperCase()}
            </div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', marginTop: 4 }}>
              {booking.booking_code}
            </h2>
          </div>

          <a href={waLink} target="_blank" rel="noreferrer" className="btn btn-outline-white btn-sm">
            <MessageCircle size={15} />
            <span>Hubungi WA Klien</span>
          </a>
        </div>

        <div className="admin-detail-grid">
          <div className="admin-detail-row">
            <span>Nama Pelanggan</span>
            <strong>{booking.customer_name}</strong>
          </div>
          <div className="admin-detail-row">
            <span>WhatsApp &amp; Email</span>
            <strong>
              {booking.whatsapp} {booking.email ? `· ${booking.email}` : ''}
            </strong>
          </div>
          <div className="admin-detail-row">
            <span>Kategori Layanan</span>
            <strong>{booking.category_label}</strong>
          </div>
          <div className="admin-detail-row">
            <span>Jenis Produksi</span>
            <strong>{booking.production_type}</strong>
          </div>
          <div className="admin-detail-row">
            <span>Paket Dipilih</span>
            <strong>{booking.package_name}</strong>
          </div>
          <div className="admin-detail-row">
            <span>Tanggal &amp; Lokasi</span>
            <strong>
              {String(booking.event_date).slice(0, 10)} · {booking.location}
            </strong>
          </div>
          {Array.isArray(booking.addons) && booking.addons.length > 0 && (
            <div className="admin-detail-row">
              <span>Add-On</span>
              <strong>{booking.addons.map((a) => a.name).join(', ')}</strong>
            </div>
          )}
          <div className="admin-detail-row">
            <span>Estimasi Total</span>
            <strong>{formatRupiah(booking.estimated_total)}</strong>
          </div>
          {booking.notes && (
            <div className="admin-detail-row">
              <span>Brief / Catatan</span>
              <strong>{booking.notes}</strong>
            </div>
          )}
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}

        <form onSubmit={handleSaveStatus} style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #2e2e2e' }}>
          <div className="form-field">
            <label htmlFor="order_status">Perbarui Status Pesanan</label>
            <select
              id="order_status"
              className="input-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-white" disabled={saving}>
                <Save size={15} />
                <span>{saving ? 'Menyimpan...' : 'Simpan Status'}</span>
              </button>
              <Link to="/admin?tab=pesanan" className="btn btn-outline-white">
                Batal
              </Link>
            </div>

            <Link
              to={`/admin/pesanan/${booking.id}/hapus`}
              className="btn btn-outline-white"
              style={{ borderColor: '#b91c1c', color: '#fca5a5' }}
            >
              <Trash2 size={15} />
              <span>Hapus Pesanan</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
