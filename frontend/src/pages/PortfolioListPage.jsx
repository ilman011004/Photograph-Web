import React from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';

/**
 * Halaman /portofolio dan /photographer
 * Menampilkan tepat 6 strip horizontal full-width berurutan sesuai gambar referensi ke-2:
 * GRADUATION, WEDDING, BROMO, EVENT, BRAND PRODUCT, BIRTHDAY.
 * Mengklik salah satu strip langsung membuka halaman baru khusus portofolio kategori tersebut.
 */
export default function PortfolioListPage() {
  const { services } = useCatalog();

  return (
    <div className="page-wrapper category-strips-page">
      <div className="category-strips-stack">
        {services.map((cat) => (
          <Link
            key={cat.slug}
            to={`/portofolio/${cat.slug}`}
            className="category-strip-row"
            aria-label={`Buka portofolio ${cat.name}`}
          >
            <img src={cat.banner_url || cat.image_url} alt={cat.name} />
            <div className="category-strip-overlay">
              <h2 className="category-strip-title">{cat.name}</h2>
              <div className="category-strip-hint">Lihat Portofolio Photo &amp; Video →</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
