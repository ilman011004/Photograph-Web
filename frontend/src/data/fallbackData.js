export const FALLBACK_STUDIO = {
  name: 'MALENS CREATIVE',
  tagline: 'PHOTO & VIDEO COMMERCIAL',
  handle: '@malens.creative',
  whatsapp: '6281234567890',
  email: 'booking@malenscreative.id',
  city: 'Malang & Surabaya — Melayani Bromo & Seluruh Indonesia',
  hours: 'Senin – Minggu · 08.00 – 21.00 WIB',
};

export const FALLBACK_SERVICES = [
  {
    id: 1,
    slug: 'graduation',
    name: 'Graduation',
    subtitle: 'Editorial Graduation Portrait & Short Video Reel',
    description:
      'Dokumentasi foto dan video wisuda personal, couple, keluarga, hingga rombongan sahabat dengan arahan pose yang natural dan hasil edit bersih.',
    image_url: '/images/graduation-editorial.jpg',
    banner_url: '/images/graduation-banner.jpg',
    starting_price: 550000,
    media_types: ['Photo', 'Video Reel'],
    highlights: [
      'Pose direction santai & tidak kaku',
      'Bisa di area kampus, indoor studio, atau outdoor',
      'Opsi video cinematic graduation reel 45–60 detik',
      'Express preview foto dalam 24 jam',
    ],
  },
  {
    id: 2,
    slug: 'wedding',
    name: 'Wedding',
    subtitle: 'Wedding Documentation, Prewedding & Cinematic Film',
    description:
      'Liputan akad, resepsi, hingga prewedding dengan pendekatan dokumenter dan sinematik 4K untuk menyimpan momen paling berharga secara utuh.',
    image_url: '/images/wedding-editorial.jpg',
    banner_url: '/images/wedding-banner.jpg',
    starting_price: 4500000,
    media_types: ['Photo', 'Cinema Video 4K'],
    highlights: [
      'Tim fotografer & sinematografer berpengalaman',
      'Cinematic wedding film 3–5 menit + full documentation',
      'Opsi Same Day Edit (SDE) untuk tayang di resepsi',
      'Album kolase hardcover & galeri digital cloud',
    ],
  },
  {
    id: 3,
    slug: 'bromo',
    name: 'Bromo',
    subtitle: 'Sunrise Session, Prewed Bromo & Aerial Drone 4K',
    description:
      'Sesi foto dan video komersial maupun prewedding di kawasan Kaldera Bromo — Penanjakan, Lautan Pasir, Bukit Widodaren, hingga Savana.',
    image_url: '/images/bromo-sunrise.jpg',
    banner_url: '/images/hero-cinema.jpg',
    starting_price: 2500000,
    media_types: ['Photo', 'Aerial & Video 4K'],
    highlights: [
      'Guiding spot sunrise, Lautan Pasir, dan Savana',
      'Koordinasi properti Jeep 4x4 klasik',
      'Pengambilan video udara Drone 4K & reels vertikal',
      'Tersedia untuk prewedding, trip keluarga, dan lookbook brand',
    ],
  },
  {
    id: 4,
    slug: 'event',
    name: 'Event',
    subtitle: 'Corporate Event, Konser, Seminar & Aftermovie',
    description:
      'Dokumentasi acara korporat, festival musik, peluncuran produk, pameran, dan gala dinner dengan liputan foto cepat serta video aftermovie.',
    image_url: '/images/event-stage.jpg',
    banner_url: '/images/event-banner.jpg',
    starting_price: 3000000,
    media_types: ['Event Photo', 'Aftermovie 4K'],
    highlights: [
      'Liputan multi-angle panggung, VIP, dan audiens',
      'Fast delivery foto saat acara untuk kebutuhan media sosial',
      'Video aftermovie dinamis + audio mixing profesional',
      'Backup file ganda real-time & koordinasi rundown rapi',
    ],
  },
  {
    id: 5,
    slug: 'brand-product',
    name: 'Brand Product',
    subtitle: 'Commercial Product Photography, Catalog & Video TVC',
    description:
      'Produksi visual komersial untuk skincare, F&B, fashion, gadget, dan UMKM/korporasi guna meningkatkan citra merek serta performa iklan.',
    image_url: '/images/brand-product.jpg',
    banner_url: '/images/brand-product.jpg',
    starting_price: 2200000,
    media_types: ['Commercial Photo', 'Video Commercial'],
    highlights: [
      'Art direction, moodboard, dan lighting studio',
      'Foto katalog bersih, creative tabletop, hingga slow-motion splash',
      'Video iklan (TVC, Meta Ads, TikTok/IG Reels 9:16)',
      'Lisensi penuh untuk penggunaan komersial',
    ],
  },
  {
    id: 6,
    slug: 'birthday',
    name: 'Birthday',
    subtitle: 'Sweet Seventeen, Intimate Dinner & Party Video',
    description:
      'Abadikan kemeriahan ulang tahun, sweet seventeen, hingga private dinner dengan pencahayaan atmosferik dan highlight video yang hangat.',
    image_url: '/images/birthday-celebration.jpg',
    banner_url: '/images/birthday-celebration.jpg',
    starting_price: 1500000,
    media_types: ['Party Photo', 'Highlight Video'],
    highlights: [
      'Sesi portrait sebelum acara & detail dekorasi',
      'Candid momen tiup lilin, toast, dan tamu undangan',
      'Highlight party video 2–3 menit + reel vertikal',
      'Galeri online private yang mudah dibagikan ke tamu',
    ],
  },
];

