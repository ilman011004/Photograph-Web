import React, { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, Send, Phone, Mail } from 'lucide-react';
import { formatRupiah } from '../../services/api';

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_production: 'In Production',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const SECTION_HEADINGS = {
  pesanan: {
    title: 'Daftar Pesanan',
    desc: 'Pantau pesanan masuk pelanggan dan klik Kelola untuk mengubah status atau konfirmasi WA.',
  },
  layanan: {
    title: 'Daftar Layanan',
    desc: 'Semua kategori layanan aktif. Klik Tambah, Edit, atau Hapus untuk mengelola.',
  },
  paket: {
    title: 'Daftar Paket & Pricelist',
    desc: 'Semua paket per kategori layanan. Klik Tambah, Edit, atau Hapus untuk mengubah rincian.',
  },
  portofolio: {
    title: 'Daftar Portofolio',
    desc: 'Semua karya foto dan video commercial. Klik Tambah, Edit, atau Hapus.',
  },
  pengaturan: {
    title: 'Pengaturan Studio & Notifikasi',
    desc: 'Lihat kontak publik (WhatsApp, Email) dan notifikasi email pesanan. Klik Edit Pengaturan untuk mengubah.',
  },
};

export default function AdminDashboardPage() {
  const { overview, testingEmail, handleTestEmail } = useOutletContext();
  const [searchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'pesanan';
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [pkgCatFilter, setPkgCatFilter] = useState('all');
  const [portCatFilter, setPortCatFilter] = useState('all');

  const { services, bookings, packages, portfolio, settings, mailer } = overview;

  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.estimated_total || 0), 0);

  const visibleBookings =
    bookingStatusFilter === 'all'
      ? bookings
      : bookings.filter((b) => b.status === bookingStatusFilter);

  const visiblePackages =
    pkgCatFilter === 'all'
      ? packages
      : packages.filter((p) => p.category_slug === pkgCatFilter);

  const visiblePortfolio =
    portCatFilter === 'all'
      ? portfolio
      : portfolio.filter((p) => p.category_slug === portCatFilter);

  const currentHeading = SECTION_HEADINGS[activeTab] || SECTION_HEADINGS.pesanan;

  return (
    <>
      {/* Header Halaman Aktif */}
      <div className="admin-page-title-bar">
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.55rem' }}>
            {currentHeading.title}
          </h1>
          <p style={{ fontSize: '0.84rem', color: '#9a9a9a', marginTop: 4 }}>
            {currentHeading.desc}
          </p>
        </div>

        {activeTab === 'layanan' && (
          <Link to="/admin/layanan/tambah" className="btn btn-white btn-sm">
            <Plus size={15} />
            <span>Tambah Layanan</span>
          </Link>
        )}

        {activeTab === 'paket' && (
          <Link
            to={`/admin/paket/tambah${
              pkgCatFilter !== 'all' ? `?category=${encodeURIComponent(pkgCatFilter)}` : ''
            }`}
            className="btn btn-white btn-sm"
          >
            <Plus size={15} />
            <span>Tambah Paket</span>
          </Link>
        )}

        {activeTab === 'portofolio' && (
          <Link
            to={`/admin/portofolio/tambah${
              portCatFilter !== 'all' ? `?category=${encodeURIComponent(portCatFilter)}` : ''
            }`}
            className="btn btn-white btn-sm"
          >
            <Plus size={15} />
            <span>Tambah Portofolio</span>
          </Link>
        )}

        {activeTab === 'pengaturan' && (
          <Link to="/admin/pengaturan/edit" className="btn btn-white btn-sm">
            <Pencil size={15} />
            <span>Edit Pengaturan</span>
          </Link>
        )}
      </div>

      {/* Ringkasan KPI (disembunyikan pada halaman Pengaturan agar lebih bersih) */}
      {activeTab !== 'pengaturan' && (
        <div className="admin-kpi-grid">
          <div className="admin-kpi">
            <span>Total Pesanan</span>
            <strong>{bookings.length}</strong>
          </div>
          <div className="admin-kpi">
            <span>Menunggu Konfirmasi</span>
            <strong>{bookings.filter((b) => b.status === 'pending').length}</strong>
          </div>
          <div className="admin-kpi">
            <span>Estimasi Nilai Order</span>
            <strong>{formatRupiah(totalRevenue)}</strong>
          </div>
          <div className="admin-kpi">
            <span>Layanan · Paket · Karya</span>
            <strong>
              {services.length} · {packages.length} · {portfolio.length}
            </strong>
          </div>
        </div>
      )}

      {/* VIEW 1: PESANAN */}
      {activeTab === 'pesanan' && (
        <div>
          <div className="admin-view-header">
            <div className="cat-pills">
              {['all', 'pending', 'confirmed', 'in_production', 'completed', 'cancelled'].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    className={`cat-pill ${bookingStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setBookingStatusFilter(st)}
                  >
                    {st === 'all' ? 'Semua' : STATUS_LABELS[st]}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="admin-table-wrap">
            {visibleBookings.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#999' }}>
                Belum ada data pesanan pada filter ini.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Pelanggan</th>
                    <th>Layanan &amp; Paket</th>
                    <th>Tanggal &amp; Lokasi</th>
                    <th>Estimasi</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.booking_code}</strong>
                        <div style={{ fontSize: '0.72rem', color: '#888' }}>{b.order_channel}</div>
                      </td>
                      <td>
                        <div>{b.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>{b.whatsapp}</div>
                      </td>
                      <td>
                        <div>{b.category_label}</div>
                        <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>{b.package_name}</div>
                      </td>
                      <td>
                        <div>{String(b.event_date).slice(0, 10)}</div>
                        <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>{b.location}</div>
                      </td>
                      <td>{formatRupiah(b.estimated_total)}</td>
                      <td>
                        <span className="status-badge">{STATUS_LABELS[b.status] || b.status}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <Link to={`/admin/pesanan/${b.id}`} className="btn btn-white btn-sm">
                            <Eye size={13} />
                            <span>Kelola</span>
                          </Link>
                          <Link
                            to={`/admin/pesanan/${b.id}/hapus`}
                            className="btn btn-outline-white btn-sm"
                            title="Hapus pesanan"
                          >
                            <Trash2 size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: LAYANAN */}
      {activeTab === 'layanan' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Layanan</th>
                <th>Jenis Media</th>
                <th>Harga Mulai</th>
                <th>Paket</th>
                <th>Portofolio</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => {
                const pkgCount = packages.filter((p) => p.category_slug === svc.slug).length;
                const portCount = portfolio.filter((p) => p.category_slug === svc.slug).length;
                return (
                  <tr key={svc.id || svc.slug}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={svc.image_url}
                          alt={svc.name}
                          style={{
                            width: 56,
                            height: 40,
                            objectFit: 'contain',
                            background: '#0a0a0a',
                            borderRadius: 4,
                            border: '1px solid #2e2e2e',
                          }}
                        />
                        <div>
                          <strong>{svc.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: '#8f8f8f' }}>
                            /layanan/{svc.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#c4c4c4' }}>{(svc.media_types || []).join(' · ')}</td>
                    <td>{formatRupiah(svc.starting_price)}</td>
                    <td>{pkgCount} paket</td>
                    <td>{portCount} karya</td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        <Link
                          to={`/admin/layanan/${svc.id}/edit`}
                          className="btn btn-white btn-sm"
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </Link>
                        <Link
                          to={`/admin/layanan/${svc.id}/hapus`}
                          className="btn btn-outline-white btn-sm"
                          title="Hapus layanan"
                        >
                          <Trash2 size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* VIEW 3: PAKET */}
      {activeTab === 'paket' && (
        <div>
          <div className="admin-view-header">
            <div className="cat-pills">
              <button
                type="button"
                className={`cat-pill ${pkgCatFilter === 'all' ? 'active' : ''}`}
                onClick={() => setPkgCatFilter('all')}
              >
                Semua ({packages.length})
              </button>
              {services.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={`cat-pill ${pkgCatFilter === s.slug ? 'active' : ''}`}
                  onClick={() => setPkgCatFilter(s.slug)}
                >
                  {s.name} ({packages.filter((p) => p.category_slug === s.slug).length})
                </button>
              ))}
            </div>
          </div>

          <div className="admin-table-wrap">
            {visiblePackages.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#999' }}>
                Belum ada paket untuk kategori ini.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Kategori</th>
                    <th>Nama Paket</th>
                    <th>Harga &amp; Durasi</th>
                    <th>Rincian Fitur</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePackages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td>
                        <span className="status-badge">{pkg.category_slug}</span>
                        {pkg.is_popular && (
                          <div style={{ fontSize: '0.7rem', color: '#fff', marginTop: 4 }}>
                            ★ Populer
                          </div>
                        )}
                      </td>
                      <td>
                        <strong>{pkg.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>{pkg.tier_label}</div>
                      </td>
                      <td>
                        <strong>{formatRupiah(pkg.price)}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#9a9a9a' }}>{pkg.price_note}</div>
                      </td>
                      <td style={{ maxWidth: 320, color: '#cccccc', fontSize: '0.8rem' }}>
                        {(pkg.features || []).join(' · ')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <Link to={`/admin/paket/${pkg.id}/edit`} className="btn btn-white btn-sm">
                            <Pencil size={13} />
                            <span>Edit</span>
                          </Link>
                          <Link
                            to={`/admin/paket/${pkg.id}/hapus`}
                            className="btn btn-outline-white btn-sm"
                            title="Hapus paket"
                          >
                            <Trash2 size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* VIEW 4: PORTOFOLIO */}
      {activeTab === 'portofolio' && (
        <div>
          <div className="admin-view-header">
            <div className="cat-pills">
              <button
                type="button"
                className={`cat-pill ${portCatFilter === 'all' ? 'active' : ''}`}
                onClick={() => setPortCatFilter('all')}
              >
                Semua ({portfolio.length})
              </button>
              {services.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={`cat-pill ${portCatFilter === s.slug ? 'active' : ''}`}
                  onClick={() => setPortCatFilter(s.slug)}
                >
                  {s.name} ({portfolio.filter((p) => p.category_slug === s.slug).length})
                </button>
              ))}
            </div>
          </div>

          <div className="admin-table-wrap">
            {visiblePortfolio.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#999' }}>
                Belum ada item portofolio untuk kategori ini.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Karya</th>
                    <th>Kategori</th>
                    <th>Media</th>
                    <th>Klien &amp; Lokasi</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePortfolio.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={item.image_url}
                            alt={item.title}
                            style={{
                              width: 56,
                              height: 40,
                              objectFit: 'contain',
                              background: '#0a0a0a',
                              borderRadius: 4,
                              border: '1px solid #2e2e2e',
                            }}
                          />
                          <strong>{item.title}</strong>
                        </div>
                      </td>
                      <td>{item.category_label}</td>
                      <td>
                        <span className="status-badge">
                          {item.media_type === 'video' ? `Video ${item.duration || ''}` : 'Photo'}
                        </span>
                      </td>
                      <td style={{ color: '#b5b5b5' }}>
                        {item.client_name} · {item.location}
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <Link
                            to={`/admin/portofolio/${item.id}/edit`}
                            className="btn btn-white btn-sm"
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </Link>
                          <Link
                            to={`/admin/portofolio/${item.id}/hapus`}
                            className="btn btn-outline-white btn-sm"
                            title="Hapus portofolio"
                          >
                            <Trash2 size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* VIEW 5: PENGATURAN STUDIO & NOTIFIKASI EMAIL */}
      {activeTab === 'pengaturan' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="admin-subpage-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: '1rem',
              }}
            >
              <Phone size={16} />
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem' }}>
                Kontak &amp; Profil Studio
              </h2>
            </div>

            <div className="admin-detail-grid">
              <div className="admin-detail-row">
                <span>Nomor HP / WhatsApp</span>
                <strong>+{settings?.studio_whatsapp || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Email Kontak Publik</span>
                <strong>{settings?.studio_email || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Nama Studio</span>
                <strong>{settings?.studio_name || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Tagline</span>
                <strong>{settings?.studio_tagline || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Instagram / Handle</span>
                <strong>{settings?.studio_handle || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Area Layanan</span>
                <strong>{settings?.studio_city || '-'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Jam Operasional</span>
                <strong>{settings?.studio_hours || '-'}</strong>
              </div>
            </div>
          </div>

          <div className="admin-subpage-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={16} />
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem' }}>
                  Notifikasi Email Pesanan
                </h2>
              </div>
              <span
                className="status-badge"
                style={
                  mailer?.configured
                    ? { background: '#ffffff', color: '#141414', borderColor: '#ffffff' }
                    : undefined
                }
              >
                {mailer?.configured ? 'Aktif' : 'Belum Diatur'}
              </span>
            </div>

            <div className="admin-detail-grid">
              <div className="admin-detail-row">
                <span>Email Penerima (Pemilik)</span>
                <strong>{settings?.owner_notify_email || 'Belum diisi'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>Email Pengirim (SMTP)</span>
                <strong>{settings?.smtp_user || 'Belum diisi'}</strong>
              </div>
              <div className="admin-detail-row">
                <span>App Password</span>
                <strong>
                  {settings?.smtp_pass_configured ? settings.smtp_pass_masked : 'Belum diisi'}
                </strong>
              </div>
              <div className="admin-detail-row">
                <span>Server &amp; Port SMTP</span>
                <strong>
                  {settings?.smtp_host || 'smtp.gmail.com'} : {settings?.smtp_port || 465} (
                  {settings?.smtp_secure ? 'SSL' : 'TLS'})
                </strong>
              </div>
              {mailer?.lastSentAt && (
                <div className="admin-detail-row">
                  <span>Terakhir Terkirim</span>
                  <strong>{new Date(mailer.lastSentAt).toLocaleString('id-ID')}</strong>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
              <Link to="/admin/pengaturan/edit" className="btn btn-white btn-sm">
                <Pencil size={14} />
                <span>Edit Pengaturan</span>
              </Link>
              <button
                type="button"
                className="btn btn-outline-white btn-sm"
                onClick={handleTestEmail}
                disabled={testingEmail}
              >
                <Send size={14} />
                <span>{testingEmail ? 'Mengirim...' : 'Tes Notif Email'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
