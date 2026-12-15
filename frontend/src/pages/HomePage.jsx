import React, { useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  LayoutGrid,
  UserCheck,
  Camera,
  Send,
  Plus,
  Play,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl, formatRupiah } from '../services/api';
import LightboxModal from '../components/LightboxModal';

const FOUR_STEPS = [
  {
    num: '01',
    title: 'Pilih Layanan & Paket',
    desc: 'Buka menu Layanan, pilih kategori acara atau brand Anda, lalu tentukan paket foto atau video commercial yang sesuai.',
    Icon: LayoutGrid,
  },
  {
    num: '02',
    title: 'Login & Reservasi',
    desc: 'Masuk atau daftar akun terlebih dahulu, isi tanggal, lokasi, serta brief konsep lewat website atau lanjut konfirmasi via WhatsApp.',
    Icon: UserCheck,
  },
  {
    num: '03',
    title: 'Konfirmasi & Produksi',
    desc: 'Pantau status konfirmasi jadwal di menu Akun Saya, lalu jalani sesi foto & perekaman video 4K bersama tim kami.',
    Icon: Camera,
  },
  {
    num: '04',
    title: 'Editing & Pengiriman',
    desc: 'Tim kami mengerjakan retouching dan color grading secara rapi, lalu mengirimkan hasil high-res via cloud gallery maupun album.',
    Icon: Send,
  },
];

const DEFAULT_HOME_FAQS = [
  {
    id: 1,
    question: 'Bagaimana cara melakukan pemesanan atau reservasi jadwal?',
    answer:
      'Anda dapat langsung klik tombol Reservasi, login/daftar akun singkat, lalu pilih kategori, paket, dan tanggal acara. Jika ingin berdiskusi dulu sebelum mengunci tanggal, Anda juga bisa langsung menghubungi kami lewat WhatsApp.',
  },
  {
    id: 2,
    question: 'Apakah bisa pesan Foto saja atau Video Commercial saja?',
    answer:
      'Bisa. Setiap kategori (Graduation, Wedding, Bromo, Event, Brand Product, dan Birthday) tersedia pilihan paket Photo saja, Video Commercial saja, maupun Combo Photo & Video yang lebih hemat.',
  },
  {
    id: 3,
    question: 'Berapa DP untuk mengunci tanggal dan berapa lama proses editing?',
    answer:
      'Kunci tanggal (lock date) cukup dengan DP 30% setelah jadwal disepakati, dan pelunasan saat hari produksi. Estimasi editing foto 3–7 hari kerja, sedangkan video 7–14 hari kerja (tersedia opsi Express 48 Jam & Same Day Edit).',
  },
  {
    id: 4,
    question: 'Apakah melayani sesi Bromo dan acara di luar kota?',
    answer:
      'Ya. Tim kami rutin menangani sesi sunrise & prewedding di Gunung Bromo (termasuk koordinasi Jeep 4x4 & drone aerial), serta siap bertugas ke luar kota di seluruh Indonesia.',
  },
  {
    id: 5,
    question: 'Apakah paket Brand Product sudah termasuk hak penggunaan iklan?',
    answer:
      'Ya, seluruh foto dan video dari paket Brand Product sudah mencakup lisensi penggunaan komersial untuk website, e-commerce, katalog, maupun iklan digital (Meta Ads, TikTok, Instagram Reels).',
  },
];