export const FALLBACK_PORTFOLIO = [
  // GRADUATION (7)
  { id: 1, title: 'Toss The Cap — Twilight Campus', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/graduation-banner.jpg', client_name: 'Angkatan 2026 — UB', location: 'Malang', duration: null, specs: '35mm f/1.4 · Sunset', description: 'Momen lempar toga bersama sahabat saat matahari terbenam.' },
  { id: 2, title: 'Golden Hour Portrait', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/graduation-editorial.jpg', client_name: 'Clarissa — UB', location: 'Malang', duration: null, specs: '85mm f/1.4 · Natural Light', description: 'Potret wisuda personal dengan cahaya matahari sore dan bokeh alami.' },
  { id: 3, title: 'Family Celebration Moment', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/birthday-celebration.jpg', client_name: 'Keluarga Besar Rendra', location: 'Surabaya', duration: null, specs: '50mm f/1.4 · Candid', description: 'Kebersamaan hangat keluarga merayakan hari kelulusan.' },
  { id: 4, title: 'Campus Corridor Editorial', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/graduation-editorial.jpg', client_name: 'Putri — UM', location: 'Malang', duration: null, specs: '50mm f/1.2 · Portrait', description: 'Pose santai di koridor arsitektur kampus dengan komposisi vertikal.' },
  { id: 5, title: 'Graduation Day Short Reel', category_slug: 'graduation', category_label: 'Graduation', media_type: 'video', image_url: '/images/graduation-banner.jpg', client_name: 'Nabila & Friends — ITS', location: 'Surabaya', duration: '00:55', specs: 'Sony FX3 · 4K 60fps', description: 'Video reel wisuda 55 detik penuh emosi bersama orang tersayang.' },
  { id: 6, title: 'Outdoor Garden Portrait', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/wedding-banner.jpg', client_name: 'Salma — Unair', location: 'Surabaya', duration: null, specs: '85mm f/1.4 · Outdoor', description: 'Potret wisuda di taman terbuka dengan komposisi bersih.' },
  { id: 7, title: 'Studio Monochrome Graduation', category_slug: 'graduation', category_label: 'Graduation', media_type: 'photo', image_url: '/images/studio-bts.jpg', client_name: 'Dimas — Unair', location: 'Studio Surabaya', duration: null, specs: '50mm f/1.4 · Studio', description: 'Sesi indoor studio untuk potret formal dan hitam-putih klasik.' },

  // WEDDING (7)
  { id: 8, title: 'Seaside Floral Ceremony', category_slug: 'wedding', category_label: 'Wedding', media_type: 'photo', image_url: '/images/wedding-banner.jpg', client_name: 'Kevin & Shinta', location: 'Uluwatu, Bali', duration: null, specs: '35mm f/1.4 · Outdoor', description: 'Pemberkatan outdoor menghadap laut dengan dekorasi bunga putih.' },
  { id: 9, title: 'Twilight Glass Pavilion', category_slug: 'wedding', category_label: 'Wedding', media_type: 'photo', image_url: '/images/wedding-editorial.jpg', client_name: 'Nadia & Bagas', location: 'Glass House, Surabaya', duration: null, specs: '50mm f/1.2 · Night Editorial', description: 'Potret pasangan di bawah cahaya lampu malam yang intim.' },
  { id: 10, title: 'Bromo Prewedding Dawn', category_slug: 'wedding', category_label: 'Wedding', media_type: 'photo', image_url: '/images/bromo-sunrise.jpg', client_name: 'Raka & Alisha', location: 'Kaldera Bromo', duration: null, specs: '35mm f/1.4 · Prewedding', description: 'Sesi prewedding pagi di punggungan gunung dengan kabut tipis.' },
  { id: 11, title: 'First Dance & Candlelight', category_slug: 'wedding', category_label: 'Wedding', media_type: 'photo', image_url: '/images/wedding-editorial.jpg', client_name: 'Reza & Clara', location: 'Malang', duration: null, specs: '85mm f/1.4 · Low-Light', description: 'Momen dansa pertama dan jamuan resepsi malam yang elegan.' },
  { id: 12, title: 'The Vows — Wedding Cinema 4K', category_slug: 'wedding', category_label: 'Wedding', media_type: 'video', image_url: '/images/wedding-banner.jpg', client_name: 'Nadia & Bagas', location: 'Surabaya', duration: '04:15', specs: 'Dual 4K Cinema · Vow Audio', description: 'Film pernikahan sinematik 4K dengan rekaman janji suci dan SDE.' },
  { id: 13, title: 'Intimate Reception Dinner', category_slug: 'wedding', category_label: 'Wedding', media_type: 'photo', image_url: '/images/birthday-celebration.jpg', client_name: 'Fajar & Maya', location: 'Batu', duration: null, specs: '35mm f/1.4 · Candid', description: 'Suasana makan malam resepsi bersama keluarga inti.' },
  { id: 14, title: 'Same Day Edit Highlight Reel', category_slug: 'wedding', category_label: 'Wedding', media_type: 'video', image_url: '/images/hero-cinema.jpg', client_name: 'Kevin & Shinta', location: 'Bali', duration: '01:40', specs: '4K 60fps · Same Day Edit', description: 'Cuplikan video highlight cepat yang langsung ditayangkan pada malam resepsi.' },

  // BROMO (7)
  { id: 15, title: 'Caldera Mist Sunrise', category_slug: 'bromo', category_label: 'Bromo', media_type: 'photo', image_url: '/images/hero-cinema.jpg', client_name: 'Tengger Horizon', location: 'Penanjakan, Bromo', duration: null, specs: '24mm f/1.4 · Dawn', description: 'Lautan kabut pagi menyelimuti kaldera saat matahari terbit.' },
  { id: 16, title: 'Ridge Prewedding Portrait', category_slug: 'bromo', category_label: 'Bromo', media_type: 'photo', image_url: '/images/bromo-sunrise.jpg', client_name: 'Raka & Alisha', location: 'Bukit Kingkong, Bromo', duration: null, specs: '35mm f/1.4 · Golden Hour', description: 'Potret vertikal pasangan berlatar Gunung Batok dan Bromo.' },
  { id: 17, title: 'Lautan Pasir FJ40 Overland', category_slug: 'bromo', category_label: 'Bromo', media_type: 'photo', image_url: '/images/bromo-jeep.jpg', client_name: 'Bromo Overland', location: 'Lautan Pasir, Bromo', duration: null, specs: '35mm f/1.4 · Adventure', description: 'Jeep 4x4 klasik melintasi hamparan pasir vulkanik Bromo.' },
  { id: 18, title: 'Couple Above The Clouds', category_slug: 'bromo', category_label: 'Bromo', media_type: 'photo', image_url: '/images/bromo-sunrise.jpg', client_name: 'Dito & Hani', location: 'Widodaren, Bromo', duration: null, specs: '50mm f/1.2 · Editorial', description: 'Komposisi vertikal dramatis dengan cahaya pagi yang hangat.' },
  { id: 19, title: 'Bromo Aerial Drone Film 4K', category_slug: 'bromo', category_label: 'Bromo', media_type: 'video', image_url: '/images/hero-cinema.jpg', client_name: 'East Java Tourism', location: 'Kaldera Bromo', duration: '01:54', specs: 'Mavic 3 Cine · 4K 60fps', description: 'Video udara sinematik menampilkan lanskap vulkanik Tengger.' },
  { id: 20, title: 'Off-Road Commercial Reel', category_slug: 'bromo', category_label: 'Bromo', media_type: 'video', image_url: '/images/bromo-jeep.jpg', client_name: 'Overland Gear ID', location: 'Savana Bromo', duration: '01:12', specs: 'Sony FX3 · Commercial Grade', description: 'Video iklan outdoor & otomotif di jalur pasir dan savana.' },
  { id: 21, title: 'Behind The Scenes Bromo Crew', category_slug: 'bromo', category_label: 'Bromo', media_type: 'photo', image_url: '/images/studio-bts.jpg', client_name: 'MALENS CREATIVE Crew', location: 'Bromo', duration: null, specs: '35mm · Documentary', description: 'Dokumentasi persiapan kamera sinema sebelum sesi fajar dimulai.' },

  // EVENT (7)
  { id: 22, title: 'Outdoor Festival Crowd', category_slug: 'event', category_label: 'Event', media_type: 'photo', image_url: '/images/event-banner.jpg', client_name: 'Soundscape Live', location: 'Surabaya', duration: null, specs: '24-70mm f/2.8 · Festival', description: 'Ribuan pengunjung menikmati panggung utama saat senja.' },
  { id: 23, title: 'Main Stage Volumetric Light', category_slug: 'event', category_label: 'Event', media_type: 'photo', image_url: '/images/event-stage.jpg', client_name: 'Nusantara Summit', location: 'Jakarta', duration: null, specs: '70-200mm f/2.8 · Stage', description: 'Tata cahaya panggung gala malam dengan atmosfer dramatis.' },
  { id: 24, title: 'Backstage Production Crew', category_slug: 'event', category_label: 'Event', media_type: 'photo', image_url: '/images/studio-bts.jpg', client_name: 'Brand Launching', location: 'Malang', duration: null, specs: '35mm f/1.4 · Backstage', description: 'Koordinasi kru produksi menjelang pembukaan acara.' },
  { id: 25, title: 'VIP Gala & Networking Night', category_slug: 'event', category_label: 'Event', media_type: 'photo', image_url: '/images/birthday-celebration.jpg', client_name: 'Corporate Dinner', location: 'Surabaya', duration: null, specs: '50mm f/1.2 · Low-Light', description: 'Dokumentasi jamuan makan malam korporat dan tamu VIP.' },
  { id: 26, title: 'Official Event Aftermovie 4K', category_slug: 'event', category_label: 'Event', media_type: 'video', image_url: '/images/event-banner.jpg', client_name: 'Soundscape Festival', location: 'Surabaya', duration: '02:30', specs: 'Dual 4K · Live Audio Mix', description: 'Aftermovie resmi 2.5 menit merangkum seluruh keseruan festival.' },
  { id: 27, title: 'Keynote & Conference Recap', category_slug: 'event', category_label: 'Event', media_type: 'video', image_url: '/images/event-stage.jpg', client_name: 'Tech Forum ID', location: 'Jakarta', duration: '01:45', specs: '4K Multi-Cam · Audio Direct', description: 'Ringkasan konferensi tahunan dan wawancara pembicara utama.' },
  { id: 28, title: 'Outdoor Exhibition Ambience', category_slug: 'event', category_label: 'Event', media_type: 'photo', image_url: '/images/wedding-banner.jpg', client_name: 'Creative Expo', location: 'Bali', duration: null, specs: '35mm f/1.4 · Documentary', description: 'Liputan area pameran terbuka dan instalasi tamu undangan.' },

  // BRAND PRODUCT (7)
  { id: 29, title: 'Espresso Pour Slow-Motion', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'video', image_url: '/images/brand-coffee.jpg', client_name: 'Kala Roastery', location: 'Studio Surabaya', duration: '00:45', specs: '4K 120fps · F&B TVC', description: 'Iklan komersial minuman kopi dengan cipratan slow-motion 120fps.' },
  { id: 30, title: 'Obsidian Serum Hero Shot', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'photo', image_url: '/images/brand-product.jpg', client_name: 'Sora Botanicals', location: 'MALENS CREATIVE Studio', duration: null, specs: '90mm Macro · Chiaroscuro', description: 'Foto hero botol serum di atas batu vulkanik basah.' },
  { id: 31, title: 'Tabletop Commercial Lighting', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'photo', image_url: '/images/studio-bts.jpg', client_name: 'Commercial Production', location: 'Studio Malang', duration: null, specs: 'Aputure 600d · Studio Set', description: 'Penataan lampu komersial dan kamera sinema untuk iklan produk.' },
  { id: 32, title: 'Minimalist Bottle Detail', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'photo', image_url: '/images/brand-product.jpg', client_name: 'Aroma Craft', location: 'Studio', duration: null, specs: '90mm Macro · High-Res', description: 'Fokus tekstur kaca dan pantulan cahaya untuk katalog premium.' },
  { id: 33, title: 'Studio Commercial Showreel', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'video', image_url: '/images/studio-bts.jpg', client_name: 'MALENS CREATIVE Commercial', location: 'Studio', duration: '01:30', specs: '4K Master · Color Graded', description: 'Showreel produksi iklan komersial brand skincare dan F&B.' },
  { id: 34, title: 'Outdoor Automotive Campaign', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'photo', image_url: '/images/bromo-jeep.jpg', client_name: 'Overland Apparel', location: 'Bromo', duration: null, specs: '35mm f/1.4 · Lookbook', description: 'Foto campaign produk outdoor langsung di lanskap Bromo.' },
  { id: 35, title: 'Specialty Coffee Catalog', category_slug: 'brand-product', category_label: 'Brand Product', media_type: 'photo', image_url: '/images/brand-coffee.jpg', client_name: 'Kala Roastery', location: 'Surabaya', duration: null, specs: '50mm · Freeze Motion', description: 'Foto produk F&B untuk materi menu, website, dan iklan digital.' },

  // BIRTHDAY (7)
  { id: 36, title: 'Sparklers & Night Toast', category_slug: 'birthday', category_label: 'Birthday', media_type: 'photo', image_url: '/images/birthday-celebration.jpg', client_name: 'Aurelia 21st', location: 'Batu Highlands', duration: null, specs: '35mm f/1.4 · Warm Bokeh', description: 'Momen menyalakan sparklers dan bersulang bersama sahabat.' },
  { id: 37, title: 'Birthday Portrait Session', category_slug: 'birthday', category_label: 'Birthday', media_type: 'photo', image_url: '/images/graduation-editorial.jpg', client_name: 'Keisha Sweet 17', location: 'Malang', duration: null, specs: '85mm f/1.4 · Pre-Party', description: 'Sesi potret solo sebelum tamu undangan memasuki area pesta.' },
  { id: 38, title: 'Evening Party Decor & Setup', category_slug: 'birthday', category_label: 'Birthday', media_type: 'photo', image_url: '/images/wedding-banner.jpg', client_name: 'Private Garden Party', location: 'Surabaya', duration: null, specs: '35mm f/1.4 · Decor', description: 'Detail penataan meja, bunga, dan tata cahaya dekorasi acara.' },
  { id: 39, title: 'Candlelight Portrait Moment', category_slug: 'birthday', category_label: 'Birthday', media_type: 'photo', image_url: '/images/wedding-editorial.jpg', client_name: 'Intimate 25th Dinner', location: 'Surabaya', duration: null, specs: '50mm f/1.2 · Low-Light', description: 'Potret elegan di bawah lampu gantung hangat pada malam perayaan.' },
  { id: 40, title: 'Sweet 17 Highlight Film 4K', category_slug: 'birthday', category_label: 'Birthday', media_type: 'video', image_url: '/images/birthday-celebration.jpg', client_name: 'Michelle Sweet 17th', location: 'JW Marriott Surabaya', duration: '02:15', specs: '4K 60fps · Gimbal', description: 'Highlight film perayaan ulang tahun lengkap dengan ucapan.' },
  { id: 41, title: 'Stage & Live Music Party', category_slug: 'birthday', category_label: 'Birthday', media_type: 'video', image_url: '/images/event-stage.jpg', client_name: 'Gala Birthday Bash', location: 'Jakarta', duration: '01:20', specs: '4K · Dynamic Edit', description: 'Video singkat keseruan live band dan games bersama tamu.' },
  { id: 42, title: 'Cake & Table Detail', category_slug: 'birthday', category_label: 'Birthday', media_type: 'photo', image_url: '/images/brand-coffee.jpg', client_name: 'Intimate Celebration', location: 'Malang', duration: null, specs: '50mm f/1.4 · Detail', description: 'Tangkapan detail sajian meja dan minuman khas acara ulang tahun.' },
];

export const FALLBACK_PACKAGES = [
  { id: 1, code: 'GRD-PKT1', category_slug: 'graduation', tier_type: 'photo', tier_label: 'Photo Session', name: 'Paket 1', tagline: 'Sesi potret wisuda personal & keluarga yang ringkas.', price: 550000, price_note: 'Durasi 1 Jam · Area Kampus', is_popular: false, features: ['1 Jam', 'Pose Unlimited', 'Foto Edited 35', 'All Files via Google Drive'] },
  { id: 2, code: 'GRD-PKT2', category_slug: 'graduation', tier_type: 'photo', tier_label: 'Photo Session', name: 'Paket 2', tagline: 'Durasi lebih leluasa untuk foto keluarga & sahabat.', price: 850000, price_note: 'Durasi 1 Jam 30 Menit · 2 Spot', is_popular: true, features: ['1 Jam 30 Menit', 'Pose Unlimited', 'Foto Edited 45', 'Express Preview 10 Foto (24 Jam)', 'All Files via Google Drive'] },
  { id: 3, code: 'GRD-PKT3', category_slug: 'graduation', tier_type: 'combo', tier_label: 'Combo Photo & Video', name: 'Paket 3 (Photo + Video Reel)', tagline: 'Foto editorial lengkap + video graduation reel sinematik.', price: 1450000, price_note: 'Durasi 2 Jam · Fotografer & Videografer', is_popular: false, features: ['2 Jam', 'Pose Unlimited', 'Foto Edited 65', '1 Video Graduation Reel 45–60 Detik', 'All Files via Google Drive'] },
  { id: 4, code: 'WED-PHOTO', category_slug: 'wedding', tier_type: 'photo', tier_label: 'Photography', name: 'Wedding Photo Essential', tagline: 'Dokumentasi foto akad hingga resepsi.', price: 4500000, price_note: '8 jam liputan', is_popular: false, features: ['2 Fotografer profesional', '250+ foto retouched + 20 B&W', '1 Album hardcover + cloud'] },
  { id: 5, code: 'WED-COMBO', category_slug: 'wedding', tier_type: 'combo', tier_label: 'Combo Photo & Video', name: 'Wedding Photo & Cinema 4K', tagline: 'Foto dokumentasi lengkap + film 4K.', price: 8500000, price_note: 'Full Day 10 jam', is_popular: true, features: ['2 Fotografer + 2 Sinematografer', '350+ foto retouched', 'Cinematic Film 4–5 menit + Full Video'] },
  { id: 6, code: 'WED-VIDEO', category_slug: 'wedding', tier_type: 'video', tier_label: 'Video Commercial / Cinema', name: 'Wedding Cinema Film Only', tagline: 'Khusus produksi film pernikahan sinematik.', price: 5200000, price_note: '8 jam · 4K 10-bit', is_popular: false, features: ['2 Sinematografer + mic vow', 'Cinematic film 3–5 menit', '1 reel vertikal 60 detik'] },
  { id: 7, code: 'BRM-PHOTO', category_slug: 'bromo', tier_type: 'photo', tier_label: 'Photography', name: 'Bromo Sunrise Photo', tagline: 'Sesi foto golden hour di Kaldera Bromo.', price: 2500000, price_note: '3 spot · 03.30–10.00 WIB', is_popular: false, features: ['1 Fotografer + 1 Asisten', '60+ foto edited + 15 B&W', 'Delivery cloud maks 5 hari'] },
  { id: 8, code: 'BRM-COMBO', category_slug: 'bromo', tier_type: 'combo', tier_label: 'Combo Photo & Video', name: 'Bromo Full Expedition + Drone', tagline: 'Foto + video sinematik & drone aerial.', price: 4800000, price_note: '4 spot + Drone 4K', is_popular: true, features: ['Fotografer + Videografer + Drone', '100+ foto edited high-res', 'Video Bromo 2–3 menit + 2 reels'] },
  { id: 9, code: 'BRM-VIDEO', category_slug: 'bromo', tier_type: 'video', tier_label: 'Video Commercial', name: 'Bromo Commercial & Aerial', tagline: 'Video iklan outdoor & travel campaign.', price: 5500000, price_note: 'Tim Commercial + Lisensi', is_popular: false, features: ['DOP + Gimbal & Drone Cine', '1 Master commercial 60–90 detik', '3 cutdown ads vertikal 9:16'] },
  { id: 10, code: 'EVT-PHOTO', category_slug: 'event', tier_type: 'photo', tier_label: 'Event Photography', name: 'Event Documentation Photo', tagline: 'Liputan foto seminar, konser, & gala.', price: 3000000, price_note: '6 jam · 2 Fotografer', is_popular: false, features: ['2 Fotografer panggung & VIP', '200+ foto edited', '15 foto live delivery saat acara'] },
  { id: 11, code: 'EVT-COMBO', category_slug: 'event', tier_type: 'combo', tier_label: 'Combo Photo & Video', name: 'Event Coverage + Aftermovie', tagline: 'Foto dokumentasi + aftermovie 4K.', price: 6500000, price_note: '8 jam · 4 Kru', is_popular: true, features: ['2 Fotografer + 2 Videografer', '300+ foto + live update', '1 Official aftermovie 2–3 menit'] },
  { id: 12, code: 'EVT-VIDEO', category_slug: 'event', tier_type: 'video', tier_label: 'Aftermovie 4K', name: 'Event Aftermovie 4K', tagline: 'Fokus produksi video aftermovie sinematik.', price: 4200000, price_note: '8 jam · 2 Videografer', is_popular: false, features: ['2 Sinematografer 4K', '1 aftermovie 2–3 menit', '1 teaser reel H+1'] },
  { id: 13, code: 'BRD-PHOTO', category_slug: 'brand-product', tier_type: 'photo', tier_label: 'Commercial Photo', name: 'Brand Product & Catalog', tagline: 'Foto produk komersial studio.', price: 2200000, price_note: '15 SKU / 25 Foto Final', is_popular: false, features: ['Art direction & moodboard', '25 foto katalog & creative setup', 'Hak penggunaan komersial penuh'] },
  { id: 14, code: 'BRD-COMBO', category_slug: 'brand-product', tier_type: 'combo', tier_label: 'Combo Photo & Video Commercial', name: 'Brand Campaign Complete', tagline: 'Foto hero + video commercial siap iklan.', price: 5800000, price_note: 'Produksi Studio All-in', is_popular: true, features: ['30 foto produk editorial', '1 video commercial 30–45 detik', '3 variasi reels/TikTok ads'] },
  { id: 15, code: 'BRD-VIDEO', category_slug: 'brand-product', tier_type: 'video', tier_label: 'Video Commercial / TVC', name: 'Commercial Video & TVC 4K', tagline: 'Iklan video komersial kelas agensi.', price: 7500000, price_note: 'Script hingga Master 4K', is_popular: false, features: ['Script, storyboard & shotlist', '4K 120fps slow-motion & makro', 'Master 60–90 detik (16:9 & 9:16)'] },
  { id: 16, code: 'BDY-PHOTO', category_slug: 'birthday', tier_type: 'photo', tier_label: 'Photography', name: 'Birthday Intimate Photo', tagline: 'Dokumentasi foto ulang tahun hangat.', price: 1500000, price_note: '3 jam · 1 Fotografer', is_popular: false, features: ['1 Fotografer candid & portrait', '100+ foto retouched', '10 foto preview H+1'] },
  { id: 17, code: 'BDY-COMBO', category_slug: 'birthday', tier_type: 'combo', tier_label: 'Combo Photo & Video', name: 'Sweet 17 & Party Cinema', tagline: 'Foto + video highlight ulang tahun.', price: 3200000, price_note: '5 jam · Foto + Video 4K', is_popular: true, features: ['1 Fotografer + 1 Videografer', '180+ foto retouched', 'Highlight video 2–3 menit + reel'] },
  { id: 18, code: 'BDY-VIDEO', category_slug: 'birthday', tier_type: 'video', tier_label: 'Video Highlight', name: 'Birthday Highlight Film', tagline: 'Video dokumentasi pesta & ucapan.', price: 2100000, price_note: '4 jam · 4K', is_popular: false, features: ['1 Sinematografer + mic interview', '1 highlight video 2–3 menit', '1 teaser reel 45 detik'] },
];

export const FALLBACK_ADDONS = [
  { id: 1, code: 'ADD-DRONE', name: 'Aerial Drone 4K', description: 'Pilot drone untuk gambar udara 4K.', price: 900000, unit_label: 'per sesi' },
  { id: 2, code: 'ADD-SDE', name: 'Same Day Edit (SDE)', description: 'Video highlight langsung tayang hari H.', price: 1500000, unit_label: 'per event' },
  { id: 3, code: 'ADD-RAW', name: 'All Raw Files', description: 'Salinan seluruh file mentah foto/video.', price: 750000, unit_label: 'per proyek' },
  { id: 4, code: 'ADD-EXPRESS', name: 'Express Edit 48 Jam', description: 'Prioritas editing selesai 2x24 jam.', price: 650000, unit_label: 'per proyek' },
];
