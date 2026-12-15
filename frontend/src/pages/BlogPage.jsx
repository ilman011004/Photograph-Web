import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';

const BLOG_POSTS = [
  {
    id: 1,
    category: 'Bromo',
    categorySlug: 'bromo',
    date: '12 Nov 2026',
    readTime: '4 menit baca',
    image: '/images/bromo-sunrise.jpg',
    title: 'Panduan Persiapan Prewedding & Sesi Sunrise di Gunung Bromo',
    excerpt:
      'Mulai dari jam keberangkatan terbaik, pemilihan warna outfit yang kontras dengan lautan pasir, hingga koordinasi Jeep 4x4.',
    content: [
      'Sesi foto dan video di kawasan Kaldera Bromo selalu punya daya tarik tersendiri, terutama saat cahaya fajar mulai menyapu lautan kabut. Agar sesi berjalan nyaman tanpa terburu-buru, keberangkatan ideal dari basecamp adalah sekitar pukul 03.00 WIB.',
      'Untuk wardrobe, warna-warna netral seperti hitam, putih, beige, atau earth tone sangat menonjol di tengah lanskap pasir vulkanik dan kabut pagi. Bawa jaket hangat tambahan karena suhu sebelum matahari terbit bisa turun di bawah 10°C.',
      'Tim kami biasanya membagi rute menjadi 3–4 spot utama: Sunrise Point (Penanjakan/Kingkong), Lautan Pasir dengan properti Jeep 4x4, Bukit Widodaren, dan area Savana untuk variasi video aerial drone 4K.',
    ],
  },
  {
    id: 2,
    category: 'Brand Product',
    categorySlug: 'brand-product',
    date: '04 Nov 2026',
    readTime: '5 menit baca',
    image: '/images/brand-product.jpg',
    title: 'Kenapa Foto & Video Commercial Penting untuk Menaikkan Konversi Brand',
    excerpt:
      'Visual produk yang tajam dan pencahayaan studio yang tepat membuat konsumen percaya dalam 3 detik pertama di media sosial.',
    content: [
      'Di era e-commerce dan iklan digital, calon pembeli menilai kualitas produk dari visual sebelum membaca deskripsi. Foto katalog yang konsisten dan video commercial 15–45 detik membantu menaikkan kepercayaan sekaligus klik iklan.',
      'Kunci produksi commercial yang efektif ada di tahap pra-produksi: menentukan moodboard, tekstur properti (seperti batu basalt, kaca, atau elemen air), dan memastikan rasio export siap untuk 16:9 website maupun 9:16 TikTok/Reels.',
      'Menggabungkan paket foto hero dan video slow-motion 120fps dalam satu hari studio biasanya jauh lebih hemat waktu dan anggaran dibandingkan produksi terpisah.',
    ],
  },
  {
    id: 3,
    category: 'Wedding',
    categorySlug: 'wedding',
    date: '25 Okt 2026',
    readTime: '4 menit baca',
    image: '/images/wedding-editorial.jpg',
    title: 'Tips Menyusun Rundown Wedding agar Foto & Video Sinematik Maksimal',
    excerpt:
      'Alokasi waktu 20–30 menit khusus portrait pasangan dan penataan pencahayaan resepsi membuat hasil dokumentasi jauh lebih berkelas.',
    content: [
      'Banyak pasangan melewatkan sesi portrait singkat di antara akad dan resepsi karena jadwal yang terlalu padat. Padahal, menyisihkan 20–30 menit saja sudah cukup untuk menghasilkan potret editorial dan adegan inti wedding film.',
      'Pastikan pencahayaan panggung dan jalur masuk (aisle) cukup merata, terutama untuk resepsi malam. Jika Anda memesan Same Day Edit (SDE), koordinasi rundown dengan WO sejak H-7 sangat membantu editor menyiapkan tayangan tepat waktu.',
      'Kami juga selalu menyertakan seri foto hitam-putih klasik untuk momen-momen paling emosional seperti sungkeman, akad, dan first dance.',
    ],
  },
  {
    id: 4,
    category: 'Graduation',
    categorySlug: 'graduation',
    date: '18 Okt 2026',
    readTime: '3 menit baca',
    image: '/images/graduation-editorial.jpg',
    title: '5 Ide Pose Wisuda Natural agar Tidak Terlihat Kaku di Kamera',
    excerpt:
      'Tips memilih jam pemotretan golden hour di kampus, interaksi bersama keluarga, hingga pembuatan graduation reel singkat.',
    content: [
      'Foto wisuda tidak harus selalu berdiri tegak menghadap kamera. Berjalan santai di koridor kampus, merapikan toga sambil tersenyum, atau tertawa candid bersama orang tua justru sering jadi foto paling berkesan.',
      'Waktu terbaik untuk sesi outdoor kampus adalah pagi hari (07.00–09.30) atau sore hari (15.30–17.30) saat cahaya matahari lembut dan tidak menimbulkan bayangan keras di wajah.',
      'Jika ingin sekalian menyimpan momen dalam format video, tambahan graduation reel 45–60 detik bisa direkam paralel selama sesi foto berlangsung.',
    ],
  },
  {
    id: 5,
    category: 'Event',
    categorySlug: 'event',
    date: '09 Okt 2026',
    readTime: '4 menit baca',
    image: '/images/event-banner.jpg',
    title: 'Checklist Dokumentasi Event Korporat & Festival agar Tidak Ada Momen Terlewat',
    excerpt:
      'Dari daftar tamu VIP, logo sponsor, hingga alur fast-delivery foto untuk publikasi media sosial di hari acara.',
    content: [
      'Event berskala besar bergerak sangat cepat. Sebelum hari H, tim dokumentasi perlu menerima rundown detail, daftar pembicara/VIP, serta titik branding sponsor yang wajib masuk frame.',
      'Untuk kebutuhan press release dan Instagram Story real-time, pembagian tugas fotografer sangat penting — satu fokus pada panggung utama, satu lagi menangkap interaksi audiens dan menyiapkan seleksi foto cepat.',
      'Sedangkan untuk video aftermovie 4K, perekaman audio langsung dari sound system panggung akan membuat hasil akhir terdengar bersih dan profesional.',
    ],
  },
  {
    id: 6,
    category: 'Birthday',
    categorySlug: 'birthday',
    date: '01 Okt 2026',
    readTime: '3 menit baca',
    image: '/images/birthday-celebration.jpg',
    title: 'Menangkap Suasana Hangat Intimate Birthday Dinner & Sweet Seventeen',
    excerpt:
      'Cara memadukan pencahayaan lilin, dekorasi meja, dan highlight video ucapan keluarga agar tetap terang dan estetik.',
    content: [
      'Acara ulang tahun malam hari biasanya mengandalkan cahaya lampu gantung, lilin, atau ruang ballroom yang redup. Penggunaan lensa bukaan besar dan lampu tambahan yang lembut menjaga suasana tetap hangat tanpa merusak ambience ruangan.',
      'Kami menyarankan sesi foto dekorasi dan potret utama dilakukan 30 menit sebelum tamu berdatangan, saat kue dan meja masih tertata sempurna.',
      'Tambahan segmen wawancara singkat berisi ucapan dari keluarga dan sahabat di dalam highlight video selalu menjadi bagian yang paling sering diputar ulang bertahun-tahun kemudian.',
    ],
  },
];

