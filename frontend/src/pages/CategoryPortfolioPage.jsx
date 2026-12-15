import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Check, MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { api, formatRupiah, buildWhatsAppUrl } from '../services/api';
import LightboxModal from '../components/LightboxModal';

/**
 * Halaman Portofolio Khusus per Kategori:
 * /portofolio/graduation, /portofolio/wedding, /portofolio/bromo,
 * /portofolio/event, /portofolio/brand-product, /portofolio/birthday
 */
export default function CategoryPortfolioPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  const { studio, services, portfolio: allPortfolio, packages: allPackages } = useCatalog();
  const { isAuthenticated } = useAuth();

  const [categoryData, setCategoryData] = useState(null);
  const [items, setItems] = useState([]);
  const [packages, setPackages] = useState([]);
  const [mediaFilter, setMediaFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMediaFilter('all');

    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getCategoryPortfolio(category);
        if (!active) return;
        setCategoryData(res.category);
        setItems(res.items || []);
        setPackages(res.packages || []);
      } catch {
        if (!active) return;
        const fallbackCat = services.find((s) => s.slug === category) || null;
        setCategoryData(fallbackCat);
        setItems(allPortfolio.filter((i) => i.category_slug === category));
        setPackages(allPackages.filter((p) => p.category_slug === category));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [category, services, allPortfolio, allPackages]);

  const filteredItems = useMemo(() => {
    if (mediaFilter === 'all') return items;
    return items.filter((i) => i.media_type === mediaFilter);
  }, [items, mediaFilter]);

  const photoCount = useMemo(
    () => items.filter((i) => i.media_type === 'photo').length,
    [items]
  );
  const videoCount = useMemo(
    () => items.filter((i) => i.media_type === 'video').length,
    [items]
  );

  const handleNavigateLightbox = useCallback(
    (dir) => {
      if (!lightboxItem || filteredItems.length <= 1) return;
      const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
      const next = (idx + dir + filteredItems.length) % filteredItems.length;
      setLightboxItem(filteredItems[next]);
    },
    [lightboxItem, filteredItems]
  );

  const goBookPackage = (pkgCode = '') => {
    const query = `?category=${encodeURIComponent(category)}${
      pkgCode ? `&package=${encodeURIComponent(pkgCode)}` : ''
    }`;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/booking${query}`)}`);
    } else {
      navigate(`/booking${query}`);
    }
  };

  if (!loading && !categoryData) {
    return (
      <div className="page-wrapper section section-dark">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
          <h2 className="section-heading">Kategori Portofolio Tidak Ditemukan</h2>
          <p className="section-subtext" style={{ marginBottom: '1.5rem' }}>
            Silakan pilih kategori yang tersedia pada halaman portofolio.
          </p>
          <Link to="/portofolio" className="btn btn-white">
            Kembali ke Semua Kategori
          </Link>
        </div>
      </div>
    );
  }

  const title = categoryData?.name || category;
  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya tertarik dengan paket Photo & Video kategori ${title}.`
  );

  return (
    <div className="page-wrapper">
      {/* Header Banner Kategori Full-Width Proporsional */}
      <section className="cat-page-banner">
        {categoryData && (
          <img
            src={categoryData.banner_url || categoryData.image_url}
            alt={title}
            className="cat-page-banner-bg"
          />
        )}
        <div className="cat-page-banner-scrim" aria-hidden="true" />

        <div className="container cat-page-banner-inner">
          <Link to="/portofolio" className="back-link">
            <ArrowLeft size={15} />
            <span>Kembali ke Semua Kategori</span>
          </Link>

          <div className="cat-banner-flex">
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#e0e0e0',
                  marginBottom: 6,
                }}
              >
                Portofolio Photo &amp; Video Commercial
              </div>
              <h1 className="cat-banner-title">{title}</h1>
              {categoryData?.description && (
                <p style={{ color: '#e5e5e5', fontSize: '0.95rem', marginTop: 6, maxWidth: 620 }}>
                  {categoryData.description}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-white" onClick={() => goBookPackage()}>
                Pesan {title}
              </button>
              <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-outline-white">
                <MessageCircle size={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Bar Pindah Cepat Antar Kategori */}
      <div className="cat-switcher-bar">
        <div className="container cat-switcher-list">
          <div className="cat-pills">
            {services.map((s) => (
              <Link
                key={s.slug}
                to={`/portofolio/${s.slug}`}
                className={`cat-pill ${s.slug === category ? 'active' : ''}`}
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Galeri Karya Khusus Kategori Ini */}
      <section className="section section-dark">
        <div className="container">
          <div className="gallery-toolbar">
            <div className="filter-select-wrap">
              <label htmlFor="media_filter_select" className="filter-select-label">
                Tampilkan:
              </label>
              <select
                id="media_filter_select"
                className="filter-select"
                value={mediaFilter}
                onChange={(e) => setMediaFilter(e.target.value)}
              >
                <option value="all">Semua ({items.length})</option>
                <option value="photo">Photo ({photoCount})</option>
                <option value="video">Video Commercial ({videoCount})</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p style={{ color: '#999', padding: '2rem 0' }}>Memuat karya {title}...</p>
          ) : filteredItems.length === 0 ? (
            <div
              style={{
                padding: '3rem',
                textAlign: 'center',
                border: '1px dashed #333',
                borderRadius: 8,
                color: '#9a9a9a',
              }}
            >
              Belum ada karya pada pilihan filter ini.
            </div>
          ) : (
            <div className="collage-section-wrap">
              <div className="collage-grid">
                {filteredItems.map((item) => {
                  const isVideo = item.media_type === 'video';
                  return (
                    <article
                      key={item.id}
                      className="collage-tile"
                      onClick={() => setLightboxItem(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setLightboxItem(item)}
                    >
                      <img src={item.image_url} alt={item.title} loading="lazy" />

                      {isVideo && (
                        <>
                          <span className="media-badge video">
                            Video · {item.duration || '4K'}
                          </span>
                          <div className="play-badge-center">
                            <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                          </div>
                        </>
                      )}

                      <div className="collage-tile-overlay">
                        <div className="collage-tile-title">{item.title}</div>
                        <div className="collage-tile-sub">
                          {item.client_name} · {item.location}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Paket Harga Khusus Kategori Ini */}
      {packages.length > 0 && (
        <section className="section section-offwhite">
          <div className="container">
            <div className="section-head">
              <div className="section-kicker">Paket {title}</div>
              <h2 className="section-heading">Pilihan Paket {title}</h2>
              <p className="section-subtext">
                Pilih paket yang sesuai lalu klik <strong>Pesan via Website</strong> atau{' '}
                <strong>WhatsApp</strong>.
              </p>
            </div>

            <div className="grid-3">
              {packages.map((pkg) => {
                const isFeatured = Boolean(pkg.is_popular);
                const pkgWa = buildWhatsAppUrl(
                  studio.whatsapp,
                  `Halo ${studio.name}, saya ingin memesan ${pkg.name} (${title} - ${formatRupiah(pkg.price)}).`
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
                      {(pkg.features || []).map((f, idx) => (
                        <li key={idx}>
                          <Check size={15} style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pricing-btn-stack">
                      <button
                        type="button"
                        className={`btn btn-block ${isFeatured ? 'btn-white' : 'btn-black'}`}
                        onClick={() => goBookPackage(pkg.code)}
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
          </div>
        </section>
      )}

      <LightboxModal
        item={lightboxItem}
        list={filteredItems}
        studio={studio}
        onClose={() => setLightboxItem(null)}
        onNavigate={handleNavigateLightbox}
        onOrderSimilar={() => {
          setLightboxItem(null);
          goBookPackage();
        }}
      />
    </div>
  );
}
