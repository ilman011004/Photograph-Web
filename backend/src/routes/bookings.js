import { Router } from 'express';
import {
  isPostgresConnected,
  query,
  readFallbackStore,
  writeFallbackStore,
} from '../config/db.js';
import { servicesSeed, addonsSeed } from '../data/defaultSeed.js';
import { requireAuth } from '../middleware/auth.js';
import { sendNewBookingEmails } from '../services/mailer.js';

const router = Router();

function generateBookingCode() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MLC-${year}-${rand}`;
}

function sanitizeString(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

// Ambil riwayat pesanan milik user yang sedang login
router.get('/mine', requireAuth, async (req, res) => {
  try {
    if (isPostgresConnected()) {
      const { rows } = await query(
        'SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
        [req.user.id]
      );
      return res.json(rows);
    }

    const store = readFallbackStore();
    const mine = store.bookings.filter((b) => b.user_id === req.user.id);
    return res.json(mine);
  } catch (err) {
    console.error('[GET /api/bookings/mine]', err);
    return res.status(500).json({ error: 'Gagal memuat pesanan Anda.' });
  }
});

// Lacak status berdasarkan kode booking
router.get('/track/:code', async (req, res) => {
  try {
    const code = sanitizeString(req.params.code, 40).toUpperCase();
    if (!code) return res.status(400).json({ error: 'Kode booking wajib diisi.' });

    if (isPostgresConnected()) {
      const { rows } = await query(
        'SELECT booking_code, customer_name, category_label, package_name, event_date, location, status, estimated_total FROM bookings WHERE UPPER(booking_code) = $1 LIMIT 1',
        [code]
      );
      if (!rows.length) {
        return res.status(404).json({ error: `Kode booking "${code}" tidak ditemukan.` });
      }
      return res.json(rows[0]);
    }

    const store = readFallbackStore();
    const found = store.bookings.find((b) => b.booking_code.toUpperCase() === code);
    if (!found) {
      return res.status(404).json({ error: `Kode booking "${code}" tidak ditemukan.` });
    }
    return res.json({
      booking_code: found.booking_code,
      customer_name: found.customer_name,
      category_label: found.category_label,
      package_name: found.package_name,
      event_date: found.event_date,
      location: found.location,
      status: found.status,
      estimated_total: found.estimated_total,
    });
  } catch (err) {
    console.error('[GET /api/bookings/track/:code]', err);
    return res.status(500).json({ error: 'Gagal melacak kode booking.' });
  }
});

// Buat pemesanan baru — WAJIB LOGIN (requireAuth)
router.post('/', requireAuth, async (req, res) => {
  try {
    const customerName = sanitizeString(req.body.customer_name || req.user.name, 120);
    const whatsapp = sanitizeString(req.body.whatsapp || req.user.whatsapp, 40);
    const email = sanitizeString(req.body.email || req.user.email, 140);
    const categorySlug = sanitizeString(req.body.category_slug, 40);
    const productionType = sanitizeString(req.body.production_type, 60) || 'Combo Photo & Video';
    const packageCode = sanitizeString(req.body.package_code, 50);
    const eventDate = sanitizeString(req.body.event_date, 20);
    const location = sanitizeString(req.body.location, 180);
    const notes = sanitizeString(req.body.notes, 1000);
    const orderChannel = req.body.order_channel === 'whatsapp' ? 'whatsapp' : 'web';
    const requestedAddons = Array.isArray(req.body.addon_codes) ? req.body.addon_codes : [];

    if (!customerName || !whatsapp || !categorySlug || !eventDate || !location) {
      return res.status(400).json({
        error: 'Mohon lengkapi Nama, Nomor WhatsApp, Kategori, Tanggal, dan Lokasi.',
      });
    }

    let serviceLabel = categorySlug;
    let packageName = 'Custom Production Brief';
    let packagePrice = 0;
    let resolvedAddons = [];

    if (isPostgresConnected()) {
      const sRes = await query('SELECT name FROM services WHERE slug = $1', [categorySlug]);
      if (sRes.rows.length) serviceLabel = sRes.rows[0].name;

      if (packageCode && packageCode !== 'CUSTOM') {
        const pRes = await query('SELECT code, name, price FROM packages WHERE code = $1', [packageCode]);
        if (pRes.rows.length) {
          packageName = pRes.rows[0].name;
          packagePrice = pRes.rows[0].price;
        }
      }

      if (requestedAddons.length) {
        const aRes = await query('SELECT code, name, price FROM addons WHERE code = ANY($1::text[])', [
          requestedAddons,
        ]);
        resolvedAddons = aRes.rows;
      }
    } else {
      const store = readFallbackStore();
      const s = store.services.find((item) => item.slug === categorySlug);
      if (s) serviceLabel = s.name;

      if (packageCode && packageCode !== 'CUSTOM') {
        const p = store.packages.find((item) => item.code === packageCode);
        if (p) {
          packageName = p.name;
          packagePrice = p.price;
        }
      }

      resolvedAddons = addonsSeed
        .filter((a) => requestedAddons.includes(a.code))
        .map(({ code, name, price }) => ({ code, name, price }));
    }

    const addonsTotal = resolvedAddons.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const estimatedTotal = packagePrice + addonsTotal;
    const bookingCode = generateBookingCode();

    if (isPostgresConnected()) {
      const { rows } = await query(
        `INSERT INTO bookings (
          booking_code, user_id, customer_name, whatsapp, email,
          category_slug, category_label, production_type,
          package_code, package_name, package_price,
          addons, estimated_total, event_date, location, notes, order_channel, status
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15,$16,$17,'pending')
        RETURNING *`,
        [
          bookingCode,
          req.user.id,
          customerName,
          whatsapp,
          email || null,
          categorySlug,
          serviceLabel,
          productionType,
          packageCode || 'CUSTOM',
          packageName,
          packagePrice,
          JSON.stringify(resolvedAddons),
          estimatedTotal,
          eventDate,
          location,
          notes || null,
          orderChannel,
        ]
      );
      const created = rows[0];
      sendNewBookingEmails(created).catch((err) => {
        console.error('[Email] Unhandled booking notification error:', err.message);
      });
      return res.status(201).json(created);
    }

    const store = readFallbackStore();
    const nextId = store.bookings.length ? Math.max(...store.bookings.map((b) => b.id || 0)) + 1 : 1;
    const created = {
      id: nextId,
      booking_code: bookingCode,
      user_id: req.user.id,
      customer_name: customerName,
      whatsapp,
      email: email || null,
      category_slug: categorySlug,
      category_label: serviceLabel,
      production_type: productionType,
      package_code: packageCode || 'CUSTOM',
      package_name: packageName,
      package_price: packagePrice,
      addons: resolvedAddons,
      estimated_total: estimatedTotal,
      event_date: eventDate,
      location,
      notes: notes || null,
      order_channel: orderChannel,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    store.bookings.unshift(created);
    writeFallbackStore(store);
    sendNewBookingEmails(created).catch((err) => {
      console.error('[Email] Unhandled booking notification error:', err.message);
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/bookings]', err);
    return res.status(500).json({ error: 'Gagal menyimpan pesanan.' });
  }
});

export default router;
