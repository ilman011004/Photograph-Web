import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Router } from 'express';
import {
  isPostgresConnected,
  query,
  readFallbackStore,
  writeFallbackStore,
  getDbStatus,
} from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { sanitizeUser } from '../utils/auth.js';
import {
  getMailerStatus,
  isMailerConfigured,
  sendTestNotificationEmail,
} from '../services/mailer.js';
import { getAdminSettings, updateSettings } from '../services/settings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const router = Router();
const VALID_STATUSES = ['pending', 'confirmed', 'in_production', 'completed', 'cancelled'];

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40);
}

async function findServiceBySlug(slug) {
  if (isPostgresConnected()) {
    const { rows } = await query('SELECT * FROM services WHERE slug = $1 LIMIT 1', [slug]);
    return rows[0] || null;
  }
  const store = readFallbackStore();
  return store.services.find((s) => s.slug === slug) || null;
}

// Semua endpoint di file ini WAJIB role admin
router.use(requireAdmin);

// Upload foto dari perangkat admin (disimpan ke backend/uploads/ dan dilayani di /uploads/...)
router.post('/upload', async (req, res) => {
  try {
    const dataUrl = String(req.body.dataUrl || '');
    const originalName = String(req.body.filename || 'photo').trim();

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Format file tidak valid. Pilih file gambar (JPG, PNG, WebP, GIF).' });
    }

    const mimeType = match[1].toLowerCase();
    const ext = ALLOWED_MIME_TO_EXT[mimeType];
    if (!ext) {
      return res.status(400).json({ error: 'Tipe gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.' });
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ error: 'File gambar kosong.' });
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(413).json({ error: 'Ukuran gambar maksimal 10 MB.' });
    }

    const safeBase = originalName
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || 'image';

    const filename = `${Date.now()}-${safeBase}.${ext}`;
    const fullPath = path.join(uploadsDir, filename);
    fs.writeFileSync(fullPath, buffer);

    return res.status(201).json({
      url: `/uploads/${filename}`,
      filename,
      size: buffer.length,
    });
  } catch (err) {
    console.error('[POST /api/admin/upload]', err);
    return res.status(500).json({ error: 'Gagal mengunggah gambar.' });
  }
});

router.get('/overview', async (_req, res) => {
  try {
    if (isPostgresConnected()) {
      const [services, bookings, portfolio, packages, users] = await Promise.all([
        query('SELECT * FROM services ORDER BY sort_order ASC, id ASC'),
        query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200'),
        query('SELECT * FROM portfolio_items ORDER BY category_slug ASC, sort_order ASC, id DESC'),
        query('SELECT * FROM packages ORDER BY category_slug ASC, sort_order ASC'),
        query('SELECT id, name, email, whatsapp, role, created_at FROM users ORDER BY created_at DESC'),
      ]);

      return res.json({
        database: getDbStatus(),
        mailer: getMailerStatus(),
        settings: getAdminSettings(),
        services: services.rows,
        bookings: bookings.rows,
        portfolio: portfolio.rows,
        packages: packages.rows,
        users: users.rows,
      });
    }

    const store = readFallbackStore();
    return res.json({
      database: getDbStatus(),
      mailer: getMailerStatus(),
      settings: getAdminSettings(),
      services: store.services,
      bookings: store.bookings,
      portfolio: store.portfolio,
      packages: store.packages,
      users: store.users.map(sanitizeUser),
    });
  } catch (err) {
    console.error('[GET /api/admin/overview]', err);
    return res.status(500).json({ error: 'Gagal memuat data dashboard admin.' });
  }
});

// Baca & ubah Pengaturan Studio (Email, Nomor HP/WA, Profil, dan SMTP Notifikasi)
router.get('/settings', (_req, res) => {
  return res.json({
    settings: getAdminSettings(),
    mailer: getMailerStatus(),
  });
});

router.patch('/settings', async (req, res) => {
  try {
    const updated = await updateSettings(req.body || {});
    return res.json({
      settings: updated,
      mailer: getMailerStatus(),
    });
  } catch (err) {
    const isValidation =
      err.message?.includes('wajib') || err.message?.includes('tidak valid');
    if (isValidation) {
      return res.status(400).json({ error: err.message });
    }
    console.error('[PATCH /api/admin/settings]', err);
    return res.status(500).json({ error: 'Gagal menyimpan pengaturan studio.' });
  }
});

