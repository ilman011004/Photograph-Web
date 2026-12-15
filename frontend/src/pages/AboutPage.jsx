import React from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';

const STEPS = [
  {
    num: '01',
    title: 'Pilih Layanan & Paket',
    desc: 'Buka halaman Layanan, pilih kategori yang sesuai kebutuhan Anda, lalu lihat daftar paket foto maupun video commercial.',
  },
  {
    num: '02',
    title: 'Login & Reservasi',
    desc: 'Masuk atau daftar akun singkat untuk mengisi tanggal, lokasi, add-on, dan catatan konsep via web atau konfirmasi WhatsApp.',
  },
  {
    num: '03',
    title: 'Konfirmasi & Produksi',
    desc: 'Pantau status konfirmasi jadwal di menu Akun & Pesanan Saya, lalu jalani sesi pemotretan dan perekaman video 4K bersama tim kami.',
  },
  {
    num: '04',
    title: 'Editing & Pengiriman',
    desc: 'Proses retouching, color grading, dan pengiriman file resolusi tinggi melalui Google Drive, flashdisk, maupun album cetak.',
  },
];

export default function AboutPage() {
  const { studio, testimonials, faqs } = useCatalog();

  return (
    <div className="page-wrapper">
      <section className="section section-white">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div>
              <img
                src="/images/studio-bts.jpg"
                alt="Tim produksi studio fotografi dan video commercial"
                style={{ width: '100%', borderRadius: 8, filter: 'grayscale(85%) contrast(1.06)' }}
              />
            </div>

            <div>
              <div className="section-kicker">About Us</div>
              <h1 className="section-heading">{studio.name} — Photo &amp; Video Commercial</h1>
              <p className="section-subtext" style={{ marginBottom: '1rem' }}>
                Kami adalah tim fotografer dan videografer komersial yang berfokus pada hasil visual
                yang bersih, tajam, dan relevan dengan karakter setiap klien maupun brand.
              </p>
              <p className="section-subtext" style={{ marginBottom: '1.5rem' }}>
                Berbasis di {studio.city}, kami menangani 6 layanan utama: <strong>Graduation</strong>,{' '}
                <strong>Wedding</strong>, <strong>Bromo</strong>, <strong>Event</strong>,{' '}
                <strong>Brand Product</strong>, dan <strong>Birthday</strong> — baik untuk fotografi
                maupun produksi video commercial.
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/portofolio" className="btn btn-black">
                  Lihat Portofolio
                </Link>
                <Link to="/layanan" className="btn btn-outline-black">
                  Lihat Layanan &amp; Paket
                </Link>
              </div>
            </div>
          </div>

          <div className="grid-4" style={{ marginTop: '4rem' }}>
            {STEPS.map((s) => (
              <div key={s.num} className="simple-card-light">
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.78rem', fontWeight: 700, color: '#777', marginBottom: 8 }}>
                  TAHAP {s.num}
                </div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section section-dark">
          <div className="container">
            <div className="section-head center">
              <div className="section-kicker">Ulasan Klien</div>
              <h2 className="section-heading">Pengalaman Klien Bersama Kami</h2>
            </div>

            <div className="grid-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: '#1c1c1c',
                    border: '1px solid #2e2e2e',
                    borderRadius: 8,
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <p style={{ fontSize: '0.9rem', color: '#d4d4d4', lineHeight: 1.7 }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div style={{ borderTop: '1px solid #2e2e2e', paddingTop: '0.85rem' }}>
                    <strong style={{ display: 'block', fontSize: '0.9rem' }}>{t.client_name}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#8f8f8f' }}>
                      {t.client_role} · {t.category_label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="section section-offwhite">
          <div className="container" style={{ maxWidth: 820 }}>
            <div className="section-head center">
              <div className="section-kicker">FAQ</div>
              <h2 className="section-heading">Pertanyaan yang Sering Diajukan</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {faqs.map((f) => (
                <div key={f.id} className="simple-card-light">
                  <h3 style={{ marginBottom: '0.45rem' }}>{f.question}</h3>
                  <p>{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
