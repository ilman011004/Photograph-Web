import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatRupiah, buildWhatsAppUrl } from '../services/api';

/**
 * Halaman /layanan
 * Menampilkan 6 kategori layanan utama. Paket & harga baru tampil secara fokus
 * ketika pengunjung mengklik kategori yang ingin dipesan (/layanan/:slug).
 */
export default function ServicePage() {
  const { studio, services, packages } = useCatalog();

  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya ingin konsultasi kebutuhan layanan Photo & Video Commercial.`
  );

  return (
    <div className="page-wrapper">
      <section className="section section-dark">
        <div className="container">
          <div className="section-head center">
            <div className="section-kicker">Layanan Kami</div>
            <h1 className="section-heading">Pilih Kategori yang Ingin Anda Pesan</h1>
            <p className="section-subtext">
              Klik salah satu kategori di bawah ini untuk melihat pilihan paket, durasi, rincian
              hasil foto maupun video commercial, serta harganya.
            </p>
          </div>

          <div className="grid-3">
            {services.map((s) => {
              const catPackages = packages.filter((p) => p.category_slug === s.slug);
              const lowestPrice =
                catPackages.length > 0
                  ? Math.min(...catPackages.map((p) => Number(p.price) || s.starting_price))
                  : s.starting_price;

              return (
                <article key={s.slug} className="service-card">
                  <Link to={`/layanan/${s.slug}`} className="service-card-img" style={{ display: 'block', position: 'relative' }}>
                    <img src={s.image_url} alt={s.name} loading="lazy" />
                    <span className="media-badge">
                      {catPackages.length > 0 ? `${catPackages.length} Paket` : 'Photo & Video'}
                    </span>
                  </Link>

                  <div className="service-card-body">
                    <div style={{ fontSize: '0.72rem', color: '#9c9c9c', marginBottom: 4 }}>
                      {(s.media_types || []).join(' · ')}
                    </div>
                    <h3>{s.name}</h3>
                    <p>{s.description}</p>

                    <ul className="service-card-list">
                      {(s.highlights || []).slice(0, 3).map((hl) => (
                        <li key={hl} style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                          <Check size={14} style={{ marginTop: 3, flexShrink: 0 }} />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem',
                        color: '#bdbdbd',
                        marginBottom: '0.9rem',
                      }}
                    >
                      <span>Mulai dari</span>
                      <strong style={{ color: '#fff', fontSize: '0.95rem' }}>
                        {formatRupiah(lowestPrice)}
                      </strong>
                    </div>

                    <div className="service-card-actions">
                      <Link
                        to={`/layanan/${s.slug}`}
                        className="btn btn-white btn-sm"
                        style={{ flex: 1 }}
                      >
                        <span>Lihat Paket</span>
                        <ArrowRight size={14} />
                      </Link>
                      <Link
                        to={`/portofolio/${s.slug}`}
                        className="btn btn-outline-white btn-sm"
                      >
                        Portfolio
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bar Bantuan Pemilihan Layanan */}
      <section className="section section-offwhite" style={{ padding: '3.5rem 0' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', marginBottom: 4 }}>
              Belum Yakin Paket Mana yang Cocok?
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#555' }}>
              Ceritakan konsep acara atau target campaign brand Anda — tim kami bantu rekomendasikan
              paket paling efisien.
            </p>
          </div>
          <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-black">
            <MessageCircle size={16} />
            <span>Konsultasi Gratis via WA</span>
          </a>
        </div>
      </section>
    </div>
  );
}