// Kirim email tes ke pemilik jasa dari sidebar admin
router.post('/test-email', async (_req, res) => {
  if (!isMailerConfigured()) {
    return res.status(400).json({
      error:
        'Notifikasi email belum dikonfigurasi. Buka menu Pengaturan -> Edit Pengaturan di Admin untuk mengisi Email Pengirim (Gmail), App Password, dan Email Penerima Notifikasi.',
    });
  }

  try {
    const result = await sendTestNotificationEmail();
    return res.json({
      ok: true,
      message: `Email tes berhasil dikirim ke ${result.recipient}.`,
      ...result,
    });
  } catch (err) {
    console.error('[POST /api/admin/test-email]', err);
    return res.status(500).json({
      error: `Gagal mengirim email tes: ${err.message}`,
    });
  }
});

// Tambah Layanan (Kategori) Baru dari Admin Dashboard
router.post('/services', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim().slice(0, 80);
    const slug = slugify(req.body.slug || name);
    const subtitle =
      String(req.body.subtitle || '').trim().slice(0, 140) ||
      `${name} Photography & Video Commercial`;
    const description =
      String(req.body.description || '').trim().slice(0, 600) ||
      `Layanan foto dan video commercial profesional untuk kebutuhan ${name}.`;
    const imageUrl = String(req.body.image_url || '').trim() || '/images/studio-bts.jpg';
    const bannerUrl = String(req.body.banner_url || '').trim() || imageUrl;
    const startingPrice = Number(req.body.starting_price ?? 1000000);
    const mediaTypes = (
      Array.isArray(req.body.media_types)
        ? req.body.media_types
        : String(req.body.media_types || 'Photo, Video Commercial').split(',')
    )
      .map((s) => String(s).trim())
      .filter(Boolean);
    const highlights = (
      Array.isArray(req.body.highlights)
        ? req.body.highlights
        : String(req.body.highlights || '').split('\n')
    )
      .map((s) => String(s).trim())
      .filter(Boolean);

    if (!name || !slug) {
      return res.status(400).json({ error: 'Nama layanan wajib diisi.' });
    }
    if (!Number.isFinite(startingPrice) || startingPrice < 0) {
      return res.status(400).json({ error: 'Harga mulai tidak valid.' });
    }

    const existing = await findServiceBySlug(slug);
    if (existing) {
      return res.status(409).json({ error: `Layanan dengan slug "${slug}" sudah ada.` });
    }

    const finalHighlights =
      highlights.length > 0
        ? highlights
        : ['Fotografer & videografer profesional', 'Hasil edit warna & hitam-putih', 'Pengiriman cloud high-res'];

    if (isPostgresConnected()) {
      const { rows } = await query(
        `INSERT INTO services (slug, name, subtitle, description, image_url, banner_url, starting_price, media_types, highlights, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, 20)
         RETURNING *`,
        [
          slug,
          name,
          subtitle,
          description,
          imageUrl,
          bannerUrl,
          Math.round(startingPrice),
          mediaTypes.length ? mediaTypes : ['Photo', 'Video Commercial'],
          finalHighlights,
        ]
      );
      return res.status(201).json(rows[0]);
    }

    const store = readFallbackStore();
    const nextId = store.services.length ? Math.max(...store.services.map((s) => s.id || 0)) + 1 : 1;
    const created = {
      id: nextId,
      slug,
      name,
      subtitle,
      description,
      image_url: imageUrl,
      banner_url: bannerUrl,
      starting_price: Math.round(startingPrice),
      media_types: mediaTypes.length ? mediaTypes : ['Photo', 'Video Commercial'],
      highlights: finalHighlights,
      sort_order: 20,
    };
    store.services.push(created);
    writeFallbackStore(store);
    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/services]', err);
    return res.status(500).json({ error: 'Gagal menambahkan layanan baru.' });
  }
});

