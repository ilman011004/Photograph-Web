-- ============================================================================
-- MALENS CREATIVE — Standalone PostgreSQL Seed Script (Opsional)
-- Catatan: Menjalankan `npm run db:setup` atau start server Express otomatis
-- mengisi seluruh tabel (termasuk akun default admin & demo customer).
-- ============================================================================

INSERT INTO services (slug, name, subtitle, description, image_url, banner_url, starting_price, media_types, highlights, sort_order) VALUES
('graduation', 'Graduation', 'Editorial Graduation Portrait & Short Video Reel', 'Dokumentasi foto dan video wisuda personal, couple, keluarga, hingga rombongan sahabat.', '/images/graduation-editorial.jpg', '/images/graduation-banner.jpg', 750000, ARRAY['Photo','Video Reel'], ARRAY['Pose direction santai & tidak kaku','Area kampus, studio, atau outdoor','Opsi video graduation reel 45-60 detik','Express preview foto dalam 24 jam'], 1),
('wedding', 'Wedding', 'Wedding Documentation, Prewedding & Cinematic Film', 'Liputan akad, resepsi, hingga prewedding dengan pendekatan dokumenter dan sinematik 4K.', '/images/wedding-editorial.jpg', '/images/wedding-banner.jpg', 4500000, ARRAY['Photo','Cinema Video 4K'], ARRAY['Tim fotografer & sinematografer berpengalaman','Cinematic wedding film 3-5 menit + full documentation','Opsi Same Day Edit (SDE)','Album kolase hardcover & galeri digital cloud'], 2),
('bromo', 'Bromo', 'Sunrise Session, Prewed Bromo & Aerial Drone 4K', 'Sesi foto dan video komersial maupun prewedding di kawasan Kaldera Bromo.', '/images/bromo-sunrise.jpg', '/images/hero-cinema.jpg', 2500000, ARRAY['Photo','Aerial & Video 4K'], ARRAY['Guiding spot sunrise, Lautan Pasir, dan Savana','Koordinasi properti Jeep 4x4 klasik','Video udara Drone 4K & reels vertikal','Prewedding, trip keluarga, dan lookbook brand'], 3),
('event', 'Event', 'Corporate Event, Konser, Seminar & Aftermovie', 'Dokumentasi acara korporat, festival musik, peluncuran produk, dan gala dinner.', '/images/event-stage.jpg', '/images/event-banner.jpg', 3000000, ARRAY['Event Photo','Aftermovie 4K'], ARRAY['Liputan multi-angle panggung, VIP, dan audiens','Fast delivery foto saat acara','Video aftermovie dinamis + audio mixing','Backup file ganda & koordinasi rundown rapi'], 4),
('brand-product', 'Brand Product', 'Commercial Product Photography, Catalog & Video TVC', 'Produksi visual komersial untuk skincare, F&B, fashion, dan korporasi.', '/images/brand-product.jpg', '/images/brand-product.jpg', 2200000, ARRAY['Commercial Photo','Video Commercial'], ARRAY['Art direction, moodboard, dan lighting studio','Foto katalog bersih & creative tabletop','Video iklan TVC, Meta Ads, & TikTok/IG Reels','Lisensi penuh untuk penggunaan komersial'], 5),
('birthday', 'Birthday', 'Sweet Seventeen, Intimate Dinner & Party Video', 'Abadikan kemeriahan ulang tahun, sweet seventeen, hingga private dinner.', '/images/birthday-celebration.jpg', '/images/birthday-celebration.jpg', 1500000, ARRAY['Party Photo','Highlight Video'], ARRAY['Sesi portrait sebelum acara & detail dekorasi','Candid momen tiup lilin, toast, dan tamu','Highlight party video 2-3 menit + reel vertikal','Galeri online private untuk tamu'], 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO addons (code, name, description, price, unit_label) VALUES
('ADD-DRONE', 'Aerial Drone 4K', 'Pilot drone untuk pengambilan gambar udara 4K.', 900000, 'per sesi'),
('ADD-SDE', 'Same Day Edit (SDE)', 'Video highlight langsung diedit di lokasi untuk tayang hari H.', 1500000, 'per event'),
('ADD-RAW', 'All Raw Files', 'Salinan seluruh file mentah foto / video ke drive klien.', 750000, 'per proyek'),
('ADD-EXPRESS', 'Express Edit 48 Jam', 'Prioritas pengerjaan editing selesai dalam 2x24 jam.', 650000, 'per proyek')
ON CONFLICT (code) DO NOTHING;
