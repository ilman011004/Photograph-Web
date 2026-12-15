# MALENS CREATIVE — Photo & Video Commercial Website

Website fullstack **Photography & Video Commercial** bertema **Monokrom Hitam-Putih** dengan **React (Vite + React Router)**, **Express.js**, dan **PostgreSQL**.

## Struktur Folder
```
e:\PHOTOGRAPH\
├── backend/                     # Express.js REST API + PostgreSQL
│   ├── sql/
│   │   ├── schema.sql           # Tabel users, services, packages, portfolio_items, addons, bookings, dll
│   │   └── seed.sql
│   ├── src/
│   │   ├── config/              # Koneksi PostgreSQL pool & setupDb
│   │   ├── data/                # Seed data 6 kategori, 18 paket, 18 portofolio
│   │   ├── middleware/auth.js   # Proteksi JWT (requireAuth & requireAdmin)
│   │   ├── routes/
│   │   │   ├── auth.js          # POST /api/auth/register, /login, GET /me
│   │   │   ├── catalog.js       # Katalog & portofolio per kategori
│   │   │   ├── bookings.js      # Pemesanan pelanggan (wajib login)
│   │   │   └── admin.js         # Manajemen pesanan, portofolio & harga (khusus admin)
│   │   ├── utils/auth.js        # Scrypt password hashing & HMAC JWT
│   │   └── index.js
│   ├── .env
│   └── package.json
├── frontend/                    # React + Vite + React Router
│   ├── public/images/           # Aset visual foto & banner 6 kategori
│   └── src/
│       ├── components/          # Navbar, Footer, LightboxModal, ReceiptModal, WhatsAppWidget
│       ├── context/             # AuthContext & CatalogContext
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   ├── AboutPage.jsx
│       │   ├── PricelistPage.jsx
│       │   ├── PortfolioListPage.jsx      # 6 strip horizontal full-width (/portofolio & /photographer)
│       │   ├── CategoryPortfolioPage.jsx  # Halaman portofolio per kategori (/portofolio/:category)
│       │   ├── ServicePage.jsx
│       │   ├── LoginPage.jsx              # Login & Daftar Pelanggan (/login)
│       │   ├── BookingPage.jsx            # Pesan Photographer — Wajib Login (/booking)
│       │   └── AdminPage.jsx              # Login & Dashboard Admin khusus via /admin
│       ├── services/api.js
│       ├── styles/main.css
│       └── App.jsx
├── package.json
└── README.md
```

## Alur Utama
1. **Navigasi Publik**: `Home`, `About`, `Pricelist ▾` (dropdown 6 kategori), `Portofolio`, `Service`, `PHOTOGRAPHER`, dan `Login`.
2. **Pilih Kategori Photographer (`/photographer` & `/portofolio`)**: Menampilkan 6 banner horizontal *full-width* (**GRADUATION**, **WEDDING**, **BROMO**, **EVENT**, **BRAND PRODUCT**, **BIRTHDAY**). Klik salah satu (contoh: **WEDDING**) akan langsung membuka halaman baru khusus `/portofolio/wedding`.
3. **Login Pelanggan untuk Memesan (`/login` → `/booking`)**: Pelanggan wajib login/daftar untuk membuat pesanan lewat website (tersimpan ke PostgreSQL + riwayat *Pesanan Saya* + opsi konfirmasi WhatsApp).
   - Akun demo pelanggan: `client@malenscreative.id` / `client123`
4. **Admin Khusus lewat `/admin`**: Tidak muncul di menu publik — cukup buka `http://localhost:5174/admin` lalu login sebagai admin untuk mengelola pesanan, menambah/menghapus portofolio per kategori, dan mengubah harga paket.
   - Akun default admin (ubah di `backend/.env`): `admin@malenscreative.id` / `admin123`

## Cara Menjalankan
1. Buat database PostgreSQL:
   ```sql
   CREATE DATABASE "MalensCreative";
   ```
   Sesuaikan password PostgreSQL & nomor WA studio di `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:PASSWORD_ANDA@localhost:5432/MalensCreative
   STUDIO_WHATSAPP=6281234567890
   ```
2. Inisialisasi tabel PostgreSQL:
   ```powershell
   npm run db:setup
   ```
3. Jalankan Backend & Frontend di dua terminal terpisah:
   ```powershell
   # Terminal 1 — Express API (http://127.0.0.1:3001)
   npm run dev:backend

   # Terminal 2 — React Vite (http://localhost:5173)
   npm run dev:frontend
   ```

## Mengaktifkan Notifikasi Email Otomatis (Gmail App Password)
Setiap kali pelanggan membuat reservasi baru, backend otomatis mengirim:
- **Email Notifikasi Pesanan** ke pemilik jasa (`OWNER_NOTIFY_EMAIL`) lengkap dengan tombol **Balas Klien via WhatsApp** dan tautan ke Dashboard Admin.
- **Email Bukti Reservasi** ke alamat email pelanggan (jika pelanggan mengisi email).

Cara mengaktifkan dengan akun Gmail:
1. Buka akun Google Anda di [myaccount.google.com/security](https://myaccount.google.com/security) lalu pastikan **Verifikasi 2 Langkah (2-Step Verification)** sudah aktif.
2. Buka [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), buat App Password baru (misalnya bernama `Malens Creative`), lalu salin **16 karakter sandi aplikasi** yang muncul.
3. Masuk ke `/admin` → klik menu **Pengaturan** di sidebar kiri → klik **Edit Pengaturan**. Anda dapat langsung mengubah **Nomor HP/WhatsApp**, **Email Kontak Publik**, **Email Penerima Notifikasi**, **Email Pengirim Gmail**, dan **App Password** langsung dari dashboard (otomatis tersimpan ke tabel `studio_settings` PostgreSQL dan langsung aktif tanpa restart server).
4. Setelah menyimpan, klik tombol **Tes Notif Email** di halaman Pengaturan atau sidebar kiri untuk memastikan email masuk ke kotak masuk Anda. *(Sebagai alternatif, nilai awal juga bisa diatur melalui `backend/.env`.)*