// Edit Layanan dari Admin Dashboard
router.patch('/services/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID layanan tidak valid.' });

    const name = req.body.name !== undefined ? String(req.body.name).trim().slice(0, 80) : null;
    const subtitle = req.body.subtitle !== undefined ? String(req.body.subtitle).trim().slice(0, 140) : null;
    const description = req.body.description !== undefined ? String(req.body.description).trim().slice(0, 600) : null;
    const imageUrl = req.body.image_url !== undefined ? String(req.body.image_url).trim() : null;
    const bannerUrl = req.body.banner_url !== undefined ? String(req.body.banner_url).trim() : null;
    const startingPrice = req.body.starting_price !== undefined ? Number(req.body.starting_price) : null;
    if (startingPrice !== null && (!Number.isFinite(startingPrice) || startingPrice < 0)) {
      return res.status(400).json({ error: 'Harga mulai tidak valid.' });
    }
    const mediaTypes =
      req.body.media_types !== undefined
        ? (Array.isArray(req.body.media_types)
            ? req.body.media_types
            : String(req.body.media_types).split(',')
          )
            .map((s) => String(s).trim())
            .filter(Boolean)
        : null;
    const highlights =
      req.body.highlights !== undefined
        ? (Array.isArray(req.body.highlights)
            ? req.body.highlights
            : String(req.body.highlights).split('\n')
          )
            .map((s) => String(s).trim())
            .filter(Boolean)
        : null;

    if (isPostgresConnected()) {
      const { rows } = await query(
        `UPDATE services
         SET
           name = COALESCE($1, name),
           subtitle = COALESCE($2, subtitle),
           description = COALESCE($3, description),
           image_url = COALESCE($4, image_url),
           banner_url = COALESCE($5, banner_url),
           starting_price = COALESCE($6, starting_price),
           media_types = COALESCE($7, media_types),
           highlights = COALESCE($8, highlights)
         WHERE id = $9
         RETURNING *`,
        [
          name,
          subtitle,
          description,
          imageUrl,
          bannerUrl,
          startingPrice !== null ? Math.round(startingPrice) : null,
          mediaTypes,
          highlights,
          id,
        ]
      );
      if (!rows.length) return res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return res.json(rows[0]);
    }

    const store = readFallbackStore();
    const idx = store.services.findIndex((s) => s.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Layanan tidak ditemukan.' });
    if (name !== null) store.services[idx].name = name;
    if (subtitle !== null) store.services[idx].subtitle = subtitle;
    if (description !== null) store.services[idx].description = description;
    if (imageUrl !== null) store.services[idx].image_url = imageUrl;
    if (bannerUrl !== null) store.services[idx].banner_url = bannerUrl;
    if (startingPrice !== null) store.services[idx].starting_price = Math.round(startingPrice);
    if (mediaTypes !== null) store.services[idx].media_types = mediaTypes;
    if (highlights !== null) store.services[idx].highlights = highlights;
    writeFallbackStore(store);
    return res.json(store.services[idx]);
  } catch (err) {
    console.error('[PATCH /api/admin/services/:id]', err);
    return res.status(500).json({ error: 'Gagal memperbarui layanan.' });
  }
});

// Hapus Layanan dari Admin Dashboard (cascade paket & portofolio terkait)
router.delete('/services/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID layanan tidak valid.' });

    if (isPostgresConnected()) {
      const { rowCount } = await query('DELETE FROM services WHERE id = $1', [id]);
      if (!rowCount) return res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return res.json({ deleted: true, id });
    }

    const store = readFallbackStore();
    const target = store.services.find((s) => s.id === id);
    if (!target) return res.status(404).json({ error: 'Layanan tidak ditemukan.' });
    store.services = store.services.filter((s) => s.id !== id);
    store.packages = store.packages.filter((p) => p.category_slug !== target.slug);
    store.portfolio = store.portfolio.filter((p) => p.category_slug !== target.slug);
    writeFallbackStore(store);
    return res.json({ deleted: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/services/:id]', err);
    return res.status(500).json({ error: 'Gagal menghapus layanan.' });
  }
});

router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '').trim();
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tidak valid.' });
    if (!VALID_STATUSES.includes(status)) return res.status(400).json({ error: 'Status tidak valid.' });

    if (isPostgresConnected()) {
      const { rows } = await query('UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
      if (!rows.length) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return res.json(rows[0]);
    }

    const store = readFallbackStore();
    const idx = store.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    store.bookings[idx].status = status;
    writeFallbackStore(store);
    return res.json(store.bookings[idx]);
  } catch (err) {
    console.error('[PATCH /api/admin/bookings/:id/status]', err);
    return res.status(500).json({ error: 'Gagal memperbarui status pesanan.' });
  }
});

