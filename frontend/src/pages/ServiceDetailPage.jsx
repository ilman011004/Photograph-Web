import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, Images } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah, buildWhatsAppUrl } from '../services/api';

/**
 * Halaman Detail Paket Layanan: /layanan/:category (contoh: /layanan/wedding)
 * Muncul ketika pengunjung mengklik salah satu kategori layanan untuk melihat paket & harga.
 */
export default function ServiceDetailPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  const { studio, services, packages, addons } = useCatalog();
  const { isAuthenticated } = useAuth();
  const [tierFilter, setTierFilter] = useState('all');

  useEffect(() => {
    window.scrollTo(0, 0);
    setTierFilter('all');
  }, [category]);

  const activeService = services.find((s) => s.slug === category);

  const categoryPackages = useMemo(
    () => packages.filter((p) => p.category_slug === category),
    [packages, category]
  );

  const visiblePackages = useMemo(() => {
    if (tierFilter === 'all') return categoryPackages;
    return categoryPackages.filter((p) => p.tier_type === tierFilter);
  }, [categoryPackages, tierFilter]);

  const availableTiers = useMemo(() => {
    const types = new Set(categoryPackages.map((p) => p.tier_type));
    return ['photo', 'combo', 'video'].filter((t) => types.has(t));
  }, [categoryPackages]);

  const handleBookPackage = (pkgCode = '') => {
    const target = `/booking?category=${encodeURIComponent(category)}${
      pkgCode ? `&package=${encodeURIComponent(pkgCode)}` : ''
    }`;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
    } else {
      navigate(target);
    }
  };

  if (!activeService) {
    return (
      <div className="page-wrapper section section-dark">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
          <h1 className="section-heading">Kategori Layanan Tidak Ditemukan</h1>
          <p className="section-subtext" style={{ marginBottom: '1.5rem' }}>
            Silakan pilih kategori layanan yang tersedia.
          </p>
          <Link to="/layanan" className="btn btn-white">
            Kembali ke Daftar Layanan
          </Link>
        </div>
      </div>
    );
  }

  const customWa = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya ingin meminta penawaran paket custom untuk kategori ${activeService.name}.`
  );

  return (
    <div className="page-wrapper">
      {/* Header Banner Layanan Full-Width Proporsional */}
      <section className="cat-page-banner">
        <img
          src={activeService.banner_url || activeService.image_url}
          alt={activeService.name}
          className="cat-page-banner-bg"
        />
        <div className="cat-page-banner-scrim" aria-hidden="true" />

        <div className="container cat-page-banner-inner">
          <Link to="/layanan" className="back-link">
            <ArrowLeft size={15} />
            <span>Kembali ke Semua Layanan</span>
          </Link>

          <div className="cat-banner-flex">
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#e0e0e0',
                  marginBottom: 6,
                }}
              >
                Pilihan Paket &amp; Harga
              </div>
              <h1 className="cat-banner-title">{activeService.name}</h1>
              <p style={{ color: '#e5e5e5', fontSize: '0.95rem', marginTop: 6, maxWidth: 620 }}>
                {activeService.description}
              </p>
            </div>

            <Link to={`/portofolio/${activeService.slug}`} className="btn btn-outline-white">
              <Images size={15} />
              <span>Lihat Portfolio {activeService.name}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Switcher Cepat Antar 6 Kategori */}
      <div className="cat-switcher-bar">
        <div className="container cat-switcher-list">
          <div className="cat-pills">
            {services.map((s) => (
              <Link
                key={s.slug}
                to={`/layanan/${s.slug}`}
                className={`cat-pill ${s.slug === category ? 'active' : ''}`}
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Daftar Paket & Harga untuk Kategori Terpilih */}
      <section className="section section-offwhite">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            <div>
              <h2 className="section-heading" style={{ marginBottom: 4 }}>
                Paket {activeService.name}
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#555' }}>
                Pilih paket yang sesuai lalu klik <strong>Pesan via Website</strong> atau{' '}
                <strong>WhatsApp</strong>.
              </p>
            </div>

            {availableTiers.length > 1 && (
              <div className="filter-group" style={{ borderColor: '#cccccc' }}>
                <button
                  type="button"
                  className={`filter-btn ${tierFilter === 'all' ? 'active' : ''}`}
                  style={
                    tierFilter === 'all'
                      ? { background: '#141414', color: '#fff' }
                      : { background: '#fff', color: '#555' }
                  }
                  onClick={() => setTierFilter('all')}
                >
                  Semua ({categoryPackages.length})
                </button>
                {availableTiers.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={`filter-btn ${tierFilter === tier ? 'active' : ''}`}
                    style={
                      tierFilter === tier
                        ? { background: '#141414', color: '#fff' }
                        : { background: '#fff', color: '#555' }
                    }
                    onClick={() => setTierFilter(tier)}
                  >
                    {tier === 'photo'
                      ? 'Photo'
                      : tier === 'video'
                      ? 'Video Commercial'
                      : 'Combo Photo & Video'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {visiblePackages.length === 0 ? (
            <div className="simple-card-light" style={{ textAlign: 'center', padding: '3rem' }}>
              <p>Belum ada paket pada kategori ini. Admin dapat menambahkannya melalui `/admin`.</p>
            </div>
          ) : (
            <div className="grid-3">
              {visiblePackages.map((pkg) => {
                const isFeatured = Boolean(pkg.is_popular);
                const pkgWa = buildWhatsAppUrl(
                  studio.whatsapp,
                  `Halo ${studio.name}, saya ingin memesan ${pkg.name} untuk kategori ${activeService.name} (${formatRupiah(pkg.price)}).`
                );

                return (
                  <article key={pkg.code} className={`pricing-card ${isFeatured ? 'featured' : ''}`}>
                    {isFeatured && <span className="featured-tag">Populer</span>}
                    <div className="pricing-tier">{pkg.tier_label}</div>
                    <h3 className="pricing-title">{pkg.name}</h3>
                    {pkg.tagline && <p className="pricing-desc">{pkg.tagline}</p>}

                    <div className="pricing-price">
                      <strong>{formatRupiah(pkg.price)}</strong>
                      <span>{pkg.price_note}</span>
                    </div>

                    <ul className="pricing-list">
                      {(pkg.features || []).map((feat, idx) => (
                        <li key={idx}>
                          <Check size={15} style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pricing-btn-stack">
                      <button
                        type="button"
                        className={`btn btn-block ${isFeatured ? 'btn-white' : 'btn-black'}`}
                        onClick={() => handleBookPackage(pkg.code)}
                      >
                        Pesan via Website
                      </button>
                      <a
                        href={pkgWa}
                        target="_blank"
                        rel="noreferrer"
                        className={`btn btn-block ${isFeatured ? 'btn-outline-white' : 'btn-outline-black'}`}
                      >
                        <MessageCircle size={15} />
                        <span>Pesan via WhatsApp</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Add-on Opsional */}
          {addons.length > 0 && (
            <div style={{ marginTop: '3rem' }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '1rem' }}>
                Add-On Tambahan (Opsional)
              </h3>
              <div className="grid-4">
                {addons.map((a) => (
                  <div key={a.code} className="simple-card-light">
                    <h3 style={{ fontSize: '0.92rem' }}>{a.name}</h3>
                    <p style={{ fontSize: '0.81rem', marginBottom: 8 }}>{a.description}</p>
                    <strong style={{ fontSize: '0.86rem' }}>
                      + {formatRupiah(a.price)} / {a.unit_label}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Package CTA */}
          <div
            style={{
              marginTop: '3rem',
              background: '#141414',
              color: '#ffffff',
              borderRadius: 8,
              padding: '1.85rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            <div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: 4 }}>
                Butuh Paket Custom untuk {activeService.name}?
              </h3>
              <p style={{ fontSize: '0.87rem', color: '#bdbdbd' }}>
                Sesuaikan durasi, jumlah kru, drone, atau kebutuhan video commercial sesuai jadwal
                Anda.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-white btn-sm"
                onClick={() => handleBookPackage('CUSTOM')}
              >
                Ajukan Brief Custom
              </button>
              <a href={customWa} target="_blank" rel="noreferrer" className="btn btn-outline-white btn-sm">
                <MessageCircle size={15} />
                <span>Diskusi WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
