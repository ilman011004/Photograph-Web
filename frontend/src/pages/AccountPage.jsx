import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, MapPin, MessageCircle, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  api,
  formatRupiah,
  buildWhatsAppUrl,
  formatBookingWhatsAppMessage,
} from '../services/api';

const STATUS_LABELS = {
  pending: 'Menunggu Konfirmasi',
  confirmed: 'Jadwal Terkonfirmasi',
  in_production: 'Dalam Produksi / Editing',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export default function AccountPage() {
  const { user, isAuthenticated, authLoading, logout } = useAuth();
  const { studio } = useCatalog();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    api
      .getMyBookings()
      .then((rows) => setBookings(Array.isArray(rows) ? rows : []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!authLoading && !isAuthenticated) {
    return <Navigate to="/login?redirect=/akun" replace />;
  }

  return (
    <div className="page-wrapper section section-offwhite">
      <div className="container">
        <div
          className="section-head"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div className="section-kicker">Akun Saya</div>
            <h1 className="section-heading" style={{ marginBottom: 4 }}>
              Profil &amp; Riwayat Pesanan
            </h1>
            <p className="section-subtext">
              Pantau status jadwal reservasi Photo &amp; Video Commercial Anda di sini.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/booking" className="btn btn-black btn-sm">
              <Plus size={15} />
              <span>Buat Reservasi Baru</span>
            </Link>
            <button type="button" className="btn btn-outline-black btn-sm" onClick={logout}>
              <LogOut size={14} />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        <div className="booking-layout" style={{ gridTemplateColumns: '0.72fr 1.28fr' }}>
          {/* Kartu Profil Akun */}
          <aside className="order-history-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.35rem' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: '#ffffff',
                  color: '#141414',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                }}
              >
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>
                  {user?.name}
                </h2>
                <span style={{ fontSize: '0.76rem', color: '#a0a0a0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {user?.role === 'admin' ? 'Administrator' : 'Member Pelanggan'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.85rem', color: '#d4d4d4', borderTop: '1px solid #2e2e2e', paddingTop: '1.1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <User size={15} color="#9a9a9a" />
                <span>{user?.name || '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Mail size={15} color="#9a9a9a" />
                <span>{user?.email || '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Phone size={15} color="#9a9a9a" />
                <span>{user?.whatsapp || 'Belum diisi'}</span>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.1rem', borderTop: '1px solid #2e2e2e', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: '#222', borderRadius: 6, padding: '0.8rem' }}>
                <span style={{ display: 'block', fontSize: '0.7rem', color: '#999', textTransform: 'uppercase' }}>
                  Total Pesanan
                </span>
                <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem' }}>
                  {bookings.length}
                </strong>
              </div>
              <div style={{ background: '#222', borderRadius: 6, padding: '0.8rem' }}>
                <span style={{ display: 'block', fontSize: '0.7rem', color: '#999', textTransform: 'uppercase' }}>
                  Terkonfirmasi
                </span>
                <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem' }}>
                  {bookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').length}
                </strong>
              </div>
            </div>
          </aside>

          {/* Daftar Pesanan Saya */}
          <div className="booking-box">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', marginBottom: '1rem' }}>
              Riwayat Reservasi Saya
            </h3>

            {loading ? (
              <p style={{ color: '#666', fontSize: '0.88rem' }}>Memuat riwayat pesanan...</p>
            ) : bookings.length === 0 ? (
              <div
                style={{
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  border: '1px dashed #ccc',
                  borderRadius: 8,
                }}
              >
                <p style={{ color: '#555', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  Anda belum memiliki reservasi. Yuk pilih layanan dan paket yang sesuai!
                </p>
                <Link to="/layanan" className="btn btn-black btn-sm">
                  Lihat Layanan &amp; Paket
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {bookings.map((b) => (
                  <article
                    key={b.id}
                    style={{
                      border: '1px solid #dcdcdc',
                      borderRadius: 8,
                      padding: '1.15rem 1.25rem',
                      background: '#fafafa',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.6rem',
                      }}
                    >
                      <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem' }}>
                        {b.booking_code}
                      </strong>
                      <span
                        style={{
                          padding: '0.24rem 0.65rem',
                          borderRadius: 4,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: b.status === 'confirmed' || b.status === 'completed' ? '#141414' : '#e5e5e5',
                          color: b.status === 'confirmed' || b.status === 'completed' ? '#ffffff' : '#141414',
                        }}
                      >
                        {STATUS_LABELS[b.status] || b.status}
                      </span>
                    </div>

                    <div style={{ fontWeight: 600, fontSize: '0.94rem', marginBottom: 4 }}>
                      {b.category_label} — {b.package_name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#555', marginBottom: 8 }}>
                      {b.production_type}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        fontSize: '0.82rem',
                        color: '#555',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={14} /> {String(b.event_date).slice(0, 10)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <MapPin size={14} /> {b.location}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid #e5e5e5',
                      }}
                    >
                      <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem' }}>
                        {formatRupiah(b.estimated_total)}
                      </strong>
                      <a
                        href={buildWhatsAppUrl(studio.whatsapp, formatBookingWhatsAppMessage(b))}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-black btn-sm"
                      >
                        <MessageCircle size={14} />
                        <span>Konfirmasi WhatsApp</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