router.delete('/bookings/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tidak valid.' });

    if (isPostgresConnected()) {
      const { rowCount } = await query('DELETE FROM bookings WHERE id = $1', [id]);
      if (!rowCount) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return res.json({ deleted: true, id });
    }

    const store = readFallbackStore();
    const next = store.bookings.filter((b) => b.id !== id);
    if (next.length === store.bookings.length) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    store.bookings = next;
    writeFallbackStore(store);
    return res.json({ deleted: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/bookings/:id]', err);
    return res.status(500).json({ error: 'Gagal menghapus pesanan.' });
  }
});

// Tambah item portofolio baru (langsung tampil di halaman /portofolio/:category)
router.post('/portfolio', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim().slice(0, 140);
    const categorySlug = String(req.body.category_slug || '').trim().toLowerCase();
    const mediaType = req.body.media_type === 'video' ? 'video' : 'photo';
    const imageUrl = String(req.body.image_url || '').trim();
    const clientName = String(req.body.client_name || '').trim().slice(0, 120) || 'Client Project';
    const location = String(req.body.location || '').trim().slice(0, 120) || 'Indonesia';
    const duration = mediaType === 'video' ? String(req.body.duration || '01:00').trim().slice(0, 20) : null;
    const specs = String(req.body.specs || '').trim().slice(0, 140) || '4K Digital Production';
    const description = String(req.body.description || '').trim().slice(0, 500) || '';

    const catObj = await findServiceBySlug(categorySlug);
    if (!title || !catObj || !imageUrl) {
      return res.status(400).json({ error: 'Judul, kategori valid, dan URL gambar wajib diisi.' });
    }

    if (isPostgresConnected()) {
      const { rows } = await query(
        `INSERT INTO portfolio_items (title, category_slug, category_label, media_type, image_url, client_name, location, duration, specs, description, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, 0)
         RETURNING *`,
        [title, categorySlug, catObj.name, mediaType, imageUrl, clientName, location, duration, specs, description]
      );
      return res.status(201).json(rows[0]);
    }

    const store = readFallbackStore();
    const nextId = store.portfolio.length ? Math.max(...store.portfolio.map((p) => p.id || 0)) + 1 : 1;
    const created = {
      id: nextId,
      title,
      category_slug: categorySlug,
      category_label: catObj.name,
      media_type: mediaType,
      image_url: imageUrl,
      client_name: clientName,
      location,
      duration,
      specs,
      description,
      sort_order: 0,
      created_at: new Date().toISOString(),
    };
    store.portfolio.unshift(created);
    writeFallbackStore(store);
    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/portfolio]', err);
    return res.status(500).json({ error: 'Gagal menambahkan item portofolio.' });
  }
});

