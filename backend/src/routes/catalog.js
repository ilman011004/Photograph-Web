import { Router } from 'express';
import { isPostgresConnected, query, readFallbackStore } from '../config/db.js';
import { servicesSeed, addonsSeed, testimonialsSeed, faqsSeed } from '../data/defaultSeed.js';
import { getPublicStudioSettings } from '../services/settings.js';

const router = Router();

router.get('/studio', (_req, res) => {
  res.json(getPublicStudioSettings());
});

router.get('/catalog', async (_req, res) => {
  try {
    if (isPostgresConnected()) {
      const [services, packages, portfolio, addons, testimonials, faqs] = await Promise.all([
        query('SELECT * FROM services ORDER BY sort_order ASC, id ASC'),
        query('SELECT * FROM packages ORDER BY category_slug ASC, sort_order ASC, id ASC'),
        query('SELECT * FROM portfolio_items ORDER BY sort_order ASC, id DESC'),
        query('SELECT * FROM addons ORDER BY id ASC'),
        query('SELECT * FROM testimonials ORDER BY id ASC'),
        query('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC'),
      ]);

      return res.json({
        source: 'postgresql',
        services: services.rows,
        packages: packages.rows,
        portfolio: portfolio.rows,
        addons: addons.rows,
        testimonials: testimonials.rows,
        faqs: faqs.rows,
      });
    }

    const store = readFallbackStore();
    return res.json({
      source: 'local-fallback',
      services: store.services,
      packages: store.packages,
      portfolio: store.portfolio,
      addons: addonsSeed.map((a, idx) => ({ id: idx + 1, ...a })),
      testimonials: testimonialsSeed.map((t, idx) => ({ id: idx + 1, ...t })),
      faqs: faqsSeed.map((f, idx) => ({ id: idx + 1, ...f })),
    });
  } catch (err) {
    console.error('[GET /api/catalog]', err);
    return res.status(500).json({ error: 'Gagal memuat katalog studio.' });
  }
});

// Detail kategori + portofolio & paket khusus kategori tersebut (untuk halaman /portofolio/:slug)
router.get('/portfolio/category/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();

    if (isPostgresConnected()) {
      const [sRes, pRes, pkgRes] = await Promise.all([
        query('SELECT * FROM services WHERE slug = $1 LIMIT 1', [slug]),
        query('SELECT * FROM portfolio_items WHERE category_slug = $1 ORDER BY sort_order ASC, id DESC', [slug]),
        query('SELECT * FROM packages WHERE category_slug = $1 ORDER BY sort_order ASC', [slug]),
      ]);

      if (!sRes.rows.length) {
        return res.status(404).json({ error: 'Kategori portofolio tidak ditemukan.' });
      }
      return res.json({
        category: sRes.rows[0],
        items: pRes.rows,
        packages: pkgRes.rows,
      });
    }

    const store = readFallbackStore();
    const category = store.services.find((s) => s.slug === slug);
    if (!category) {
      return res.status(404).json({ error: 'Kategori portofolio tidak ditemukan.' });
    }

    return res.json({
      category,
      items: store.portfolio.filter((item) => item.category_slug === slug),
      packages: store.packages.filter((pkg) => pkg.category_slug === slug),
    });
  } catch (err) {
    console.error('[GET /api/portfolio/category/:slug]', err);
    return res.status(500).json({ error: 'Gagal memuat portofolio kategori.' });
  }
});

export default router;