function pickRandomUniqueWorks(items, count = 7) {
  // Pastikan gambar unik (tidak ada foto kembar dalam 1 kolase beranda)
  const uniqueByImg = [];
  const seen = new Set();
  for (const item of items) {
    if (!seen.has(item.image_url)) {
      seen.add(item.image_url);
      uniqueByImg.push(item);
    }
  }
  const copy = [...uniqueByImg];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export default function HomePage() {
  const { studio, services, packages, portfolio, faqs } = useCatalog();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [openFaqId, setOpenFaqId] = useState(1);
  const [activeServiceSlug, setActiveServiceSlug] = useState('graduation');
  const [lightboxItem, setLightboxItem] = useState(null);

  const handleServicesListScroll = (e) => {
    const container = e.currentTarget;
    const rows = container.querySelectorAll('[data-service-slug]');
    const midY = container.scrollTop + container.clientHeight * 0.35;
    let matchedSlug = null;
    for (const row of rows) {
      if (row.offsetTop <= midY) {
        matchedSlug = row.getAttribute('data-service-slug');
      }
    }
    if (matchedSlug && matchedSlug !== activeServiceSlug) {
      setActiveServiceSlug(matchedSlug);
    }
  };

  const randomWorks = useMemo(() => pickRandomUniqueWorks(portfolio, 7), [portfolio]);

  const activeService =
    services.find((s) => s.slug === activeServiceSlug) || services[0] || null;

  const getServiceMeta = (s) => {
    const catPkgs = packages.filter((p) => p.category_slug === s.slug);
    const lowestPrice =
      catPkgs.length > 0
        ? Math.min(...catPkgs.map((p) => Number(p.price) || s.starting_price))
        : s.starting_price;
    return { count: catPkgs.length, lowestPrice };
  };

  const handleNavigateLightbox = useCallback(
    (dir) => {
      if (!lightboxItem || randomWorks.length <= 1) return;
      const idx = randomWorks.findIndex((i) => i.id === lightboxItem.id);
      const next = (idx + dir + randomWorks.length) % randomWorks.length;
      setLightboxItem(randomWorks[next]);
    },
    [lightboxItem, randomWorks]
  );

  const faqItems = faqs && faqs.length > 0 ? faqs : DEFAULT_HOME_FAQS;
  const bookingPath = isAuthenticated ? '/booking' : '/login?redirect=/booking';

  const waHref = buildWhatsAppUrl(
    studio.whatsapp,
    `Halo ${studio.name}, saya ingin reservasi atau konsultasi mengenai layanan Photo & Video Commercial.`
  );

  return (
    <div className="page-wrapper">
      {/* Hero Banner */}
      <section className="home-hero">
        <img
          src="/images/hero-cinema.jpg"
          alt="Layanan Fotografi dan Video Commercial"
          className="home-hero-img"
        />
        <div className="home-hero-scrim" />

        <div className="home-hero-content">
          <h1 className="home-hero-title">{studio.name}</h1>
          <p className="home-hero-sub">PHOTO &amp; VIDEO COMMERCIAL STUDIO</p>
          <p className="home-hero-desc">
            Menghadirkan layanan jasa fotografi dan video commercial profesional untuk Graduation,
            Wedding, Bromo, Event, Brand Product, hingga Birthday.
          </p>

          <div className="home-hero-actions">
            <Link to="/portofolio" className="btn btn-white">
              <span>Lihat Portfolio</span>
              <ArrowRight size={15} />
            </Link>

            <Link to={bookingPath} className="btn btn-outline-white">
              <span>Reservasi Sekarang</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Ringkasan Singkat (Section Putih Bersih) */}
      <section className="section section-white">
        <div className="container">
          <div className="section-head center">
            <div className="section-kicker">Photo &amp; Video Commercial</div>
            <h2 className="section-heading">Satu Tim untuk Dokumentasi dan Produksi Komersial</h2>
            <p className="section-subtext">
              Kami mengerjakan sesi foto editorial, dokumentasi acara, hingga produksi video
              commercial 4K dengan proses pemesanan yang mudah lewat website maupun WhatsApp.
            </p>
          </div>

          <div className="grid-3">
            <div className="simple-card-light">
              <h3>Photography</h3>
              <p>
                Dokumentasi momen personal maupun foto katalog produk studio dengan retouching rapi
                dalam format warna maupun hitam-putih.
              </p>
            </div>
            <div className="simple-card-light">
              <h3>Video Commercial</h3>
              <p>
                Produksi film pernikahan, aftermovie event, aerial drone Bromo, hingga video iklan
                produk (Reels/TVC) beresolusi 4K.
              </p>
            </div>
            <div className="simple-card-light">
              <h3>Reservasi Web &amp; WhatsApp</h3>
              <p>
                Login untuk mengunci jadwal resmi lewat website atau langsung konsultasikan konsep
                Anda bersama produser kami di WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Layanan Kami — Interactive Editorial Split Showcase (Unik, Tanpa Kotak Standar) */}
      <section className="section section-offwhite" id="layanan">
        <div className="container">
          <div
            className="section-head"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '2.75rem',
            }}
          >
            <div>
              <div className="section-kicker">Layanan Kami</div>
              <h2 className="section-heading" style={{ marginBottom: 4 }}>
                Pilih Layanan Photo &amp; Video Commercial
              </h2>
              <p className="section-subtext">
                Arahkan kursor untuk melihat pratinjau visual, lalu klik kategori untuk membuka
                daftar paket &amp; harganya.
              </p>
            </div>
            <Link to="/layanan" className="btn btn-outline-black btn-sm">
              Semua Layanan
            </Link>
          </div>

          <div className="editorial-services-split">
            {/* Kiri: Pratinjau Foto Besar Live */}
            {activeService && (() => {
              const meta = getServiceMeta(activeService);
              return (
                <div className="editorial-preview-frame">
                  <img
                    key={activeService.slug}
                    src={activeService.image_url}
                    alt={activeService.name}
                    className="editorial-preview-img"
                  />
                  <div className="editorial-preview-caption">
                    <div>
                      <span className="editorial-preview-kicker">
                        {(activeService.media_types || []).join(' · ')}
                      </span>
                      <div className="editorial-preview-price">
                        {meta.count > 0 ? `${meta.count} Paket · ` : ''}Mulai{' '}
                        {formatRupiah(meta.lowestPrice)}
                      </div>
                    </div>
                    <Link to={`/layanan/${activeService.slug}`} className="btn btn-white btn-sm">
                      <span>Lihat Paket</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })()}

            {/* Kanan: Daftar Baris Tipografi Editorial (Scroll independen, foto kiri tetap diam) */}
            <div className="editorial-service-list-wrap">
              <div className="editorial-service-list" onScroll={handleServicesListScroll}>
                {services.map((s, idx) => {
                  const isActive = activeService?.slug === s.slug;
                  const meta = getServiceMeta(s);
                  return (
                    <Link
                      key={s.slug}
                      data-service-slug={s.slug}
                      to={`/layanan/${s.slug}`}
                      className={`editorial-service-row ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setActiveServiceSlug(s.slug)}
                      onFocus={() => setActiveServiceSlug(s.slug)}
                    >
                      <div className="editorial-row-main">
                        <span className="editorial-row-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="editorial-row-text">
                          <div className="editorial-row-title-line">
                            <h3>{s.name}</h3>
                            <span className="editorial-row-media">
                              {(s.media_types || []).join(' · ')}
                            </span>
                          </div>
                          <p className="editorial-row-desc">{s.description}</p>
                        </div>
                      </div>

                      <div className="editorial-row-right">
                        <span className="editorial-row-price">
                          {formatRupiah(meta.lowestPrice)}
                        </span>
                        <span className="editorial-row-arrow">
                          <ArrowUpRight size={18} />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="editorial-scroll-hint">Scroll daftar layanan ↓</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Langkah Mudah (Elevated dari Referensi Gambar 1) */}
      <section className="steps-section">
        <div className="container">
          <div className="section-head center" style={{ marginBottom: 0 }}>
            <div className="section-kicker">Alur Pemesanan</div>
            <h2 className="section-heading">Empat Langkah Mudah Memesan di Website Kami</h2>
            <p className="section-subtext">
              Mulai dari memilih layanan, login &amp; reservasi jadwal, hingga pengiriman hasil
              akhir — semua tercatat rapi di akun Anda.
            </p>
          </div>

          <div className="steps-timeline">
            {FOUR_STEPS.map(({ num, title, desc, Icon }) => (
              <div key={num} className="step-node-card">
                <div className="step-circle">
                  <Icon size={24} strokeWidth={1.7} />
                  <span className="step-circle-num">{num}</span>
                </div>
                <h3 className="step-node-title">{title}</h3>
                <p className="step-node-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Karya Pilihan Acak — Galeri Visual Murni Tanpa Label Kategori & Harga */}
      <section className="section section-dark">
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
              <div className="section-kicker">Selected Works</div>
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                Karya Photo &amp; Video Kami
              </h2>
            </div>

            <Link to="/portofolio" className="btn btn-white btn-sm">
              <span>Lihat Semua Portfolio</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div
            className={`collage-grid ${
              randomWorks.length >= 6 ? 'mosaic-full' : 'mosaic-compact'
            }`}
          >
            {randomWorks.map((item) => {
              const isVideo = item.media_type === 'video';
              return (
                <article
                  key={item.id}
                  className="collage-tile"
                  onClick={() => setLightboxItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setLightboxItem(item)}
                  aria-label={item.title}
                >
                  <img src={item.image_url} alt={item.title} loading="lazy" />

                  {isVideo && (
                    <div className="play-badge-center" aria-hidden="true">
                      <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                    </div>
                  )}

                  <div className="collage-tile-overlay">
                    <div className="collage-tile-title">{item.title}</div>
                    <div className="collage-tile-sub">{item.location}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Interaktif di Beranda */}
      <section className="section section-white" id="faq">
        <div className="container">
          <div className="home-faq-grid">
            <div>
              <div className="section-kicker">FAQ</div>
              <h2 className="section-heading">Pertanyaan yang Sering Ditanyakan</h2>
              <p className="section-subtext" style={{ marginBottom: '1.5rem' }}>
                Temukan jawaban singkat seputar sistem booking, pilihan foto &amp; video commercial,
                hingga jadwal produksi luar kota.
              </p>
              <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-outline-black btn-sm">
                <MessageCircle size={15} />
                <span>Masih Ada Pertanyaan? Chat WA</span>
              </a>
            </div>

            <div className="faq-accordion">
              {faqItems.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className={`faq-acc-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="faq-acc-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    >
                      <span>{item.question}</span>
                      <span className="faq-acc-icon">
                        <Plus size={15} />
                      </span>
                    </button>
                    {isOpen && <div className="faq-acc-body">{item.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Banner RESERVASI - KONSULTASI (Terinspirasi dari Referensi Gambar 2) */}
      <section className="reservasi-banner">
        <img
          src="/images/hero-cinema.jpg"
          alt=""
          aria-hidden="true"
          className="reservasi-banner-bg"
        />
        <div className="reservasi-banner-inner">
          <h2 className="reservasi-title">RESERVASI — KONSULTASI</h2>
          <p className="reservasi-sub">
            Reservasi atau konsultasi konsep Photo &amp; Video Commercial bersama tim profesional
            kami? Silakan tekan tombol berikut ini.
          </p>
          <div className="reservasi-actions">
            <Link to={bookingPath} className="btn-reservasi-box">
              <span>Reservasi / Booking Web</span>
            </Link>
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-reservasi-box solid">
              <MessageCircle size={16} />
              <span>Konsultasi via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
      <LightboxModal
        item={lightboxItem}
        list={randomWorks}
        studio={studio}
        onClose={() => setLightboxItem(null)}
        onNavigate={handleNavigateLightbox}
        onOrderSimilar={(item) => {
          setLightboxItem(null);
          const target = `/booking?category=${encodeURIComponent(item.category_slug)}`;
          navigate(isAuthenticated ? target : `/login?redirect=${encodeURIComponent(target)}`);
        }}
      />
    </div>
  );
}