router.patch('/portfolio/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tidak valid.' });

    const title = req.body.title !== undefined ? String(req.body.title).trim().slice(0, 140) : null;
    const categorySlug =
      req.body.category_slug !== undefined
        ? String(req.body.category_slug).trim().toLowerCase()
        : null;
    const mediaType =
      req.body.media_type === 'video'
        ? 'video'
        : req.body.media_type === 'photo'
        ? 'photo'
        : null;
    const imageUrl = req.body.image_url !== undefined ? String(req.body.image_url).trim() : null;
    const clientName =
      req.body.client_name !== undefined ? String(req.body.client_name).trim().slice(0, 120) : null;
    const location =
      req.body.location !== undefined ? String(req.body.location).trim().slice(0, 120) : null;
    const duration =
      req.body.duration !== undefined
        ? req.body.duration
          ? String(req.body.duration).trim().slice(0, 20)
          : null
        : undefined;
    const specs = req.body.specs !== undefined ? String(req.body.specs).trim().slice(0, 140) : null;
    const description =
      req.body.description !== undefined ? String(req.body.description).trim().slice(0, 500) : null;

    let categoryLabel = null;
    if (categorySlug) {
      const catObj = await findServiceBySlug(categorySlug);
      if (!catObj) return res.status(400).json({ error: 'Kategori tidak valid.' });
      categoryLabel = catObj.name;
    }

    if (isPostgresConnected()) {
      const { rows } = await query(
        `UPDATE portfolio_items
         SET
           title = COALESCE($1, title),
           category_slug = COALESCE($2, category_slug),
           category_label = COALESCE($3, category_label),
           media_type = COALESCE($4, media_type),
           image_url = COALESCE($5, image_url),
           client_name = COALESCE($6, client_name),
           location = COALESCE($7, location),
           duration = CASE WHEN $4 = 'photo' THEN NULL ELSE COALESCE($8, duration) END,
           specs = COALESCE($9, specs),
           description = COALESCE($10, description)
         WHERE id = $11
         RETURNING *`,
        [
          title,
          categorySlug,
          categoryLabel,
          mediaType,
          imageUrl,
          clientName,
          location,
          duration ?? null,
          specs,
          description,
          id,
        ]
      );
      if (!rows.length) return res.status(404).json({ error: 'Item portofolio tidak ditemukan.' });
      return res.json(rows[0]);
    }

    const store = readFallbackStore();
    const idx = store.portfolio.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Item portofolio tidak ditemukan.' });
    if (title !== null) store.portfolio[idx].title = title;
    if (categorySlug !== null) {
      store.portfolio[idx].category_slug = categorySlug;
      store.portfolio[idx].category_label = categoryLabel;
    }
    if (mediaType !== null) {
      store.portfolio[idx].media_type = mediaType;
      if (mediaType === 'photo') store.portfolio[idx].duration = null;
    }
    if (imageUrl !== null) store.portfolio[idx].image_url = imageUrl;
    if (clientName !== null) store.portfolio[idx].client_name = clientName;
    if (location !== null) store.portfolio[idx].location = location;
    if (duration !== undefined && store.portfolio[idx].media_type === 'video') {
      store.portfolio[idx].duration = duration;
    }
    if (specs !== null) store.portfolio[idx].specs = specs;
    if (description !== null) store.portfolio[idx].description = description;
    writeFallbackStore(store);
    return res.json(store.portfolio[idx]);
  } catch (err) {
    console.error('[PATCH /api/admin/portfolio/:id]', err);
    return res.status(500).json({ error: 'Gagal memperbarui portofolio.' });
  }
});

router.delete('/portfolio/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tidak valid.' });

    if (isPostgresConnected()) {
      const { rowCount } = await query('DELETE FROM portfolio_items WHERE id = $1', [id]);
      if (!rowCount) return res.status(404).json({ error: 'Item portofolio tidak ditemukan.' });
      return res.json({ deleted: true, id });
    }

    const store = readFallbackStore();
    const next = store.portfolio.filter((p) => p.id !== id);
    if (next.length === store.portfolio.length) return res.status(404).json({ error: 'Item portofolio tidak ditemukan.' });
    store.portfolio = next;
    writeFallbackStore(store);
    return res.json({ deleted: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/portfolio/:id]', err);
    return res.status(500).json({ error: 'Gagal menghapus portofolio.' });
  }
});

