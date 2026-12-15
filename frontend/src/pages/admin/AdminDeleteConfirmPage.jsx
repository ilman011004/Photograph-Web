import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, AlertTriangle } from 'lucide-react';
import { api, formatRupiah } from '../../services/api';

export default function AdminDeleteConfirmPage() {
  const { resource, id } = useParams();
  const navigate = useNavigate();
  const { overview, reloadAll, setFlashMessage } = useOutletContext();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const backTab =
    resource === 'layanan'
      ? 'layanan'
      : resource === 'paket'
      ? 'paket'
      : resource === 'portofolio'
      ? 'portofolio'
      : 'pesanan';

  let item = null;
  let title = '';
  let subtitle = '';
  let warning = '';

  if (resource === 'pesanan') {
    item = overview.bookings.find((b) => String(b.id) === String(id));
    if (item) {
      title = `Pesanan ${item.booking_code} — ${item.customer_name}`;
      subtitle = `${item.category_label} · ${item.package_name} · ${formatRupiah(item.estimated_total)}`;
      warning = 'Data pesanan ini akan dihapus permanen dari database.';
    }
  } else if (resource === 'layanan') {
    item = overview.services.find((s) => String(s.id) === String(id));
    if (item) {
      title = `Layanan "${item.name}"`;
      subtitle = `/layanan/${item.slug} · Mulai ${formatRupiah(item.starting_price)}`;
      warning =
        'Menghapus layanan ini juga akan menghapus semua paket dan portofolio di dalam kategori ini.';
    }
  } else if (resource === 'paket') {
    item = overview.packages.find((p) => String(p.id) === String(id));
    if (item) {
      title = `Paket "${item.name}"`;
      subtitle = `Kategori ${item.category_slug} · ${formatRupiah(item.price)} (${item.price_note})`;
      warning = 'Paket ini akan dihapus dari halaman Pricelist dan pilihan Booking.';
    }
  } else if (resource === 'portofolio') {
    item = overview.portfolio.find((p) => String(p.id) === String(id));
    if (item) {
      title = `Portofolio "${item.title}"`;
      subtitle = `${item.category_label} · ${item.media_type} · ${item.location}`;
      warning = 'Karya ini akan dihapus dari galeri portofolio.';
    }
  }

  const handleConfirmDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      if (resource === 'pesanan') await api.adminDeleteBooking(id);
      else if (resource === 'layanan') await api.adminDeleteService(id);
      else if (resource === 'paket') await api.adminDeletePackage(id);
      else if (resource === 'portofolio') await api.adminDeletePortfolio(id);
      else throw new Error('Tipe data tidak dikenal.');

      await reloadAll();
      setFlashMessage(`${title} berhasil dihapus.`);
      navigate(`/admin?tab=${backTab}`);
    } catch (err) {
      setError(err.message || 'Gagal menghapus data.');
    } finally {
      setDeleting(false);
    }
  };

  if (!item) {
    return (
      <div className="admin-subpage-wrap">
        <Link to={`/admin?tab=${backTab}`} className="back-link">
          <ArrowLeft size={15} />
          <span>Kembali ke Dashboard</span>
        </Link>
        <div className="admin-subpage-card">
          <p>Data yang ingin dihapus tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-subpage-wrap">
      <Link to={`/admin?tab=${backTab}`} className="back-link">
        <ArrowLeft size={15} />
        <span>Kembali ke Dashboard</span>
      </Link>

      <div className="admin-subpage-card">
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'rgba(220, 38, 38, 0.16)',
            border: '1px solid #dc2626',
            color: '#fca5a5',
            display: 'grid',
            placeItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <AlertTriangle size={22} />
        </div>

        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 6 }}>
          Konfirmasi Hapus Data
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#cccccc', marginBottom: '1.25rem' }}>{warning}</p>

        <div
          style={{
            background: '#141414',
            border: '1px solid #303030',
            borderRadius: 8,
            padding: '1rem 1.15rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          {item.image_url && (
            <img
              src={item.image_url}
              alt={title}
              style={{
                width: 72,
                height: 54,
                objectFit: 'contain',
                background: '#0a0a0a',
                borderRadius: 5,
                border: '1px solid #2e2e2e',
              }}
            />
          )}
          <div>
            <strong style={{ display: 'block', fontSize: '0.98rem' }}>{title}</strong>
            <span style={{ fontSize: '0.82rem', color: '#9c9c9c' }}>{subtitle}</span>
          </div>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            style={{ background: '#dc2626', color: '#fff', border: '1px solid #dc2626' }}
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            <Trash2 size={15} />
            <span>{deleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}</span>
          </button>
          <Link to={`/admin?tab=${backTab}`} className="btn btn-outline-white">
            Batal
          </Link>
        </div>
      </div>
    </div>
  );
}