const CATEGORIES = ['Semua', 'Graduation', 'Wedding', 'Bromo', 'Event', 'Brand Product', 'Birthday'];

export default function BlogPage() {
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [activePost, setActivePost] = useState(null);

  const visiblePosts =
    selectedCat === 'Semua'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === selectedCat);

  return (
    <div className="page-wrapper">
      <section className="section section-dark" style={{ paddingBottom: '2.5rem' }}>
        <div className="container">
          <div className="section-head center" style={{ marginBottom: '1.75rem' }}>
            <div className="section-kicker">Blog &amp; Jurnal Visual</div>
            <h1 className="section-heading">Tips Fotografi, Video Commercial, &amp; Persiapan Shoot</h1>
            <p className="section-subtext">
              Panduan praktis dari tim kami untuk membantu Anda mempersiapkan sesi foto maupun
              produksi video commercial agar hasilnya maksimal.
            </p>
          </div>

          <div className="cat-pills" style={{ justifyContent: 'center' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${selectedCat === cat ? 'active' : ''}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-offwhite">
        <div className="container">
          <div className="grid-3">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className="blog-card"
                onClick={() => setActivePost(post)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActivePost(post)}
              >
                <div className="blog-card-thumb">
                  <img src={post.image} alt={post.title} loading="lazy" />
                </div>
                <div className="blog-card-body">
                  <div className="blog-meta-row">
                    <span>{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <div
                    style={{
                      marginTop: '1rem',
                      paddingTop: '0.8rem',
                      borderTop: '1px solid #ececec',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ color: '#777' }}>{post.date}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Baca Artikel <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activePost && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setActivePost(null)}
        >
          <div className="modal-box light" style={{ width: 'min(100%, 720px)', padding: 0, overflow: 'hidden' }}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setActivePost(null)}
              aria-label="Tutup artikel"
            >
              <X size={18} />
            </button>

            <div style={{ background: '#0d0d0d', display: 'flex', justifyContent: 'center', maxHeight: '420px', overflow: 'hidden' }}>
              <img
                src={activePost.image}
                alt={activePost.title}
                style={{ width: 'auto', maxWidth: '100%', maxHeight: '420px', objectFit: 'contain' }}
              />
            </div>

            <div style={{ padding: '1.85rem 2rem 2rem' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#666', marginBottom: 8 }}>
                {activePost.category} · {activePost.date} · {activePost.readTime}
              </div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', lineHeight: 1.3, marginBottom: '1.15rem' }}>
                {activePost.title}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.92rem', color: '#3a3a3a', lineHeight: 1.8 }}>
                {activePost.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div style={{ marginTop: '1.65rem', paddingTop: '1.25rem', borderTop: '1px solid #e5e5e5', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link
                  to={`/portofolio/${activePost.categorySlug}`}
                  className="btn btn-black btn-sm"
                  onClick={() => setActivePost(null)}
                >
                  Lihat Portfolio {activePost.category}
                </Link>
                <Link
                  to={`/layanan/${activePost.categorySlug}`}
                  className="btn btn-outline-black btn-sm"
                  onClick={() => setActivePost(null)}
                >
                  Cek Paket {activePost.category}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