// Tambah paket baru per kategori dari Admin Dashboard
router.post('/packages', async (req, res) => {
  try {
    const categorySlug = String(req.body.category_slug || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim().slice(0, 100);
    const tierType = ['photo', 'combo', 'video'].includes(req.body.tier_type)
      ? req.body.tier_type
      : 'photo';
    const tierLabel =
      String(req.body.tier_label || '').trim().slice(0, 60) ||
      (tierType === 'video'
        ? 'Video Commercial'
        : tierType === 'combo'
        ? 'Combo Photo & Video'
        : 'Photo Session');
    const tagline = String(req.body.tagline || '').trim().slice(0, 180) || '';
    const price = Number(req.body.price);
    const priceNote = String(req.body.price_note || '').trim().slice(0, 120) || 'Per sesi';
    const isPopular = Boolean(req.body.is_popular);
    const rawFeatures = Array.isArray(req.body.features)
      ? req.body.features
      : String(req.body.features || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
    const features = rawFeatures.map((f) => String(f).trim()).filter(Boolean);

    const catObj = await findServiceBySlug(categorySlug);
    if (!catObj || !name || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Kategori, nama paket, dan harga valid wajib diisi.' });
    }

    const code = `${categorySlug.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    if (isPostgresConnected()) {
      const { rows } = await query(
        `INSERT INTO packages (code, category_slug, tier_type, tier_label, name, tagline, price, price_note, is_popular, features, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, 10)
         RETURNING *`,
        [code, categorySlug, tierType, tierLabel, name, tagline, Math.round(price), priceNote, isPopular, features]
      );
      return res.status(201).json(rows[0]);
    }

    const store = readFallbackStore();
    const nextId = store.packages.length ? Math.max(...store.packages.map((p) => p.id || 0)) + 1 : 1;
    const created = {
      id: nextId,
      code,
      category_slug: categorySlug,
      tier_type: tierType,
      tier_label: tierLabel,
      name,
      tagline,
      price: Math.round(price),
      price_note: priceNote,
      is_popular: isPopular,
      features,
      sort_order: 10,
    };
    store.packages.push(created);
    writeFallbackStore(store);
    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/packages]', err);
    return res.status(500).json({ error: 'Gagal menambahkan paket baru.' });
  }
});

// Edit lengkap paket (nama, tipe, harga, durasi/note, fitur/rincian, populer) dari Admin Dashboard
router.patch('/packages/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID paket tidak valid.' });

    const price = req.body.price !== undefined ? Number(req.body.price) : null;
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      return res.status(400).json({ error: 'Harga tidak valid.' });
    }

    const name = req.body.name !== undefined ? String(req.body.name).trim().slice(0, 100) : null;
    const tierType =
      req.body.tier_type && ['photo', 'combo', 'video'].includes(req.body.tier_type)
        ? req.body.tier_type
        : null;
    const tierLabel =
      req.body.tier_label !== undefined ? String(req.body.tier_label).trim().slice(0, 60) : null;
    const tagline =
      req.body.tagline !== undefined ? String(req.body.tagline).trim().slice(0, 180) : null;
    const priceNote =
      req.body.price_note !== undefined ? String(req.body.price_note).trim().slice(0, 120) : null;
    const isPopular =
      req.body.is_popular !== undefined ? Boolean(req.body.is_popular) : null;
    const features =
      req.body.features !== undefined
        ? (Array.isArray(req.body.features)
            ? req.body.features
            : String(req.body.features).split('\n')
          )
            .map((s) => String(s).trim())
            .filter(Boolean)
        : null;

    if (isPostgresConnected()) {
      const { rows } = await query(
        `UPDATE packages
         SET
           price = COALESCE($1, price),
           name = COALESCE($2, name),
           tier_type = COALESCE($3, tier_type),
           tier_label = COALESCE($4, tier_label),
           tagline = COALESCE($5, tagline),
           price_note = COALESCE($6, price_note),
           is_popular = COALESCE($7, is_popular),
           features = COALESCE($8, features)
         WHERE id = $9
         RETURNING *`,
        [
          price !== null ? Math.round(price) : null,
          name,
          tierType,
          tierLabel,
          tagline,
          priceNote,
          isPopular,
          features,
          id,
        ]
      );
      if (!rows.length) return res.status(404).json({ error: 'Paket tidak ditemukan.' });
      return res.json(rows[0]);
    }

    const store = readFallbackStore();
    const idx = store.packages.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Paket tidak ditemukan.' });
    if (price !== null) store.packages[idx].price = Math.round(price);
    if (name !== null) store.packages[idx].name = name;
    if (tierType !== null) store.packages[idx].tier_type = tierType;
    if (tierLabel !== null) store.packages[idx].tier_label = tierLabel;
    if (tagline !== null) store.packages[idx].tagline = tagline;
    if (priceNote !== null) store.packages[idx].price_note = priceNote;
    if (isPopular !== null) store.packages[idx].is_popular = isPopular;
    if (features !== null) store.packages[idx].features = features;
    writeFallbackStore(store);
    return res.json(store.packages[idx]);
  } catch (err) {
    console.error('[PATCH /api/admin/packages/:id]', err);
    return res.status(500).json({ error: 'Gagal memperbarui paket.' });
  }
});

// Hapus paket dari Admin Dashboard
router.delete('/packages/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID paket tidak valid.' });

    if (isPostgresConnected()) {
      const { rowCount } = await query('DELETE FROM packages WHERE id = $1', [id]);
      if (!rowCount) return res.status(404).json({ error: 'Paket tidak ditemukan.' });
      return res.json({ deleted: true, id });
    }

    const store = readFallbackStore();
    const next = store.packages.filter((p) => p.id !== id);
    if (next.length === store.packages.length) return res.status(404).json({ error: 'Paket tidak ditemukan.' });
    store.packages = next;
    writeFallbackStore(store);
    return res.json({ deleted: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/packages/:id]', err);
    return res.status(500).json({ error: 'Gagal menghapus paket.' });
  }
});

export default router;
