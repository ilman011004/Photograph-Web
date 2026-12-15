import React from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../services/api';

export default function Footer() {
  const { studio } = useCatalog();
  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya ingin bertanya mengenai jasa Photo & Video Commercial.`
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h4>{studio.name}</h4>
            <p style={{ fontSize: '0.85rem', color: '#9c9c9c', lineHeight: 1.7 }}>
              {studio.tagline}. Layanan dokumentasi foto dan produksi video komersial untuk momen
              personal maupun kebutuhan brand.
            </p>
          </div>

          <div className="footer-col">
            <h4>Halaman</h4>
            <ul>
              <li><Link to="/about">Tentang Kami</Link></li>
              <li><Link to="/layanan">Layanan &amp; Paket</Link></li>
              <li><Link to="/portofolio">Portfolio</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/booking">Reservasi</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Portofolio Kategori</h4>
            <ul>
              <li><Link to="/portofolio/graduation">Graduation</Link></li>
              <li><Link to="/portofolio/wedding">Wedding</Link></li>
              <li><Link to="/portofolio/bromo">Bromo</Link></li>
              <li><Link to="/portofolio/event">Event</Link></li>
              <li><Link to="/portofolio/brand-product">Brand Product</Link></li>
              <li><Link to="/portofolio/birthday">Birthday</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Kontak</h4>
            <ul>
              <li>
                <a href={waHref} target="_blank" rel="noreferrer">
                  WhatsApp: +{studio.whatsapp}
                </a>
              </li>
              <li>
                <a href={`mailto:${studio.email}`}>{studio.email}</a>
              </li>
              <li>{studio.city}</li>
              <li>{studio.hours}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {studio.name}. All rights reserved.</span>
          <span>Photo &amp; Video Commercial Production</span>
        </div>
      </div>
    </footer>
  );
}
